import type { Training } from '../types/training';
import type { BreathingPractice } from '../types/breathing';
import type { SimonSessionResult } from '../types/simon';
import { fetchBreathingPracticeBySlug } from '../services/api';
import { breathingStore } from './breathingStore.svelte';
import { simonTaskStore } from './simonTaskStore.svelte';

export type SessionMode = 'training' | 'practice';

export type TrainingPhase =
  | 'idle'
  | 'detail'
  | 'preSimonPrompt'
  | 'preSimon'
  | 'running'
  | 'transition'
  | 'postSimonPrompt'
  | 'postSimon'
  | 'summary';

function createTrainingStore() {
  let phase = $state<TrainingPhase>('idle');
  let mode = $state<SessionMode>('training');
  let currentTraining = $state<Training | null>(null);
  let singlePractice = $state<BreathingPractice | null>(null);
  let currentPracticeIndex = $state(0);
  let completedCount = $state(0);
  let preSimonResult = $state<SimonSessionResult | null>(null);
  let postSimonResult = $state<SimonSessionResult | null>(null);

  const totalPractices = $derived(currentTraining?.practices.length ?? 0);
  const currentPractice = $derived(
    currentTraining ? currentTraining.practices[currentPracticeIndex] ?? null : null
  );
  const isLastPractice = $derived(
    currentPracticeIndex >= totalPractices - 1
  );
  const hasPreSimon = $derived(preSimonResult !== null);
  const hasPostSimon = $derived(postSimonResult !== null);
  const hasBothSimon = $derived(preSimonResult !== null && postSimonResult !== null);

  function showDetail(training: Training) {
    currentTraining = training;
    currentPracticeIndex = 0;
    completedCount = 0;
    preSimonResult = null;
    postSimonResult = null;
    phase = 'detail';
  }

  function start() {
    if (!currentTraining) return;
    currentPracticeIndex = 0;
    completedCount = 0;
    preSimonResult = null;
    postSimonResult = null;
    phase = 'preSimonPrompt';
  }

  function startPractice(practice: BreathingPractice, settingsIndex: number = 0) {
    mode = 'practice';
    singlePractice = practice;
    currentTraining = {
      slug: practice.slug,
      icon: practice.icon,
      sortBy: 0,
      type: practice.type,
      practices: [{ type: 'breathing', breathingSlug: practice.slug, settingsIndex }],
    };
    currentPracticeIndex = 0;
    completedCount = 0;
    preSimonResult = null;
    postSimonResult = null;
    phase = 'preSimonPrompt';
  }

  function startPreSimon() {
    phase = 'preSimon';
    simonTaskStore.startSession();
  }

  function skipPreSimon() {
    phase = 'running';
    startCurrentPractice();
  }

  function onPreSimonComplete(result: SimonSessionResult) {
    preSimonResult = result;
    simonTaskStore.reset();
    phase = 'running';
    startCurrentPractice();
  }

  async function startCurrentPractice() {
    const practice = currentTraining?.practices[currentPracticeIndex];
    if (!practice) return;

    if (practice.type === 'breathing' && practice.breathingSlug) {
      const bp = await fetchBreathingPracticeBySlug(practice.breathingSlug);
      if (bp) {
        breathingStore.start(bp, practice.settingsIndex ?? 0);
      }
    }
  }

  function onPracticeComplete() {
    completedCount++;
    breathingStore.reset();

    if (currentPracticeIndex >= totalPractices - 1) {
      phase = 'postSimonPrompt';
    } else {
      phase = 'transition';
    }
  }

  function nextPractice() {
    currentPracticeIndex++;
    phase = 'running';
    startCurrentPractice();
  }

  function startPostSimon() {
    phase = 'postSimon';
    simonTaskStore.startSession();
  }

  function skipPostSimon() {
    phase = 'summary';
  }

  function onPostSimonComplete(result: SimonSessionResult) {
    postSimonResult = result;
    simonTaskStore.reset();
    phase = 'summary';
  }

  function stop() {
    breathingStore.reset();
    simonTaskStore.reset();
    reset();
  }

  function reset() {
    phase = 'idle';
    mode = 'training';
    currentTraining = null;
    singlePractice = null;
    currentPracticeIndex = 0;
    completedCount = 0;
    preSimonResult = null;
    postSimonResult = null;
  }

  return {
    get phase() { return phase; },
    get mode() { return mode; },
    get currentTraining() { return currentTraining; },
    get singlePractice() { return singlePractice; },
    get currentPracticeIndex() { return currentPracticeIndex; },
    get completedCount() { return completedCount; },
    get totalPractices() { return totalPractices; },
    get currentPractice() { return currentPractice; },
    get isLastPractice() { return isLastPractice; },
    get preSimonResult() { return preSimonResult; },
    get postSimonResult() { return postSimonResult; },
    get hasPreSimon() { return hasPreSimon; },
    get hasPostSimon() { return hasPostSimon; },
    get hasBothSimon() { return hasBothSimon; },
    showDetail,
    start,
    startPractice,
    startPreSimon,
    skipPreSimon,
    onPreSimonComplete,
    onPracticeComplete,
    nextPractice,
    startPostSimon,
    skipPostSimon,
    onPostSimonComplete,
    stop,
    reset,
  };
}

export const trainingStore = createTrainingStore();
