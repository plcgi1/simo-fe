export type SimonColor = 'RED' | 'GREEN';
export type SimonPosition = 'LEFT' | 'RIGHT';
export type TrialType = 'congruent' | 'incongruent';
export type SimonPhase = 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished';

export interface SimonTrial {
  trialNumber: number;
  color: SimonColor;
  position: SimonPosition;
  trialType: TrialType;
  userResponse: SimonPosition | null;
  isCorrect: boolean | null;
  reactionTimeMs: number | null;
  stimulusOnsetTime: number | null;
}

export interface SimonSessionConfig {
  totalTrials: number;
  fixationMinMs: number;
  fixationMaxMs: number;
  stimulusTimeoutMs: number;
  feedbackDurationMs: number;
}

export const DEFAULT_SIMON_CONFIG: SimonSessionConfig = {
  totalTrials: 20,
  fixationMinMs: 500,
  fixationMaxMs: 1500,
  stimulusTimeoutMs: 2000,
  feedbackDurationMs: 800,
};

export interface SimonSessionResult {
  trials: SimonTrial[];
  totalTrials: number;
  correctCount: number;
  incorrectCount: number;
  missedCount: number;
  averageRtMs: number;
  congruentAvgRtMs: number;
  incongruentAvgRtMs: number;
  simonEffectMs: number;
  accuracyPercent: number;
  startedAt: number;
  finishedAt: number;
}
