<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';

  let { currentStreak = 0, lastActivityDate = null }: {
    currentStreak: number;
    lastActivityDate: string | null;
  } = $props();

  const t = $derived(localeStore.t);

  const isActiveToday = $derived(() => {
    if (!lastActivityDate) return false;
    const today = new Date().toISOString().slice(0, 10);
    return lastActivityDate === today;
  });

  const showWarning = $derived(currentStreak > 0 && !isActiveToday());
  const isHot = $derived(currentStreak >= 3);
</script>

<div class="streak-badge" class:hot={isHot}>
  <span class="streak-icon">{currentStreak > 0 ? '🔥' : '💤'}</span>
  <div class="streak-info">
    <span class="streak-count">{currentStreak}</span>
    <span class="streak-label">{t.streak.days}</span>
  </div>
  {#if showWarning}
    <span class="streak-warning">{t.streak.dontLose}</span>
  {/if}
</div>

<style>
  .streak-badge {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 12px 14px;
    position: relative;
    overflow: hidden;
  }

  .streak-badge.hot {
    border-color: rgba(255, 149, 0, 0.3);
    background: rgba(255, 149, 0, 0.05);
  }

  .streak-icon {
    font-size: 24px;
    flex-shrink: 0;
  }

  .streak-info {
    display: flex;
    align-items: baseline;
    gap: 4px;
  }

  .streak-count {
    font-size: 22px;
    font-weight: 800;
    color: white;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .streak-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
  }

  .streak-warning {
    font-size: 9px;
    color: rgba(255, 149, 0, 0.8);
    position: absolute;
    bottom: 4px;
    right: 10px;
  }
</style>
