import { interpret } from 'robot3';

/**
 * Svelte 5 интеграция для robot3
 * Оборачивает interpret() с реактивным $state
 */
export function useMachine(machine: any, initialContext?: any) {
  let current = $state('' as string);
  let context = $state({} as any);

  const service = interpret(machine, (updatedService: any) => {
    current = updatedService.machine.current;
    context = updatedService.context;
  }, initialContext);

  // Инициализируем начальное состояние
  current = service.machine.current;
  context = service.context;

  return {
    get current() { return current; },
    get context() { return context; },
    send(event: string | { type: string; [key: string]: any }) {
      service.send(event);
    },
  };
}
