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
│   │   ├── AntisaccadeTask.svelte   # Полноэкранный интерфейс антисаккадной задачи
│   │   ├── AntisaccadeResult.svelte # Модальное окно результатов антисаккад
│   │   ├── BreathingLauncher.svelte # Карточки дыхательных практик
│   │   ├── BreathingTimer.svelte    # Полноэкранный таймер дыхания с SVG-кругом
│   │   ├── TrainingLauncher.svelte  # Карточки тренировок
│   │   ├── TrainingDetail.svelte    # Детальный экран тренировки
│   │   └── TrainingRunner.svelte    # Оркестратор выполнения тренировки
│   ├── statistics/
│   │   └── StatisticsScreen.svelte  # Заглушка (в разработке)
│   └── more/
│       └── MoreScreen.svelte        # Заглушка (в разработке)
├── stores/
│   ├── simonTaskStore.svelte.ts     # Стейт-машина теста Симона
│   ├── antisaccadeStore.svelte.ts   # Стейт-машина антисаккадной задачи
│   ├── breathingStore.svelte.ts     # Состояние дыхательной практики
│   ├── trainingStore.svelte.ts      # Состояние тренировки
│   └── localeStore.svelte.ts        # Язык интерфейса (ru/en)
├── services/
│   ├── api.ts                       # API клиент для бэкенда
│   └── practiceFactory.ts           # Фабрика для запуска практик по типу
├── types/
│   ├── common.ts                    # TabId
│   ├── simon.ts                     # Типы и конфиг теста Симона
│   ├── antisaccade.ts               # Типы и конфиг антисаккадной задачи
│   ├── breathing.ts                 # Типы и данные дыхательных практик
│   ├── training.ts                  # Типы тренировок и практик
│   └── telegram.d.ts                # Типы для Telegram WebApp API
├── utils/
│   ├── random.ts                    # randomRange(), randomChoice()
│   ├── timing.ts                    # now(), reactionTime(), wait()
│   └── haptic.ts                    # Тактильная обратная связь Telegram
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
│   ├── TrainingRunner.svelte     # Показывается во время тренировки
│   │   ├── SimonTask.svelte      # Pre/Post тесты Симона
│   │   ├── AntisaccadeTask.svelte # Антисаккадная практика
│   │   └── BreathingTimer.svelte  # Дыхательная практика
│   ├── TrainingDetail.svelte     # Детальный экран тренировки
│   ├── SimonTask.svelte          # Показывается во время теста (вне тренировки)
│   │   └── SimonStimulus.svelte
│   ├── SimonResult.svelte        # Показывается после завершения теста
│   ├── AntisaccadeTask.svelte    # Показывается во время antisaccade (вне тренировки)
│   ├── AntisaccadeResult.svelte  # Показывается после завершения antisaccade
│   ├── TrainingLauncher.svelte   # Список тренировок на главном экране
│   ├── BreathingLauncher.svelte  # Список практик на главном экране
│   └── BreathingTimer.svelte     # Показывается во время дыхательной практики (вне тренировки)
├── StatisticsScreen.svelte
└── MoreScreen.svelte
```

`HomeScreen` — контроллер, переключающий между состояниями:
- По умолчанию: заголовок + карточка теста Симона + TrainingLauncher + BreathingLauncher
- Тренировка активна: TrainingRunner (который управляет последовательностью практик)
- Тест Симона запущен (`simonTask.isRunning`): SimonTask
- Тест завершён (`simonTask.phase === 'finished'`): SimonResult
- Antisaccade запущен (`antisaccade.isRunning`): AntisaccadeTask
- Antisaccade завершён (`antisaccade.phase === 'finished'`): AntisaccadeResult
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

#### antisaccadeStore

```typescript
// Состояние
phase: AntisaccadePhase           // 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished'
config: AntisaccadeConfig         // Параметры сессии (20 проб, тайминги)
trials: AntisaccadeTrial[]        // Массив всех проб
currentTrialIndex: number
currentPosition: AntisaccadePosition | null  // 'LEFT' | 'RIGHT'
sessionResult: AntisaccadeResult | null

// Вычисляемое
currentTrial: AntisaccadeTrial | null
progress: number                  // 0-1
isRunning: boolean                // true при fixation/stimulus/feedback

// Методы
startSession(config?): Promise<void>  // Запуск сессии, цикл проб
respond(side: AntisaccadePosition)    // Ответ пользователя
stop()                                // Прерывание сессии
reset()                               // Сброс состояния
```

**Жизненный цикл antisaccade:**
```
idle → startSession() → [fixation → stimulus → feedback] × N → finished → reset()
```

**Ключевое отличие от Simon Task:**
```typescript
// Simon Task: GREEN → нажми LEFT, RED → нажми RIGHT (совпадение с цветом)
// Antisaccade: вспышка слева → нажми RIGHT (противоположная сторона!)

trial.isCorrect = userResponse !== stimulusPosition  // Правильно = противоположное
```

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
- `wim-hof-breathing` (🔥) — 2-0-2-0, 30 раундов
- `coherent-breathing` (💎) — 5-0-6-0, 12 раундов
- `relaxing-4-6` (🍃) — 4-0-6-0, 15 раундов
- `cyclic-sighing` (🌊) — 4-0-8-0, 12 раундов

#### antisaccade.ts
```typescript
type AntisaccadePosition = 'LEFT' | 'RIGHT'
type AntisaccadePhase = 'idle' | 'fixation' | 'stimulus' | 'feedback' | 'finished'

interface AntisaccadeTrial {
  trialNumber: number,
  stimulusPosition: AntisaccadePosition,  // Где вспыхнул стимул
  userResponse: AntisaccadePosition | null,
  isCorrect: boolean | null,              // Правильно = противоположная сторона!
  reactionTimeMs: number | null,
  stimulusOnsetTime: number | null
}

interface AntisaccadeConfig {
  totalTrials: number,          // Настраивается с сервера
  fixationMinMs: 500,
  fixationMaxMs: 1500,
  stimulusTimeoutMs: 2000,
  feedbackDurationMs: 800
}

interface AntisaccadeResult {
  trials, totalTrials,
  correctCount, incorrectCount, missedCount,
  averageRtMs, accuracyPercent,
  startedAt, finishedAt
}
```

#### training.ts
```typescript
type PracticeType = 'breathing' | 'antisaccade' | 'text' | 'timer'

interface TrainingPractice {
  type: PracticeType,
  breathingSlug?: string,
  settingsIndex?: number,
  antisaccadeConfig?: Partial<AntisaccadeConfig>
}

interface Training {
  slug, icon, sortBy, type: 'free' | 'premium',
  practices: TrainingPractice[]
}
```

**Текущие тренировки** (в `TRAININGS`):
- `morning-calm` (🌅) — 2 дыхательные практики
- `morning-focus` (☀️) — 3 дыхательные практики
- `evening-recovery` (🌙) — 3 дыхательные практики
- `cognitive-control` (🎯) — antisaccade + breathing + antisaccade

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

// utils/haptic.ts - Тактильная обратная связь Telegram
impactLight(): void               // Легкая вибрация при нажатии кнопки
impactMedium(): void              // Средняя вибрация
impactHeavy(): void               // Сильная вибрация
notificationSuccess(): void       // Вибрация успеха
notificationError(): void         // Вибрация ошибки
notificationWarning(): void       // Вибрация предупреждения
selectionChanged(): void          // Вибрация при изменении выбора
```

**Использование haptic в тестах:**
- Simon Task и Antisaccade Task используют `impactLight()` при нажатии на кнопки ответа
- Вибрация мгновенная и не влияет на измерение RT (вызывается до `respond()`)
- Автоматически проверяет доступность Telegram WebApp API

### i18n

Типобезопасные переводы. `ru.ts` — базовый тип (`Translations`), `en.ts` реализует тот же интерфейс.

Ключи переводов:
```
nav.{home, statistics, more}
home.{subtitle, simonTitle, simonDesc}
simon.{title, ms, missed, incorrect, hintLeft, hintRight, instruction}
antisaccade.{title, ms, missed, incorrect, hintLeft, hintRight, instruction}
result.{title, antisaccadeTitle, accuracy, avgRt, congruent, incongruent, simonEffect, correct, errors, missed, retry, close}
breathing.{sectionTitle, inhale, holdIn, exhale, holdOut, rounds, completed, roundsCompleted, done, round, roundOf, resume, pause, secInhale, secHold, secExhale}
breathing.practices.{slug}.{name, desc}
training.{sectionTitle, start, back, continue, completed, done, stopTraining, next, practices, min, of, simonBeforeTitle, simonBeforeDesc, simonBeforeDescPractice, practiceDone, takeTest, skip, trainingDone, simonAfterDesc, toResults, simonBefore, simonAfter, practicesDone, change, accuracy, avgRt, simonEffect, better, worse, ms}
training.trainings.{slug}.{name, desc}
stats.{title, subtitle, placeholder}
more.{title, subtitle, placeholder}
```

При добавлении новой дыхательной практики — добавить перевод в `breathing.practices` в обоих файлах.
При добавлении новой тренировки — добавить перевод в `training.trainings` в обоих файлах.

## Дизайн-система

### Тёмная тема

- Фон: градиент `#0f0f23 → #1a1a2e → #16213e`
- Акценты:
  - Simon Task: cyan `#64ccff`, purple `#7877c6`
  - Antisaccade: orange-red `#ff6b6b`, yellow `#feca57`
- Карточки: `rgba(255, 255, 255, 0.05)` + `backdrop-filter: blur(20px)` (glassmorphism)
- Свечение: `box-shadow` с полупрозрачными цветами

### Цветовая кодировка задач

- **Simon Task**: синие/фиолетовые тона (спокойствие, фокус)
- **Antisaccade**: оранжево-желтые тона (энергия, внимание, вспышка)
- **Breathing**: зеленые/синие тона (релаксация, дыхание)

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

## Anti-saccade Task — алгоритм

**Назначение:** Тренировка тормозного контроля и волевого управления вниманием. Пользователь должен подавить рефлекторную реакцию смотреть на вспышку и нажать противоположную сторону.

**Алгоритм:**

1. **Генерация:** случайная позиция стимула (LEFT/RIGHT)
2. **Фиксация:** крестик "+" в центре на 500-1500мс (случайно)
3. **Стимул:** яркая вспышка ⚡ слева или справа, запись `performance.now()`, ожидание ответа (таймаут 2000мс)
4. **Ответ:** Вспышка слева → нажми RIGHT, вспышка справа → нажми LEFT (противоположное!)
5. **Проверка правильности:**
   ```typescript
   trial.isCorrect = userResponse !== stimulusPosition
   ```
6. **Обратная связь:** ✓ (правильно) / ✗ (ошибка, нажал ту же сторону) + RT на 800мс
7. **Метрики:**
   - Средний RT для правильных ответов
   - Точность (%)
   - Количество правильных/ошибок/пропусков
   - Ошибки = рефлекторные нажатия на ту же сторону (неподавленный импульс)

**Научная база:**
- Измеряет способность подавлять автоматические реакции (inhibitory control)
- Используется в нейропсихологии для оценки исполнительных функций
- Активирует префронтальную кору и переднюю поясную извилину
- Тренировка улучшает когнитивный контроль и саморегуляцию

**Визуал:**
- Цветовая схема: оранжево-желтый градиент (`#ff6b6b`, `#feca57`)
- Стимул: анимированная вспышка ⚡ с пульсацией и свечением
- Позиционирование: 20% от левого/правого края экрана

## Practice Factory — паттерн запуска практик

**Назначение:** Гибкая система запуска различных типов практик через единый интерфейс. Практики приходят с сервера, фронтенд распознает по полю `type` и запускает через фабрику.

**Архитектура:**

```typescript
// Интерфейс для всех типов практик
interface PracticeExecutor {
  start(practice: TrainingPractice): Promise<void>;
  stop(): void;
  reset(): void;
  getPhase(): string;
}

// Реализации для каждого типа
class BreathingExecutor implements PracticeExecutor { ... }
class AntisaccadeExecutor implements PracticeExecutor { ... }

// Фабрика
class PracticeFactory {
  static async start(practice: TrainingPractice): Promise<void> {
    const executor = getExecutor(practice.type);
    await executor.start(practice);
  }
}
```

**Использование:**

```typescript
// Вместо хардкода:
if (practice.type === 'breathing') { ... }
else if (practice.type === 'antisaccade') { ... }

// Используем фабрику:
await PracticeFactory.start(practice);  // Автоматически запустит нужный executor
```

**Добавление нового типа практики:**

1. Создать типы (`types/newpractice.ts`)
2. Создать стор (`stores/newPracticeStore.svelte.ts`)
3. Создать компоненты (`components/home/NewPracticeTask.svelte`)
4. Создать executor в `practiceFactory.ts`:
   ```typescript
   class NewPracticeExecutor implements PracticeExecutor { ... }
   ```
5. Добавить в реестр:
   ```typescript
   const EXECUTORS = {
     breathing: new BreathingExecutor(),
     antisaccade: new AntisaccadeExecutor(),
     newpractice: new NewPracticeExecutor(),  // ← новый
   };
   ```
6. Обновить `PracticeType` в `training.ts`
7. Добавить переводы в `i18n/ru.ts` и `en.ts`

## Git

- Ветка разработки: `development`
- Продакшн: `main`
- Это отдельный git-репозиторий внутри монорепо simo

## Тренировки

**Тренировка** — упорядоченный набор практик, которые пользователь проходит последовательно.

**Типы практик:**
- ✅ `breathing` — дыхательные практики
- ✅ `antisaccade` — антисаккадная задача (тормозной контроль)
- 🚧 `text` — текстовые инструкции/аффирмации (в разработке)
- 🚧 `timer` — простой таймер (в разработке)

**Задача тренировки:**
1. Помочь пользователю развить навык (например, когнитивный контроль)
2. Опционально: пройти тест Симона **до** тренировки (baseline)
3. Выполнить последовательность практик
4. Опционально: пройти тест Симона **после** тренировки
5. Увидеть эффект тренировки через сравнение результатов (до/после)

**Структура данных:**

```typescript
// src/types/training.ts

type PracticeType = 'breathing' | 'antisaccade' | 'text' | 'timer'

interface TrainingPractice {
  type: PracticeType
  breathingSlug?: string                     // Для breathing
  settingsIndex?: number                     // Для breathing
  antisaccadeConfig?: Partial<AntisaccadeConfig>  // Для antisaccade
}

interface Training {
  slug: string
  icon: string
  sortBy: number
  type: 'free' | 'premium'
  practices: TrainingPractice[]
}
```

**Пример тренировки с antisaccade:**

```typescript
export const TRAININGS: Training[] = [
  {
    slug: 'cognitive-control',
    icon: '🎯',
    sortBy: 4,
    type: 'free',
    practices: [
      { type: 'antisaccade', antisaccadeConfig: { totalTrials: 20 } },
      { type: 'breathing', breathingSlug: 'box-breathing', settingsIndex: 0 },
      { type: 'antisaccade', antisaccadeConfig: { totalTrials: 20 } },
    ],
  }
]
```

**Как тренировка запускает практики:**

```typescript
// trainingStore.svelte.ts использует фабрику
async function startCurrentPractice() {
  const practice = currentTraining?.practices[currentPracticeIndex];
  if (!practice) return;

  await PracticeFactory.start(practice);  // Фабрика выбирает нужный executor
}
```

**Расчет длительности тренировки:**

```typescript
function getTrainingEstimatedSeconds(training: Training): number {
  let total = 0;
  for (const tp of training.practices) {
    if (tp.type === 'breathing') {
      // Расчет на основе rounds и длительностей фаз
      total += (inhale + holdIn + exhale + holdOut) * rounds;
    } else if (tp.type === 'antisaccade') {
      // Среднее время на пробу: ~2.3s (fixation + response + feedback)
      total += (tp.antisaccadeConfig?.totalTrials ?? 20) * 2.3;
    }
  }
  return total;
}
```

## Практики

**Практика** — конкретная задача, которую выполняет пользователь.

### Breathing (Дыхательные практики)

Структура:
```typescript
interface BreathingSettings {
  inhale: number   // секунды
  holdIn: number   // секунды
  exhale: number   // секунды
  holdOut: number  // секунды
  rounds: number   // количество циклов
}

interface BreathingPractice {
  slug: string
  icon: string
  sortBy: number
  type: 'free' | 'premium'
  settings: BreathingSettings[]
  price: number
}
```

Пример:
```typescript
{
  slug: 'box-breathing',
  icon: '📦',
  sortBy: 1,
  type: 'free',
  settings: [{ inhale: 4, holdIn: 4, exhale: 4, holdOut: 4, rounds: 15 }],
  price: 0,
}
```

### Antisaccade (Антисаккадная задача)

Настраивается через конфиг в `TrainingPractice`:
```typescript
{
  type: 'antisaccade',
  antisaccadeConfig: {
    totalTrials: 30,           // Количество проб (опционально, по умолчанию 20)
    fixationMinMs: 500,        // Мин. время фиксации (опционально)
    fixationMaxMs: 1500,       // Макс. время фиксации (опционально)
    stimulusTimeoutMs: 2000,   // Таймаут ответа (опционально)
    feedbackDurationMs: 800,   // Длительность фидбека (опционально)
  }
}
```

Конфиг приходит с **сервера**, фронтенд применяет настройки при запуске через фабрику
