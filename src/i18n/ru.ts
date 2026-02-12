export const ru = {
  nav: {
    home: 'Главная',
    statistics: 'Статистика',
    more: 'Ещё',
  },
  home: {
    subtitle: 'Когнитивная лаборатория',
    simonTitle: 'Тест Симона',
    simonDesc: 'Реагируй на цвет, игнорируй позицию. 20 проб.',
  },
  simon: {
    title: 'Тест Симона',
    ms: 'мс',
    missed: 'Пропущено',
    incorrect: 'Неверно',
    hintLeft: '◀ GREEN',
    hintRight: 'RED ▶',
    instruction: 'Нажми сторону по цвету: зелёный — влево, красный — вправо',
  },
  result: {
    title: 'Результаты',
    accuracy: 'точность',
    avgRt: 'Среднее RT, мс',
    congruent: 'Конгруэнтное, мс',
    incongruent: 'Инконгруэнтное, мс',
    simonEffect: 'Эффект Симона, мс',
    correct: 'верно',
    errors: 'ошибок',
    missed: 'пропущено',
    retry: 'Повторить',
    close: 'Закрыть',
  },
  breathing: {
    sectionTitle: 'Дыхательные практики',
    inhale: 'Вдох',
    holdIn: 'Задержка',
    exhale: 'Выдох',
    holdOut: 'Задержка',
    rounds: 'раундов',
    completed: 'Практика завершена',
    roundsCompleted: 'раундов выполнено',
    done: 'Готово',
    round: 'Раунд',
    roundOf: 'из',
    resume: 'Продолжить',
    pause: 'Пауза',
    secInhale: 'с вдох',
    secHold: 'с задержка',
    secExhale: 'с выдох',
    practices: {
      'box-breathing': {
        name: 'Квадрат',
        desc: 'Метод Navy SEALs. Балансировка нервной системы через равномерное дыхание.',
      },
      '4-7-8-breathing': {
        name: 'Расслабление 4-7-8',
        desc: 'Техника для засыпания и глубокого расслабления.',
      },
    } as Record<string, { name: string; desc: string }>,
  },
  stats: {
    title: 'Статистика',
    subtitle: 'Скоро здесь появятся ваши результаты',
    placeholder: 'Раздел в разработке',
  },
  more: {
    title: 'Ещё',
    subtitle: 'Настройки и дополнительные функции',
    placeholder: 'Раздел в разработке',
  },
};

export type Translations = typeof ru;
