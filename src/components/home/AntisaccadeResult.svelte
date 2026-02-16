<script lang="ts">
  import { antisaccadeStore } from '../../stores/antisaccadeStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';

  const t = $derived(localeStore.t);
  const result = $derived(antisaccadeStore.sessionResult);

  const RADIUS = 90;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const accuracyProgress = $derived((result?.accuracyPercent ?? 0) / 100);
  const dashOffset = $derived(CIRCUMFERENCE * (1 - accuracyProgress));

  function handleRetry() {
    antisaccadeStore.reset();
    antisaccadeStore.startSession();
  }

  function handleClose() {
    antisaccadeStore.reset();
  }
</script>

{#if result}
  <div class="result-overlay">
    <div class="result-modal">
      <h2 class="result-title">{t.result.antisaccadeTitle}</h2>

      <!-- Accuracy circle -->
      <div class="circle-container">
        <svg viewBox="0 0 200 200" class="progress-svg">
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            stroke-width="12"
          />
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke="#feca57"
            stroke-width="12"
            stroke-linecap="round"
            stroke-dasharray={CIRCUMFERENCE}
            stroke-dashoffset={dashOffset}
            transform="rotate(-90 100 100)"
            class="progress-circle"
          />
        </svg>
        <div class="circle-content">
          <span class="accuracy-label">{t.result.accuracy}</span>
          <span class="accuracy-value">{result.accuracyPercent}%</span>
        </div>
      </div>

      <!-- Stats grid -->
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-label">{t.result.avgRt}</span>
          <span class="stat-value">{result.averageRtMs} {t.antisaccade.ms}</span>
        </div>

        <div class="stat-item">
          <span class="stat-label">{t.result.correct}</span>
          <span class="stat-value stat-correct">{result.correctCount}</span>
        </div>

        <div class="stat-item">
          <span class="stat-label">{t.result.errors}</span>
          <span class="stat-value stat-error">{result.incorrectCount}</span>
        </div>

        <div class="stat-item">
          <span class="stat-label">{t.result.missed}</span>
          <span class="stat-value stat-missed">{result.missedCount}</span>
        </div>
      </div>

      <!-- Actions -->
      <div class="actions">
        <button class="btn btn-primary" onclick={handleRetry}>
          {t.result.retry}
        </button>
        <button class="btn btn-secondary" onclick={handleClose}>
          {t.result.close}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .result-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 15, 35, 0.95);
    backdrop-filter: blur(10px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fade-in 0.3s ease;
  }

  .result-modal {
    background: linear-gradient(135deg, rgba(26, 26, 46, 0.9), rgba(22, 33, 62, 0.9));
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 32px 24px;
    max-width: 380px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  }

  .result-title {
    font-size: 24px;
    font-weight: 700;
    margin: 0;
    background: linear-gradient(135deg, #ff6b6b, #feca57);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .circle-container {
    position: relative;
    width: 200px;
    height: 200px;
  }

  .progress-svg {
    width: 100%;
    height: 100%;
  }

  .progress-circle {
    transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1);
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

  .accuracy-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .accuracy-value {
    font-size: 48px;
    font-weight: 700;
    color: #feca57;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    width: 100%;
  }

  .stat-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .stat-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .stat-value {
    font-size: 20px;
    font-weight: 600;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .stat-correct {
    color: #00e68a;
  }

  .stat-error {
    color: #ff4444;
  }

  .stat-missed {
    color: rgba(255, 255, 255, 0.4);
  }

  .actions {
    display: flex;
    gap: 12px;
    width: 100%;
  }

  .btn {
    flex: 1;
    padding: 14px 24px;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  .btn-primary {
    background: linear-gradient(135deg, #ff6b6b, #feca57);
    color: white;
    box-shadow: 0 4px 20px rgba(255, 107, 107, 0.3);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .btn:active {
    transform: scale(0.97);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
