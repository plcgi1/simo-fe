<script lang="ts">
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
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
        <p class="done-subtitle">{t.training.completed}</p>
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
        </div>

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
      {#if training}
        <div class="summary-icon">{training.icon}</div>
        <h2 class="summary-title">
          {t.training.trainings[training.slug]?.name ?? training.slug}
        </h2>
        <p class="summary-subtitle">{t.training.trainingDone}</p>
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
</style>
