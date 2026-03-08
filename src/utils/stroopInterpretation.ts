import type { Translations } from '../i18n/ru';

export function getStroopInterpretation(interferenceMs: number, t: Translations): string {
  if (interferenceMs <= 0) return t.stroop.interpretExcellent;
  if (interferenceMs <= 40) return t.stroop.interpretGood;
  if (interferenceMs <= 80) return t.stroop.interpretNormal;
  if (interferenceMs <= 120) return t.stroop.interpretModerate;
  return t.stroop.interpretHigh;
}
