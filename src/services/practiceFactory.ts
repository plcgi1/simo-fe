import type { PracticeType, TrainingPractice } from '../types/training';
import { breathingStore } from '../stores/breathingStore.svelte';
import { antisaccadeStore } from '../stores/antisaccadeStore.svelte';
import { fetchBreathingPracticeBySlug } from './api';

/**
 * Общий интерфейс для выполнения практик
 * Каждый тип практики имплементирует этот интерфейс
 */
export interface PracticeExecutor {
  start(practice: TrainingPractice): Promise<void>;
  stop(): void;
  reset(): void;
  getPhase(): string;
}

/**
 * Executor для дыхательных практик
 */
class BreathingExecutor implements PracticeExecutor {
  async start(practice: TrainingPractice) {
    if (!practice.breathingSlug) {
      throw new Error('breathingSlug is required for breathing practice');
    }
    const bp = await fetchBreathingPracticeBySlug(practice.breathingSlug);
    if (bp) {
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
  async start(practice: TrainingPractice) {
    const config = practice.antisaccadeConfig ?? {};
    antisaccadeStore.startSession(config);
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
 * Реестр всех executor'ов по типу практики
 */
const EXECUTORS: Record<PracticeType, PracticeExecutor | null> = {
  breathing: new BreathingExecutor(),
  antisaccade: new AntisaccadeExecutor(),
  text: null,  // TODO: реализовать TextExecutor
  timer: null, // TODO: реализовать TimerExecutor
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
  static async start(practice: TrainingPractice): Promise<void> {
    const executor = this.getExecutor(practice.type);
    await executor.start(practice);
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
