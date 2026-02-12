# Simo Frontend

Фронтенд когнитивной лаборатории Simo — Telegram Web App для тестирования когнитивных способностей (тест Симона) и дыхательных практик. Билингвальное приложение (RU/EN), mobile-first, тёмная тема.

## Стек технологий

| Технология | Версия | Назначение |
|-----------|--------|-----------|
| **Svelte 5** | ^5.45 | UI-фреймворк (SPA, НЕ SvelteKit) |
| **Vite** | ^7.3 | Сборщик и dev-сервер |
| **TypeScript** | ^5.9 | Типизация (через JSDoc/jsconfig) |

**Важно:** Проект НЕ использует SvelteKit, Skeleton UI и Tailwind CSS. Стилизация — scoped CSS в компонентах + глобальные переменные в `app.css`.

## Команды

```bash
npm run dev       # Dev-сервер на порту 5173
npm run build     # Продакшн-сборка в dist/
npm run preview   # Просмотр продакшн-сборки
```

## Структура проекта

```
src/
├── main.js                          # Точка входа, монтирование App
├── App.svelte                       # Корневой компонент, управление табами
├── app.css                          # Глобальные стили, CSS-переменные, тёмная тема
├── components/
│   ├── BottomNavigation.svelte      # Нижняя навигация (home/statistics/more)
│   ├── home/
│   │   ├── HomeScreen.svelte        # Главный экран, роутинг между фичами
│   │   ├── SimonTask.svelte         # Полноэкранный интерфейс теста Симона
│   │   ├── SimonStimulus.svelte     # Цветной круг-стимул (RED/GREEN, LEFT/RIGHT)
│   │   ├── SimonResult.svelte       # Модальное окно результатов с SVG-прогрессом
│   │   ├── BreathingLauncher.svelte # Карточки дыхательных практик
│   │   └── BreathingTimer.svelte    # Полноэкранный таймер дыхания с SVG-кругом
│   ├── statistics/
│   │   └── StatisticsScreen.svelte  # Заглушка (в разработке)
│   └── more/
│       └── MoreScreen.svelte        # Заглушка (в разработке)
├── stores/
│   ├── simonTaskStore.svelte.ts     # Стейт-машина теста Симона
│   ├── breathingStore.svelte.ts     # Состояние дыхательной практики
│   └── localeStore.svelte.ts        # Язык интерфейса (ru/en)
├── types/
│   ├── common.ts                    # TabId
│   ├── simon.ts                     # Типы и конфиг теста Симона
│   └── breathing.ts                 # Типы и данные дыхательных практик
├── utils/
│   ├── random.ts                    # randomRange(), randomChoice()
│   └── timing.ts                    # now(), reactionTime(), wait()
├── i18n/
│   ├── ru.ts                        # Русские переводы (базовый тип)
│   └── en.ts                        # Английские переводы
├── lib/                             # Пусто (для будущих утилит)
└── assets/                          # Пусто (для будущих ассетов)
```

## Архитектура

### Навигация

SPA с табовой навигацией. Активный таб хранится в `App.svelte` через `$state`. Три таба:
- `home` — Главный экран (тест + практики)
- `statistics` — Статистика (заглушка)
- `more` — Настройки (заглушка)

### Компонентная иерархия

```
App.svelte
├── BottomNavigation.svelte
├── HomeScreen.svelte
│   ├── SimonTask.svelte          # Показывается во время теста
│   │   └── SimonStimulus.svelte
│   ├── SimonResult.svelte        # Показывается после завершения теста
│   ├── BreathingLauncher.svelte  # Список практик на главном экране
│   └── BreathingTimer.svelte     # Показывается во время дыхательной практики
├── StatisticsScreen.svelte
└── MoreScreen.svelte
```

`HomeScreen` — контроллер, переключающий между состояниями:
- По умолчанию: заголовок + карточка теста Симона + BreathingLauncher
- Тест запущен (`simonTask.isRunning`): SimonTask
- Тест завершён (`simonTask.phase === 'finished'`): SimonResult
- Дыхание активно (`breathing.sessionPhase !== 'idle'`): BreathingTimer

### Стейт-менеджмент (Svelte 5 Runes)

Все сторы используют паттерн фабричной функции с `$state` и `$derived`. Возвращают объект с геттерами для инкапсуляции.

#### simonTaskStore

```typescript
// Состояние
phase: SimonPhase           // 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished'
config: SimonSessionConfig  // Параметры сессии (20 проб, тайминги)
trials: SimonTrial[]        // Массив всех проб
currentTrialIndex: number
currentColor: SimonColor | null
currentPosition: SimonPosition | null
sessionResult: SimonSessionResult | null

// Вычисляемое
currentTrial: SimonTrial | null
progress: number            // 0-1
isRunning: boolean           // true при fixation/stimulus/feedback

// Методы
startSession(): Promise<void>  // Запуск сессии, цикл проб
respond(side: SimonPosition)   // Ответ пользователя
stop()                         // Прерывание сессии
reset()                        // Сброс состояния
```

**Жизненный цикл теста:**
```
idle → startSession() → [fixation → stimulus → feedback] × N → finished → reset()
```

#### breathingStore

```typescript
// Состояние
sessionPhase: BreathingSessionPhase  // 'idle' | 'active' | 'paused' | 'completed'
currentPractice: BreathingPractice | null
currentPhase: BreathingPhase         // 'inhale' | 'holdIn' | 'exhale' | 'holdOut'
currentRound: number
phaseTimeRemaining: number
phaseTotalTime: number

// Методы
start(practice, settingsIndex)
pause() / resume()
complete() / reset()
```

**Жизненный цикл дыхания:**
```
idle → start() → active → [inhale → holdIn → exhale → holdOut] × rounds → completed → reset()
                    ↕
                 pause() / resume()
```

Тик: `setInterval` 100мс, декремент `phaseTimeRemaining`.

#### localeStore

```typescript
locale: 'en' | 'ru'        // Текущий язык
t: Translations             // Объект переводов ($derived)
setLocale(newLocale)         // Смена языка
```

### Типы

#### simon.ts
```typescript
type SimonColor = 'RED' | 'GREEN'
type SimonPosition = 'LEFT' | 'RIGHT'
type TrialType = 'congruent' | 'incongruent'
type SimonPhase = 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished'

interface SimonTrial {
  trialNumber, color, position, trialType,
  userResponse: SimonPosition | null,
  isCorrect: boolean | null,
  reactionTimeMs: number | null,
  stimulusOnsetTime: number | null
}

interface SimonSessionConfig {
  totalTrials: 20,
  fixationMinMs: 500, fixationMaxMs: 1500,
  stimulusTimeoutMs: 2000,
  feedbackDurationMs: 800
}

interface SimonSessionResult {
  trials, totalTrials,
  correctCount, incorrectCount, missedCount,
  averageRtMs, congruentAvgRtMs, incongruentAvgRtMs,
  simonEffectMs,  // incongruentAvgRt - congruentAvgRt
  accuracyPercent,
  startedAt, finishedAt
}
```

#### breathing.ts
```typescript
type BreathingPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut'
type BreathingSessionPhase = 'idle' | 'active' | 'paused' | 'completed'

interface BreathingSettings {
  inhale, holdIn, exhale, holdOut, rounds  // всё в секундах
}

interface BreathingPractice {
  slug, icon, sortBy, type: 'free' | 'premium',
  settings: BreathingSettings[], price
}
```

**Текущие практики** (захардкожены в `BREATHING_PRACTICES`):
- `box-breathing` (📦) — 4-4-4-4, 15 раундов
- `4-7-8-breathing` (🌙) — 4-7-8-0, 4 раунда

#### common.ts
```typescript
type TabId = 'home' | 'statistics' | 'more'
```

### Утилиты

```typescript
// utils/random.ts
randomRange(min, max): number     // Случайное число в диапазоне
randomChoice<T>(choices): T       // Случайный элемент массива

// utils/timing.ts
now(): number                     // performance.now()
reactionTime(onset, response): number  // Округление до 2 знаков
wait(ms): Promise<void>           // Промис-обёртка setTimeout
```

### i18n

Типобезопасные переводы. `ru.ts` — базовый тип (`Translations`), `en.ts` реализует тот же интерфейс.

Ключи переводов:
```
nav.{home, statistics, more}
home.{subtitle, simonTitle, simonDesc}
simon.{title, ms, missed, incorrect, hintLeft, hintRight, instruction}
result.{title, accuracy, avgRt, congruent, incongruent, simonEffect, correct, errors, missed, retry, close}
breathing.{sectionTitle, inhale, holdIn, exhale, holdOut, rounds, completed, roundsCompleted, done, round, roundOf, resume, pause, secInhale, secHold, secExhale}
breathing.practices.{slug}.{name, desc}
stats.{title, subtitle, placeholder}
more.{title, subtitle, placeholder}
```

При добавлении новой практики — добавить перевод в `breathing.practices` в обоих файлах.

## Дизайн-система

### Тёмная тема

- Фон: градиент `#0f0f23 → #1a1a2e → #16213e`
- Акценты: cyan `#64ccff`, purple `#7877c6`
- Карточки: `rgba(255, 255, 255, 0.05)` + `backdrop-filter: blur(20px)` (glassmorphism)
- Свечение: `box-shadow` с полупрозрачными цветами

### CSS-переменные (app.css)

```css
--color-accent-cyan: #64ccff;
--color-accent-purple: #7877c6;
```

### Стилизация

- Scoped `<style>` в каждом компоненте, НЕ внешние CSS-фреймворки
- Mobile-first: базовые стили для мобильных, `@media (min-width: 480px)` для планшетов
- Анимации: `transition 0.2s-0.5s ease`, `scale(0.95-0.98)` при нажатии
- `-webkit-tap-highlight-color: transparent` на интерактивных элементах
- `user-select: none` на кнопках

## Конвенции кода

### Именование

| Что | Стиль | Пример |
|-----|-------|--------|
| Компоненты | PascalCase | `SimonTask.svelte` |
| Сторы | camelCase + Store | `simonTaskStore.svelte.ts` |
| Типы/Интерфейсы | PascalCase | `SimonSessionResult` |
| Константы | UPPER_SNAKE_CASE | `BREATHING_PRACTICES` |
| Функции/переменные | camelCase | `startSession`, `currentTrial` |
| CSS-классы | kebab-case | `response-zone`, `stat-item` |
| Файлы типов | camelCase | `simon.ts`, `breathing.ts` |

### Паттерны

- **Сторы**: фабричная функция → объект с геттерами (`get phase() { return phase; }`)
- **Компоненты**: деструктуризация пропсов, minimal logic в шаблоне
- **Состояние**: `$state` для мутабельного, `$derived` для вычисляемого
- **Асинхронность**: `AbortController` для отменяемых операций (тест Симона)
- **Замеры**: `performance.now()` для высокоточного RT

### Что НЕ делать

- Не добавлять Tailwind, Skeleton UI — стили пишутся в scoped CSS
- Не использовать SvelteKit-специфичные API (load, form actions) — это чистый Svelte SPA
- Не создавать глобальные CSS-классы без необходимости
- Не использовать `setInterval` без очистки в `onDestroy`/`$effect`

## Тест Симона — алгоритм

1. Генерация: случайный цвет (RED/GREEN) + позиция (LEFT/RIGHT)
2. Тип пробы: конгруэнтная (GREEN+LEFT или RED+RIGHT), инконгруэнтная (GREEN+RIGHT или RED+LEFT)
3. Фиксация: крестик "+" на 500-1500мс (случайно)
4. Стимул: цветной круг, запись `performance.now()`, ожидание ответа (таймаут 2000мс)
5. Ответ: GREEN → нажми LEFT, RED → нажми RIGHT. Расчёт RT
6. Обратная связь: ✓/✗ + RT на 800мс
7. Метрики: средний RT, RT по типам, эффект Симона (incongruent RT - congruent RT), точность

## Git

- Ветка разработки: `development`
- Продакшн: `main`
- Это отдельный git-репозиторий внутри монорепо simo

## Тренировки

Тренировка — упорядоченный набор практик, которые пользователь проходит последовательно. Типы практик в будущем: дыхательные, текстовые, таймер
Задача тренировки — помочь пользователю развить навык (например, дыхательные практики для снижения стресса) - и перед и после тренировки опционально пройти тест Симона - чтобы увидеть результат от практики в действии

Структура данных
```
src/types/training.ts (новый файл)

type PracticeType = 'breathing' | 'text' | 'timer' // расширяемо

interface TrainingPractice {
  type: PracticeType
  breathingSlug?: string       // ссылка на BREATHING_PRACTICES по slug
  settingsIndex?: number       // индекс настроек (по умолчанию 0)
}

interface Training {
  slug: string
  icon: string
  sortBy: number
  type: 'free' | 'premium'
  practices: TrainingPractice[]
}
```
Начальные данные — TRAININGS константа в training.ts

Пример тренировки:
```     
export const TRAININGS: Training[] = [
  {
    slug: 'morning-calm',
    icon: '🌅',
    sortBy: 1,
    type: 'free',
    practices: [
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'breathing', breathingSlug: '4-7-8-breathing', settingsIndex: 0 },
    ]
  }
]
```

## Практики

Практика — конкретная задача, которую выполняет пользователь. В будущем: дыхательные практики, текстовые практики, таймер

Структура данных
```
src/types/practice.ts (новый файл)

interface BreathingPractice {
  slug: string
  icon: string
  sortBy: number
  type: 'free' | 'premium'
  settings: BreathingSettings[]
}

interface BreathingSettings {
  duration: number // длительность в секундах
  // другие настройки дыхательной практики
}
```

Начальные данные — BREATHING_PRACTICES константа в practice.ts

Пример практики:
```     
export const BREATHING_PRACTICES: BreathingPractice[] = [
  {
    slug: 'box-breathing',
    icon: '🟩',
    sortBy: 1,
    type: 'free',
    settings: [
      { duration: 30 },
      { duration: 60 },
      { duration: 90 }
    ]
  }
]
