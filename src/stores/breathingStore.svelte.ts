import type { BreathingPhase, BreathingSessionPhase, BreathingSettings, BreathingPractice } from '../types/breathing';
import { breathingSoundService } from '../services/breathingSoundService';

const PHASE_ORDER: BreathingPhase[] = ['inhale', 'holdIn', 'exhale', 'holdOut'];

const timerWorker = new Worker(
  new URL('../workers/timerWorker.ts', import.meta.url),
  { type: 'module' }
);

function createBreathingStore() {
  let sessionPhase = $state<BreathingSessionPhase>('idle');
  let currentPractice = $state<BreathingPractice | null>(null);
  let settings = $state<BreathingSettings | null>(null);
  let settingsArray = $state<BreathingSettings[]>([]);
  let currentSettingsIndex = $state(0);
  let currentPhase = $state<BreathingPhase>('inhale');
  let currentRound = $state(0);
  let totalRounds = $state(0);
  let phaseTimeRemaining = $state(0);
  let phaseTotalTime = $state(0);

  // Audio-time tracking for drift correction when screen is off
  let sessionStartAudioTime = 0;
  let phaseStartAudioTime = 0;

  // Флаг для предотвращения множественных вызовов advancePhase
  let isAdvancing = false;

  // Счетчик версий для обработчиков - каждая новая сессия получает новую версию
  let handlerVersion = 0;

  const progress = $derived(
    phaseTotalTime > 0 ? 1 - (phaseTimeRemaining / phaseTotalTime) : 0
  );
  const roundProgress = $derived(
    totalRounds > 0 ? currentRound / totalRounds : 0
  );
  const isActive = $derived(
    sessionPhase === 'active'
  );

  function getPhaseDuration(phase: BreathingPhase): number {
    if (!settings) return 0;
    return settings[phase];
  }

  function startPhase(phase: BreathingPhase) {
    currentPhase = phase;
    const duration = getPhaseDuration(phase);

    phaseTimeRemaining = duration;
    phaseTotalTime = duration;
    phaseStartAudioTime = breathingSoundService.getAudioTime();

    // Очистить предыдущий обработчик перед установкой нового
    timerWorker.onmessage = null;

    // Захватить текущую версию для проверки в обработчике
    const currentVersion = handlerVersion;

    timerWorker.postMessage('start');
    timerWorker.onmessage = () => {
      // Игнорировать сообщения от старых обработчиков
      if (currentVersion !== handlerVersion) {
        return;
      }

      phaseTimeRemaining = Math.max(0, phaseTimeRemaining - 0.05);

      if (phaseTimeRemaining <= 0) {
        advancePhase();
      }
    };
  }

  function advancePhase() {
    // Предотвращение множественных одновременных вызовов
    if (isAdvancing) {
      return;
    }
    isAdvancing = true;

    try {
      let idx = PHASE_ORDER.indexOf(currentPhase);

      // Цикл пропускает фазы с duration === 0 мгновенно
      while (true) {
        idx = (idx + 1) % PHASE_ORDER.length;

        if (idx === 0) {
          currentRound++;
          if (currentRound >= totalRounds) {
            complete();
            return;
          }
        }

        if (getPhaseDuration(PHASE_ORDER[idx]) > 0) {
          startPhase(PHASE_ORDER[idx]);
          return;
        }
      }
    } finally {
      isAdvancing = false;
    }
  }

  /** Recalculate state from audioContext.currentTime after screen wake */
  function syncFromAudioTime() {
    if (sessionPhase !== 'active' || !settings) return;

    const elapsed = breathingSoundService.getAudioTime() - sessionStartAudioTime;
    const roundDuration = PHASE_ORDER.reduce((sum, p) => sum + getPhaseDuration(p), 0);

    if (roundDuration <= 0) return;

    let remaining = elapsed;
    let round = 0;

    // Find which round we're in
    while (round < totalRounds && remaining >= roundDuration) {
      remaining -= roundDuration;
      round++;
    }

    if (round >= totalRounds) {
      complete();
      return;
    }

    // Find which phase within the round
    let phase: BreathingPhase = 'inhale';
    for (const p of PHASE_ORDER) {
      const dur = getPhaseDuration(p);
      if (remaining < dur) {
        phase = p;
        break;
      }
      remaining -= dur;
      // If we've exhausted all phases, we're at the end
      if (p === PHASE_ORDER[PHASE_ORDER.length - 1]) {
        phase = p;
        remaining = 0;
      }
    }

    currentRound = round;
    currentPhase = phase;
    const dur = getPhaseDuration(phase);
    phaseTotalTime = dur;
    phaseTimeRemaining = Math.max(0, dur - remaining);
    phaseStartAudioTime = breathingSoundService.getAudioTime() - remaining;
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'visible' && sessionPhase === 'active') {
      syncFromAudioTime();
      // Worker keeps ticking in background, no restart needed
    }
  }

  function start(practice: BreathingPractice, settingsIndex: number = 0) {
    // Остановить предыдущую сессию если была
    if (sessionPhase !== 'idle') {
      timerWorker.postMessage('stop');
      timerWorker.onmessage = null;
    }

    // Увеличить версию - все старые обработчики станут неактуальными
    handlerVersion++;

    currentPractice = practice;
    settingsArray = practice.settings;
    currentSettingsIndex = settingsIndex;
    settings = settingsArray[currentSettingsIndex];
    totalRounds = settings.rounds;
    currentRound = 0;
    sessionPhase = 'active';
    breathingSoundService.init();

    sessionStartAudioTime = breathingSoundService.getAudioTime();

    // Pre-schedule all beeps — they'll fire even with screen off
    breathingSoundService.scheduleAllBeeps(
      PHASE_ORDER,
      (phase) => getPhaseDuration(phase),
      0,
      totalRounds,
    );

    document.removeEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startPhase('inhale');
  }

  function pause() {
    timerWorker.postMessage('stop');
    timerWorker.onmessage = null; // Очистить обработчик
    handlerVersion++; // Инвалидировать все старые обработчики
    sessionPhase = 'paused';
    breathingSoundService.cancelScheduled();
    breathingSoundService.pause();
  }

  function resume() {
    if (sessionPhase !== 'paused' || !settings) return;
    sessionPhase = 'active';
    breathingSoundService.resume();

    sessionStartAudioTime = breathingSoundService.getAudioTime();
    // Adjust sessionStartAudioTime to account for already completed time
    const roundDuration = PHASE_ORDER.reduce((sum, p) => sum + getPhaseDuration(p), 0);
    let completedTime = currentRound * roundDuration;
    for (const p of PHASE_ORDER) {
      if (p === currentPhase) {
        completedTime += phaseTotalTime - phaseTimeRemaining;
        break;
      }
      completedTime += getPhaseDuration(p);
    }
    sessionStartAudioTime -= completedTime;

    // Re-schedule remaining beeps
    breathingSoundService.scheduleAllBeeps(
      PHASE_ORDER,
      (phase) => getPhaseDuration(phase),
      currentRound,
      totalRounds,
    );

    // Очистить предыдущий обработчик перед установкой нового
    timerWorker.onmessage = null;

    // Захватить текущую версию для проверки в обработчике
    const currentVersion = handlerVersion;

    timerWorker.postMessage('start');
    timerWorker.onmessage = () => {
      // Игнорировать сообщения от старых обработчиков
      if (currentVersion !== handlerVersion) {
        return;
      }

      phaseTimeRemaining = Math.max(0, phaseTimeRemaining - 0.05);

      if (phaseTimeRemaining <= 0) {
        advancePhase();
      }
    };
  }

  // Completion callback (set externally, e.g. by executor)
  let _onComplete: (() => void) | null = null;

  function setOnComplete(cb: (() => void) | null) {
    _onComplete = cb;
  }

  function advanceSettings() {
    currentSettingsIndex++;
    settings = settingsArray[currentSettingsIndex];
    totalRounds = settings.rounds;
    currentRound = 0;

    sessionStartAudioTime = breathingSoundService.getAudioTime();

    breathingSoundService.scheduleAllBeeps(
      PHASE_ORDER,
      (phase) => getPhaseDuration(phase),
      0,
      totalRounds,
    );

    startPhase('inhale');
  }

  function complete() {
    timerWorker.postMessage('stop');
    timerWorker.onmessage = null;
    handlerVersion++;
    breathingSoundService.cancelScheduled();

    // Есть следующий уровень settings?
    if (currentSettingsIndex < settingsArray.length - 1) {
      advanceSettings();
      return;
    }

    // Настоящее завершение
    sessionPhase = 'completed';
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    const cb = _onComplete;
    _onComplete = null;
    cb?.();
  }

  function reset() {
    _onComplete = null;
    timerWorker.postMessage('stop');
    timerWorker.onmessage = null; // Очистить обработчик
    handlerVersion++; // Инвалидировать все старые обработчики
    sessionPhase = 'idle';
    currentPractice = null;
    settings = null;
    settingsArray = [];
    currentSettingsIndex = 0;
    currentPhase = 'inhale';
    currentRound = 0;
    totalRounds = 0;
    phaseTimeRemaining = 0;
    phaseTotalTime = 0;
    sessionStartAudioTime = 0;
    phaseStartAudioTime = 0;
    isAdvancing = false; // Сбросить флаг
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    breathingSoundService.dispose();
  }

  return {
    get sessionPhase() { return sessionPhase; },
    get currentPractice() { return currentPractice; },
    get currentPhase() { return currentPhase; },
    get currentRound() { return currentRound; },
    get totalRounds() { return totalRounds; },
    get phaseTimeRemaining() { return phaseTimeRemaining; },
    get phaseTotalTime() { return phaseTotalTime; },
    get progress() { return progress; },
    get roundProgress() { return roundProgress; },
    get isActive() { return isActive; },
    get currentSettingsIndex() { return currentSettingsIndex; },
    get totalSettingsCount() { return settingsArray.length; },
    start,
    pause,
    resume,
    complete,
    reset,
    setOnComplete,
  };
}

export const breathingStore = createBreathingStore();
