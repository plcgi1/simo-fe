<script lang="ts">
  import { onMount } from 'svelte';
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { getBreathingPractice, getTrainingEstimatedSeconds } from '../../types/training';
  import { fetchBreathingPractices } from '../../services/api';
  import type { BreathingPractice } from '../../types/breathing';
  import type { TrainingPractice } from '../../types/training';

  let practices = $state<BreathingPractice[]>([]);

  onMount(async () => {
    practices = await fetchBreathingPractices();
  });

  const t = $derived(localeStore.t);
  const locale = $derived(localeStore.locale);
  const training = $derived(trainingStore.currentTraining);
  
  const trainingName = $derived.by(() => {
    if (!training) return '';
    if (training.name?.i18n) {
      return training.name.i18n[locale] || training.name.i18n.en || training.slug;
    }
    return t.training.trainings[training.slug]?.name ?? training.slug;
  });

  const trainingIcon = $derived(training?.icon ?? '📋');

  const estimatedMinutes = $derived(
    training ? Math.ceil(getTrainingEstimatedSeconds(training, practices) / 60) : 0
  );

  function formatSettings(practice: TrainingPractice): string {
    if (practice.type === 'breathing') {
      const slug = practice.slug || practice.breathingSlug;
      if (!slug) return '';
      const bp = getBreathingPractice(slug, practices);
      if (!bp) return '';
      const s = bp.settings[practice.settingsIndex ?? 0];
      if (!s) return '';
      const parts: string[] = [];
      if (s.inhale) parts.push(`${s.inhale}${t.breathing.secInhale}`);
      if (s.holdIn) parts.push(`${s.holdIn}${t.breathing.secHold}`);
      if (s.exhale) parts.push(`${s.exhale}${t.breathing.secExhale}`);
      if (s.holdOut) parts.push(`${s.holdOut}${t.breathing.secHold}`);
      return parts.join(' · ') + ` · ${s.rounds} ${t.breathing.rounds}`;
    }
    if (practice.type === 'antisaccade' || practice.type === 'simon') {
      return `${practice.antisaccadeConfig?.totalTrials ?? 20} trials`;
    }
    return '';
  }

  function getPracticeName(practice: TrainingPractice): string {
    if (practice.name?.i18n) {
      return practice.name.i18n[locale] || practice.name.i18n.en || practice.slug || practice.type;
    }
    if (practice.type === 'breathing') {
      const slug = practice.slug || practice.breathingSlug;
      if (slug) {
        return t.breathing.practices[slug]?.name ?? slug;
      }
    }
    if (practice.type === 'antisaccade') return t.antisaccade.title;
    if (practice.type === 'simon') return t.simon.title;
    return practice.type;
  }

  function getPracticeIcon(practice: TrainingPractice): string {
    if (practice.icon) return practice.icon;
    if (practice.type === 'breathing') {
      const slug = practice.slug || practice.breathingSlug;
      if (slug) {
        const bp = practices.find(p => p.slug === slug);
        return bp?.icon ?? '';
      }
    }
    if (practice.type === 'antisaccade') return '⚡';
    if (practice.type === 'simon') return '🧠';
    return '';
  }

  function handleBack() {
    trainingStore.closeDetail();
  }

  function handleStart() {
    trainingStore.start();
  }
</script>

<div class="training-detail">
  <div class="detail-header">
    <button class="back-btn" onclick={handleBack}>← {t.training.back}</button>
  </div>

  {#if training}
    <div class="detail-body">
      <div class="detail-icon">{trainingIcon}</div>
      <h2 class="detail-title">{trainingName}</h2>
      <p class="detail-meta">
        ~{estimatedMinutes} {t.training.min} · {training.practices.filter(p => p.type !== 'timerDivider').length} {t.training.practices}
      </p>

      <div class="practice-list">
        {#each training.practices.filter(tp => tp.type !== 'timerDivider') as tp, i}
          <div class="practice-item">
            <div class="practice-number">{i + 1}</div>
            <div class="practice-icon">{getPracticeIcon(tp)}</div>
            <div class="practice-info">
              <div class="practice-name">
                {getPracticeName(tp)}
              </div>
              <div class="practice-settings">
                {formatSettings(tp)}
              </div>
            </div>
          </div>
        {/each}
      </div>

      <button class="btn btn-primary" onclick={handleStart}>
        ▶ {t.training.start}
      </button>
    </div>
  {/if}
</div>

<style>
  .training-detail {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
    overflow-y: scroll;
    padding-bottom: 100px;
  }

  .detail-header {
    display: flex;
    align-items: center;
    padding: 16px 20px;
  }

  .back-btn {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.6);
    font-size: 15px;
    cursor: pointer;
    padding: 8px 0;
    -webkit-tap-highlight-color: transparent;
  }

  .detail-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    max-width: 428px;
    margin: 0 auto;
    width: 100%;
  }

  .detail-icon {
    font-size: 56px;
    margin-bottom: 16px;
  }

  .detail-title {
    font-size: 22px;
    font-weight: 700;
    margin: 0 0 8px;
    text-align: center;
  }

  .detail-meta {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0 0 32px;
  }

  .practice-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 32px;
  }

  .practice-item {
    display: flex;
    align-items: center;
    gap: 12px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 14px;
  }

  .practice-number {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: rgba(100, 204, 255, 0.15);
    color: #64ccff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .practice-icon {
    font-size: 24px;
    flex-shrink: 0;
  }

  .practice-info {
    flex: 1;
    min-width: 0;
  }

  .practice-name {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 2px;
  }

  .practice-settings {
    font-size: 11px;
    color: rgba(100, 204, 255, 0.7);
    font-variant-numeric: tabular-nums;
  }

  .btn {
    padding: 16px 48px;
    border: none;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  .btn-primary {
    background: linear-gradient(135deg, #64ccff, #7877c6);
    color: white;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }

  .btn:active {
    transform: scale(0.97);
  }
</style>
