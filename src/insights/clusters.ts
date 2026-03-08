export interface InsightCluster {
  id: string;
  short: { ru: string; en: string };
  long: { ru: string; en: string };
}

export const CLUSTERS: Record<string, InsightCluster> = {
  first: {
    id: 'first',
    short: {
      ru: 'Первый замер -- точка отсчёта',
      en: 'First measurement -- your baseline',
    },
    long: {
      ru: 'Средняя реакция человека -- около 250мс. Это время, за которое сигнал проходит путь: сетчатка - зрительная кора - моторная кора - палец. Теперь у вас есть базовый показатель для отслеживания прогресса.',
      en: 'Average human reaction time is about 250ms. That is how long the signal travels: retina - visual cortex - motor cortex - finger. Now you have a baseline to track your progress.',
    },
  },
  overloaded: {
    id: 'overloaded',
    short: {
      ru: 'Похоже на перегрузку нервной системы',
      en: 'Looks like nervous system overload',
    },
    long: {
      ru: 'Замедление на {diff}мс, {falseStarts} фальстартов и среднее {avgRt}мс -- паттерн симпатической перегрузки. Мозг \"торопится и тормозит\" одновременно. Когерентное дыхание (вдох 5с -- выдох 5с) перед тестом снизит кортизол и стабилизирует реакцию.',
      en: 'Slower by {diff}ms, {falseStarts} false starts and {avgRt}ms average -- a sympathetic overload pattern. The brain is "rushing and braking" at once. Coherent breathing (5s in -- 5s out) before testing lowers cortisol and stabilizes reaction.',
    },
  },
  fatigued: {
    id: 'fatigued',
    short: {
      ru: 'Признаки усталости',
      en: 'Signs of fatigue',
    },
    long: {
      ru: 'Реакция замедлилась на {diff}мс без роста импульсивности -- типичный признак утомления. Нейротрансмиттерам нужен отдых для восстановления скорости передачи сигнала. Сон и короткие перерывы -- лучшее лекарство.',
      en: 'Reaction slowed by {diff}ms without increased impulsivity -- a typical sign of fatigue. Neurotransmitters need rest to restore signal speed. Sleep and short breaks are the best remedy.',
    },
  },
  impulsive: {
    id: 'impulsive',
    short: {
      ru: 'Быстро, но импульсивно',
      en: 'Fast but impulsive',
    },
    long: {
      ru: '{falseStarts} фальстартов при среднем {avgRt}мс -- высокий тонус нервной системы без контроля. Префронтальная кора не успевает тормозить моторную. Дыхательные практики с удлинённым выдохом тренируют тормозной контроль.',
      en: '{falseStarts} false starts with {avgRt}ms average -- high nervous system tone without control. The prefrontal cortex cannot brake the motor cortex in time. Breathing with extended exhale trains inhibitory control.',
    },
  },
  improving: {
    id: 'improving',
    short: {
      ru: 'Нейронный путь укрепляется',
      en: 'Neural pathway is strengthening',
    },
    long: {
      ru: 'На {absDiff}мс быстрее прошлого раза. Повторение укрепляет миелиновую оболочку аксонов -- сигнал проходит быстрее. Закон Хебба: нейроны, которые работают вместе, связываются сильнее.',
      en: '{absDiff}ms faster than last time. Repetition strengthens the myelin sheath around axons -- signals travel faster. Hebb\'s law: neurons that fire together, wire together.',
    },
  },
  fast_unstable: {
    id: 'fast_unstable',
    short: {
      ru: 'На грани -- скорость есть, стабильности нет',
      en: 'On the edge -- speed without stability',
    },
    long: {
      ru: 'Среднее {avgRt}мс -- быстро, но разброс {variance}мс говорит о нестабильности. Вариабельность реакции важнее средней: стабильный результат = надёжная нервная система. Регулярность тренировок снизит разброс.',
      en: 'Average {avgRt}ms -- fast, but {variance}ms spread shows instability. Reaction variability matters more than the average: stable results = reliable nervous system. Regular training will reduce the spread.',
    },
  },
  elite: {
    id: 'elite',
    short: {
      ru: 'Уровень профессионального спортсмена',
      en: 'Professional athlete level',
    },
    long: {
      ru: 'Среднее ниже 200мс -- это предел скорости ацетилхолиновой нейротрансмиссии. У пилотов-истребителей и киберспортсменов схожие показатели. Ваша нервная система работает на максимуме.',
      en: 'Average below 200ms -- this is near the limit of acetylcholine neurotransmission speed. Fighter pilots and esports pros show similar results. Your nervous system is performing at its peak.',
    },
  },
  slow: {
    id: 'slow',
    short: {
      ru: 'Нервная система в режиме экономии',
      en: 'Nervous system in energy-saving mode',
    },
    long: {
      ru: 'Среднее {avgRt}мс -- выше нормы. Возможные причины: недосып, стресс или низкий уровень активации. Недосып замедляет реакцию сильнее лёгкого опьянения. Попробуйте 2-3 разминочных попытки перед основным тестом.',
      en: 'Average {avgRt}ms -- above normal. Possible causes: lack of sleep, stress, or low arousal level. Sleep deprivation slows reaction more than mild intoxication. Try 2-3 warm-up attempts before the main test.',
    },
  },
  solid: {
    id: 'solid',
    short: {
      ru: 'Стабильная нервная система',
      en: 'Stable nervous system',
    },
    long: {
      ru: 'Разброс всего {variance}мс -- стабильность реакции говорит о хорошем тонусе вегетативной нервной системы и качественном сне. Это важнее абсолютной скорости.',
      en: 'Only {variance}ms spread -- reaction stability indicates good autonomic nervous system tone and quality sleep. This matters more than absolute speed.',
    },
  },
};

export const NEUTRAL_FACTS: Array<{ id: string; short: { ru: string; en: string }; long: { ru: string; en: string } }> = [
  {
    id: 'fact_path',
    short: {
      ru: 'Путь сигнала -- четверть секунды',
      en: 'Signal path -- a quarter of a second',
    },
    long: {
      ru: 'Простая реакция -- это скорость пути: сетчатка - зрительная кора - моторная кора - палец. Около 250мс, и большая часть уходит на обработку в мозге, а не на движение.',
      en: 'Simple reaction is the speed of the path: retina - visual cortex - motor cortex - finger. About 250ms, and most of it is brain processing, not movement.',
    },
  },
  {
    id: 'fact_variability',
    short: {
      ru: 'Стабильность важнее скорости',
      en: 'Stability matters more than speed',
    },
    long: {
      ru: 'Вариабельность реакции -- более надёжный показатель здоровья нервной системы, чем среднее время. Низкий разброс = хорошая саморегуляция.',
      en: 'Reaction variability is a more reliable indicator of nervous system health than average time. Low spread = good self-regulation.',
    },
  },
  {
    id: 'fact_pilots',
    short: {
      ru: 'Реакция тренируется',
      en: 'Reaction time is trainable',
    },
    long: {
      ru: 'У пилотов-истребителей среднее ~200мс. Исследования показывают ~15% улучшение за 4 недели регулярных тренировок. Нейропластичность работает в любом возрасте.',
      en: 'Fighter pilots average ~200ms. Studies show ~15% improvement over 4 weeks of regular training. Neuroplasticity works at any age.',
    },
  },
  {
    id: 'fact_caffeine',
    short: {
      ru: 'Кофеин ускоряет на ~10мс',
      en: 'Caffeine speeds you up by ~10ms',
    },
    long: {
      ru: 'Кофеин блокирует аденозиновые рецепторы, не давая мозгу замедляться. Эффект -- примерно 10мс к скорости реакции. Но толерантность развивается за 1-2 недели.',
      en: 'Caffeine blocks adenosine receptors, preventing the brain from slowing down. The effect is about 10ms faster reaction. But tolerance develops in 1-2 weeks.',
    },
  },
  {
    id: 'fact_sleep',
    short: {
      ru: 'Недосып хуже алкоголя',
      en: 'Sleep deprivation is worse than alcohol',
    },
    long: {
      ru: 'Недосып замедляет реакцию сильнее, чем лёгкое опьянение. 17 часов без сна = 0.05% алкоголя в крови по влиянию на когнитивные функции.',
      en: 'Sleep deprivation slows reaction more than mild intoxication. 17 hours without sleep equals 0.05% blood alcohol level in cognitive impact.',
    },
  },
  {
    id: 'fact_sound',
    short: {
      ru: 'Звук быстрее зрения',
      en: 'Sound is faster than sight',
    },
    long: {
      ru: 'Реакция на звук быстрее визуальной на ~40мс -- слуховой путь до моторной коры короче. Поэтому стартовый пистолет эффективнее световой сигнализации.',
      en: 'Auditory reaction is ~40ms faster than visual -- the auditory pathway to motor cortex is shorter. That is why a starting gun is more effective than a light signal.',
    },
  },
  {
    id: 'fact_aging',
    short: {
      ru: 'Возраст можно компенсировать',
      en: 'Age can be compensated',
    },
    long: {
      ru: 'Время реакции ухудшается на ~1мс в год после 24 лет из-за естественной демиелинизации. Но регулярная тренировка полностью компенсирует это снижение.',
      en: 'Reaction time worsens by ~1ms per year after age 24 due to natural demyelination. But regular training fully compensates for this decline.',
    },
  },
  {
    id: 'fact_falsestarts',
    short: {
      ru: 'Фальстарт -- не ошибка',
      en: 'False start is not a mistake',
    },
    long: {
      ru: 'Фальстарт -- признак высокого тонуса нервной системы. Мозг \"готов на старт\" ещё до сигнала. Импульсивность снижается с практикой -- префронтальная кора учится тормозить.',
      en: 'A false start indicates high nervous system tone. The brain is "ready to go" before the signal. Impulsivity decreases with practice as the prefrontal cortex learns to inhibit.',
    },
  },
  {
    id: 'fact_warmup',
    short: {
      ru: 'Разминка прогревает нейронный путь',
      en: 'Warm-up primes the neural pathway',
    },
    long: {
      ru: '2-3 пробные попытки перед тестом улучшают результат на 5-10%. Это \"прогрев\" синаптических связей -- нейромедиаторы уже в везикулах, готовы к выбросу.',
      en: '2-3 practice attempts before a test improve results by 5-10%. This "warms up" synaptic connections -- neurotransmitters are already in vesicles, ready for release.',
    },
  },
  {
    id: 'fact_stress',
    short: {
      ru: 'Стресс -- палка о двух концах',
      en: 'Stress is a double-edged sword',
    },
    long: {
      ru: 'Умеренный стресс ускоряет простую реакцию за счёт адреналина. Но сильный стресс вызывает туннельное зрение и замедляет сложные реакции. Дыхание помогает найти оптимальный уровень активации.',
      en: 'Moderate stress speeds up simple reaction via adrenaline. But severe stress causes tunnel vision and slows complex reactions. Breathing helps find the optimal arousal level.',
    },
  },
];
