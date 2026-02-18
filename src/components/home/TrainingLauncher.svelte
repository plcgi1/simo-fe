<script lang="ts">
  import type { Training } from '../../types/training';
  import type { BreathingPractice } from '../../types/breathing';
  import { getBreathingPractice, getTrainingEstimatedSeconds } from '../../types/training';
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';

  interface Props {
    trainings: Training[];
    practices: BreathingPractice[];
  }

  let { trainings, practices }: Props = $props();

  const t = $derived(localeStore.t);

  function handleClick(training: Training) {
    trainingStore.openDetail(training);
  }

  function getPracticeIcons(training: Training): string[] {
    return training.practices
      .filter(tp => tp.type !== 'timerDivider')
      .map(tp => {
        if (tp.type === 'breathing' && tp.breathingSlug) {
          return getBreathingPractice(tp.breathingSlug, practices)?.icon ?? '';
        }
        if (tp.type === 'antisaccade') return '⚡';
        if (tp.type === 'simon') return '🧠';
        return '';
      })
      .filter(Boolean);
  }

  function formatEstimatedTime(training: Training): string {
    const seconds = getTrainingEstimatedSeconds(training, practices);
    const minutes = Math.ceil(seconds / 60);
    return `~${minutes} ${t.training.min}`;
  }
</script>

<div class="training-section">
  <h3 class="section-title">{t.training.sectionTitle}</h3>

  {#each trainings as training}
    <button class="training-card" onclick={() => handleClick(training)}>
      <div class="training-icon">{training.icon}</div>
      <div class="training-info">
        <div class="training-name">{t.training.trainings[training.slug]?.name ?? training.slug}</div>
        <div class="training-meta">
          <span class="practice-icons">
            {#each getPracticeIcons(training) as icon, i}
              {#if i > 0}<span class="icon-separator">→</span>{/if}
              <span>{icon}</span>
            {/each}
          </span>
          <span class="training-time">{formatEstimatedTime(training)}</span>
        </div>
      </div>
    </button>
  {/each}
</div>

<style>
  .training-section {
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

  .training-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: white;
    text-align: left;
    width: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  .training-card:active {
    background: rgba(255, 255, 255, 0.08);
    transform: scale(0.98);
  }

  .training-icon {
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

  .training-info {
    flex: 1;
    min-width: 0;
  }

  .training-name {
    font-size: 15px;
    font-weight: 600;
    color: white;
    margin-bottom: 6px;
  }

  .training-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
  }

  .practice-icons {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .icon-separator {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.3);
  }

  .training-time {
    color: rgba(100, 204, 255, 0.7);
    font-variant-numeric: tabular-nums;
  }
</style>
