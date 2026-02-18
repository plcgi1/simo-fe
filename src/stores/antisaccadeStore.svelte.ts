import type { AntisaccadePosition, AntisaccadePhase, AntisaccadeTrial, AntisaccadeConfig, AntisaccadeResult } from '../types/antisaccade';
import { DEFAULT_ANTISACCADE_CONFIG } from '../types/antisaccade';
import { randomRange, randomChoice } from '../utils/random';
import { now, reactionTime, wait } from '../utils/timing';

function createAntisaccadeStore() {
  let phase = $state<AntisaccadePhase>('idle');
  let config = $state<AntisaccadeConfig>({ ...DEFAULT_ANTISACCADE_CONFIG });
  let trials = $state<AntisaccadeTrial[]>([]);
  let currentTrialIndex = $state(0);
  let currentPosition = $state<AntisaccadePosition | null>(null);
  let stimulusOnsetTime = $state<number | null>(null);
  let sessionResult = $state<AntisaccadeResult | null>(null);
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

  function generateTrial(index: number): AntisaccadeTrial {
    const position = randomChoice<AntisaccadePosition>(['LEFT', 'RIGHT']);

    return {
      trialNumber: index + 1,
      stimulusPosition: position,
      userResponse: null,
      isCorrect: null,
      reactionTimeMs: null,
      stimulusOnsetTime: null,
    };
  }

  function computeResult(): AntisaccadeResult {
    const completed = trials.filter(t => t.userResponse !== null);
    const correct = completed.filter(t => t.isCorrect === true);
    const incorrect = completed.filter(t => t.isCorrect === false);
    const missed = trials.filter(t => t.userResponse === null);

    const correctRts = correct.map(t => t.reactionTimeMs!).filter(rt => rt > 0);
    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    return {
      trials: [...trials],
      totalTrials: trials.length,
      correctCount: correct.length,
      incorrectCount: incorrect.length,
      missedCount: missed.length,
      averageRtMs: Math.round(avg(correctRts)),
      accuracyPercent: trials.length > 0 ? Math.round((correct.length / trials.length) * 100) : 0,
      startedAt: sessionStartedAt,
      finishedAt: Date.now(),
    };
  }

  async function startSession(userConfig?: Partial<AntisaccadeConfig>) {
    abortController = new AbortController();
    config = { ...DEFAULT_ANTISACCADE_CONFIG, ...userConfig };
    trials = Array.from({ length: config.totalTrials }, (_, i) => generateTrial(i));
    currentTrialIndex = 0;
    sessionResult = null;
    sessionStartedAt = Date.now();

    for (let i = 0; i < config.totalTrials; i++) {
      if (abortController?.signal.aborted) break;
      currentTrialIndex = i;
      await runTrial(i);
    }

    if (!abortController?.signal.aborted) {
      sessionResult = computeResult();
      phase = 'finished';
    }
  }

  async function runTrial(index: number) {
    // Fixation phase
    phase = 'fixation';
    currentPosition = null;
    const fixationDuration = randomRange(config.fixationMinMs, config.fixationMaxMs);
    await wait(fixationDuration);
    if (abortController?.signal.aborted) return;

    // Stimulus phase
    phase = 'stimulus';
    currentPosition = trials[index].stimulusPosition;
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

  function respond(side: AntisaccadePosition) {
    if (phase !== 'stimulus' || stimulusOnsetTime === null) return;

    const responseTime = now();
    const rt = reactionTime(stimulusOnsetTime, responseTime);
    const trial = trials[currentTrialIndex];

    trial.userResponse = side;
    trial.reactionTimeMs = rt;

    // ВАЖНО: правильный ответ = противоположная сторона!
    // stimulusPosition === 'LEFT' → нажать 'RIGHT' = correct
    // stimulusPosition === 'RIGHT' → нажать 'LEFT' = correct
    trial.isCorrect = side !== trial.stimulusPosition;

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

export const antisaccadeStore = createAntisaccadeStore();
