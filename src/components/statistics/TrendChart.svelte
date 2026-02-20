<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import { calculateCognitiveAge } from '../../utils/cognitiveAge';
  import type { HistoryEntry } from '../../types/statistics';

  interface Props {
    history: HistoryEntry[];
  }

  let { history }: Props = $props();

  const t = $derived(localeStore.t);

  function shortDate(dateStr: string): string {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
  }

  const sparklinePoints = $derived.by(() => {
    if (history.length < 2) return '';
    const ages = history.map(h => calculateCognitiveAge(h.simonEffectMs));
    const minAge = Math.min(...ages) - 2;
    const maxAge = Math.max(...ages) + 2;
    const range = maxAge - minAge || 1;
    const width = 280;
    const height = 80;
    const padding = 4;
    return ages.map((age, i) => {
      const x = padding + (i / (ages.length - 1)) * (width - padding * 2);
      const y = padding + (1 - (age - minAge) / range) * (height - padding * 2);
      return `${x},${y}`;
    }).join(' ');
  });

  const sparklineDots = $derived.by(() => {
    if (history.length < 2) return [];
    const ages = history.map(h => calculateCognitiveAge(h.simonEffectMs));
    const minAge = Math.min(...ages) - 2;
    const maxAge = Math.max(...ages) + 2;
    const range = maxAge - minAge || 1;
    const width = 280;
    const height = 80;
    const padding = 4;
    return ages.map((age, i) => ({
      x: padding + (i / (ages.length - 1)) * (width - padding * 2),
      y: padding + (1 - (age - minAge) / range) * (height - padding * 2),
      age,
      date: history[i].date,
    }));
  });
</script>

{#if history.length >= 2}
  <div class="trend-card">
    <h3 class="trend-title">{t.stats.trend}</h3>
    <div class="sparkline-container">
      <svg viewBox="0 0 280 80" class="sparkline-svg">
        <polyline
          points={sparklinePoints}
          fill="none"
          stroke="url(#sparkGrad)"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <defs>
          <linearGradient id="sparkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7877c6" />
            <stop offset="100%" stop-color="#64ccff" />
          </linearGradient>
        </defs>
        {#each sparklineDots as dot, i}
          <circle
            cx={dot.x}
            cy={dot.y}
            r={i === sparklineDots.length - 1 ? 4 : 2.5}
            fill={i === sparklineDots.length - 1 ? '#64ccff' : 'rgba(100, 204, 255, 0.5)'}
          />
        {/each}
      </svg>
    </div>
    <div class="sparkline-dates">
      {#each sparklineDots as dot, i}
        {#if i === 0 || i === sparklineDots.length - 1}
          <span class="sparkline-date" style="left: {(dot.x / 280) * 100}%">
            {shortDate(dot.date)}
          </span>
        {/if}
      {/each}
    </div>
  </div>
{/if}

<style>
  .trend-card {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
  }

  .trend-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.6);
    margin: 0 0 12px;
  }

  .sparkline-container {
    width: 100%;
  }

  .sparkline-svg {
    width: 100%;
    height: auto;
  }

  .sparkline-dates {
    position: relative;
    height: 20px;
    margin-top: 6px;
  }

  .sparkline-date {
    position: absolute;
    font-size: 10px;
    color: rgba(255, 255, 255, 0.3);
    transform: translateX(-50%);
  }
</style>
