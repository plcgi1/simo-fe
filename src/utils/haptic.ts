/**
 * Утилита для работы с тактильной обратной связью Telegram WebApp
 */

type ImpactStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type NotificationType = 'error' | 'success' | 'warning';

/**
 * Проверка доступности Telegram WebApp API
 */
function isTelegramAvailable(): boolean {
  return typeof window !== 'undefined'
    && window.Telegram?.WebApp?.HapticFeedback !== undefined;
}

/**
 * Вибрация при касании (легкая, быстрая)
 * Используется для подтверждения нажатия кнопки
 */
export function impactLight(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
  }
}

/**
 * Вибрация при касании (средняя)
 */
export function impactMedium(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
  }
}

/**
 * Вибрация при касании (сильная)
 */
export function impactHeavy(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred('heavy');
  }
}

/**
 * Вибрация при успешном действии
 */
export function notificationSuccess(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
  }
}

/**
 * Вибрация при ошибке
 */
export function notificationError(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
  }
}

/**
 * Вибрация при предупреждении
 */
export function notificationWarning(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.notificationOccurred('warning');
  }
}

/**
 * Вибрация при изменении выбора
 */
export function selectionChanged(): void {
  if (isTelegramAvailable()) {
    window.Telegram.WebApp.HapticFeedback.selectionChanged();
  }
}
