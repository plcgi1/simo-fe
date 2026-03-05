<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';

  let { level = 1, totalXp = 0 }: {
    level: number;
    totalXp: number;
  } = $props();

  const t = $derived(localeStore.t);

  // XP required to reach next level: (level+1) * level * 25
  const currentLevelXp = $derived(level * (level - 1) * 25);
  const nextLevelXp = $derived((level + 1) * level * 25);
  const xpInLevel = $derived(totalXp - currentLevelXp);
  const xpNeeded = $derived(nextLevelXp - currentLevelXp);
  const progressPercent = $derived(xpNeeded > 0 ? Math.min(100, (xpInLevel / xpNeeded) * 100) : 0);
</script>

<div class="brain-level">
  <div class="level-top">
    <span class="level-icon">🧠</span>
    <span class="level-number">{level}</span>
    <span class="level-label">{t.brainLevel.level}</span>
  </div>
  <div class="xp-bar">
    <div class="xp-fill" style="width: {progressPercent}%"></div>
  </div>
  <span class="xp-text">{xpInLevel} / {xpNeeded} XP</span>
</div>

<style>
  .brain-level {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 12px 14px;
  }

  .level-top {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .level-icon {
    font-size: 18px;
  }

  .level-number {
    font-size: 22px;
    font-weight: 800;
    color: white;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .level-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
  }

  .xp-bar {
    height: 4px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 2px;
    overflow: hidden;
  }

  .xp-fill {
    height: 100%;
    background: linear-gradient(90deg, #64ccff, #7877c6);
    border-radius: 2px;
    transition: width 0.5s ease;
  }

  .xp-text {
    font-size: 9px;
    color: rgba(255, 255, 255, 0.3);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
