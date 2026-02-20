import type { BreathingPractice } from './breathing';
import type { AntisaccadeConfig } from './antisaccade';

export type PracticeType = 'breathing' | 'antisaccade' | 'simon' | 'timerDivider' | 'text' | 'textImages';

export interface TrainingPractice {
  type: PracticeType;
  breathingSlug?: string;
  settingsIndex?: number;
  antisaccadeConfig?: Partial<AntisaccadeConfig>;
  seconds?: number; // для timerDivider, default 5
}

export interface Training {
  slug: string;
  icon: string;
  sortBy: number;
  type: 'free' | 'premium';
  practices: TrainingPractice[];
}

export function getBreathingPractice(slug: string, practices: BreathingPractice[]): BreathingPractice | undefined {
  return practices.find(p => p.slug === slug);
}

export function getTrainingEstimatedSeconds(training: Training, practices: BreathingPractice[]): number {
  let total = 0;
  for (const tp of training.practices) {
    if (tp.type === 'breathing' && tp.breathingSlug) {
      const bp = getBreathingPractice(tp.breathingSlug, practices);
      if (bp) {
        const s = bp.settings[tp.settingsIndex ?? 0];
        total += (s.inhale + s.holdIn + s.exhale + s.holdOut) * s.rounds;
      }
    } else if (tp.type === 'antisaccade') {
      // Среднее время на одну пробу: fixation (1s) + response (~0.5s) + feedback (0.8s) = ~2.3s
      const totalTrials = tp.antisaccadeConfig?.totalTrials ?? 20;
      total += totalTrials * 2.3;
    } else if (tp.type === 'simon') {
      // 20 проб × ~2.3s
      total += 20 * 2.3;
    }
  }
  return total;
}

export const TRAININGS: Training[] = [
  {
    slug: 'morning-calm',
    icon: '🌅',
    sortBy: 1,
    type: 'free',
    practices: [
      { type: 'simon' },
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: '4-7-8-breathing', settingsIndex: 0 },
      { type: 'simon' },
    ],
  },
  {
    slug: 'morning-focus',
    icon: '☀️',
    sortBy: 2,
    type: 'free',
    practices: [
      { type: 'simon' },
      { type: 'breathing', breathingSlug: 'wim-hof-breathing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: 'coherent-breathing', settingsIndex: 0 },
      { type: 'simon' },
    ],
  },
  {
    slug: 'evening-recovery',
    icon: '🌙',
    sortBy: 3,
    type: 'free',
    practices: [
      { type: 'simon' },
      { type: 'breathing', breathingSlug: 'relaxing-4-6', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: 'cyclic-sighing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: '4-7-8-breathing', settingsIndex: 0 },
      { type: 'simon' },
    ],
  },
  {
    slug: 'cognitive-control',
    icon: '🎯',
    sortBy: 4,
    type: 'free',
    practices: [
      { type: 'simon' },
      { type: 'antisaccade', antisaccadeConfig: { totalTrials: 20 } },
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'antisaccade', antisaccadeConfig: { totalTrials: 20 } },
      { type: 'simon' },
    ],
  },
  {
    slug: 'cognitive-control-2',
    icon: '🎯',
    sortBy: 4,
    type: 'free',
    practices: [
      { type: 'simon' },
      { type: 'breathing', breathingSlug: 'ladder-to-calm', settingsIndex: 0 },
      { type: 'simon' },
    ],
  }
];
