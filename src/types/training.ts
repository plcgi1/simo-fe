import type { BreathingPractice } from './breathing';

export type PracticeType = 'breathing' | 'text' | 'timer';

export interface TrainingPractice {
  type: PracticeType;
  breathingSlug?: string;
  settingsIndex?: number;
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
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: '4-7-8-breathing', settingsIndex: 0 },
    ],
  },
];
