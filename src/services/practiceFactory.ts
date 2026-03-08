import type { PracticeType, TrainingPractice } from '../types/training';
import { breathingStore } from '../stores/breathingStore.svelte';
import { antisaccadeStore } from '../stores/antisaccadeStore.svelte';
import { simonTaskStore } from '../stores/simonTaskStore.svelte';
import { reactionTimeStore } from '../stores/reactionTimeStore.svelte';
import { stroopStore } from '../stores/stroopStore.svelte';

/**
 * Общий интерфейс для выполнения практик
 * Каждый тип практики имплементирует этот интерфейс
 */
export interface PracticeExecutor {
  start(practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void): Promise<void>;
  stop(): void;
  reset(): void;
  getPhase(): string;
}

/**
 * Executor для дыхательных практик
 */
class BreathingExecutor implements PracticeExecutor {
  async start(practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void) {
    const slug = practice.slug || practice.breathingSlug;
    if (!slug) {
      throw new Error('slug or breathingSlug is required for breathing practice');
    }
    
    const bp = {
      slug,
      icon: practice.icon || '🌬️',
      settings: practice.settings,
      type: 'free' as const,
      price: 0,
    };

    if (bp.settings) {
      if (onComplete) {
        const settingsIndex = practice.settingsIndex ?? 0;
        breathingStore.setOnComplete(() => {
          onComplete({
            type: 'breathing',
            breathingSlug: bp.slug,
            totalRounds: bp.settings[settingsIndex]?.rounds ?? 0,
          });
        });
      }
      breathingStore.start(bp, practice.settingsIndex ?? 0);
    }
  }

  stop() {
    breathingStore.reset();
  }

  reset() {
    breathingStore.reset();
  }

  getPhase() {
    return breathingStore.sessionPhase;
  }
}

/**
 * Executor для антисаккадной практики
 */
class AntisaccadeExecutor implements PracticeExecutor {
  async start(practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void) {
    const config = practice.antisaccadeConfig ?? {};
    antisaccadeStore.startSession(config).then(() => {
      if (antisaccadeStore.phase === 'finished' && onComplete) {
        onComplete({
          type: 'antisaccade',
          antisaccade: antisaccadeStore.sessionResult,
        });
      }
    });
  }

  stop() {
    antisaccadeStore.stop();
  }

  reset() {
    antisaccadeStore.reset();
  }

  getPhase() {
    return antisaccadeStore.phase;
  }
}

/**
 * Executor для теста Симона
 */
class SimonExecutor implements PracticeExecutor {
  async start(_practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void) {
    simonTaskStore.startSession().then(() => {
      if (simonTaskStore.phase === 'finished' && onComplete) {
        const simon = simonTaskStore.sessionResult;
        simonTaskStore.reset();
        onComplete({ type: 'simon', simon });
      }
    });
  }

  stop() {
    simonTaskStore.stop();
  }

  reset() {
    simonTaskStore.reset();
  }

  getPhase() {
    return simonTaskStore.phase;
  }
}

/**
 * Executor для теста времени реакции
 */
class ReactionTimeExecutor implements PracticeExecutor {
  async start(_practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void) {
    reactionTimeStore.startSession().then(() => {
      if (reactionTimeStore.phase === 'finished' && onComplete) {
        const rt = reactionTimeStore.sessionResult;
        reactionTimeStore.reset();
        onComplete({ type: 'reactionTime', reactionTime: rt });
      }
    });
  }

  stop() {
    reactionTimeStore.stop();
  }

  reset() {
    reactionTimeStore.reset();
  }

  getPhase() {
    return reactionTimeStore.phase;
  }
}

/**
 * Executor для теста Струпа
 */
class StroopExecutor implements PracticeExecutor {
  async start(practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void) {
    const config = practice.stroopConfig ?? {};
    stroopStore.startSession(config).then(() => {
      // startSession only sets instruction phase, actual completion is after runTrials
    });
    // Watch for finished phase
    const checkFinished = setInterval(() => {
      if (stroopStore.phase === 'finished') {
        clearInterval(checkFinished);
        if (onComplete) {
          onComplete({
            type: 'stroop',
            stroop: stroopStore.sessionResult,
          });
        }
      }
      if (stroopStore.phase === 'idle') {
        clearInterval(checkFinished);
      }
    }, 200);
  }

  stop() {
    stroopStore.stop();
  }

  reset() {
    stroopStore.reset();
  }

  getPhase() {
    return stroopStore.phase;
  }
}

/**
 * Executor для timerDivider (обратный отсчёт между практиками)
 * UI-компонент TimerDivider.svelte сам управляет countdown
 */
class TimerDividerExecutor implements PracticeExecutor {
  async start(_practice: TrainingPractice, _onComplete?: (result: Record<string, any>) => void) {
    // No-op: countdown управляется UI-компонентом, onComplete передаётся через props
  }

  stop() {}

  reset() {}

  getPhase() {
    return 'active';
  }
}

/**
 * Реестр всех executor'ов по типу практики
 */
const EXECUTORS: Record<PracticeType, PracticeExecutor | null> = {
  breathing: new BreathingExecutor(),
  antisaccade: new AntisaccadeExecutor(),
  simon: new SimonExecutor(),
  reactionTime: new ReactionTimeExecutor(),
  stroop: new StroopExecutor(),
  timerDivider: new TimerDividerExecutor(),
  text: null,      // TODO
  textImages: null, // TODO
};

/**
 * Фабрика для запуска практик
 * Использует паттерн Strategy для выбора нужного executor'а по типу
 */
export class PracticeFactory {
  private static executorCache = new Map<PracticeType, PracticeExecutor>();

  /**
   * Получить executor для типа практики
   * Кэширует инстансы для переиспользования
   */
  static getExecutor(type: PracticeType): PracticeExecutor {
    // Проверяем кэш
    if (this.executorCache.has(type)) {
      return this.executorCache.get(type)!;
    }

    // Получаем из реестра
    const executor = EXECUTORS[type];
    if (!executor) {
      throw new Error(`Practice executor not implemented for type: ${type}`);
    }

    // Кэшируем
    this.executorCache.set(type, executor);
    return executor;
  }

  /**
   * Запустить практику
   */
  static async start(practice: TrainingPractice, onComplete?: (result: Record<string, any>) => void): Promise<void> {
    const executor = this.getExecutor(practice.type);
    await executor.start(practice, onComplete);
  }

  /**
   * Остановить практику (прервать выполнение)
   */
  static stop(type: PracticeType): void {
    const executor = this.getExecutor(type);
    executor.stop();
  }

  /**
   * Сбросить состояние практики
   */
  static reset(type: PracticeType): void {
    const executor = this.getExecutor(type);
    executor.reset();
  }

  /**
   * Получить текущую фазу практики
   */
  static getPhase(type: PracticeType): string {
    const executor = this.getExecutor(type);
    return executor.getPhase();
  }
}
