<script lang="ts">
  import { reactionTimeStore } from '../../stores/reactionTimeStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { impactLight, notificationError } from '../../utils/haptic';

  const t = $derived(localeStore.t);
  const phase = $derived(reactionTimeStore.phase);
  const currentTrialIndex = $derived(reactionTimeStore.currentTrialIndex);
  const totalTrials = $derived(reactionTimeStore.config.totalTrials);
  const currentTrialRt = $derived(reactionTimeStore.currentTrialRt);
  const progressPercent = $derived(
    totalTrials > 0 ? ((currentTrialIndex + 1) / totalTrials) * 100 : 0
  );

  function handleTap() {
    if (phase === 'waiting') {
      notificationError();
      reactionTimeStore.tap();
    } else if (phase === 'ready') {
      impactLight();
      reactionTimeStore.tap();
    }
  }

  function handleStop() {
    reactionTimeStore.stop();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="rt-task" onclick={handleTap}>
  <!-- Progress bar -->
  <div class="progress-bar">
    <div class="progress-fill" style="width: {progressPercent}%"></div>
  </div>

  <div class="header">
    <h2 class="title">{t.reactionTime.title}</h2>
    <span class="trial-counter">{currentTrialIndex + 1} / {totalTrials}</span>
    <button class="stop-btn" onclick={(e) => { e.stopPropagation(); handleStop(); }}>&#x2715;</button>
  </div>

  <div class="game-area">
    {#if phase === 'waiting'}
      <div class="circle circle-red">
        <div class="circle-inner"></div>
      </div>
      <p class="phase-text">{t.reactionTime.waitForGreen}</p>
    {:else if phase === 'tooEarly'}
      <div class="circle circle-flash">
        <div class="circle-inner flash"></div>
      </div>
      <p class="phase-text too-early">{t.reactionTime.tooEarly}</p>
    {:else if phase === 'ready'}
      <div class="circle circle-green">
        <div class="circle-inner green"></div>
      </div>
      <p class="phase-text tap-now">{t.reactionTime.tapNow}</p>
    {:else if phase === 'result'}
      <div class="result-display">
        <span class="result-rt">{currentTrialRt ?? '—'}</span>
        <span class="result-unit">{t.reactionTime.ms}</span>
      </div>
    {/if}
  </div>

  <p class="instruction">{t.reactionTime.instruction}</p>
</div>

<style>
  .rt-task {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
  }

  .progress-bar {
    height: 3px;
    background: rgba(255, 255, 255, 0.1);
    width: 100%;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #2ecc71, #27ae60);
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
    background: linear-gradient(135deg, #2ecc71, #27ae60);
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
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    min-height: 250px;
  }

  .circle {
    width: 140px;
    height: 140px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .circle-inner {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: #e74c3c;
    box-shadow: 0 0 40px rgba(231, 76, 60, 0.5), 0 0 80px rgba(231, 76, 60, 0.2);
    animation: pulse 1.5s ease-in-out infinite;
  }

  .circle-inner.green {
    background: #2ecc71;
    box-shadow: 0 0 40px rgba(46, 204, 113, 0.5), 0 0 80px rgba(46, 204, 113, 0.2);
    animation: pulse-green 0.8s ease-in-out infinite;
  }

  .circle-inner.flash {
    background: #ff1a1a;
    box-shadow: 0 0 60px rgba(255, 26, 26, 0.8), 0 0 120px rgba(255, 26, 26, 0.4);
    animation: flash-pulse 0.3s ease-in-out;
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }

  @keyframes pulse-green {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.08); }
  }

  @keyframes flash-pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.15); }
    100% { transform: scale(1); }
  }

  .phase-text {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.6);
    margin: 0;
    text-align: center;
  }

  .phase-text.too-early {
    color: #e74c3c;
    font-weight: 700;
    font-size: 22px;
  }

  .phase-text.tap-now {
    color: #2ecc71;
    font-weight: 700;
    font-size: 22px;
    animation: fade-in 0.2s ease;
  }

  .result-display {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    animation: fade-in 0.2s ease;
  }

  .result-rt {
    font-size: 64px;
    font-weight: 800;
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .result-unit {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.5);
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
