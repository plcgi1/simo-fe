<script lang="ts">
  import { antisaccadeStore } from '../../stores/antisaccadeStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { impactLight } from '../../utils/haptic';

  let { onClose }: { onClose?: () => void } = $props();

  const t = $derived(localeStore.t);

  function handleLeftClick() {
    impactLight(); // Тактильная обратная связь
    antisaccadeStore.respond('LEFT');
  }

  function handleRightClick() {
    impactLight(); // Тактильная обратная связь
    antisaccadeStore.respond('RIGHT');
  }

  function handleStop() {
    antisaccadeStore.stop();
    onClose?.();
  }

  const phase = $derived(antisaccadeStore.phase);
  const currentPosition = $derived(antisaccadeStore.currentPosition);
  const currentTrialIndex = $derived(antisaccadeStore.currentTrialIndex);
  const totalTrials = $derived(antisaccadeStore.config.totalTrials);
  const currentTrial = $derived(antisaccadeStore.currentTrial);
  const progressPercent = $derived(
    totalTrials > 0 ? ((currentTrialIndex + 1) / totalTrials) * 100 : 0
  );
</script>

<div class="antisaccade-task">
  <!-- Progress bar -->
  <div class="progress-bar">
    <div class="progress-fill" style="width: {progressPercent}%"></div>
  </div>

  <div class="header">
    <h2 class="title">{t.antisaccade.title}</h2>
    <span class="trial-counter">{currentTrialIndex + 1} / {totalTrials}</span>
    <button class="stop-btn" onclick={handleStop}>✕</button>
  </div>

  <!-- Stimulus area -->
  <div class="game-area">
    {#if phase === 'fixation'}
      <div class="fixation-cross">+</div>
    {:else if phase === 'stimulus' && currentPosition}
      <div class="flash-container">
        <div class="flash {currentPosition.toLowerCase()}">⚡</div>
      </div>
    {:else if phase === 'feedback' && currentTrial}
      <div class="feedback" class:correct={currentTrial.isCorrect === true} class:incorrect={currentTrial.isCorrect !== true}>
        {#if currentTrial.isCorrect === true}
          <span class="feedback-icon">✓</span>
          <span class="feedback-rt">{Math.round(currentTrial.reactionTimeMs ?? 0)} {t.antisaccade.ms}</span>
        {:else if currentTrial.userResponse === null}
          <span class="feedback-icon missed">—</span>
          <span class="feedback-text">{t.antisaccade.missed}</span>
        {:else}
          <span class="feedback-icon">✗</span>
          <span class="feedback-text">{t.antisaccade.incorrect}</span>
        {/if}
      </div>
    {/if}
  </div>

  <!-- Response zones -->
  <div class="response-zones">
    <button
      class="zone zone-left"
      onclick={handleLeftClick}
      disabled={phase !== 'stimulus'}
    >
      <span class="zone-hint">{t.antisaccade.hintLeft}</span>
    </button>
    <div class="zone-divider"></div>
    <button
      class="zone zone-right"
      onclick={handleRightClick}
      disabled={phase !== 'stimulus'}
    >
      <span class="zone-hint">{t.antisaccade.hintRight}</span>
    </button>
  </div>

  <p class="instruction">{t.antisaccade.instruction}</p>
</div>

<style>
  .antisaccade-task {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
  }

  .progress-bar {
    height: 3px;
    background: rgba(255, 255, 255, 0.1);
    width: 100%;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #ff6b6b, #feca57);
    transition: width 0.3s ease;
  }

  .header {
    display: flex;
    align-items: center;
    padding: 16px 20px;
    gap: 12px;
  }

  .title {
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #ff6b6b, #feca57);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
    flex: 1;
  }

  .trial-counter {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    font-variant-numeric: tabular-nums;
  }

  .stop-btn {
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

  .game-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    min-height: 250px;
  }

  .fixation-cross {
    font-size: 48px;
    font-weight: 300;
    color: rgba(255, 255, 255, 0.6);
    user-select: none;
  }

  .flash-container {
    width: 100%;
    height: 100%;
    position: relative;
  }

  .flash {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    font-size: 64px;
    animation: flash-pulse 0.4s ease-in-out infinite;
    filter: drop-shadow(0 0 20px rgba(255, 235, 59, 0.8));
  }

  .flash.left {
    left: 20%;
  }

  .flash.right {
    right: 20%;
  }

  @keyframes flash-pulse {
    0%, 100% {
      opacity: 0.6;
      transform: translateY(-50%) scale(0.9);
    }
    50% {
      opacity: 1;
      transform: translateY(-50%) scale(1.1);
    }
  }

  .feedback {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    animation: fade-in 0.2s ease;
  }

  .feedback-icon {
    font-size: 48px;
    font-weight: 700;
  }

  .feedback.correct .feedback-icon {
    color: #00e68a;
  }

  .feedback.incorrect .feedback-icon {
    color: #ff4444;
  }

  .feedback-icon.missed {
    color: rgba(255, 255, 255, 0.3);
  }

  .feedback-rt {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.6);
    font-variant-numeric: tabular-nums;
  }

  .feedback-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
  }

  .response-zones {
    display: flex;
    height: 200px;
    margin: 0 20px;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .zone {
    flex: 1;
    background: rgba(255, 255, 255, 0.15);
    border: none;
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .zone:not(:disabled):active {
    background: rgba(255, 255, 255, 0.25);
  }

  .zone:disabled {
    cursor: default;
  }

  .zone:disabled .zone-hint {
    opacity: 0.15;
  }

  .zone-divider {
    width: 1px;
    background: rgba(255, 255, 255, .3);
  }

  .zone-hint {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0.4;
    transition: opacity 0.15s ease;
  }

  .instruction {
    text-align: center;
    font-size: 12px;
    color: rgba(255, 255, 255, 1);
    padding: 16px 20px 40px;
    margin: 0;
  }

  @keyframes fade-in {
    from { opacity: 0; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1); }
  }
</style>
