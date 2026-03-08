import type { BreathingPractice } from './breathing';
import type { AntisaccadeConfig } from './antisaccade';
import type { StroopSessionConfig } from './stroop';

export type PracticeType = 'breathing' | 'antisaccade' | 'simon' | 'reactionTime' | 'timerDivider' | 'stroop' | 'text' | 'textImages';

export interface TrainingPractice {
  type: PracticeType;
  slug?: string;
  breathingSlug?: string;
  settingsIndex?: number;
  antisaccadeConfig?: Partial<AntisaccadeConfig>;
  stroopConfig?: Partial<StroopSessionConfig>;
  seconds?: number;
  name?: { i18n: { en: string; ru: string } };
  description?: { i18n: { en: string; ru: string } };
  settings?: any;
  icon?: string;
}

export interface Training {
  id?: string;
  slug: string;
  icon?: string;
  sortBy: number;
  type: 'free' | 'premium';
  name?: { i18n: { en: string; ru: string } };
  description?: { i18n: { en: string; ru: string } };
  practices: TrainingPractice[];
}

export function getBreathingPractice(slug: string, practices: BreathingPractice[]): BreathingPractice | undefined {
  return practices.find(p => p.slug === slug);
}

export function getTrainingEstimatedSeconds(training: Training, practices: BreathingPractice[]): number {
  let total = 0;
  for (const tp of training.practices) {
    if (tp.type === 'breathing') {
      const slug = tp.slug || tp.breathingSlug;
      if (slug) {
        const bp = getBreathingPractice(slug, practices);
        if (bp) {
          const s = bp.settings[tp.settingsIndex ?? 0];
          if (s) {
            total += (s.inhale + s.holdIn + s.exhale + s.holdOut) * s.rounds;
          }
        }
      } else if (tp.settings) {
        const s = tp.settings[tp.settingsIndex ?? 0];
        if (s) {
          total += (s.inhale + s.holdIn + s.exhale + s.holdOut) * s.rounds;
        }
      }
    } else if (tp.type === 'antisaccade') {
      const totalTrials = tp.antisaccadeConfig?.totalTrials ?? 20;
      total += totalTrials * 2.3;
    } else if (tp.type === 'simon') {
      const simonTrials = tp.antisaccadeConfig?.totalTrials ?? 20;
      total += simonTrials * 2.3;
    } else if (tp.type === 'stroop') {
      const stroopTrials = tp.stroopConfig?.totalTrials ?? 20;
      total += stroopTrials * 3.5;
    } else if (tp.type === 'reactionTime') {
      // ~4s avg wait + tap per trial
      const rtTrials = 5;
      total += rtTrials * 4;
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
      { type: 'breathing', breathingSlug: 'ladder-to-calm', settingsIndex: 0 },
      { type: 'antisaccade', antisaccadeConfig: { totalTrials: 20 } },
      { type: 'simon' },
    ],
  },  
];
