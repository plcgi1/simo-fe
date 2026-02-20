<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import { fly, fade } from 'svelte/transition';
  import { backOut } from 'svelte/easing';

  interface HeatmapSession {
    day: number;       // 0 (Mon) .. 6 (Sun)
    timeSlot: number;  // 0 (Morning), 1 (Day), 2 (Evening)
    es: number;        // Simon Effect in ms
  }

  interface Props {
    sessions: HeatmapSession[];
    userAge: number;
  }

  let { sessions, userAge }: Props = $props();

  const t = $derived(localeStore.t);

  const DAYS = 7;
  const SLOTS = 3;
  const EMPTY_COLOR = 'rgba(255, 255, 255, 0.03)';

  // Age-normalized baseline (ms)
  const ageBaseline = $derived.by(() => {
    if (userAge < 30) return 25;
    if (userAge < 45) return 30;
    if (userAge < 60) return 42;
    return 55;
  });

  // Grouping: 7x3 matrix
  interface CellData {
    avgEs: number;
    count: number;
    ratio: number;
  }

  const matrix = $derived.by((): (CellData | null)[][] => {
    const sums: number[][] = Array.from({ length: DAYS }, () => Array(SLOTS).fill(0));
    const counts: number[][] = Array.from({ length: DAYS }, () => Array(SLOTS).fill(0));

    for (const s of sessions) {
      if (s.day >= 0 && s.day < DAYS && s.timeSlot >= 0 && s.timeSlot < SLOTS) {
        sums[s.day][s.timeSlot] += s.es;
        counts[s.day][s.timeSlot]++;
      }
    }

    const grid: (CellData | null)[][] = Array.from({ length: DAYS }, () =>
      Array.from({ length: SLOTS }, () => null)
    );

    for (let d = 0; d < DAYS; d++) {
      for (let sl = 0; sl < SLOTS; sl++) {
        if (counts[d][sl] > 0) {
          const avgEs = sums[d][sl] / counts[d][sl];
          grid[d][sl] = {
            avgEs,
            count: counts[d][sl],
            ratio: avgEs / ageBaseline,
          };
        }
      }
    }

    return grid;
  });

  // Color interpolation: green → yellow → red based on ratio
  function cellColor(ratio: number): string {
    const p = Math.max(0, Math.min(1, ratio / 1.5));
    if (p < 0.5) {
      const t = p * 2;
      const r = Math.round(t * 255);
      const g = Math.round(200 + t * 55);
      const b = Math.round(100 * (1 - t));
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      const t = (p - 0.5) * 2;
      return `rgb(255, ${Math.round(255 * (1 - t))}, 0)`;
    }
  }

  // Best time slot
  const bestSlot = $derived.by((): { day: number; slot: number; avgEs: number } | null => {
    let best: { day: number; slot: number; avgEs: number } | null = null;
    for (let d = 0; d < DAYS; d++) {
      for (let sl = 0; sl < SLOTS; sl++) {
        const cell = matrix[d][sl];
        if (cell && (best === null || cell.avgEs < best.avgEs)) {
          best = { day: d, slot: sl, avgEs: cell.avgEs };
        }
      }
    }
    return best;
  });

  const insightAdvice = $derived.by(() => {
    if (!bestSlot) return '';
    const slotKey = (['morning', 'day', 'evening'] as const)[bestSlot.slot];
    return t.stats.heatmap.adviceBySlot[slotKey];
  });

  // Tooltip state
  let activeCell = $state<{ day: number; slot: number } | null>(null);
  let tooltipX = $state(0);
  let tooltipY = $state(0);
  let heatmapEl: HTMLDivElement | undefined = $state();

  function positionTooltip(cellEl: HTMLElement) {
    if (!heatmapEl) return;
    const cellRect = cellEl.getBoundingClientRect();
    const parentRect = heatmapEl.getBoundingClientRect();
    tooltipX = cellRect.left - parentRect.left + cellRect.width / 2;
    tooltipY = cellRect.top - parentRect.top - 8;
  }

  function showTooltip(day: number, slot: number, e: PointerEvent) {
    if (!matrix[day][slot]) return;
    activeCell = { day, slot };
    positionTooltip(e.currentTarget as HTMLElement);
  }

  function hideTooltip() {
    activeCell = null;
  }

  function toggleTooltip(day: number, slot: number, e: MouseEvent) {
    if (!matrix[day][slot]) return;
    if (activeCell?.day === day && activeCell?.slot === slot) {
      activeCell = null;
    } else {
      activeCell = { day, slot };
      positionTooltip(e.currentTarget as HTMLElement);
    }
  }
</script>

<div class="focus-heatmap" bind:this={heatmapEl}>
  <h3 class="heatmap-title">{t.stats.heatmap.title}</h3>

  <div class="heatmap-grid">
    <!-- Corner cell -->
    <div class="corner-cell"></div>

    <!-- Day headers -->
    {#each t.stats.heatmap.days as label, dayIdx}
      <div class="day-header" in:fly={{ y: -10, duration: 300, delay: dayIdx * 40, easing: backOut }}>{label}</div>
    {/each}

    <!-- Rows: one per time slot -->
    {#each t.stats.heatmap.slots as slotLabel, slotIdx}
      <div class="slot-label" in:fly={{ x: -10, duration: 300, delay: slotIdx * 80 + 200, easing: backOut }}>{slotLabel}</div>
      {#each { length: DAYS } as _, dayIdx}
        {@const cell = matrix[dayIdx][slotIdx]}
        <div
          class="heatmap-cell"
          class:empty={!cell}
          style:background-color={cell ? cellColor(cell.ratio) : EMPTY_COLOR}
          style:--glow-color={cell ? cellColor(cell.ratio) : 'transparent'}
          role="button"
          tabindex="0"
          in:fly={{ y: 20, duration: 400, delay: (slotIdx * DAYS + dayIdx) * 50, easing: backOut }}
          onpointerenter={(e) => showTooltip(dayIdx, slotIdx, e)}
          onpointerleave={hideTooltip}
          onclick={(e) => toggleTooltip(dayIdx, slotIdx, e)}
          onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleTooltip(dayIdx, slotIdx, e); }}
        >
          {#if cell}
            <span class="cell-value">{Math.round(cell.avgEs)}</span>
          {/if}
        </div>
      {/each}
    {/each}
  </div>

  <!-- Tooltip -->
  {#if activeCell}
    {@const cell = matrix[activeCell.day][activeCell.slot]}
    {#if cell}
      <div
        class="tooltip"
        style="left: {tooltipX}px; top: {tooltipY}px;"
        in:fly={{ y: 8, duration: 200, easing: backOut }}
        out:fade={{ duration: 120 }}
      >
        <span class="tooltip-label">
          {t.stats.heatmap.days[activeCell.day]}, {t.stats.heatmap.slots[activeCell.slot]}
        </span>
        <span class="tooltip-value">
          {t.stats.heatmap.simonEffect}: {Math.round(cell.avgEs)} {t.stats.ms}
        </span>
        <span class="tooltip-meta">
          {cell.count} {t.stats.heatmap.sessions}
        </span>
      </div>
    {/if}
  {/if}

  <!-- Insight block -->
  {#if bestSlot}
    <div class="insight-card" in:fly={{ y: 12, duration: 400, delay: 1100, easing: backOut }}>
      <div class="insight-icon">🎯</div>
      <div class="insight-text">
        <span class="insight-title">{t.stats.heatmap.bestTime}</span>
        <span class="insight-detail">
          {t.stats.heatmap.days[bestSlot.day]}, {t.stats.heatmap.slots[bestSlot.slot]} — {Math.round(bestSlot.avgEs)} {t.stats.ms}
        </span>
        <span class="insight-advice">{insightAdvice}</span>
      </div>
    </div>
  {/if}
</div>

<style>
  .focus-heatmap {
    position: relative;
    background: #121214;
    border: 1px solid #2a2a2e;
    border-radius: 16px;
    padding: 16px;
  }

  .heatmap-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.6);
    margin: 0 0 12px;
  }

  .heatmap-grid {
    display: grid;
    grid-template-columns: 56px repeat(7, 1fr);
    gap: 3px;
  }

  .corner-cell {
    /* empty top-left corner */
  }

  .day-header {
    font-size: 10px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.35);
    text-align: center;
    padding: 4px 0;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .slot-label {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.35);
    display: flex;
    align-items: center;
    padding-right: 4px;
  }

  .heatmap-cell {
    aspect-ratio: 1;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.4s ease-out, box-shadow 0.3s ease, transform 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    min-height: 36px;
  }

  .heatmap-cell:hover:not(.empty) {
    box-shadow: 0 0 16px 4px var(--glow-color);
    z-index: 2;
  }

  .heatmap-cell:active:not(.empty) {
    transform: scale(1.05);
  }

  .heatmap-cell.empty {
    cursor: default;
  }

  .cell-value {
    font-size: 10px;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.7);
    font-variant-numeric: tabular-nums;
  }

  /* Tooltip */
  .tooltip {
    position: absolute;
    transform: translateX(-50%) translateY(-100%);
    background: rgba(30, 30, 34, 0.95);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    z-index: 10;
    pointer-events: none;
    white-space: nowrap;
  }

  .tooltip-label {
    font-size: 11px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
  }

  .tooltip-value {
    font-size: 13px;
    font-weight: 700;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .tooltip-meta {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.35);
  }

  /* Insight card */
  .insight-card {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-top: 14px;
    background: rgba(0, 230, 138, 0.06);
    border: 1px solid rgba(0, 230, 138, 0.15);
    border-radius: 12px;
    padding: 14px;
  }

  .insight-icon {
    font-size: 24px;
    flex-shrink: 0;
    line-height: 1;
  }

  .insight-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .insight-title {
    font-size: 13px;
    font-weight: 600;
    color: #00e68a;
  }

  .insight-detail {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.7);
    font-variant-numeric: tabular-nums;
  }

  .insight-advice {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
    line-height: 1.4;
  }
</style>
