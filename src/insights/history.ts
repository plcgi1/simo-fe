import type { ReactionTimeSessionResult } from '../types/reactionTime';

const RT_LAST_KEY = 'simo:rt:last';
const RT_LAST_INSIGHT_KEY = 'simo:rt:lastInsightId';

export function getLastRtResult(): ReactionTimeSessionResult | null {
  try {
    const raw = localStorage.getItem(RT_LAST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveRtResult(result: ReactionTimeSessionResult): void {
  try {
    localStorage.setItem(RT_LAST_KEY, JSON.stringify(result));
  } catch {
    // localStorage full or unavailable
  }
}

export function getLastInsightId(): string | null {
  try {
    return localStorage.getItem(RT_LAST_INSIGHT_KEY);
  } catch {
    return null;
  }
}

export function saveLastInsightId(id: string): void {
  try {
    localStorage.setItem(RT_LAST_INSIGHT_KEY, id);
  } catch {
    // ignore
  }
}
