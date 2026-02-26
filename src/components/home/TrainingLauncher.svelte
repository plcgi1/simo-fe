<script lang="ts">
  import type { Training } from '../../types/training';
  import type { BreathingPractice } from '../../types/breathing';
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';

  interface Props {
    trainings: Training[];
    practices: BreathingPractice[];
  }

  let { trainings, practices }: Props = $props();

  const t = $derived(localeStore.t);
  const locale = $derived(localeStore.locale);

  function getPracticeIcons(training: Training, practicesList: BreathingPractice[]): string[] {
    return training.practices
      .filter(tp => tp.type !== 'timerDivider')
      .map(tp => {
        if (tp.icon) return tp.icon;
        if (tp.type === 'breathing' && tp.slug) {
          return practicesList.find(p => p.slug === tp.slug)?.icon ?? '';
        }
        if (tp.type === 'antisaccade') return '⚡';
        if (tp.type === 'simon') return '🧠';
        return '';
      })
      .filter(Boolean);
  }

  const practiceIconsMap = $derived(
    new Map(trainings.map(t => [t.slug, getPracticeIcons(t, practices)]))
  );

  function handleClick(training: Training) {
    trainingStore.openDetail(training);
  }

  function getTrainingName(training: Training): string {
    if (training.name?.i18n) {
      return training.name.i18n[locale] || training.name.i18n.en || training.slug;
    }
    return t.training.trainings[training.slug]?.name ?? training.slug;
  }

  function getTrainingTime(training: Training): string {
    let total = 0;
    for (const tp of training.practices) {
      if (tp.type === 'breathing' && tp.slug) {
        const bp = practices.find(p => p.slug === tp.slug);
        if (bp && bp.settings) {
          const s = bp.settings[tp.settingsIndex ?? 0];
          if (s) {
            total += (s.inhale + s.holdIn + s.exhale + s.holdOut) * s.rounds;
          }
        }
      } else if (tp.type === 'antisaccade') {
        total += (tp.antisaccadeConfig?.totalTrials ?? 20) * 2.3;
      } else if (tp.type === 'simon') {
        total += 20 * 2.3;
      }
    }
    const minutes = Math.ceil(total / 60);
    return `~${minutes} ${t.training.min}`;
  }

  function getTrainingIcon(training: Training): string {
    return training.icon ?? '📋';
  }
</script>

<div class="training-section">
  <h3 class="section-title">{t.training.sectionTitle}</h3>

  {#each trainings as training}
    <button class="training-card" onclick={() => handleClick(training)}>
      <div class="training-icon">{getTrainingIcon(training)}</div>
      <div class="training-info">
        <div class="training-name">{getTrainingName(training)}</div>
        <div class="training-meta">
          <span class="practice-icons">
            {#each practiceIconsMap.get(training.slug) || [] as icon, i}
              {#if i > 0}<span class="icon-separator">→</span>{/if}
              <span>{icon}</span>
            {/each}
          </span>
          <span class="training-time">{getTrainingTime(training)}</span>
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
