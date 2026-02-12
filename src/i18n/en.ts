import type { Translations } from './ru';

export const en: Translations = {
  nav: {
    home: 'Home',
    statistics: 'Statistics',
    more: 'More',
  },
  home: {
    subtitle: 'Cognitive Laboratory',
    simonTitle: 'Simon Task',
    simonDesc: 'React to color, ignore position. 20 trials.',
  },
  simon: {
    title: 'Simon Task',
    ms: 'ms',
    missed: 'Missed',
    incorrect: 'Incorrect',
    hintLeft: '◀ GREEN',
    hintRight: 'RED ▶',
    instruction: 'Tap the side matching the color: green — left, red — right',
  },
  result: {
    title: 'Results',
    accuracy: 'accuracy',
    avgRt: 'Avg RT, ms',
    congruent: 'Congruent, ms',
    incongruent: 'Incongruent, ms',
    simonEffect: 'Simon Effect, ms',
    correct: 'correct',
    errors: 'errors',
    missed: 'missed',
    retry: 'Retry',
    close: 'Close',
  },
  breathing: {
    sectionTitle: 'Breathing Practices',
    inhale: 'Inhale',
    holdIn: 'Hold',
    exhale: 'Exhale',
    holdOut: 'Hold',
    rounds: 'rounds',
    completed: 'Practice Completed',
    roundsCompleted: 'rounds completed',
    done: 'Done',
    round: 'Round',
    roundOf: 'of',
    resume: 'Resume',
    pause: 'Pause',
    secInhale: 's inhale',
    secHold: 's hold',
    secExhale: 's exhale',
    practices: {
      'box-breathing': {
        name: 'Box Breathing',
        desc: 'Navy SEALs method. Balance your nervous system through even breathing.',
      },
      '4-7-8-breathing': {
        name: 'Relaxation 4-7-8',
        desc: 'Technique for falling asleep and deep relaxation.',
      },
    },
  },
  stats: {
    title: 'Statistics',
    subtitle: 'Your results will appear here soon',
    placeholder: 'Section in development',
  },
  more: {
    title: 'More',
    subtitle: 'Settings and additional features',
    placeholder: 'Section in development',
  },
};
