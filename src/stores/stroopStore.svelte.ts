import type {
  StroopColor,
  StroopTrapColor,
  StroopPhase,
  StroopTrial,
  StroopSessionConfig,
  StroopSessionResult,
} from '../types/stroop';
import { getAdaptiveConfig } from '../types/stroop';
import { randomChoice } from '../utils/random';
import { now, reactionTime, wait } from '../utils/timing';

const STORAGE_KEY = 'stroop_session_count';

function getSessionCount(): number {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

function incrementSessionCount(): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(getSessionCount() + 1));
  } catch { /* noop */ }
}

function generateTrials(config: StroopSessionConfig): StroopTrial[] {
  const { totalTrials, colors, congruentRatio } = config;
  const congruentCount = Math.round(totalTrials * congruentRatio);
  const incongruentCount = totalTrials - congruentCount;

  const types: boolean[] = [
    ...Array(congruentCount).fill(true),
    ...Array(incongruentCount).fill(false),
  ];

  // Shuffle with constraint: max 3 incongruent in a row
  let shuffled = shuffle(types);
  let attempts = 0;
  while (!isValidSequence(shuffled) && attempts < 100) {
    shuffled = shuffle(shuffled);
    attempts++;
  }

  return shuffled.map((isCongruent, i) => {
    const outerColor = randomChoice(colors);
    let innerColor: StroopColor;

    if (isCongruent) {
      innerColor = outerColor;
    } else {
      const otherColors = colors.filter(c => c !== outerColor);
      innerColor = randomChoice(otherColors);
    }

    return {
      trialIndex: i,
      isCongruent,
      outerColor,
      innerColor,
      responseColor: null,
      isCorrect: null,
      reactionTimeMs: null,
      isTimeout: false,
      stimulusOnsetTime: null,
    };
  });
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isValidSequence(types: boolean[]): boolean {
  let incongruentStreak = 0;
  for (const isCongruent of types) {
    if (!isCongruent) {
      incongruentStreak++;
      if (incongruentStreak > 3) return false;
    } else {
      incongruentStreak = 0;
    }
  }
  return true;
}

function filterOutliers(rts: number[]): number[] {
  return rts.filter(rt => rt >= 150 && rt <= 2000);
}

function avg(arr: number[]): number {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function createStroopStore() {
  let phase = $state<StroopPhase>('idle');
  let config = $state<StroopSessionConfig>(getAdaptiveConfig(0));
  let trials = $state<StroopTrial[]>([]);
  let currentTrialIndex = $state(0);
  let stimulusOnsetTime = $state<number | null>(null);
  let sessionResult = $state<StroopSessionResult | null>(null);
  let sessionStartedAt = $state(0);
  let abortController: AbortController | null = null;
  let _resolveResponse: (() => void) | null = null;

  const currentTrial = $derived(trials[currentTrialIndex] ?? null);
  const progress = $derived(
    config.totalTrials > 0 ? currentTrialIndex / config.totalTrials : 0
  );
  const isRunning = $derived(
    phase === 'instruction' || phase === 'isi' || phase === 'stimulus' || phase === 'feedback'
  );

  function computeResult(): StroopSessionResult {
    const correct = trials.filter(t => t.isCorrect === true);
    const incorrect = trials.filter(t => t.isCorrect === false && !t.isTimeout);
    const timeouts = trials.filter(t => t.isTimeout);

    const congruentTrials = trials.filter(t => t.isCongruent);
    const incongruentTrials = trials.filter(t => !t.isCongruent);

    const congruentCorrect = congruentTrials.filter(t => t.isCorrect === true);
    const incongruentCorrect = incongruentTrials.filter(t => t.isCorrect === true);

    const congruentRts = filterOutliers(congruentCorrect.map(t => t.reactionTimeMs!).filter(rt => rt > 0));
    const incongruentRts = filterOutliers(incongruentCorrect.map(t => t.reactionTimeMs!).filter(rt => rt > 0));

    const meanCongruent = avg(congruentRts);
    const meanIncongruent = avg(incongruentRts);

    return {
      trials: [...trials],
      totalTrials: trials.length,
      correctCount: correct.length,
      incorrectCount: incorrect.length,
      timeoutCount: timeouts.length,
      meanRtCongruent: Math.round(meanCongruent),
      meanRtIncongruent: Math.round(meanIncongruent),
      interferenceEffect: Math.round(meanIncongruent - meanCongruent),
      accuracyCongruent: congruentTrials.length > 0
        ? Math.round((congruentCorrect.length / congruentTrials.length) * 100)
        : 0,
      accuracyIncongruent: incongruentTrials.length > 0
        ? Math.round((incongruentCorrect.length / incongruentTrials.length) * 100)
        : 0,
      startedAt: sessionStartedAt,
      finishedAt: Date.now(),
    };
  }

  async function startSession(userConfig?: Partial<StroopSessionConfig>) {
    abortController = new AbortController();
    const sessionCount = getSessionCount();
    config = { ...getAdaptiveConfig(sessionCount), ...userConfig };
    trials = generateTrials(config);
    currentTrialIndex = 0;
    sessionResult = null;
    sessionStartedAt = Date.now();

    // Instruction phase
    phase = 'instruction';
  }

  async function skipInstruction() {
    if (phase !== 'instruction') return;
    await runTrials();
  }

  async function runTrials() {
    for (let i = 0; i < config.totalTrials; i++) {
      if (abortController?.signal.aborted) break;
      currentTrialIndex = i;
      await runTrial(i);
    }

    if (!abortController?.signal.aborted) {
      incrementSessionCount();
      sessionResult = computeResult();
      phase = 'finished';
    }
  }

  async function runTrial(index: number) {
    // ISI phase
    phase = 'isi';
    await wait(config.isiMs);
    if (abortController?.signal.aborted) return;

    // Stimulus phase
    phase = 'stimulus';
    const onset = now();
    stimulusOnsetTime = onset;
    trials[index].stimulusOnsetTime = onset;

    // Wait for response or timeout
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(() => {
        if (phase === 'stimulus') {
          trials[index].responseColor = null;
          trials[index].isCorrect = null;
          trials[index].reactionTimeMs = null;
          trials[index].isTimeout = true;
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
    await wait(600);
  }

  function respond(color: StroopColor | StroopTrapColor) {
    if (phase !== 'stimulus' || stimulusOnsetTime === null) return;

    const responseTime = now();
    const rt = reactionTime(stimulusOnsetTime, responseTime);
    const trial = trials[currentTrialIndex];

    trial.responseColor = color;
    trial.reactionTimeMs = rt;
    trial.isCorrect = color === trial.outerColor;
    trial.isTimeout = false;

    trials = [...trials];

    if (_resolveResponse) {
      _resolveResponse();
      _resolveResponse = null;
    }
  }

  function stop() {
    abortController?.abort();
    phase = 'idle';
    stimulusOnsetTime = null;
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
    get currentTrial() { return currentTrial; },
    get progress() { return progress; },
    get isRunning() { return isRunning; },
    get sessionResult() { return sessionResult; },
    startSession,
    skipInstruction,
    runTrials,
    respond,
    stop,
    reset,
  };
}

export const stroopStore = createStroopStore();
