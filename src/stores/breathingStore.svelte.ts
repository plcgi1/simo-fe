import type { BreathingPhase, BreathingSessionPhase, BreathingSettings, BreathingPractice } from '../types/breathing';
import { breathingSoundService } from '../services/breathingSoundService';

const PHASE_ORDER: BreathingPhase[] = ['inhale', 'holdIn', 'exhale', 'holdOut'];

function createBreathingStore() {
  let sessionPhase = $state<BreathingSessionPhase>('idle');
  let currentPractice = $state<BreathingPractice | null>(null);
  let settings = $state<BreathingSettings | null>(null);
  let currentPhase = $state<BreathingPhase>('inhale');
  let currentRound = $state(0);
  let totalRounds = $state(0);
  let phaseTimeRemaining = $state(0);
  let phaseTotalTime = $state(0);
  let intervalId: ReturnType<typeof setInterval> | null = null;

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

    if (duration === 0) {
      advancePhase();
      return;
    }

    phaseTimeRemaining = duration;
    phaseTotalTime = duration;
    breathingSoundService.playPhase(phase);

    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(() => {
      phaseTimeRemaining = Math.max(0, phaseTimeRemaining - 0.1);
      if (phaseTimeRemaining <= 0) {
        advancePhase();
      }
    }, 100);
  }

  function advancePhase() {
    const currentIndex = PHASE_ORDER.indexOf(currentPhase);
    const nextIndex = (currentIndex + 1) % PHASE_ORDER.length;

    if (nextIndex === 0) {
      currentRound++;
      if (currentRound >= totalRounds) {
        complete();
        return;
      }
    }

    startPhase(PHASE_ORDER[nextIndex]);
  }

  function start(practice: BreathingPractice, settingsIndex: number = 0) {
    currentPractice = practice;
    settings = practice.settings[settingsIndex];
    totalRounds = settings.rounds;
    currentRound = 0;
    sessionPhase = 'active';
    breathingSoundService.init();
    startPhase('inhale');
  }

  function pause() {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
    sessionPhase = 'paused';
    breathingSoundService.pause();
  }

  function resume() {
    if (sessionPhase !== 'paused' || !settings) return;
    sessionPhase = 'active';
    breathingSoundService.resume();

    intervalId = setInterval(() => {
      phaseTimeRemaining = Math.max(0, phaseTimeRemaining - 0.1);
      if (phaseTimeRemaining <= 0) {
        advancePhase();
      }
    }, 100);
  }

  function complete() {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
    sessionPhase = 'completed';
  }

  function reset() {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
    sessionPhase = 'idle';
    currentPractice = null;
    settings = null;
    currentPhase = 'inhale';
    currentRound = 0;
    totalRounds = 0;
    phaseTimeRemaining = 0;
    phaseTotalTime = 0;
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
    start,
    pause,
    resume,
    complete,
    reset,
  };
}

export const breathingStore = createBreathingStore();
