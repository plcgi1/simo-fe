import type { SimonColor, SimonPosition, TrialType, SimonPhase, SimonTrial, SimonSessionConfig, SimonSessionResult } from '../types/simon';
import { DEFAULT_SIMON_CONFIG } from '../types/simon';
import { randomRange, randomChoice } from '../utils/random';
import { now, reactionTime, wait } from '../utils/timing';

function createSimonTaskStore() {
  let phase = $state<SimonPhase>('idle');
  let config = $state<SimonSessionConfig>({ ...DEFAULT_SIMON_CONFIG });
  let trials = $state<SimonTrial[]>([]);
  let currentTrialIndex = $state(0);
  let currentColor = $state<SimonColor | null>(null);
  let currentPosition = $state<SimonPosition | null>(null);
  let stimulusOnsetTime = $state<number | null>(null);
  let sessionResult = $state<SimonSessionResult | null>(null);
  let sessionStartedAt = $state(0);
  let abortController: AbortController | null = null;
  let _resolveResponse: (() => void) | null = null;

  const currentTrial = $derived(trials[currentTrialIndex] ?? null);
  const progress = $derived(
    config.totalTrials > 0 ? currentTrialIndex / config.totalTrials : 0
  );
  const isRunning = $derived(
    phase === 'fixation' || phase === 'stimulus' || phase === 'feedback'
  );

  function generateTrial(index: number): SimonTrial {
    const color = randomChoice<SimonColor>(['RED', 'GREEN']);
    const position = randomChoice<SimonPosition>(['LEFT', 'RIGHT']);
    const trialType: TrialType =
      (color === 'GREEN' && position === 'LEFT') ||
      (color === 'RED' && position === 'RIGHT')
        ? 'congruent'
        : 'incongruent';

    return {
      trialNumber: index + 1,
      color,
      position,
      trialType,
      userResponse: null,
      isCorrect: null,
      reactionTimeMs: null,
      stimulusOnsetTime: null,
    };
  }

  function computeResult(): SimonSessionResult {
    const completed = trials.filter(t => t.userResponse !== null);
    const correct = completed.filter(t => t.isCorrect === true);
    const incorrect = completed.filter(t => t.isCorrect === false);
    const missed = trials.filter(t => t.userResponse === null);

    const correctRts = correct.map(t => t.reactionTimeMs!).filter(rt => rt > 0);
    const congruentRts = correct.filter(t => t.trialType === 'congruent').map(t => t.reactionTimeMs!).filter(rt => rt > 0);
    const incongruentRts = correct.filter(t => t.trialType === 'incongruent').map(t => t.reactionTimeMs!).filter(rt => rt > 0);

    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    const congruentAvg = avg(congruentRts);
    const incongruentAvg = avg(incongruentRts);

    return {
      trials: [...trials],
      totalTrials: trials.length,
      correctCount: correct.length,
      incorrectCount: incorrect.length,
      missedCount: missed.length,
      averageRtMs: Math.round(avg(correctRts)),
      congruentAvgRtMs: Math.round(congruentAvg),
      incongruentAvgRtMs: Math.round(incongruentAvg),
      simonEffectMs: Math.round(incongruentAvg - congruentAvg),
      accuracyPercent: trials.length > 0 ? Math.round((correct.length / trials.length) * 100) : 0,
      startedAt: sessionStartedAt,
      finishedAt: Date.now(),
    };
  }

  async function startSession() {
    abortController = new AbortController();
    trials = Array.from({ length: config.totalTrials }, (_, i) => generateTrial(i));
    currentTrialIndex = 0;
    sessionResult = null;
    sessionStartedAt = Date.now();

    for (let i = 0; i < config.totalTrials; i++) {
      if (abortController.signal.aborted) break;
      currentTrialIndex = i;
      await runTrial(i);
    }

    if (!abortController.signal.aborted) {
      sessionResult = computeResult();
      phase = 'finished';
    }
  }

  async function runTrial(index: number) {
    // Fixation phase
    phase = 'fixation';
    currentColor = null;
    currentPosition = null;
    const fixationDuration = randomRange(config.fixationMinMs, config.fixationMaxMs);
    await wait(fixationDuration);
    if (abortController?.signal.aborted) return;

    // Stimulus phase
    phase = 'stimulus';
    currentColor = trials[index].color;
    currentPosition = trials[index].position;
    const onset = now();
    stimulusOnsetTime = onset;
    trials[index].stimulusOnsetTime = onset;

    // Wait for response or timeout
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(() => {
        if (phase === 'stimulus') {
          trials[index].userResponse = null;
          trials[index].isCorrect = null;
          trials[index].reactionTimeMs = null;
          resolve();
        }
      }, config.stimulusTimeoutMs);

      _resolveResponse = () => {
        clearTimeout(timeout);
        resolve();
      };
    });

    if (abortController?.signal.aborted) return;

    // Feedback phase
    phase = 'feedback';
    await wait(config.feedbackDurationMs);
  }

  function respond(side: SimonPosition) {
    if (phase !== 'stimulus' || stimulusOnsetTime === null) return;

    const responseTime = now();
    const rt = reactionTime(stimulusOnsetTime, responseTime);
    const trial = trials[currentTrialIndex];

    trial.userResponse = side;
    trial.reactionTimeMs = rt;

    if (trial.color === 'GREEN') {
      trial.isCorrect = side === 'LEFT';
    } else {
      trial.isCorrect = side === 'RIGHT';
    }

    trials = [...trials];

    if (_resolveResponse) {
      _resolveResponse();
      _resolveResponse = null;
    }
  }

  function stop() {
    abortController?.abort();
    // НЕ обнуляем abortController — pending await'ы должны увидеть aborted=true
    phase = 'idle';
    currentColor = null;
    currentPosition = null;
    _resolveResponse = null;
  }

  function reset() {
    stop();
    trials = [];
    currentTrialIndex = 0;
    sessionResult = null;
  }

  return {
    get phase() { return phase; },
    get config() { return config; },
    get trials() { return trials; },
    get currentTrialIndex() { return currentTrialIndex; },
    get currentColor() { return currentColor; },
    get currentPosition() { return currentPosition; },
    get currentTrial() { return currentTrial; },
    get progress() { return progress; },
    get isRunning() { return isRunning; },
    get sessionResult() { return sessionResult; },
    startSession,
    respond,
    stop,
    reset,
  };
}

export const simonTaskStore = createSimonTaskStore();
