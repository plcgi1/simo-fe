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
  description?: string;
}

export const BREATHING_PRACTICES: BreathingPractice[] = [
  {
    slug: 'box-breathing',
    icon: '📦',
    sortBy: 1,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 4, exhale: 4, holdOut: 4, rounds: 20 }],
    price: 0,
  },
  {
    slug: '4-7-8-breathing',
    icon: '🌙',
    sortBy: 2,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 7, exhale: 8, holdOut: 0, rounds: 15 }],
    price: 0,
  },
  {
    slug: "lion",
    icon: "🦁",
    sortBy: 3,
    description:'Техника "Симхасана" из Хатха-йоги. Используется для снятия напряжения в лицевых мышцах, горле и груди, а также для стимуляции миндалевидного тела, что помогает снизить агрессию и страх.',
      type: 'free',
      settings: [
        { inhale: 5, holdIn: 2, exhale: 2, holdOut: 0, rounds: 30 },
      ],     
      price: 0, 
    },
    {
      slug: "ladder-to-calm",
      // name: "Лестница спокойствия",
      icon: "🪜",
      sortBy: 8,
      // description:
      //   'КПТ-техника для мягкого вывода из состояния высокой тревоги. Мы постепенно удлиняем выдох с каждым новым этапом, "обманывая" мозг и замедляя пульс без стресса.',
      type: "free",
      settings: [
        { inhale: 3, holdIn: 0, exhale: 3, holdOut: 0, rounds: 4 }, // Уровень 1: Равный ритм
        { inhale: 3, holdIn: 0, exhale: 5, holdOut: 0, rounds: 4 }, // Уровень 2: Удлинение
        { inhale: 3, holdIn: 0, exhale: 7, holdOut: 0, rounds: 4 }, // Уровень 3: Глубокий транс
      ],
      price: 0,
    },
  {
    slug: 'coherent-breathing',
    icon: '💎',
    sortBy: 4,
    type: 'free',
    settings: [{ inhale: 5, holdIn: 0, exhale: 6, holdOut: 0, rounds: 1 }],
    price: 0,
  },
  {
    slug: 'relaxing-4-6',
    icon: '🍃',
    sortBy: 5,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 0, exhale: 6, holdOut: 0, rounds: 1 }],
    price: 0,
  },
  {
    slug: 'cyclic-sighing',
    icon: '🌊',
    sortBy: 6,
    type: 'free',
    settings: [{ inhale: 4, holdIn: 0, exhale: 8, holdOut: 0, rounds: 1 }],
    price: 0,
  },
];

export function findBreathingPractice(slug: string): BreathingPractice | undefined {
  return BREATHING_PRACTICES.find(p => p.slug === slug);
}
