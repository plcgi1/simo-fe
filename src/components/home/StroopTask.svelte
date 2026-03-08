<script lang="ts">
  import { stroopStore } from '../../stores/stroopStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { impactLight } from '../../utils/haptic';
  import { STROOP_COLORS, STROOP_TRAP_COLORS } from '../../types/stroop';
  import type { StroopColor, StroopTrapColor } from '../../types/stroop';

  let { onClose }: { onClose?: () => void } = $props();

  const t = $derived(localeStore.t);

  let instructionTimer = $state<ReturnType<typeof setTimeout> | null>(null);
  let instructionCountdown = $state(5);
  let countdownInterval = $state<ReturnType<typeof setInterval> | null>(null);

  const phase = $derived(stroopStore.phase);
  const currentTrial = $derived(stroopStore.currentTrial);
  const currentTrialIndex = $derived(stroopStore.currentTrialIndex);
  const totalTrials = $derived(stroopStore.config.totalTrials);
  const config = $derived(stroopStore.config);
  const progressPercent = $derived(
    totalTrials > 0 ? ((currentTrialIndex + 1) / totalTrials) * 100 : 0
  );

  // All button colors for response
  const buttonColors = $derived.by<(StroopColor | StroopTrapColor)[]>(() => {
    const colors: (StroopColor | StroopTrapColor)[] = [...config.colors];
    if (config.showTrapButtons) {
      colors.push('pink', 'teal');
    }
    return colors;
  });

  function getHex(color: StroopColor | StroopTrapColor): string {
    if (color in STROOP_COLORS) return STROOP_COLORS[color as StroopColor];
    if (color in STROOP_TRAP_COLORS) return STROOP_TRAP_COLORS[color as StroopTrapColor];
    return '#fff';
  }

  $effect(() => {
    if (phase === 'instruction') {
      instructionCountdown = 5;
      countdownInterval = setInterval(() => {
        instructionCountdown--;
        if (instructionCountdown <= 0 && countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
          stroopStore.skipInstruction();
        }
      }, 1000);

      return () => {
        if (countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
      };
    }
  });

  function handleReady() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    stroopStore.skipInstruction();
  }

  function handleColorClick(color: StroopColor | StroopTrapColor) {
    impactLight();
    stroopStore.respond(color);
  }

  function handleStop() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    stroopStore.stop();
    onClose?.();
  }
</script>

<div class="stroop-task">
  {#if phase === 'instruction'}
    <div class="instruction-screen">
      <div class="instruction-content">
        <h2 class="instruction-title">{t.stroop.title}</h2>
        <div class="instruction-demo">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="#3182CE" />
            <circle cx="60" cy="60" r="24" fill="#E53E3E" />
          </svg>
        </div>
        <p class="instruction-text">{t.stroop.instruction}</p>
        <p class="instruction-hint">{t.stroop.instructionHint}</p>
        <button class="btn-ready" onclick={handleReady}>
          {t.stroop.ready} ({instructionCountdown})
        </button>
      </div>
    </div>
  {:else}
    <!-- Progress bar -->
    <div class="progress-bar">
      <div class="progress-fill" style="width: {progressPercent}%"></div>
    </div>

    <div class="header">
      <h2 class="title">{t.stroop.title}</h2>
      <span class="trial-counter">{currentTrialIndex + 1} / {totalTrials}</span>
      <button class="stop-btn" onclick={handleStop}>✕</button>
    </div>

    <!-- Stimulus area -->
    <div class="game-area">
      {#if phase === 'isi'}
        <!-- Empty screen during ISI -->
        <div class="isi-blank"></div>
      {:else if phase === 'stimulus' && currentTrial}
        <div class="stimulus-container">
          <svg width="160" height="160" viewBox="0 0 160 160" class="stimulus-svg">
            <circle cx="80" cy="80" r="70" fill={getHex(currentTrial.outerColor)} />
            <circle cx="80" cy="80" r="34" fill={getHex(currentTrial.innerColor)} />
          </svg>
        </div>
      {:else if phase === 'feedback' && currentTrial}
        <div class="feedback" class:correct={currentTrial.isCorrect === true} class:incorrect={currentTrial.isCorrect !== true}>
          {#if currentTrial.isCorrect === true}
            <span class="feedback-icon">✓</span>
            <span class="feedback-rt">{Math.round(currentTrial.reactionTimeMs ?? 0)} {t.stroop.ms}</span>
          {:else if currentTrial.isTimeout}
            <span class="feedback-icon missed">—</span>
            <span class="feedback-text">{t.stroop.timeout}</span>
          {:else}
            <span class="feedback-icon">✗</span>
            <span class="feedback-text">{t.stroop.incorrect}</span>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Color buttons -->
    <div class="color-buttons">
      {#each buttonColors as color}
        <button
          class="color-btn"
          style="background-color: {getHex(color)}"
          onclick={() => handleColorClick(color)}
          disabled={phase !== 'stimulus'}
          aria-label={color}
        ></button>
      {/each}
    </div>

    <p class="instruction-bottom">{t.stroop.bottomHint}</p>
  {/if}
</div>

<style>
  .stroop-task {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
  }

  /* Instruction screen */
  .instruction-screen {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .instruction-content {
    max-width: 340px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    text-align: center;
  }

  .instruction-title {
    font-size: 28px;
    font-weight: 700;
    background: linear-gradient(135deg, #38A169, #319795);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .instruction-demo {
    padding: 16px;
  }

  .instruction-text {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.8);
    line-height: 1.5;
    margin: 0;
  }

  .instruction-hint {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);
    margin: 0;
  }

  .btn-ready {
    padding: 14px 40px;
    border: none;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    background: linear-gradient(135deg, #38A169, #319795);
    color: white;
    box-shadow: 0 4px 20px rgba(56, 161, 105, 0.3);
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.2s ease;
  }

  .btn-ready:active {
    transform: scale(0.97);
  }

  /* Progress */
  .progress-bar {
    height: 3px;
    background: rgba(255, 255, 255, 0.1);
    width: 100%;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #38A169, #319795);
    transition: width 0.3s ease;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    padding: 16px 20px;
    gap: 12px;
  }

  .title {
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #38A169, #319795);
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

  /* Game area */
  .game-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    min-height: 250px;
  }

  .isi-blank {
    width: 1px;
    height: 1px;
  }

  .stimulus-container {
    animation: fade-in 0.15s ease;
  }

  .stimulus-svg {
    filter: drop-shadow(0 0 30px rgba(255, 255, 255, 0.1));
  }

  /* Feedback */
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

  /* Color buttons */
  .color-buttons {
    display: flex;
    justify-content: center;
    gap: 12px;
    padding: 20px;
    flex-wrap: wrap;
  }

  .color-btn {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.2);
    cursor: pointer;
    transition: all 0.15s ease;
    -webkit-tap-highlight-color: transparent;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  }

  .color-btn:not(:disabled):active {
    transform: scale(0.9);
    border-color: rgba(255, 255, 255, 0.6);
  }

  .color-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }

  .instruction-bottom {
    text-align: center;
    font-size: 12px;
    color: rgba(255, 255, 255, 1);
    padding: 0 20px 40px;
    margin: 0;
  }

  @keyframes fade-in {
    from { opacity: 0; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1); }
  }
</style>
