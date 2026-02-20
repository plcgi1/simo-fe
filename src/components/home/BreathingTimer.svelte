<script lang="ts">
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import type { BreathingPhase } from '../../types/breathing';

  // Prop: указывает что мы в режиме тренировки (не показываем кнопку "Готово")
  let { inTraining = false, onClose }: { inTraining?: boolean; onClose?: () => void } = $props();

  const RADIUS = 110;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const t = $derived(localeStore.t);
  const dashOffset = $derived(CIRCUMFERENCE * (1 - breathingStore.progress));
  const displayTime = $derived(Math.ceil(breathingStore.phaseTimeRemaining));
  const sessionPhase = $derived(breathingStore.sessionPhase);
  const currentRound = $derived(breathingStore.currentRound);
  const totalRounds = $derived(breathingStore.totalRounds);
  const currentPhase = $derived(breathingStore.currentPhase);
  const practiceSlug = $derived(breathingStore.currentPractice?.slug ?? '');
  const practiceName = $derived(t.breathing.practices[practiceSlug]?.name ?? practiceSlug);
  const currentSettingsIndex = $derived(breathingStore.currentSettingsIndex);
  const totalSettingsCount = $derived(breathingStore.totalSettingsCount);

  const phaseLabels = $derived<Record<BreathingPhase, string>>({
    inhale: t.breathing.inhale,
    holdIn: t.breathing.holdIn,
    exhale: t.breathing.exhale,
    holdOut: t.breathing.holdOut,
  });
  const phaseLabel = $derived(phaseLabels[currentPhase]);

  const phaseColors: Record<BreathingPhase, string> = {
    inhale: '#64ccff',
    holdIn: '#7877c6',
    exhale: '#4488ff',
    holdOut: '#666666',
  };

  const strokeColor = $derived(phaseColors[currentPhase] ?? '#64ccff');

  function handlePauseResume() {
    if (sessionPhase === 'active') {
      breathingStore.pause();
    } else if (sessionPhase === 'paused') {
      breathingStore.resume();
    }
  }

  function handleStop() {
    breathingStore.reset();
    onClose?.();
  }
</script>

<div class="breathing-timer">
  <div class="timer-header">
    <h2 class="timer-title">{practiceName}</h2>
    <button class="close-btn" onclick={handleStop}>✕</button>
  </div>

  <div class="timer-body">
    {#if sessionPhase === 'completed'}
      <div class="completed">
        <div class="completed-icon">✓</div>
        <h3 class="completed-title">{t.breathing.completed}</h3>
        <p class="completed-text">{totalRounds} {t.breathing.roundsCompleted}</p>
        {#if !inTraining}
          <button class="btn btn-primary" onclick={handleStop}>{t.breathing.done}</button>
        {/if}
      </div>
    {:else}
      <div class="circle-container">
        <svg viewBox="0 0 250 250" class="timer-svg">
          <circle
            cx="125" cy="125" r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            stroke-width="8"
          />
          <circle
            cx="125" cy="125" r={RADIUS}
            fill="none"
            stroke={strokeColor}
            stroke-width="8"
            stroke-linecap="round"
            stroke-dasharray={CIRCUMFERENCE}
            stroke-dashoffset={dashOffset}
            transform="rotate(-90 125 125)"
            class="progress-circle"
          />
        </svg>
        <div class="circle-content">
          <span class="phase-label" style="color: {strokeColor}">{phaseLabel}</span>
          <span class="countdown">{displayTime}</span>
        </div>
      </div>

      {#if totalSettingsCount > 1}
        <div class="level-info">
          {t.breathing.level} {currentSettingsIndex + 1} {t.breathing.roundOf} {totalSettingsCount}
        </div>
      {/if}

      <div class="round-info">
        {t.breathing.round} {currentRound + 1} {t.breathing.roundOf} {totalRounds}
      </div>

      <div class="controls">
        <button class="btn btn-control" onclick={handlePauseResume}>
          {sessionPhase === 'paused' ? `▶ ${t.breathing.resume}` : `⏸ ${t.breathing.pause}`}
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .breathing-timer {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
  }

  .timer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
  }

  .timer-title {
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .close-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.6);
    font-size: 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .timer-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    gap: 32px;
  }

  .circle-container {
    position: relative;
    width: 250px;
    height: 250px;
  }

  .timer-svg {
    width: 100%;
    height: 100%;
  }

  .progress-circle {
    transition: stroke-dashoffset 1.05s linear, stroke 0.5s ease;
  }

  .circle-content {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }

  .phase-label {
    font-size: 16px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 2px;
    transition: color 0.5s ease;
  }

  .countdown {
    font-size: 56px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: white;
  }

  .level-info {
    font-size: 13px;
    font-weight: 600;
    color: rgba(100, 204, 255, 0.6);
  }

  .round-info {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.4);
  }

  .controls {
    display: flex;
    gap: 12px;
  }

  .btn {
    padding: 14px 32px;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .btn-primary {
    background: linear-gradient(135deg, #64ccff, #7877c6);
    color: white;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }

  .btn-control {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .btn:active {
    transform: scale(0.97);
  }

  .completed {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .completed-icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    color: white;
  }

  .completed-title {
    font-size: 22px;
    font-weight: 700;
    color: white;
    margin: 0;
  }

  .completed-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }
</style>
