import type { ReactionTimeSessionResult } from '../types/reactionTime';
import { CLUSTERS, NEUTRAL_FACTS } from './clusters';
import { getLastRtResult, saveRtResult, getLastInsightId, saveLastInsightId } from './history';

export interface Insight {
  id: string;
  short: string;
  long: string;
}

interface InsightContext {
  isFirst: boolean;
  diffPercent: number;
  diffMs: number;
  avgRt: number;
  falseStarts: number;
  variance: number;
}

function buildContext(current: ReactionTimeSessionResult, previous: ReactionTimeSessionResult | null): InsightContext {
  const avgRt = current.averageRtMs;
  const variance = current.worstRtMs - current.bestRtMs;
  const falseStarts = current.falseStarts;

  if (!previous) {
    return { isFirst: true, diffPercent: 0, diffMs: 0, avgRt, falseStarts, variance };
  }

  const diffMs = avgRt - previous.averageRtMs;
  const diffPercent = previous.averageRtMs > 0
    ? (diffMs / previous.averageRtMs) * 100
    : 0;

  return { isFirst: false, diffPercent, diffMs, avgRt, falseStarts, variance };
}

function classifyCluster(ctx: InsightContext): string {
  if (ctx.isFirst) return 'first';
  if (ctx.diffPercent > 10 && (ctx.falseStarts >= 3 || ctx.avgRt > 400)) return 'overloaded';
  if (ctx.diffPercent > 10 && ctx.falseStarts < 3) return 'fatigued';
  if (ctx.falseStarts >= 3 && ctx.avgRt <= 300) return 'impulsive';
  if (ctx.diffPercent < -10 && ctx.falseStarts < 3) return 'improving';
  if (ctx.avgRt < 220 && ctx.variance > 100) return 'fast_unstable';
  if (ctx.avgRt < 200 && ctx.falseStarts < 2) return 'elite';
  if (ctx.avgRt > 400 && ctx.falseStarts < 3) return 'slow';
  if (ctx.variance < 50 && ctx.falseStarts < 2) return 'solid';
  return 'neutral';
}

function pickNeutralFact(lastInsightId: string | null): typeof NEUTRAL_FACTS[number] {
  const available = NEUTRAL_FACTS.filter(f => f.id !== lastInsightId);
  const pool = available.length > 0 ? available : NEUTRAL_FACTS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}

export function getInsight(current: ReactionTimeSessionResult, locale: 'ru' | 'en'): Insight {
  const previous = getLastRtResult();
  const ctx = buildContext(current, previous);
  const clusterId = classifyCluster(ctx);

  const vars: Record<string, string | number> = {
    diff: Math.abs(Math.round(ctx.diffMs)),
    absDiff: Math.abs(Math.round(ctx.diffMs)),
    avgRt: ctx.avgRt,
    falseStarts: ctx.falseStarts,
    variance: ctx.variance,
  };

  let insight: Insight;

  if (clusterId === 'neutral') {
    const lastId = getLastInsightId();
    const fact = pickNeutralFact(lastId);
    saveLastInsightId(fact.id);
    insight = {
      id: fact.id,
      short: fact.short[locale],
      long: fact.long[locale],
    };
  } else {
    const cluster = CLUSTERS[clusterId];
    saveLastInsightId(cluster.id);
    insight = {
      id: cluster.id,
      short: interpolate(cluster.short[locale], vars),
      long: interpolate(cluster.long[locale], vars),
    };
  }

  saveRtResult(current);
  return insight;
}
