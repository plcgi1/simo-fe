import { BREATHING_PRACTICES } from '../types/breathing';
import { TRAININGS } from '../types/training';

const FAKE_DELAY_MS = 300;

function delay(ms = FAKE_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
