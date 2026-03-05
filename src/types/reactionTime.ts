export type ReactionTimePhase = 'idle' | 'waiting' | 'ready' | 'tooEarly' | 'result' | 'finished';

export interface ReactionTimeTrial {
  trialNumber: number;
  reactionTimeMs: number | null;
  isFalseStart: boolean;
  waitDurationMs: number;
}

export interface ReactionTimeConfig {
  totalTrials: number;
  minWaitMs: number;
  maxWaitMs: number;
  resultDisplayMs: number;
  tooEarlyDisplayMs: number;
}

export const DEFAULT_RT_CONFIG: ReactionTimeConfig = {
  totalTrials: 5,
  minWaitMs: 1500,
  maxWaitMs: 4000,
  resultDisplayMs: 1200,
  tooEarlyDisplayMs: 800,
};

export interface ReactionTimeSessionResult {
  trials: ReactionTimeTrial[];
  totalTrials: number;
  averageRtMs: number;
  bestRtMs: number;
  worstRtMs: number;
  falseStarts: number;
  startedAt: number;
  finishedAt: number;
}
