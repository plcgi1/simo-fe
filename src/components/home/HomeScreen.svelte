<script lang="ts">
  import { onMount } from 'svelte';
  import { simonTaskStore } from '../../stores/simonTaskStore.svelte';
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { antisaccadeStore } from '../../stores/antisaccadeStore.svelte';
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { fetchBreathingPractices, fetchTrainings } from '../../services/api';
  import type { BreathingPractice } from '../../types/breathing';
  import type { Training } from '../../types/training';
  import SimonTask from './SimonTask.svelte';
  import SimonResult from './SimonResult.svelte';
  import AntisaccadeTask from './AntisaccadeTask.svelte';
  import AntisaccadeResult from './AntisaccadeResult.svelte';
  import BreathingLauncher from './BreathingLauncher.svelte';
  import BreathingTimer from './BreathingTimer.svelte';
  import TrainingLauncher from './TrainingLauncher.svelte';
  import TrainingDetail from './TrainingDetail.svelte';
  import TrainingRunner from './TrainingRunner.svelte';

  let trainings = $state<Training[]>([]);
  let practices = $state<BreathingPractice[]>([]);

  onMount(async () => {
    [trainings, practices] = await Promise.all([
      fetchTrainings(),
      fetchBreathingPractices(),
    ]);
  });

  const t = $derived(localeStore.t);
  const simonPhase = $derived(simonTaskStore.phase);
  const breathingPhase = $derived(breathingStore.sessionPhase);
  const antisaccadePhase = $derived(antisaccadeStore.phase);
  const trainingPhase = $derived(trainingStore.phase);

  const showTraining = $derived(trainingStore.isActive);
  const showTrainingDetail = $derived(trainingPhase === 'detail');
  const showSimonTask = $derived(
    !showTraining && !showTrainingDetail && (simonPhase === 'fixation' || simonPhase === 'stimulus' || simonPhase === 'feedback')
  );
  const showSimonResult = $derived(!showTraining && !showTrainingDetail && simonPhase === 'finished');
  const showAntisaccadeTask = $derived(
    !showTraining && !showTrainingDetail && (antisaccadePhase === 'fixation' || antisaccadePhase === 'stimulus' || antisaccadePhase === 'feedback')
  );
  const showAntisaccadeResult = $derived(!showTraining && !showTrainingDetail && antisaccadePhase === 'finished');
  const showBreathingTimer = $derived(
    !showTraining && !showTrainingDetail && (breathingPhase === 'active' || breathingPhase === 'paused' || breathingPhase === 'completed')
  );

   function handleStartSimon() {
    simonTaskStore.startSession();
  }

  function handleTestTraining() {
    const testTraining = {
      slug: 'test-training',
      icon: '🧪',
      sortBy: 0,
      type: 'custom',
      practices: [
        { type: 'simon' },
      ],
    };
    trainingStore.start(testTraining);
  }
</script>

{#if showTraining}
  <TrainingRunner />
{:else if showSimonTask}
  <SimonTask />
{:else if showAntisaccadeTask}
  <AntisaccadeTask />
{:else if showSimonResult}
  <SimonResult />
{:else if showAntisaccadeResult}
  <AntisaccadeResult />
{:else if showBreathingTimer}
  <BreathingTimer />
{:else if showTrainingDetail}
  <TrainingDetail />
{:else}
  <div class="home-screen">
    <div class="container">
      <div class="header">
        <div class="header-logo">
          <img src="/icon-512-512.png" alt="Simo" class="header-icon" />
          <h1 class="title">Simo</h1>
        </div>
        <p class="subtitle">{t.home.subtitle}</p>
      </div>

       <!-- Simon Task card -->
      <button class="simon-card" onclick={handleStartSimon}>
        <div class="simon-visual">
          <div class="simon-circle"></div>
        </div>
        <div class="simon-info">
          <h2 class="simon-title">{t.home.simonTitle}</h2>
          <p class="simon-desc">{t.home.simonDesc}</p>
        </div>
        <div class="simon-start">▶</div>
      </button>

      <!-- Test Training card -->
      <div class="test-training-container">
        <button class="test-training-card" onclick={handleTestTraining}>
          <div class="test-visual">
            <div class="test-circle"></div>
          </div>
          <div class="test-info">
            <h2 class="test-title">Test Training</h2>
            <p class="test-desc">Test single practice training</p>
          </div>
          <div class="test-start">▶</div>
        </button>
      </div>

      <!-- Trainings -->
      <TrainingLauncher {trainings} {practices} />

      <!-- Breathing practices -->
      <BreathingLauncher {practices} />
    </div>
  </div>
{/if}

<style>
  .home-screen {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 20px 20px 100px;
    color: white;
  }

  .container {
    max-width: 428px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .header {
    text-align: center;
    padding-top: 12px;
  }

  .header-logo {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .header-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
  }

  .title {
    font-size: 32px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0 0 4px;
  }

  .subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
  }

  .simon-card,  .test-training-card {
    display: flex;
    align-items: center;
    gap: 16px;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: white;
    text-align: left;
    -webkit-tap-highlight-color: transparent;
    width: 100%;
    position: relative;
    z-index: 10;
    pointer-events: auto;
  }

  .simon-card:active, .test-training-card:active {
    background: rgba(255, 255, 255, 0.08);
    transform: scale(0.98);
  }

  .test-training-container {
    margin-bottom: 24px;
  }

  .test-visual {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: rgba(255, 153, 0, 0.1);
    border: 1px solid rgba(255, 153, 0, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .test-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #ff9900;
    box-shadow: 0 0 20px rgba(255, 153, 0, 0.5);
  }

  .test-info {
    flex: 1;
    min-width: 0;
  }

  .test-title {
    font-size: 17px;
    font-weight: 600;
    color: white;
    margin-bottom: 4px;
  }

  .test-desc {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .test-start {
    font-size: 24px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 600;
  }

  .simon-visual {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: rgba(0, 230, 138, 0.1);
    border: 1px solid rgba(0, 230, 138, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .simon-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #00e68a;
    box-shadow: 0 0 20px rgba(0, 230, 138, 0.5);
  }

  .simon-info {
    flex: 1;
    min-width: 0;
  }

  .simon-title {
    font-size: 17px;
    font-weight: 600;
    margin: 0 0 4px;
  }

  .simon-desc {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    line-height: 1.4;
  }

  .simon-start {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }
</style>
