export type StroopColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange';
export type StroopTrapColor = 'pink' | 'teal';
export type StroopTrialType = 'congruent' | 'incongruent';
export type StroopPhase = 'idle' | 'instruction' | 'isi' | 'stimulus' | 'feedback' | 'finished';

export const STROOP_COLORS: Record<StroopColor, string> = {
  red: '#E53E3E',
  blue: '#3182CE',
  green: '#38A169',
  yellow: '#D69E2E',
  purple: '#805AD5',
  orange: '#DD6B20',
};

export const STROOP_TRAP_COLORS: Record<StroopTrapColor, string> = {
  pink: '#ED64A6',
  teal: '#319795',
};

export interface StroopTrial {
  trialIndex: number;
  isCongruent: boolean;
  outerColor: StroopColor;
  innerColor: StroopColor;
  responseColor: StroopColor | StroopTrapColor | null;
  isCorrect: boolean | null;
  reactionTimeMs: number | null;
  isTimeout: boolean;
  stimulusOnsetTime: number | null;
}

export interface StroopSessionConfig {
  totalTrials: number;
  colors: StroopColor[];
  showTrapButtons: boolean;
  isiMs: number;
  stimulusTimeoutMs: number;
  instructionDurationMs: number;
  congruentRatio: number;
}

export function getAdaptiveConfig(sessionCount: number): StroopSessionConfig {
  const base = {
    isiMs: 400,
    stimulusTimeoutMs: 2500,
    instructionDurationMs: 5000,
    congruentRatio: 0.3,
  };

  if (sessionCount < 10) {
    return {
      ...base,
      totalTrials: 16,
      colors: ['red', 'blue', 'green', 'yellow'],
      showTrapButtons: false,
    };
  }

  if (sessionCount < 25) {
    return {
      ...base,
      totalTrials: 20,
      colors: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'],
      showTrapButtons: false,
    };
  }

  return {
    ...base,
    totalTrials: 24,
    colors: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'],
    showTrapButtons: true,
  };
}

export interface StroopSessionResult {
  trials: StroopTrial[];
  totalTrials: number;
  correctCount: number;
  incorrectCount: number;
  timeoutCount: number;
  meanRtCongruent: number;
  meanRtIncongruent: number;
  interferenceEffect: number;
  accuracyCongruent: number;
  accuracyIncongruent: number;
  startedAt: number;
  finishedAt: number;
}
