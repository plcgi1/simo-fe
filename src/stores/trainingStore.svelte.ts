import type { Training, TrainingPractice } from '../types/training';
import type { BreathingPractice } from '../types/breathing';
import { trainingMachine, type TrainingContext } from '../machines/trainingMachine';
import { useMachine } from '../machines/useMachine.svelte';
import { submitTrainingResult } from '../services/api';
import { breathingStore } from './breathingStore.svelte';
import { antisaccadeStore } from './antisaccadeStore.svelte';
import { simonTaskStore } from './simonTaskStore.svelte';

export type TrainingPhase = 'idle' | 'detail' | 'startingPractice' | 'running' | 'practiceDone' | 'checkNext' | 'completed' | 'error';

function createTrainingStore() {
  const machine = useMachine(trainingMachine);

  // UI state: detail view (not part of machine)
  let detailTraining = $state<Training | null>(null);
  let showDetail = $state(false);

  // Results collection
  let practiceResults = $state<Record<string, any>[]>([]);
  let trainingStartedAt = $state(0);

  // Machine state as TrainingPhase
  const machinePhase = $derived(machine.current as string);
  const phase = $derived<TrainingPhase>(
    showDetail ? 'detail' : (machinePhase as TrainingPhase)
  );

  const ctx = $derived(machine.context as TrainingContext);
  const currentTraining = $derived(showDetail ? detailTraining : ctx.training);
  const currentIndex = $derived(ctx.currentIndex);
  const practices = $derived(ctx.practices);
  const totalPractices = $derived(practices.length);
  const currentPractice = $derived<TrainingPractice | null>(
    practices[currentIndex] ?? null
  );
  const lastResult = $derived(ctx.lastResult);
  const isActive = $derived(
    machinePhase === 'startingPractice' ||
    machinePhase === 'running' ||
    machinePhase === 'practiceDone' ||
    machinePhase === 'checkNext' ||
    machinePhase === 'completed' ||
    machinePhase === 'error'
  );

  function openDetail(training: Training) {
    detailTraining = training;
    showDetail = true;
  }

  function closeDetail() {
    detailTraining = null;
    showDetail = false;
  }

  function start(training?: Training) {
    const t = training ?? detailTraining;
    if (!t) return;
    showDetail = false;
    practiceResults = [];
    trainingStartedAt = Date.now();
    if (machinePhase === 'completed' || machinePhase === 'error') {
      machine.send({ type: 'RESET' });
    }
    machine.send({ type: 'START', training: t, onPracticeComplete });
  }

  function startPractice(practice: BreathingPractice, settingsIndex: number = 0) {
    const training: Training = {
      slug: practice.slug,
      icon: practice.icon,
      sortBy: 0,
      type: practice.type,
      practices: [{ type: 'breathing', breathingSlug: practice.slug, settingsIndex }],
    };
    showDetail = false;
    practiceResults = [];
    trainingStartedAt = Date.now();
    if (machinePhase === 'completed' || machinePhase === 'error') {
      machine.send({ type: 'RESET' });
    }
    machine.send({ type: 'START', training, onPracticeComplete });
  }

  function onPracticeComplete(result?: Record<string, any>) {
    if (result) {
      practiceResults = [...practiceResults, { ...result, index: currentIndex, completedAt: Date.now() }];
    }

    machine.send({ type: 'PRACTICE_COMPLETE', result: result ?? null });
  }

  // Вычисляемые данные для экрана summary (до/после)
  const simonBefore = $derived(
    practiceResults.find((r: Record<string, any>) => r.type === 'simon')?.simon ?? null
  );
  const simonAfter = $derived.by(() => {
    const simons = practiceResults.filter((r: Record<string, any>) => r.type === 'simon');
    return simons.length > 1 ? simons[simons.length - 1].simon : null;
  });

  /** Пользователь нажал "Продолжить" / "Завершить" */
  function next() {
    if (machinePhase !== 'practiceDone') {
      console.warn('[trainingStore] next() called but phase is', machinePhase);
      return;
    }

    const isLast = currentIndex >= totalPractices;

    if (isLast) {
      // Тренировка завершена — отправить результаты и перейти к экрану summary
      const payload = {
        trainingSlug: currentTraining?.slug,
        startedAt: trainingStartedAt,
        completedAt: Date.now(),
        practiceResults,
      };
      submitTrainingResult(payload)
        .then(() => console.log('[trainingStore] Results submitted'))
        .catch((err: unknown) => console.error('[trainingStore] Failed to submit results:', err));

      // Сбросить сторы практик, но НЕ machine — пусть перейдёт в completed для показа summary
      breathingStore.reset();
      antisaccadeStore.reset();
      simonTaskStore.reset();
    }

    machine.send({ type: 'CONTINUE' });
  }

  function stop() {
    machine.send({ type: 'STOP' });
    breathingStore.reset();
    antisaccadeStore.reset();
    simonTaskStore.reset();
  }

  function reset() {
    showDetail = false;
    detailTraining = null;
    practiceResults = [];
    trainingStartedAt = 0;
    machine.send({ type: 'RESET' });
    breathingStore.reset();
    antisaccadeStore.reset();
    simonTaskStore.reset();
  }

  return {
    get phase() { return phase; },
    get currentTraining() { return currentTraining; },
    get currentIndex() { return currentIndex; },
    get totalPractices() { return totalPractices; },
    get currentPractice() { return currentPractice; },
    get practices() { return practices; },
    get lastResult() { return lastResult; },
    get isActive() { return isActive; },
    get practiceResults() { return practiceResults; },
    get simonBefore() { return simonBefore; },
    get simonAfter() { return simonAfter; },
    openDetail,
    closeDetail,
    start,
    startPractice,
    onPracticeComplete,
    next,
    stop,
    reset,
  };
}

export const trainingStore = createTrainingStore();
