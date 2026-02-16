<script lang="ts">
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { antisaccadeStore } from '../../stores/antisaccadeStore.svelte';
  import { simonTaskStore } from '../../stores/simonTaskStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { getBreathingPractice } from '../../types/training';
  import SimonTask from './SimonTask.svelte';
  import BreathingTimer from './BreathingTimer.svelte';
  import AntisaccadeTask from './AntisaccadeTask.svelte';

  const t = $derived(localeStore.t);
  const phase = $derived(trainingStore.phase);
  const mode = $derived(trainingStore.mode);
  const isPracticeMode = $derived(mode === 'practice');
  const training = $derived(trainingStore.currentTraining);
  const singlePractice = $derived(trainingStore.singlePractice);
  const practiceIndex = $derived(trainingStore.currentPracticeIndex);
  const completedCount = $derived(trainingStore.completedCount);
  const totalPractices = $derived(trainingStore.totalPractices);
  const isLastPractice = $derived(trainingStore.isLastPractice);
  const preSimonResult = $derived(trainingStore.preSimonResult);
  const postSimonResult = $derived(trainingStore.postSimonResult);
  const hasPreSimon = $derived(trainingStore.hasPreSimon);
  const hasPostSimon = $derived(trainingStore.hasPostSimon);
  const hasBothSimon = $derived(trainingStore.hasBothSimon);
  const currentPractice = $derived(trainingStore.currentPractice);

  const breathingPhase = $derived(breathingStore.sessionPhase);
  const antisaccadePhase = $derived(antisaccadeStore.phase);
  const simonPhase = $derived(simonTaskStore.phase);

  // Определяем какой компонент показывать
  const showBreathing = $derived(
    phase === 'running' && currentPractice?.type === 'breathing' && breathingPhase !== 'completed'
  );
  const showAntisaccade = $derived(
    phase === 'running' && currentPractice?.type === 'antisaccade' && antisaccadePhase !== 'finished'
  );

  const sessionName = $derived(
    isPracticeMode && singlePractice
      ? (t.breathing.practices[singlePractice.slug]?.name ?? singlePractice.slug)
      : training ? (t.training.trainings[training.slug]?.name ?? training.slug) : ''
  );
  const sessionIcon = $derived(
    isPracticeMode && singlePractice ? singlePractice.icon : (training?.icon ?? '')
  );

  // Detect Simon test completion during training
  $effect(() => {
    if (phase === 'preSimon' && simonPhase === 'finished') {
      const result = simonTaskStore.sessionResult;
      if (result) {
        trainingStore.onPreSimonComplete(result);
      }
    }
  });

  $effect(() => {
    if (phase === 'postSimon' && simonPhase === 'finished') {
      const result = simonTaskStore.sessionResult;
      if (result) {
        trainingStore.onPostSimonComplete(result);
      }
    }
  });

  // Detect breathing practice completion
  $effect(() => {
    if (phase === 'running' && breathingPhase === 'completed') {
      trainingStore.onPracticeComplete();
    }
  });

  // Detect user closing BreathingTimer (pressing ✕)
  $effect(() => {
    if (phase === 'running' && breathingPhase === 'idle') {
      trainingStore.stop();
    }
  });

  // Detect antisaccade practice completion
  $effect(() => {
    if (phase === 'running' && antisaccadePhase === 'finished') {
      trainingStore.onPracticeComplete();
    }
  });

  // Detect user closing AntisaccadeTask (pressing ✕)
  $effect(() => {
    if (phase === 'running' && antisaccadePhase === 'idle') {
      trainingStore.stop();
    }
  });

  function getNextPracticeName(): string {
    if (!training) return '';
    const nextIndex = practiceIndex + 1;
    const next = training.practices[nextIndex];
    if (next?.type === 'breathing' && next.breathingSlug) {
      const bp = getBreathingPractice(next.breathingSlug);
      if (bp) return t.breathing.practices[bp.slug]?.name ?? bp.slug;
    } else if (next?.type === 'antisaccade') {
      return t.antisaccade.title;
    }
    return '';
  }

  function getNextPracticeIcon(): string {
    if (!training) return '';
    const nextIndex = practiceIndex + 1;
    const next = training.practices[nextIndex];
    if (next?.type === 'breathing' && next.breathingSlug) {
      const bp = getBreathingPractice(next.breathingSlug);
      return bp?.icon ?? '';
    } else if (next?.type === 'antisaccade') {
      return '⚡';
    }
    return '';
  }

  function getCurrentPracticeName(): string {
    if (!training) return '';
    const current = training.practices[practiceIndex];
    if (current?.type === 'breathing' && current.breathingSlug) {
      const bp = getBreathingPractice(current.breathingSlug);
      if (bp) return t.breathing.practices[bp.slug]?.name ?? bp.slug;
    } else if (current?.type === 'antisaccade') {
      return t.antisaccade.title;
    }
    return '';
  }

  function formatRtDiff(pre: number, post: number): { value: string; label: string } {
    const diff = post - pre;
    const sign = diff <= 0 ? '' : '+';
    const label = diff <= 0 ? t.training.better : t.training.worse;
    return { value: `${sign}${diff} ${t.training.ms}`, label };
  }
</script>

{#if phase === 'preSimonPrompt'}
  <!-- Pre-Simon Prompt -->
  <div class="fullscreen">
    <div class="prompt-body">
      <div class="prompt-icon">🧠</div>
      <h2 class="prompt-title">{t.training.simonBeforeTitle}</h2>
      <p class="prompt-desc">{isPracticeMode ? t.training.simonBeforeDescPractice : t.training.simonBeforeDesc}</p>
      <button class="btn btn-primary" onclick={() => trainingStore.startPreSimon()}>
        {t.training.takeTest}
      </button>
      <button class="btn-text" onclick={() => trainingStore.skipPreSimon()}>
        {t.training.skip}
      </button>
    </div>
  </div>

{:else if phase === 'preSimon' || phase === 'postSimon'}
  <!-- Simon Task running -->
  <SimonTask />

{:else if showBreathing}
  <!-- Breathing practice running -->
  <BreathingTimer />
  <!-- Training progress overlay (only for multi-practice trainings) -->
  {#if !isPracticeMode}
    <div class="training-progress-overlay">
      <div class="progress-bar">
        {#each Array(totalPractices) as _, i}
          <div class="progress-segment" class:filled={i < completedCount} class:active={i === practiceIndex}></div>
        {/each}
      </div>
      <span class="progress-text">{completedCount + 1}/{totalPractices}</span>
    </div>
  {/if}

{:else if showAntisaccade}
  <!-- Antisaccade practice running -->
  <AntisaccadeTask />
  <!-- Training progress overlay (only for multi-practice trainings) -->
  {#if !isPracticeMode}
    <div class="training-progress-overlay">
      <div class="progress-bar">
        {#each Array(totalPractices) as _, i}
          <div class="progress-segment" class:filled={i < completedCount} class:active={i === practiceIndex}></div>
        {/each}
      </div>
      <span class="progress-text">{completedCount + 1}/{totalPractices}</span>
    </div>
  {/if}

{:else if phase === 'transition' || (phase === 'running' && breathingPhase === 'completed')}
  <!-- Transition between practices -->
  <div class="fullscreen">
    <div class="prompt-body">
      <div class="progress-bar progress-bar-large">
        {#each Array(totalPractices) as _, i}
          <div class="progress-segment" class:filled={i < completedCount} class:active={i === practiceIndex}></div>
        {/each}
      </div>
      <div class="prompt-icon check-icon">✓</div>
      <h2 class="prompt-title">{getCurrentPracticeName()} {t.training.completed}</h2>

      {#if !isLastPractice}
        <p class="prompt-desc">{t.training.next}: {getNextPracticeIcon()} {getNextPracticeName()}</p>
        <button class="btn btn-primary" onclick={() => trainingStore.nextPractice()}>
          {t.training.continue} →
        </button>
      {/if}

      <button class="btn-text" onclick={() => trainingStore.stop()}>
        {t.training.stopTraining}
      </button>
    </div>
  </div>

{:else if phase === 'postSimonPrompt'}
  <!-- Post-Simon Prompt -->
  <div class="fullscreen">
    <div class="prompt-body">
      <div class="prompt-icon check-icon">✓</div>
      <h2 class="prompt-title">{isPracticeMode ? t.training.practiceDone : t.training.trainingDone}</h2>
      <p class="prompt-desc">{t.training.simonAfterDesc}</p>
      <button class="btn btn-primary" onclick={() => trainingStore.startPostSimon()}>
        {t.training.takeTest}
      </button>
      <button class="btn-text" onclick={() => trainingStore.skipPostSimon()}>
        {t.training.toResults}
      </button>
    </div>
  </div>

{:else if phase === 'summary'}
  <!-- Summary screen -->
  <div class="fullscreen summary-screen">
    <div class="summary-body">
      {#if training}
        <div class="summary-icon">{sessionIcon}</div>
        <h2 class="summary-title">{sessionName}</h2>

        <!-- Pre-Simon Results -->
        {#if hasPreSimon && preSimonResult}
          <div class="summary-section">
            <h3 class="section-label">{t.training.simonBefore}</h3>
            <div class="simon-stats">
              <div class="stat-row">
                <span class="stat-label">{t.training.accuracy}</span>
                <span class="stat-value">{preSimonResult.accuracyPercent}%</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">{t.training.avgRt}</span>
                <span class="stat-value">{preSimonResult.averageRtMs} {t.training.ms}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">{t.training.simonEffect}</span>
                <span class="stat-value">{preSimonResult.simonEffectMs} {t.training.ms}</span>
              </div>
            </div>
          </div>
        {/if}

        <!-- Practices Done (only for training mode) -->
        {#if !isPracticeMode}
          <div class="summary-section">
            <h3 class="section-label">{t.training.practicesDone}</h3>
            <div class="practices-done">
              {#each training.practices as tp, i}
                {#if tp.type === 'breathing' && tp.breathingSlug}
                  {@const bp = getBreathingPractice(tp.breathingSlug)}
                  {#if bp}
                    <div class="practice-done-item" class:completed={i < completedCount}>
                      <span class="done-check">{i < completedCount ? '✓' : '○'}</span>
                      <span class="done-icon">{bp.icon}</span>
                      <span class="done-name">{t.breathing.practices[bp.slug]?.name ?? bp.slug}</span>
                    </div>
                  {/if}
                {:else if tp.type === 'antisaccade'}
                  <div class="practice-done-item" class:completed={i < completedCount}>
                    <span class="done-check">{i < completedCount ? '✓' : '○'}</span>
                    <span class="done-icon">⚡</span>
                    <span class="done-name">{t.antisaccade.title}</span>
                  </div>
                {/if}
              {/each}
            </div>
          </div>
        {/if}

        <!-- Post-Simon Results -->
        {#if hasPostSimon && postSimonResult}
          <div class="summary-section">
            <h3 class="section-label">{t.training.simonAfter}</h3>
            <div class="simon-stats">
              <div class="stat-row">
                <span class="stat-label">{t.training.accuracy}</span>
                <span class="stat-value">{postSimonResult.accuracyPercent}%</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">{t.training.avgRt}</span>
                <span class="stat-value">{postSimonResult.averageRtMs} {t.training.ms}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">{t.training.simonEffect}</span>
                <span class="stat-value">{postSimonResult.simonEffectMs} {t.training.ms}</span>
              </div>
            </div>
          </div>
        {/if}

        <!-- Comparison -->
        {#if hasBothSimon && preSimonResult && postSimonResult}
          {@const rtDiff = formatRtDiff(preSimonResult.averageRtMs, postSimonResult.averageRtMs)}
          {@const effectDiff = formatRtDiff(preSimonResult.simonEffectMs, postSimonResult.simonEffectMs)}
          <div class="summary-section">
            <h3 class="section-label">{t.training.change}</h3>
            <div class="simon-stats">
              <div class="stat-row">
                <span class="stat-label">{t.training.avgRt}</span>
                <span class="stat-value stat-diff">{rtDiff.value} ({rtDiff.label})</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">{t.training.simonEffect}</span>
                <span class="stat-value stat-diff">{effectDiff.value} ({effectDiff.label})</span>
              </div>
            </div>
          </div>
        {/if}
      {/if}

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

  .check-icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
  }

  .prompt-title {
    font-size: 22px;
    font-weight: 700;
    margin: 0;
  }

  .prompt-desc {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
    line-height: 1.5;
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

  .btn-text {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.4);
    font-size: 14px;
    cursor: pointer;
    padding: 12px;
    -webkit-tap-highlight-color: transparent;
  }

  .btn-text:active {
    color: rgba(255, 255, 255, 0.6);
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

  .progress-bar-large {
    width: 100%;
    margin-bottom: 16px;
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
    margin: 0 0 24px;
  }

  .summary-section {
    width: 100%;
    margin-bottom: 16px;
  }

  .section-label {
    font-size: 13px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.4);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin: 0 0 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .simon-stats {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .stat-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
  }

  .stat-label {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
  }

  .stat-value {
    font-size: 14px;
    font-weight: 600;
    color: white;
    font-variant-numeric: tabular-nums;
  }

  .stat-diff {
    color: #64ccff;
  }

  .practices-done {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .practice-done-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.5);
  }

  .practice-done-item.completed {
    color: white;
  }

  .done-check {
    font-size: 14px;
    color: #64ccff;
    width: 20px;
    text-align: center;
  }

  .done-icon {
    font-size: 20px;
  }

  .done-name {
    font-size: 14px;
  }
</style>
