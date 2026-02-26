import { BREATHING_PRACTICES } from '../types/breathing';
import { initUserAuthData } from './telegram';

const API_BASE = 'http://localhost:3000/api';
const FAKE_DELAY_MS = 300;

function delay(ms = FAKE_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Базовый fetch-запрос к бэкенду с авторизацией через Telegram initData
 * @param {string} path — путь относительно API_BASE (например '/user/me')
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function apiFetch(path, options = {}) {
  // console.log('[apiFetch]', path);
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `twa ${initUserAuthData}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }

  return res.json();
}

export async function getMe() {
  return apiFetch('/user/me');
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
  return apiFetch('/trainings');
}

export async function fetchTrainingBySlug(slug) {
  const trainings = await apiFetch('/trainings');
  return trainings.find((t) => t.slug === slug) || null;
}

/**
 * Отправить результаты тренировки на сервер
 * @param {{ trainingId: string, startedAt: number, completedAt: number, practiceResults: Array }} payload
 * @returns {Promise<{ success: boolean, sessionId: string }>}
 */
export async function submitTrainingResult(payload) {
  return apiFetch('/statistics/training-result', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Получить историю результатов теста Симона
 * @param {number} [limit=50]
 * @returns {Promise<Array<{ date: string, simonEffectMs: number, accuracyPercent: number, averageRtMs: number }>>}
 */
export async function fetchSimonHistory(limit = 50) {
  return apiFetch(`/statistics/simon-history?limit=${limit}`);
}
