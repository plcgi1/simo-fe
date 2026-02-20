<script lang="ts">
  import { simonTaskStore } from '../../stores/simonTaskStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { calculateCognitiveAge } from '../../utils/cognitiveAge';

  const t = $derived(localeStore.t);
  const result = $derived(simonTaskStore.sessionResult);

  function handleRetry() {
    simonTaskStore.reset();
    simonTaskStore.startSession();
  }

  function handleClose() {
    simonTaskStore.reset();
  }
</script>

{#if result}
<div class="result-overlay">
  <div class="result-card">
    <h2 class="result-title">{t.result.title}</h2>

    <div class="accuracy-circle">
      <svg viewBox="0 0 120 120" class="accuracy-svg">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="8" />
        <circle
          cx="60" cy="60" r="52"
          fill="none"
          stroke="url(#grad)"
          stroke-width="8"
          stroke-linecap="round"
          stroke-dasharray={2 * Math.PI * 52}
          stroke-dashoffset={2 * Math.PI * 52 * (1 - result.accuracyPercent / 100)}
          transform="rotate(-90 60 60)"
        />
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#64ccff" />
            <stop offset="100%" stop-color="#7877c6" />
          </linearGradient>
        </defs>
      </svg>
      <div class="accuracy-value">{result.accuracyPercent}%</div>
      <div class="accuracy-label">{t.result.accuracy}</div>
    </div>

    <!-- Cognitive Age -->
    <div class="cognitive-age-block">
      <span class="ca-value">{calculateCognitiveAge(result.simonEffectMs)}</span>
      <span class="ca-label">{t.result.cognitiveAge}</span>
      <span class="ca-detail">{t.result.simonEffect}: {Math.round(result.simonEffectMs)} {t.simon.ms}</span>
    </div>

    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-value">{result.averageRtMs}</span>
        <span class="stat-label">{t.result.avgRt}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.congruentAvgRtMs}</span>
        <span class="stat-label">{t.result.congruent}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.incongruentAvgRtMs}</span>
        <span class="stat-label">{t.result.incongruent}</span>
      </div>
      <div class="stat-item highlight">
        <span class="stat-value">{result.simonEffectMs}</span>
        <span class="stat-label">{t.result.simonEffect}</span>
      </div>
    </div>

    <div class="counts">
      <span class="count correct">{result.correctCount} {t.result.correct}</span>
      <span class="count incorrect">{result.incorrectCount} {t.result.errors}</span>
      <span class="count missed">{result.missedCount} {t.result.missed}</span>
    </div>

    <div class="actions">
      <button class="btn btn-primary" onclick={handleRetry}>{t.result.retry}</button>
      <button class="btn btn-secondary" onclick={handleClose}>{t.result.close}</button>
    </div>
  </div>
</div>
{/if}

<style>
  .result-overlay {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    overflow-y: auto;
  }

  .result-card {
    max-width: 400px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }

  .result-title {
    font-size: 24px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .accuracy-circle {
    position: relative;
    width: 140px;
    height: 140px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .accuracy-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .accuracy-value {
    font-size: 36px;
    font-weight: 700;
    color: white;
    z-index: 1;
  }

  .accuracy-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    z-index: 1;
    margin-top: -4px;
  }

  .cognitive-age-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .ca-value {
    font-size: 36px;
    font-weight: 800;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
  }

  .ca-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    text-transform: lowercase;
  }

  .ca-detail {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.3);
    margin-top: 2px;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    width: 100%;
  }

  .stat-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .stat-item.highlight {
    border-color: rgba(100, 204, 255, 0.3);
    background: rgba(100, 204, 255, 0.05);
  }

  .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .stat-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.5);
    text-align: center;
  }

  .counts {
    display: flex;
    gap: 16px;
    justify-content: center;
  }

  .count {
    font-size: 13px;
    font-weight: 600;
  }

  .count.correct {
    color: #00e68a;
  }

  .count.incorrect {
    color: #ff4444;
  }

  .count.missed {
    color: rgba(255, 255, 255, 0.4);
  }

  .actions {
    display: flex;
    gap: 12px;
    width: 100%;
  }

  .btn {
    flex: 1;
    padding: 14px;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-primary {
    background: linear-gradient(135deg, #64ccff, #7877c6);
    color: white;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }

  .btn-primary:active {
    transform: scale(0.97);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }
</style>
