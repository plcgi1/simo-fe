import { BREATHING_PRACTICES } from '../types/breathing';
import { TRAININGS } from '../types/training';

const FAKE_DELAY_MS = 300;

function delay(ms = FAKE_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getMe() {
  await delay();
  return {
    username: 'Иван',
    email: 'ivan@mail.ru',
    avatarUrl: 'https://i.pravatar.cc/150?img=3',
    paymentStatus: 'premium'
  };
}

export async function fetchBreathingPractices() {
  await delay();
  return structuredClone(BREATHING_PRACTICES);
}

export async function fetchBreathingPracticeBySlug(slug) {
  await delay();
  const practice = BREATHING_PRACTICES.find((p) => p.slug === slug);
  return practice ? structuredClone(practice) : null;
}

export async function fetchTrainings() {
  await delay();
  return structuredClone(TRAININGS);
}

export async function fetchTrainingBySlug(slug) {
  await delay();
  const training = TRAININGS.find((t) => t.slug === slug);
  return training ? structuredClone(training) : null;
}

/**
 * Отправить результаты тренировки на сервер (заглушка)
 * @param {{ trainingSlug: string, startedAt: number, completedAt: number, practiceResults: Array }} payload
 * @returns {Promise<{ success: boolean }>}
 */
export async function submitTrainingResult(payload) {
  await delay();
  console.log('[api] submitTrainingResult:', JSON.stringify(payload, null, 2));
  return { success: true };
}

/**
 * Получить историю результатов теста Симона (заглушка)
 * @returns {Promise<Array<{ date: string, simonEffectMs: number, accuracyPercent: number, averageRtMs: number }>>}
 */
export async function fetchSimonHistory() {
  await delay();
  return [
    { date: '2026-02-12', simonEffectMs: 68, accuracyPercent: 75, averageRtMs: 445 },
    { date: '2026-02-13', simonEffectMs: 62, accuracyPercent: 80, averageRtMs: 420 },
    { date: '2026-02-14', simonEffectMs: 55, accuracyPercent: 80, averageRtMs: 405 },
    { date: '2026-02-15', simonEffectMs: 48, accuracyPercent: 85, averageRtMs: 390 },
    { date: '2026-02-16', simonEffectMs: 44, accuracyPercent: 85, averageRtMs: 380 },
    { date: '2026-02-17', simonEffectMs: 38, accuracyPercent: 90, averageRtMs: 365 },
  ];
}
