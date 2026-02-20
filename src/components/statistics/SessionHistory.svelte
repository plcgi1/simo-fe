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

  function ageColor(age: number): string {
    const ARC_MIN = 20;
    const ARC_MAX = 80;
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
</script>

<div class="history-card">
  <h3 class="history-title">{t.stats.lastSession} — {history.length} {t.stats.sessions}</h3>
  <div class="history-list">
    {#each [...history].reverse().slice(0, 7) as entry, i}
      {@const age = calculateCognitiveAge(entry.simonEffectMs)}
      {@const prevEntry = [...history].reverse()[i + 1]}
      {@const prevAge = prevEntry ? calculateCognitiveAge(prevEntry.simonEffectMs) : null}
      {@const delta = prevAge !== null ? age - prevAge : null}
      <div class="history-row">
        <span class="history-date">{shortDate(entry.date)}</span>
        <span class="history-age" style="color: {ageColor(age)}">{age} {t.stats.years}</span>
        <span class="history-se">{Math.round(entry.simonEffectMs)} {t.stats.ms}</span>
        {#if delta !== null}
          <span class="history-delta" style="color: {delta < 0 ? '#00e68a' : delta > 0 ? '#ff4444' : 'rgba(255,255,255,0.4)'}">
            {delta > 0 ? '+' : ''}{delta}{delta < 0 ? ' ↓' : delta > 0 ? ' ↑' : ''}
          </span>
        {:else}
          <span class="history-delta">—</span>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .history-card {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
  }

  .history-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.6);
    margin: 0 0 12px;
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .history-row {
    display: grid;
    grid-template-columns: 60px 1fr 70px 50px;
    gap: 8px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .history-row:last-child {
    border-bottom: none;
  }

  .history-date {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
  }

  .history-age {
    font-size: 15px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .history-se {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .history-delta {
    font-size: 12px;
    font-weight: 600;
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: rgba(255, 255, 255, 0.3);
  }
</style>
