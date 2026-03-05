import type { ReactionTimePhase, ReactionTimeTrial, ReactionTimeConfig, ReactionTimeSessionResult } from '../types/reactionTime';
import { DEFAULT_RT_CONFIG } from '../types/reactionTime';
import { randomRange } from '../utils/random';
import { now, reactionTime, wait } from '../utils/timing';

function createReactionTimeStore() {
  let phase = $state<ReactionTimePhase>('idle');
  let config = $state<ReactionTimeConfig>({ ...DEFAULT_RT_CONFIG });
  let trials = $state<ReactionTimeTrial[]>([]);
  let currentTrialIndex = $state(0);
  let currentTrialRt = $state<number | null>(null);
  let sessionResult = $state<ReactionTimeSessionResult | null>(null);
  let sessionStartedAt = $state(0);
  let abortController: AbortController | null = null;
  let readyOnsetTime: number | null = null;
  let _resolveResponse: ((tapped: boolean) => void) | null = null;

  const progress = $derived(
    config.totalTrials > 0 ? currentTrialIndex / config.totalTrials : 0
  );
  const isRunning = $derived(
    phase === 'waiting' || phase === 'ready' || phase === 'tooEarly' || phase === 'result'
  );

  function computeResult(): ReactionTimeSessionResult {
    const validTrials = trials.filter(t => !t.isFalseStart && t.reactionTimeMs !== null);
    const rts = validTrials.map(t => t.reactionTimeMs!);
    const avg = rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
    const best = rts.length > 0 ? Math.round(Math.min(...rts)) : 0;
    const worst = rts.length > 0 ? Math.round(Math.max(...rts)) : 0;
    const falseStarts = trials.filter(t => t.isFalseStart).length;

    return {
      trials: [...trials],
      totalTrials: trials.length,
      averageRtMs: avg,
      bestRtMs: best,
      worstRtMs: worst,
      falseStarts,
      startedAt: sessionStartedAt,
      finishedAt: Date.now(),
    };
  }

  async function startSession(customConfig?: Partial<ReactionTimeConfig>) {
    if (customConfig) {
      config = { ...DEFAULT_RT_CONFIG, ...customConfig };
    } else {
      config = { ...DEFAULT_RT_CONFIG };
    }

    abortController = new AbortController();
    trials = [];
    currentTrialIndex = 0;
    currentTrialRt = null;
    sessionResult = null;
    sessionStartedAt = Date.now();

    let validTrials = 0;
    while (validTrials < config.totalTrials) {
      if (abortController.signal.aborted) break;
      currentTrialIndex = validTrials;
      const result = await runTrial(validTrials);
      if (abortController.signal.aborted) break;

      if (result === 'falseStart') {
        // Don't count, retry
        continue;
      }
      validTrials++;
    }

    if (!abortController.signal.aborted) {
      sessionResult = computeResult();
      phase = 'finished';
    }
  }

  async function runTrial(index: number): Promise<'ok' | 'falseStart'> {
    // Waiting phase (red circle)
    phase = 'waiting';
    currentTrialRt = null;
    readyOnsetTime = null;

    const waitDuration = randomRange(config.minWaitMs, config.maxWaitMs);

    // Wait, but allow early tap detection
    const earlyTap = await Promise.race([
      wait(waitDuration).then(() => false),
      new Promise<boolean>((resolve) => {
        _resolveResponse = resolve;
      }),
    ]);

    if (abortController?.signal.aborted) return 'ok';

    if (earlyTap) {
      // False start
      const trial: ReactionTimeTrial = {
        trialNumber: index + 1,
        reactionTimeMs: null,
        isFalseStart: true,
        waitDurationMs: waitDuration,
      };
      trials = [...trials, trial];

      phase = 'tooEarly';
      _resolveResponse = null;
      await wait(config.tooEarlyDisplayMs);
      return 'falseStart';
    }

    _resolveResponse = null;

    if (abortController?.signal.aborted) return 'ok';

    // Ready phase (green circle)
    phase = 'ready';
    const onset = now();
    readyOnsetTime = onset;

    // Wait for tap or timeout (10s safety)
    const tapped = await new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 10000);
      _resolveResponse = (t: boolean) => {
        clearTimeout(timeout);
        resolve(t);
      };
    });

    if (abortController?.signal.aborted) return 'ok';

    const trial: ReactionTimeTrial = {
      trialNumber: index + 1,
      reactionTimeMs: currentTrialRt,
      isFalseStart: false,
      waitDurationMs: waitDuration,
    };
    trials = [...trials, trial];

    // Result phase
    phase = 'result';
    await wait(config.resultDisplayMs);

    return 'ok';
  }

  function tap() {
    if (phase === 'waiting') {
      // False start
      if (_resolveResponse) {
        _resolveResponse(true);
        _resolveResponse = null;
      }
    } else if (phase === 'ready' && readyOnsetTime !== null) {
      const responseTime = now();
      const rt = reactionTime(readyOnsetTime, responseTime);
      currentTrialRt = Math.round(rt);
      readyOnsetTime = null;

      if (_resolveResponse) {
        _resolveResponse(true);
        _resolveResponse = null;
      }
    }
  }

  function stop() {
    abortController?.abort();
    phase = 'idle';
    readyOnsetTime = null;
    _resolveResponse = null;
  }

  function reset() {
    stop();
    trials = [];
    currentTrialIndex = 0;
    currentTrialRt = null;
    sessionResult = null;
  }

  return {
    get phase() { return phase; },
    get config() { return config; },
    get trials() { return trials; },
    get currentTrialIndex() { return currentTrialIndex; },
    get currentTrialRt() { return currentTrialRt; },
    get progress() { return progress; },
    get isRunning() { return isRunning; },
    get sessionResult() { return sessionResult; },
    startSession,
    tap,
    stop,
    reset,
  };
}

export const reactionTimeStore = createReactionTimeStore();
