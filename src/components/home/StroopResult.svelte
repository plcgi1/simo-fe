<script lang="ts">
  import { stroopStore } from '../../stores/stroopStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { getStroopInterpretation } from '../../utils/stroopInterpretation';

  let { onComplete }: { onComplete?: (result: any) => void } = $props();

  const t = $derived(localeStore.t);
  const result = $derived(stroopStore.sessionResult);
  const interpretation = $derived(result ? getStroopInterpretation(result.interferenceEffect, t) : '');

  function handleRetry() {
    stroopStore.reset();
    stroopStore.startSession();
  }

  function handleDone() {
    const r = stroopStore.sessionResult;
    stroopStore.reset();
    onComplete?.(r);
  }
</script>

{#if result}
<div class="result-overlay">
  <div class="result-card">
    <h2 class="result-title">{t.stroop.resultTitle}</h2>

    <!-- Interference Effect - main metric -->
    <div class="main-metric">
      <span class="metric-value">{result.interferenceEffect}</span>
      <span class="metric-unit">{t.stroop.ms}</span>
      <span class="metric-label">{t.stroop.interferenceEffect}</span>
    </div>

    <!-- Accuracy circle for incongruent -->
    <div class="accuracy-circle">
      <svg viewBox="0 0 120 120" class="accuracy-svg">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="8" />
        <circle
          cx="60" cy="60" r="52"
          fill="none"
          stroke="url(#stroop-grad)"
          stroke-width="8"
          stroke-linecap="round"
          stroke-dasharray={2 * Math.PI * 52}
          stroke-dashoffset={2 * Math.PI * 52 * (1 - result.accuracyIncongruent / 100)}
          transform="rotate(-90 60 60)"
        />
        <defs>
          <linearGradient id="stroop-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38A169" />
            <stop offset="100%" stop-color="#319795" />
          </linearGradient>
        </defs>
      </svg>
      <div class="accuracy-value">{result.accuracyIncongruent}%</div>
      <div class="accuracy-label">{t.stroop.accuracyIncongruent}</div>
    </div>

    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-value">{result.meanRtCongruent}</span>
        <span class="stat-label">{t.stroop.congruentRt}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.meanRtIncongruent}</span>
        <span class="stat-label">{t.stroop.incongruentRt}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.accuracyCongruent}%</span>
        <span class="stat-label">{t.stroop.accuracyCongruentLabel}</span>
      </div>
      <div class="stat-item highlight">
        <span class="stat-value">{result.interferenceEffect}</span>
        <span class="stat-label">{t.stroop.interferenceLabel}</span>
      </div>
    </div>

    <div class="counts">
      <span class="count correct">{result.correctCount} {t.result.correct}</span>
      <span class="count incorrect">{result.incorrectCount} {t.result.errors}</span>
      <span class="count missed">{result.timeoutCount} {t.stroop.timeouts}</span>
    </div>

    <p class="interpretation">{interpretation}</p>

    <div class="actions">
      <button class="btn btn-primary" onclick={handleRetry}>{t.result.retry}</button>
      <button class="btn btn-secondary" onclick={handleDone}>{t.stroop.done}</button>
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
    background: linear-gradient(135deg, #38A169, #319795);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  /* Main metric - interference effect */
  .main-metric {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .metric-value {
    font-size: 56px;
    font-weight: 800;
    background: linear-gradient(135deg, #38A169, #319795);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .metric-unit {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.4);
    margin-top: -4px;
  }

  .metric-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
  }

  /* Accuracy circle */
  .accuracy-circle {
    position: relative;
    width: 120px;
    height: 120px;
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
    font-size: 28px;
    font-weight: 700;
    color: white;
    z-index: 1;
  }

  .accuracy-label {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.5);
    z-index: 1;
    margin-top: -2px;
    text-align: center;
  }

  /* Stats grid */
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
    border-color: rgba(56, 161, 105, 0.3);
    background: rgba(56, 161, 105, 0.05);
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

  /* Counts */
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

  /* Interpretation */
  .interpretation {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
    text-align: center;
    margin: 0;
    line-height: 1.5;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 12px;
    width: 100%;
  }

  /* Actions */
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
    background: linear-gradient(135deg, #38A169, #319795);
    color: white;
    box-shadow: 0 4px 20px rgba(56, 161, 105, 0.3);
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
