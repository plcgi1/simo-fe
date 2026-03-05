<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import { userProfile } from '../../stores/user.svelte.js';
  import { fetchSimonHistory, fetchStatsSummary } from '../../services/api';
  import { calculateCognitiveAge } from '../../utils/cognitiveAge';
  import { onMount } from 'svelte';
  import FocusHeatmap from './FocusHeatmap.svelte';
  import TrendChart from './TrendChart.svelte';
  import SessionHistory from './SessionHistory.svelte';
  import PremiumOverlay from './PremiumOverlay.svelte';
  import StreakBadge from '../home/StreakBadge.svelte';
  import BrainLevel from '../home/BrainLevel.svelte';
  import type { HistoryEntry } from '../../types/statistics';

  // Transform history into heatmap sessions
  // day: 0 (Mon) .. 6 (Sun), timeSlot: 0 (Morning <12), 1 (Day 12-18), 2 (Evening >=18)
  function toHeatmapSessions(entries: HistoryEntry[]) {
    return entries
      .filter(e => e.completedAt && e.simonEffectMs != null)
      .map(e => {
        const d = new Date(e.completedAt);
        const jsDay = d.getDay(); // 0=Sun, 1=Mon ... 6=Sat
        const day = jsDay === 0 ? 6 : jsDay - 1; // 0=Mon .. 6=Sun
        const hour = d.getHours();
        const timeSlot = hour < 12 ? 0 : hour < 18 ? 1 : 2;
        return { day, timeSlot, es: e.simonEffectMs };
      });
  }

  const t = $derived(localeStore.t);

  const isFree = $derived(!$userProfile || $userProfile.paymentStatus === 'free');

  let history = $state<HistoryEntry[]>([]);
  let summary = $state<any>(null);
  let loaded = $state(false);

  onMount(() => {
    Promise.all([
      fetchSimonHistory(),
      fetchStatsSummary().catch(() => null),
    ]).then(([histData, summData]) => {
      history = histData;
      summary = summData;
      loaded = true;
    });
  });

  const hasData = $derived(history.length > 0);
  const heatmapSessions = $derived(toHeatmapSessions(history));
  const latest = $derived(hasData ? history[history.length - 1] : null);
  const latestAge = $derived(latest ? calculateCognitiveAge(latest.simonEffectMs) : 0);
  const best = $derived(
    hasData
      ? history.reduce((min, h) => h.simonEffectMs < min.simonEffectMs ? h : min)
      : null
  );
  const bestAge = $derived(best ? calculateCognitiveAge(best.simonEffectMs) : 0);

  // SVG arc parameters for biological clock
  const ARC_MIN = 20;
  const ARC_MAX = 80;
  const RADIUS = 90;
  const STROKE = 10;
  const CENTER_X = 120;
  const CENTER_Y = 110;
  // Arc from 210° to 330° (bottom-open semicircle)
  const START_ANGLE = 210;
  const END_ANGLE = 330;
  const ARC_SPAN = END_ANGLE - START_ANGLE;

  function polarToCartesianSvg(cx: number, cy: number, r: number, angleDeg: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  // SVG arc path
  const arcPath = $derived.by(() => {
    const svgStart = -START_ANGLE;
    const svgEnd = -END_ANGLE;
    const s = polarToCartesianSvg(CENTER_X, CENTER_Y, RADIUS, svgStart);
    const e = polarToCartesianSvg(CENTER_X, CENTER_Y, RADIUS, svgEnd);
    return `M ${s.x} ${s.y} A ${RADIUS} ${RADIUS} 0 0 1 ${e.x} ${e.y}`;
  });

  // Arc total length for dash calculations
  const arcLength = $derived((ARC_SPAN / 360) * 2 * Math.PI * RADIUS);

  // Progress along arc (0-1) for the cognitive age marker
  const ageProgress = $derived.by(() => {
    if (!latest) return 0;
    const clamped = Math.max(ARC_MIN, Math.min(ARC_MAX, latestAge));
    return (clamped - ARC_MIN) / (ARC_MAX - ARC_MIN);
  });

  // Marker position on arc
  const markerPos = $derived.by(() => {
    const angle = START_ANGLE + ageProgress * ARC_SPAN;
    const svgAngle = -angle;
    return polarToCartesianSvg(CENTER_X, CENTER_Y, RADIUS, svgAngle);
  });

  // Color for age (green → yellow → red)
  function ageColor(age: number): string {
    const p = Math.max(0, Math.min(1, (age - ARC_MIN) / (ARC_MAX - ARC_MIN)));
    if (p < 0.5) {
      const t = p * 2;
      const r = Math.round(0 + t * 255);
      const g = Math.round(200 + t * 55);
      const b = Math.round(100 * (1 - t));
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const t = (p - 0.5) * 2;
      const r = 255;
      const g = Math.round(255 * (1 - t));
      const b = 0;
      return `rgb(${r}, ${g}, ${b})`;
    }
  }

  function shortDate(dateStr: string): string {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
  }

  // Tick labels on the arc
  const arcTicks = [20, 30, 40, 50, 60, 70, 80];
</script>

<div class="statistics-screen">
  <div class="container">
    <div class="header">
      <h1 class="title">{t.stats.title}</h1>
    </div>

    {#if !loaded}
      <div class="placeholder-card">
        <div class="loading-spinner"></div>
      </div>
    {:else if !hasData}
      <div class="placeholder-card">
        <span class="placeholder-icon">📊</span>
        <p class="placeholder-text">{t.stats.noData}</p>
      </div>
    {:else if latest}
      <!-- Gamification summary -->
      {#if summary}
        <div class="gamification-row">
          <StreakBadge
            currentStreak={summary.currentStreak ?? 0}
            lastActivityDate={null}
          />
          <BrainLevel
            level={summary.brainLevel ?? 1}
            totalXp={summary.totalXp ?? 0}
          />
        </div>
        <div class="sessions-counter">
          <span class="sessions-value">{summary.totalSessions}</span>
          <span class="sessions-label">{t.stats.sessions}</span>
        </div>
      {/if}

      <!-- Biological Clock Dial -->
      <div class="dial-card">
        <svg viewBox="0 0 240 160" class="dial-svg">
          <!-- Gradient definition -->
          <defs>
            <linearGradient id="arcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stop-color="#00c864" />
              <stop offset="40%" stop-color="#ffdd00" />
              <stop offset="100%" stop-color="#ff3333" />
            </linearGradient>
          </defs>

          <!-- Background arc track -->
          <path
            d={arcPath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            stroke-width={STROKE}
            stroke-linecap="round"
          />

          <!-- Colored progress arc -->
          <path
            d={arcPath}
            fill="none"
            stroke="url(#arcGrad)"
            stroke-width={STROKE}
            stroke-linecap="round"
            stroke-dasharray={arcLength}
            stroke-dashoffset={arcLength * (1 - ageProgress)}
          />

          <!-- Tick labels -->
          {#each arcTicks as tick}
            {@const tickProgress = (tick - ARC_MIN) / (ARC_MAX - ARC_MIN)}
            {@const tickAngle = -(START_ANGLE + tickProgress * ARC_SPAN)}
            {@const tickPos = polarToCartesianSvg(CENTER_X, CENTER_Y, RADIUS + 18, tickAngle)}
            <text
              x={tickPos.x}
              y={tickPos.y}
              text-anchor="middle"
              dominant-baseline="central"
              fill="rgba(255, 255, 255, 0.25)"
              font-size="10"
              font-weight="500"
            >{tick}</text>
          {/each}

          <!-- Marker dot -->
          <circle
            cx={markerPos.x}
            cy={markerPos.y}
            r="8"
            fill={ageColor(latestAge)}
            stroke="white"
            stroke-width="3"
          />
        </svg>

        <!-- Center text overlay -->
        <div class="dial-center">
          <span class="dial-age" style="color: {ageColor(latestAge)}">{latestAge}</span>
          <span class="dial-label">{t.stats.cognitiveAge}</span>
        </div>
      </div>

      <!-- Mini metrics -->
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-value">{Math.round(latest.simonEffectMs)}</span>
          <span class="metric-label">{t.stats.simonEffect}, {t.stats.ms}</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">{latest.accuracyPercent}%</span>
          <span class="metric-label">{t.stats.accuracy}</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">{Math.round(latest.averageRtMs)}</span>
          <span class="metric-label">{t.stats.avgRt}, {t.stats.ms}</span>
        </div>
      </div>

      <!-- Sparkline trend -->
      <PremiumOverlay {isFree}>
        <TrendChart {history} />
      </PremiumOverlay>

      <!-- Session history -->
      <PremiumOverlay {isFree}>
        <SessionHistory {history} />
      </PremiumOverlay>

      <!-- Focus Heatmap -->
      <PremiumOverlay {isFree}>
        <FocusHeatmap sessions={heatmapSessions} userAge={52} />
      </PremiumOverlay>

      <!-- Best result -->
      {#if best}
        <PremiumOverlay {isFree}>
          <div class="best-card">
            <span class="best-label">{t.stats.bestResult}</span>
            <span class="best-age" style="color: {ageColor(bestAge)}">{bestAge} {t.stats.years}</span>
            <span class="best-detail">{Math.round(best.simonEffectMs)} {t.stats.ms} · {shortDate(best.date)}</span>
          </div>
        </PremiumOverlay>
      {/if}
    {/if}
  </div>
</div>

<style>
  .statistics-screen {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 20px 20px 100px;
    color: white;
  }

  .container {
    max-width: 428px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .header {
    text-align: center;
    padding-top: 12px;
  }

  .title {
    font-size: 28px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0 0 4px;
  }

  .placeholder-card {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 48px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .placeholder-icon {
    font-size: 48px;
  }

  .placeholder-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.4);
    margin: 0;
    text-align: center;
  }

  .loading-spinner {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(255, 255, 255, 0.1);
    border-top-color: #64ccff;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Dial card */
  .dial-card {
    position: relative;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    padding: 16px 16px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .dial-svg {
    width: 100%;
    max-width: 280px;
  }

  .dial-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -10%);
    display: flex;
    flex-direction: column;
    align-items: center;
    pointer-events: none;
  }

  .dial-age {
    font-size: 48px;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .dial-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.45);
    margin-top: 4px;
    text-transform: lowercase;
  }

  /* Metrics row */
  .metrics-row {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
  }

  .metric-card {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 14px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .metric-value {
    font-size: 20px;
    font-weight: 700;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .metric-label {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.4);
    text-align: center;
    line-height: 1.3;
  }

  /* Best result card */
  .best-card {
    background: rgba(100, 204, 255, 0.04);
    border: 1px solid rgba(100, 204, 255, 0.15);
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .best-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    flex: 1;
  }

  .best-age {
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .best-detail {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.35);
    flex-shrink: 0;
  }

  /* Gamification row */
  .gamification-row {
    display: flex;
    gap: 12px;
    align-items: stretch;
  }

  .sessions-counter {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 10px 16px;
  }

  .sessions-value {
    font-size: 20px;
    font-weight: 700;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .sessions-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);
  }
</style>
