<script lang="ts">
  import { reactionTimeStore } from '../../stores/reactionTimeStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { getInsight, type Insight } from '../../insights/insightEngine';
  import InsightBlock from './InsightBlock.svelte';

  let { onShare }: { onShare?: () => void } = $props();

  const t = $derived(localeStore.t);
  const result = $derived(reactionTimeStore.sessionResult);
  const insight = $derived.by((): Insight | null => {
    if (!result) return null;
    return getInsight(result, localeStore.locale);
  });

  function handleRetry() {
    reactionTimeStore.reset();
    reactionTimeStore.startSession();
  }

  function handleClose() {
    reactionTimeStore.reset();
  }

  function handleShare() {
    onShare?.();
  }

  function rtRating(avgMs: number): string {
    if (avgMs < 200) return t.reactionTime.ratingExcellent;
    if (avgMs < 250) return t.reactionTime.ratingGood;
    if (avgMs < 300) return t.reactionTime.ratingAverage;
    if (avgMs < 400) return t.reactionTime.ratingSlow;
    return t.reactionTime.ratingVerySlow;
  }

  function rtColor(avgMs: number): string {
    if (avgMs < 200) return '#2ecc71';
    if (avgMs < 250) return '#27ae60';
    if (avgMs < 300) return '#f1c40f';
    if (avgMs < 400) return '#e67e22';
    return '#e74c3c';
  }
</script>

{#if result}
<div class="result-overlay">
  <div class="result-card">
    <h2 class="result-title">{t.reactionTime.resultTitle}</h2>

    <div class="main-result">
      <span class="avg-rt" style="color: {rtColor(result.averageRtMs)}">{result.averageRtMs}</span>
      <span class="avg-label">{t.reactionTime.ms}</span>
      <span class="rating" style="color: {rtColor(result.averageRtMs)}">{rtRating(result.averageRtMs)}</span>
    </div>

    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-value">{result.bestRtMs}</span>
        <span class="stat-label">{t.reactionTime.best}, {t.reactionTime.ms}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.worstRtMs}</span>
        <span class="stat-label">{t.reactionTime.worst}, {t.reactionTime.ms}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.totalTrials}</span>
        <span class="stat-label">{t.reactionTime.trials}</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{result.falseStarts}</span>
        <span class="stat-label">{t.reactionTime.falseStarts}</span>
      </div>
    </div>

    {#if insight}
      <InsightBlock {insight} />
    {/if}

    <div class="actions">
      <button class="btn btn-primary" onclick={handleRetry}>{t.result.retry}</button>
      <button class="btn btn-share" onclick={handleShare}>{t.reactionTime.share}</button>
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
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .main-result {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .avg-rt {
    font-size: 64px;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .avg-label {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.5);
    margin-top: -4px;
  }

  .rating {
    font-size: 16px;
    font-weight: 600;
    margin-top: 4px;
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
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    color: white;
    box-shadow: 0 4px 20px rgba(46, 204, 113, 0.3);
  }

  .btn-primary:active {
    transform: scale(0.97);
  }

  .btn-share {
    background: rgba(46, 204, 113, 0.15);
    color: #2ecc71;
    border: 1px solid rgba(46, 204, 113, 0.3);
  }

  .btn-share:active {
    transform: scale(0.97);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }
</style>
