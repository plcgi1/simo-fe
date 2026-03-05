<script lang="ts">
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import BreathingVisual from './BreathingVisual.svelte';
  import type { BreathingPhase } from '../../types/breathing';

  let { inTraining = false, onClose }: { inTraining?: boolean; onClose?: () => void } = $props();

  const t = $derived(localeStore.t);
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
  {#if sessionPhase === 'completed'}
    <div class="timer-header">
      <h2 class="timer-title">{practiceName}</h2>
      <button class="close-btn" onclick={handleStop}>✕</button>
    </div>
    <div class="completed">
      <div class="completed-icon">✓</div>
      <h3 class="completed-title">{t.breathing.completed}</h3>
      <p class="completed-text">{totalRounds} {t.breathing.roundsCompleted}</p>
      {#if !inTraining}
        <button class="btn btn-primary" onclick={handleStop}>{t.breathing.done}</button>
      {/if}
    </div>
  {:else}
    <BreathingVisual
      progress={breathingStore.progress}
      phase={currentPhase}
      phaseLabel={phaseLabel}
      currentTime={displayTime}
      currentRound={currentRound + 1}
      totalRounds={totalRounds}
      {practiceName}
    />
    
    <div class="controls-overlay">
      {#if totalSettingsCount > 1}
        <div class="level-info">
          {t.breathing.level} {currentSettingsIndex + 1} {t.breathing.roundOf} {totalSettingsCount}
        </div>
      {/if}
      
      <button class="btn btn-control" onclick={handlePauseResume}>
        {sessionPhase === 'paused' ? `▶ ${t.breathing.resume}` : `⏸ ${t.breathing.pause}`}
      </button>
      
      <button class="btn btn-stop" onclick={handleStop}>
        ✕ {t.breathing.done}
      </button>
    </div>
  {/if}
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
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    z-index: 10;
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

  .controls-overlay {
    position: absolute;
    bottom: 40px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 20px;
  }

  .level-info {
    font-size: 13px;
    font-weight: 600;
    color: rgba(100, 204, 255, 0.6);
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

  .btn-stop {
    background: transparent;
    color: rgba(255, 255, 255, 0.4);
    font-size: 13px;
    padding: 10px 20px;
  }

  .btn:active {
    transform: scale(0.97);
  }

  .completed {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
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
