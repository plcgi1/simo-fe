<script lang="ts">
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { fetchSimonHistory } from '../../services/api';
  import { calculateCognitiveAge } from '../../utils/cognitiveAge';
  import type { SimonSessionResult } from '../../types/simon';
  import SimonTask from './SimonTask.svelte';
  import BreathingTimer from './BreathingTimer.svelte';
  import AntisaccadeTask from './AntisaccadeTask.svelte';

  const t = $derived(localeStore.t);
  const phase = $derived(trainingStore.phase);
  const training = $derived(trainingStore.currentTraining);
  const currentPractice = $derived(trainingStore.currentPractice);
  const currentIndex = $derived(trainingStore.currentIndex);
  const totalPractices = $derived(trainingStore.totalPractices);
  const lastResult = $derived(trainingStore.lastResult);

  const practiceType = $derived(currentPractice?.type ?? null);
  const isLastPractice = $derived(currentIndex >= totalPractices);

  // Before/after Simon data for summary screen
  const simonBefore = $derived(trainingStore.simonBefore as SimonSessionResult | null);
  const simonAfter = $derived(trainingStore.simonAfter as SimonSessionResult | null);
  const hasComparison = $derived(simonBefore !== null && simonAfter !== null);

  // Personal best from history
  let bestSimonEffect = $state<number | null>(null);
  let bestDate = $state('');

  $effect(() => {
    if (phase === 'completed') {
      fetchSimonHistory().then(history => {
        if (history.length > 0) {
          const best = history.reduce((min, h) => h.simonEffectMs < min.simonEffectMs ? h : min);
          bestSimonEffect = best.simonEffectMs;
          bestDate = best.date;
        }
      });
    }
  });

  // Cognitive tax bar max for scaling (use 600ms as visual max)
  const BAR_MAX = 600;
  function barWidth(ms: number): number {
    return Math.min(100, Math.max(5, (ms / BAR_MAX) * 100));
  }

  function formatDelta(before: number, after: number, lowerIsBetter: boolean) {
    const diff = after - before;
    const improved = lowerIsBetter ? diff < 0 : diff > 0;
    return {
      text: `${diff > 0 ? '+' : ''}${Math.round(diff)}`,
      color: Math.abs(diff) < 1 ? 'rgba(255,255,255,0.5)' : improved ? '#00e68a' : '#ff4444',
      arrow: Math.abs(diff) < 1 ? '' : improved ? (lowerIsBetter ? '↓' : '↑') : (lowerIsBetter ? '↑' : '↓'),
    };
  }

  // Is this the first simon result (test "before")?
  const isFirstSimon = $derived(lastResult?.type === 'simon' && currentIndex === 1);

  // Completion is handled by executors via callbacks (no $effect).
  // Close = user pressed ✕ during practice.
  function handleClose() {
    trainingStore.stop();
  }
</script>

{#if phase === 'running' || phase === 'startingPractice' || phase === 'checkNext'}
  {#if practiceType === 'breathing'}
    <BreathingTimer inTraining={totalPractices > 1} onClose={handleClose} />
    {#if totalPractices > 1}
      <div class="training-progress-overlay">
        <div class="progress-bar">
          {#each Array(totalPractices) as _, i}
            <div class="progress-segment" class:filled={i < currentIndex} class:active={i === currentIndex}></div>
          {/each}
        </div>
        <span class="progress-text">{currentIndex + 1}/{totalPractices}</span>
      </div>
    {/if}

  {:else if practiceType === 'antisaccade'}
    <AntisaccadeTask onClose={handleClose} />
    {#if totalPractices > 1}
      <div class="training-progress-overlay">
        <div class="progress-bar">
          {#each Array(totalPractices) as _, i}
            <div class="progress-segment" class:filled={i < currentIndex} class:active={i === currentIndex}></div>
          {/each}
        </div>
        <span class="progress-text">{currentIndex + 1}/{totalPractices}</span>
      </div>
    {/if}
  {:else if practiceType === 'simon'}
    <SimonTask onClose={handleClose} />
  {/if}

{:else if phase === 'practiceDone'}
  <div class="fullscreen practice-done-screen">
    {#if totalPractices > 1}
      <div class="training-progress-overlay">
        <div class="progress-bar">
          {#each Array(totalPractices) as _, i}
            <div class="progress-segment" class:filled={i < currentIndex} class:active={i === currentIndex}></div>
          {/each}
        </div>
        <span class="progress-text">{currentIndex}/{totalPractices}</span>
      </div>
    {/if}

    <div class="practice-done-body">
      <div class="done-check">✓</div>

      {#if lastResult?.type === 'breathing'}
        <h2 class="done-title">{t.breathing.practices[lastResult.breathingSlug]?.name ?? lastResult.breathingSlug}</h2>
        <p class="done-subtitle">{t.training.completed}</p>
        <div class="done-stats">
          <div class="done-stat">
            <span class="done-stat-value">{lastResult.totalRounds}</span>
            <span class="done-stat-label">{t.breathing.rounds}</span>
          </div>
        </div>

      {:else if lastResult?.type === 'antisaccade'}
        <h2 class="done-title">{t.antisaccade.title}</h2>
        <p class="done-subtitle">{t.training.completed}</p>
        <div class="done-stats">
          <div class="done-stat">
            <span class="done-stat-value">{lastResult.antisaccade?.accuracyPercent ?? 0}%</span>
            <span class="done-stat-label">{t.result.accuracy}</span>
          </div>
          <div class="done-stat">
            <span class="done-stat-value">{Math.round(lastResult.antisaccade?.averageRtMs ?? 0)}</span>
            <span class="done-stat-label">{t.result.avgRt}</span>
          </div>
          <div class="done-stat">
            <span class="done-stat-value">{lastResult.antisaccade?.correctCount ?? 0}/{lastResult.antisaccade?.totalTrials ?? 0}</span>
            <span class="done-stat-label">{t.result.correct}</span>
          </div>
        </div>

      {:else if lastResult?.type === 'simon'}
        <h2 class="done-title">{t.simon.title}</h2>
        <p class="done-subtitle">{isFirstSimon ? t.training.simonBefore : t.training.completed}</p>
        <div class="done-stats">
          <div class="done-stat">
            <span class="done-stat-value">{lastResult.simon?.accuracyPercent ?? 0}%</span>
            <span class="done-stat-label">{t.result.accuracy}</span>
          </div>
          <div class="done-stat">
            <span class="done-stat-value">{Math.round(lastResult.simon?.averageRtMs ?? 0)}</span>
            <span class="done-stat-label">{t.result.avgRt}</span>
          </div>
          <div class="done-stat">
            <span class="done-stat-value">{Math.round(lastResult.simon?.simonEffectMs ?? 0)}</span>
            <span class="done-stat-label">{t.result.simonEffect}</span>
          </div>
          <div class="done-stat">
            <span class="done-stat-value">{calculateCognitiveAge(lastResult.simon?.simonEffectMs ?? 40)}</span>
            <span class="done-stat-label">{t.result.cognitiveAge}</span>
          </div>
        </div>
        {#if isFirstSimon}
          <p class="remember-hint">{t.training.rememberResults}</p>
        {/if}

      {:else}
        <h2 class="done-title">{t.training.practiceDone}</h2>
      {/if}

      <button class="btn btn-primary" onclick={() => trainingStore.next()}>
        {isLastPractice ? t.training.done : `${t.training.continue} →`}
      </button>
      {#if !isLastPractice}
        <button class="btn-text" onclick={() => trainingStore.stop()}>
          {t.training.stopTraining}
        </button>
      {/if}
    </div>
  </div>

{:else if phase === 'completed'}
  <div class="fullscreen summary-screen">
    <div class="summary-body">
      <!-- Header -->
      {#if training}
        <div class="summary-icon">{training.icon}</div>
        <h2 class="summary-title">
          {t.training.trainings[training.slug]?.name ?? training.slug}
        </h2>
        <p class="summary-subtitle">{t.training.trainingDone}</p>
      {/if}

      <!-- Before/After comparison -->
      {#if hasComparison && simonBefore && simonAfter}
        {@const ageBefore = calculateCognitiveAge(simonBefore.simonEffectMs)}
        {@const ageAfter = calculateCognitiveAge(simonAfter.simonEffectMs)}
        {@const ageDelta = ageAfter - ageBefore}
        {@const rtDelta = formatDelta(simonBefore.averageRtMs, simonAfter.averageRtMs, true)}
        {@const accDelta = formatDelta(simonBefore.accuracyPercent, simonAfter.accuracyPercent, false)}
        {@const seDelta = formatDelta(simonBefore.simonEffectMs, simonAfter.simonEffectMs, true)}

        <!-- Cognitive Age before/after -->
        <div class="age-comparison-card">
          <p class="age-comparison-title">{t.training.cognitiveAge}</p>
          <div class="age-numbers">
            <div class="age-col">
              <span class="age-big">{ageBefore}</span>
              <span class="age-sub">{t.training.cognitiveAgeBefore}</span>
            </div>
            <span class="age-arrow">→</span>
            <div class="age-col">
              <span class="age-big">{ageAfter}</span>
              <span class="age-sub">{t.training.cognitiveAgeAfter}</span>
            </div>
          </div>
          <div class="age-delta" style="color: {ageDelta < 0 ? '#00e68a' : ageDelta > 0 ? '#ff4444' : 'rgba(255,255,255,0.5)'}">
            {ageDelta > 0 ? '+' : ''}{ageDelta} {t.training.years} {ageDelta < 0 ? '↓' : ageDelta > 0 ? '↑' : ''}
          </div>
        </div>

        <div class="comparison-card">
          <div class="comparison-header">
            <span></span>
            <span class="comparison-col-label">{t.training.beforeTraining}</span>
            <span class="comparison-col-label">{t.training.afterTraining}</span>
            <span class="comparison-col-label">{t.training.delta}</span>
          </div>

          <div class="comparison-row">
            <span class="comparison-label">{t.training.avgRt}</span>
            <span class="comparison-value">{Math.round(simonBefore.averageRtMs)}</span>
            <span class="comparison-value">{Math.round(simonAfter.averageRtMs)}</span>
            <span class="comparison-delta" style="color: {rtDelta.color}">
              {rtDelta.text} {rtDelta.arrow}
            </span>
          </div>

          <div class="comparison-row">
            <span class="comparison-label">{t.training.accuracy}</span>
            <span class="comparison-value">{simonBefore.accuracyPercent}%</span>
            <span class="comparison-value">{simonAfter.accuracyPercent}%</span>
            <span class="comparison-delta" style="color: {accDelta.color}">
              {accDelta.text}% {accDelta.arrow}
            </span>
          </div>

          <div class="comparison-row highlight-row">
            <span class="comparison-label">{t.training.simonEffect}</span>
            <span class="comparison-value">{Math.round(simonBefore.simonEffectMs)}</span>
            <span class="comparison-value">{Math.round(simonAfter.simonEffectMs)}</span>
            <span class="comparison-delta" style="color: {seDelta.color}">
              {seDelta.text} {seDelta.arrow}
            </span>
          </div>
        </div>

        <!-- Cognitive tax bars -->
        <div class="tax-card">
          <h3 class="tax-title">{t.training.cognitiveTax}</h3>
          <div class="tax-bars">
            <div class="tax-row">
              <span class="tax-label">{t.training.congruentBar}</span>
              <div class="tax-bar-track">
                <div class="tax-bar-fill congruent" style="width: {barWidth(simonAfter.congruentAvgRtMs)}%"></div>
              </div>
              <span class="tax-ms">{Math.round(simonAfter.congruentAvgRtMs)}</span>
            </div>
            <div class="tax-row">
              <span class="tax-label">{t.training.incongruentBar}</span>
              <div class="tax-bar-track">
                <div class="tax-bar-fill incongruent" style="width: {barWidth(simonAfter.incongruentAvgRtMs)}%"></div>
              </div>
              <span class="tax-ms">{Math.round(simonAfter.incongruentAvgRtMs)}</span>
            </div>
          </div>
          <div class="tax-delta">
            +{Math.round(simonAfter.simonEffectMs)} {t.training.ms}
          </div>
        </div>

        <!-- Personal best -->
        {#if bestSimonEffect !== null}
          {@const isNewRecord = simonAfter.simonEffectMs < bestSimonEffect}
          <div class="best-card" class:new-record={isNewRecord}>
            {#if isNewRecord}
              <span class="best-badge">{t.training.newRecord}</span>
            {/if}
            <span class="best-label">{t.training.yourBest}: {t.training.simonEffect}</span>
            <span class="best-value">{isNewRecord ? Math.round(simonAfter.simonEffectMs) : bestSimonEffect} {t.training.ms}</span>
          </div>
        {/if}
      {/if}

      <button class="btn btn-primary" onclick={() => trainingStore.reset()}>
        {t.training.done}
      </button>
    </div>
  </div>

{:else if phase === 'error'}
  <div class="fullscreen">
    <div class="prompt-body">
      <div class="prompt-icon">⚠️</div>
      <h2 class="prompt-title">Error</h2>
      <button class="btn btn-primary" onclick={() => trainingStore.reset()}>
        {t.training.done}
      </button>
    </div>
  </div>
{/if}

<style>
  .fullscreen {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: white;
  }

  .summary-screen {
    justify-content: flex-start;
    overflow-y: auto;
  }

  .prompt-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 40px 20px;
    max-width: 360px;
    text-align: center;
  }

  .prompt-icon {
    font-size: 56px;
    margin-bottom: 8px;
  }

  .prompt-title {
    font-size: 22px;
    font-weight: 700;
    margin: 0;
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
    margin-top: 8px;
  }

  .btn-primary {
    background: linear-gradient(135deg, #64ccff, #7877c6);
    color: white;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }

  .btn:active {
    transform: scale(0.97);
  }

  /* Training progress overlay */
  .training-progress-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 101;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 20px;
    background: linear-gradient(180deg, rgba(15, 15, 35, 0.9) 0%, transparent 100%);
  }

  .progress-bar {
    flex: 1;
    display: flex;
    gap: 4px;
  }

  .progress-segment {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.15);
    transition: background 0.3s ease;
  }

  .progress-segment.filled {
    background: #64ccff;
  }

  .progress-segment.active {
    background: rgba(100, 204, 255, 0.5);
  }

  .progress-text {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }

  /* Summary */
  .summary-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 20px 100px;
    max-width: 428px;
    margin: 0 auto;
    width: 100%;
    gap: 8px;
  }

  .summary-icon {
    font-size: 48px;
    margin-bottom: 8px;
  }

  .summary-title {
    font-size: 22px;
    font-weight: 700;
    margin: 0 0 8px;
  }

  .summary-subtitle {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.6);
    margin: 0 0 24px;
  }

  /* Practice Done screen */
  .practice-done-screen {
    justify-content: center;
  }

  .practice-done-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 40px 20px;
    max-width: 360px;
    text-align: center;
  }

  .done-check {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: rgba(0, 230, 138, 0.15);
    border: 2px solid rgba(0, 230, 138, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    color: #00e68a;
    margin-bottom: 12px;
  }

  .done-title {
    font-size: 22px;
    font-weight: 700;
    margin: 0;
  }

  .done-subtitle {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0 0 16px;
  }

  .done-stats {
    display: flex;
    gap: 24px;
    margin: 8px 0 24px;
  }

  .done-stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .done-stat-value {
    font-size: 20px;
    font-weight: 700;
    color: #64ccff;
  }

  .done-stat-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    text-transform: lowercase;
  }

  .btn-text {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.4);
    font-size: 14px;
    cursor: pointer;
    padding: 12px 16px;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    margin-top: 8px;
  }

  .btn-text:active {
    color: rgba(255, 255, 255, 0.6);
  }

  /* Remember hint on first simon */
  .remember-hint {
    font-size: 13px;
    color: rgba(100, 204, 255, 0.7);
    font-style: italic;
    margin: 4px 0 8px;
  }

  /* Cognitive Age before/after card */
  .age-comparison-card {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(100, 204, 255, 0.15);
    border-radius: 16px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .age-comparison-title {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .age-numbers {
    display: flex;
    align-items: center;
    gap: 24px;
  }

  .age-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .age-big {
    font-size: 48px;
    font-weight: 800;
    color: white;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .age-sub {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    text-transform: lowercase;
  }

  .age-arrow {
    font-size: 28px;
    color: rgba(255, 255, 255, 0.3);
    margin-top: -16px;
  }

  .age-delta {
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  /* Before/After comparison card */
  .comparison-card {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .comparison-header {
    display: grid;
    grid-template-columns: 1fr 60px 60px 70px;
    gap: 8px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: 4px;
  }

  .comparison-col-label {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .comparison-row {
    display: grid;
    grid-template-columns: 1fr 60px 60px 70px;
    gap: 8px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  }

  .comparison-row:last-child {
    border-bottom: none;
  }

  .highlight-row {
    background: rgba(100, 204, 255, 0.04);
    border-radius: 8px;
    margin: 4px -8px 0;
    padding: 10px 8px;
    border-bottom: none;
  }

  .comparison-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.6);
    display: flex;
    align-items: center;
  }

  .comparison-value {
    font-size: 15px;
    font-weight: 600;
    color: white;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .comparison-delta {
    font-size: 14px;
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* Cognitive tax card */
  .tax-card {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 16px;
  }

  .tax-title {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.7);
    margin: 0 0 12px;
  }

  .tax-bars {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .tax-row {
    display: grid;
    grid-template-columns: 100px 1fr 45px;
    gap: 10px;
    align-items: center;
  }

  .tax-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
  }

  .tax-bar-track {
    height: 20px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 10px;
    overflow: hidden;
  }

  .tax-bar-fill {
    height: 100%;
    border-radius: 10px;
    transition: width 1s ease-out;
  }

  .tax-bar-fill.congruent {
    background: linear-gradient(90deg, #64ccff, #4488ff);
  }

  .tax-bar-fill.incongruent {
    background: linear-gradient(90deg, #7877c6, #9966cc);
  }

  .tax-ms {
    font-size: 13px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.7);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .tax-delta {
    text-align: center;
    margin-top: 10px;
    font-size: 15px;
    font-weight: 700;
    color: #64ccff;
  }

  /* Personal best card */
  .best-card {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .best-card.new-record {
    border-color: rgba(0, 230, 138, 0.3);
    background: rgba(0, 230, 138, 0.06);
  }

  .best-badge {
    font-size: 12px;
    font-weight: 700;
    color: #00e68a;
    flex-shrink: 0;
  }

  .best-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    flex: 1;
  }

  .best-value {
    font-size: 16px;
    font-weight: 700;
    color: white;
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }
</style>
