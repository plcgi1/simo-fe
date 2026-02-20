import { createMachine, state, transition, invoke, immediate, guard, reduce, action } from 'robot3';
import type { Training, TrainingPractice } from '../types/training';
import { PracticeFactory } from '../services/practiceFactory';

export interface TrainingContext {
  training: Training | null;
  practices: TrainingPractice[];
  currentIndex: number;
  lastResult: Record<string, any> | null;
  onPracticeComplete: ((result: Record<string, any>) => void) | null;
}

const initialContext = (): TrainingContext => ({
  training: null,
  practices: [],
  currentIndex: 0,
  lastResult: null,
  onPracticeComplete: null,
});

const resetCtx = () => initialContext();

const isAllDone = (ctx: TrainingContext) => {
  return ctx.currentIndex >= ctx.practices.length;
};

const startPractice = async (ctx: TrainingContext) => {
  // Сбросить стор предыдущей практики (если есть)
  if (ctx.currentIndex > 0) {
    const prev = ctx.practices[ctx.currentIndex - 1];
    if (prev) {
      PracticeFactory.reset(prev.type);
    }
  }

  const practice = ctx.practices[ctx.currentIndex];
  if (practice) {
    await PracticeFactory.start(practice, ctx.onPracticeComplete ?? undefined);
  }
};

const stopCurrentPractice = (ctx: TrainingContext) => {
  const practice = ctx.practices[ctx.currentIndex];
  if (practice) {
    PracticeFactory.stop(practice.type);
  }
};

/**
 * Training State Machine
 *
 * idle ─► startingPractice (invoke) ─► running ─► practiceDone ─► checkNext ─► startingPractice | completed
 *                                        │              │
 *                                      STOP           STOP ─► idle
 *
 * practiceDone: ждёт нажатия CONTINUE от пользователя
 */
export const trainingMachine = createMachine({
  idle: state(
    transition('START', 'startingPractice',
      reduce((ctx: TrainingContext, ev: any) => ({
        ...ctx,
        training: ev.training,
        practices: ev.training.practices,
        currentIndex: 0,
        lastResult: null,
        onPracticeComplete: ev.onPracticeComplete ?? null,
      }))
    )
  ),

  startingPractice: invoke(
    startPractice,
    transition('done', 'running'),
    transition('error', 'error')
  ),

  running: state(
    transition('PRACTICE_COMPLETE', 'practiceDone',
      reduce((ctx: TrainingContext, ev: any) => ({
        ...ctx,
        currentIndex: ctx.currentIndex + 1,
        lastResult: ev.result ?? null,
      }))
    ),
    transition('STOP', 'idle',
      action(stopCurrentPractice),
      reduce(resetCtx)
    )
  ),

  // Пауза между практиками: показываем результат и ждём нажатия "Продолжить"
  practiceDone: state(
    transition('CONTINUE', 'checkNext'),
    transition('STOP', 'idle',
      reduce(resetCtx)
    )
  ),

  checkNext: state(
    immediate('completed',
      guard(isAllDone)
    ),
    immediate('startingPractice')
  ),

  completed: state(
    transition('RESET', 'idle',
      action((ctx: TrainingContext) => {
        ctx.practices.forEach(practice => {
          PracticeFactory.reset(practice.type);
        });
      }),
      reduce(resetCtx)
    )
  ),

  error: state(
    transition('RESET', 'idle',
      action((ctx: TrainingContext) => {
        ctx.practices.forEach(practice => {
          PracticeFactory.reset(practice.type);
        });
      }),
      reduce(resetCtx)
    )
  ),
}, initialContext);
