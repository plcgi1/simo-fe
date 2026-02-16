export type AntisaccadePosition = 'LEFT' | 'RIGHT';
export type AntisaccadePhase = 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished';

export interface AntisaccadeTrial {
  trialNumber: number;
  stimulusPosition: AntisaccadePosition;      // Где вспыхнул стимул
  userResponse: AntisaccadePosition | null;   // Куда нажал пользователь
  isCorrect: boolean | null;                  // Правильно ли (противоположная сторона)
  reactionTimeMs: number | null;
  stimulusOnsetTime: number | null;
}

export interface AntisaccadeConfig {
  totalTrials: number;          // Настраивается с сервера
  fixationMinMs: number;
  fixationMaxMs: number;
  stimulusTimeoutMs: number;
  feedbackDurationMs: number;
}

export const DEFAULT_ANTISACCADE_CONFIG: AntisaccadeConfig = {
  totalTrials: 20,
  fixationMinMs: 500,
  fixationMaxMs: 1500,
  stimulusTimeoutMs: 2000,
  feedbackDurationMs: 800,
};

export interface AntisaccadeResult {
  trials: AntisaccadeTrial[];
  totalTrials: number;
  correctCount: number;
  incorrectCount: number;
  missedCount: number;
  averageRtMs: number;
  accuracyPercent: number;
  startedAt: number;
  finishedAt: number;
}
