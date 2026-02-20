/**
 * Calculate cognitive age based on Simon Effect (ms).
 *
 * Normative linear approximation:
 *   SE ~15ms → ~20 years
 *   SE ~70ms → ~70 years
 *
 * Formula: age = 20 + (simonEffect - 15) * (50 / 55)
 * Clamped: [18, 90]
 */
export function calculateCognitiveAge(simonEffectMs: number): number {
  const raw = 20 + (simonEffectMs - 15) * (50 / 55);
  return Math.round(Math.max(18, Math.min(90, raw)));
}
