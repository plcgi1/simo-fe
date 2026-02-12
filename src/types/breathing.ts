export type BreathingPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';
export type BreathingSessionPhase = 'idle' | 'active' | 'paused' | 'completed';

export interface BreathingSettings {
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
  rounds: number;
}

export interface BreathingPractice {
  slug: string;
  icon: string;
  sortBy: number;
  type: 'free' | 'premium';
  settings: BreathingSettings[];
  price: number;
}

export const BREATHING_PRACTICES: BreathingPractice[] = [
  {
    slug: 'box-breathing',
    icon: '📦',
    sortBy: 1,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 4, exhale: 4, holdOut: 4, rounds: 15 }],
    price: 0,
  },
  {
    slug: '4-7-8-breathing',
    icon: '🌙',
    sortBy: 2,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 7, exhale: 8, holdOut: 0, rounds: 4 }],
    price: 0,
  },
];
