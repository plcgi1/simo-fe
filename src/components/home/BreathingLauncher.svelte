<script lang="ts">
  import type { BreathingPractice } from '../../types/breathing';
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';

  interface Props {
    practices: BreathingPractice[];
  }

  let { practices }: Props = $props();

  const t = $derived(localeStore.t);

  function handleStart(practice: BreathingPractice) {
    breathingStore.start(practice, 0);
  }

  function formatSettings(practice: BreathingPractice): string {
    if (practice.settings.length > 1) {
      const totalRounds = practice.settings.reduce((sum, s) => sum + s.rounds, 0);
      return `${practice.settings.length} ${t.breathing.levels} · ${totalRounds} ${t.breathing.rounds}`;
    }
    const s = practice.settings[0];
    const parts: string[] = [];
    if (s.inhale) parts.push(`${s.inhale}${t.breathing.secInhale}`);
    if (s.holdIn) parts.push(`${s.holdIn}${t.breathing.secHold}`);
    if (s.exhale) parts.push(`${s.exhale}${t.breathing.secExhale}`);
    if (s.holdOut) parts.push(`${s.holdOut}${t.breathing.secHold}`);
    return parts.join(' · ') + ` · ${s.rounds} ${t.breathing.rounds}`;
  }
</script>

<div class="breathing-section">
  <h3 class="section-title">{t.breathing.sectionTitle}</h3>

  {#each practices as practice, index}
    <div class="practice-card">
      <div class="practice-icon">{practice.icon}</div>
      <div class="practice-info">
        <div class="practice-name">{t.breathing.practices[practice.slug]?.name ?? practice.slug}</div>
        <div class="practice-desc">{t.breathing.practices[practice.slug]?.desc ?? ''}</div>
        <div class="practice-settings">{formatSettings(practice)}</div>
      </div>
      <button class="start-btn" onclick={() => handleStart(practice)}>
        ▶
      </button>
    </div>
  {/each}
</div>

<style>
  .breathing-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
    margin: 0;
  }

  .practice-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
    transition: background 0.2s ease;
    pointer-events: auto;
    z-index: 1;
  }

  .practice-icon {
    font-size: 32px;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
  }

  .practice-info {
    flex: 1;
    min-width: 0;
  }

  .practice-name {
    font-size: 15px;
    font-weight: 600;
    color: white;
    margin-bottom: 4px;
  }

  .practice-desc {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    line-height: 1.4;
    margin-bottom: 6px;
  }

  .practice-settings {
    font-size: 11px;
    color: rgba(100, 204, 255, 0.7);
    font-variant-numeric: tabular-nums;
  }

   .start-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: none;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    color: white;
    font-size: 16px;
    cursor: pointer;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
    transition: transform 0.15s ease;
    -webkit-tap-highlight-color: transparent;
    pointer-events: auto;
    z-index: 10;
  }

  .start-btn:active {
    transform: scale(0.9);
  }
</style>
