<script lang="ts">
  import { onMount } from 'svelte';
  import { simonTaskStore } from '../../stores/simonTaskStore.svelte';
  import { breathingStore } from '../../stores/breathingStore.svelte';
  import { antisaccadeStore } from '../../stores/antisaccadeStore.svelte';
  import { reactionTimeStore } from '../../stores/reactionTimeStore.svelte';
  import { stroopStore } from '../../stores/stroopStore.svelte';
  import { trainingStore } from '../../stores/trainingStore.svelte';
  import { localeStore } from '../../stores/localeStore.svelte';
  import { userProfile } from '../../stores/user.svelte.js';
  import { fetchTrainings } from '../../services/api';
  import type { Training } from '../../types/training';
  import SimonTask from './SimonTask.svelte';
  import SimonResult from './SimonResult.svelte';
  import AntisaccadeTask from './AntisaccadeTask.svelte';
  import AntisaccadeResult from './AntisaccadeResult.svelte';
  import ReactionTimeTask from './ReactionTimeTask.svelte';
  import ReactionTimeResult from './ReactionTimeResult.svelte';
  import StroopTask from './StroopTask.svelte';
  import StroopResult from './StroopResult.svelte';
  import BreathingTimer from './BreathingTimer.svelte';
  import TrainingLauncher from './TrainingLauncher.svelte';
  import TrainingDetail from './TrainingDetail.svelte';
  import TrainingRunner from './TrainingRunner.svelte';
  import StreakBadge from './StreakBadge.svelte';
  import BrainLevel from './BrainLevel.svelte';
  import ShareCard from './ShareCard.svelte';

  let trainings = $state<Training[]>([]);
  let showShareCard = $state(false);
  let shareData = $state<any>(null);

  onMount(async () => {
    try {
      trainings = await fetchTrainings();
    } catch (e) {
      console.error('[HomeScreen] error loading data:', e);
    }
  });

  const t = $derived(localeStore.t);
  const simonPhase = $derived(simonTaskStore.phase);
  const breathingPhase = $derived(breathingStore.sessionPhase);
  const antisaccadePhase = $derived(antisaccadeStore.phase);
  const reactionTimePhase = $derived(reactionTimeStore.phase);
  const stroopPhase = $derived(stroopStore.phase);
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
  const showReactionTimeTask = $derived(
    !showTraining && !showTrainingDetail && (reactionTimePhase === 'waiting' || reactionTimePhase === 'ready' || reactionTimePhase === 'tooEarly' || reactionTimePhase === 'result')
  );
  const showReactionTimeResult = $derived(!showTraining && !showTrainingDetail && reactionTimePhase === 'finished');
  const showStroopTask = $derived(
    !showTraining && !showTrainingDetail && (stroopPhase === 'instruction' || stroopPhase === 'isi' || stroopPhase === 'stimulus' || stroopPhase === 'feedback')
  );
  const showStroopResult = $derived(!showTraining && !showTrainingDetail && stroopPhase === 'finished');
  const showBreathingTimer = $derived(
    !showTraining && !showTrainingDetail && (breathingPhase === 'active' || breathingPhase === 'paused' || breathingPhase === 'completed')
  );

  let profile: any = $state(null);
  userProfile.subscribe((v: any) => { profile = v; });

  function handleStartSimon() {
    simonTaskStore.startSession();
  }

  function handleStartStroop() {
    stroopStore.startSession();
  }

  function handleStartReactionTime() {
    reactionTimeStore.startSession();
  }

  function handleShare() {
    shareData = {
      type: 'reactionTime',
      result: reactionTimeStore.sessionResult,
    };
    showShareCard = true;
  }

  function closeShare() {
    showShareCard = false;
    shareData = null;
  }
</script>

{#if showShareCard && shareData}
  <ShareCard data={shareData} onClose={closeShare} />
{/if}

{#if showTraining}
  <TrainingRunner />
{:else if showSimonTask}
  <SimonTask />
{:else if showAntisaccadeTask}
  <AntisaccadeTask />
{:else if showStroopTask}
  <StroopTask />
{:else if showReactionTimeTask}
  <ReactionTimeTask />
{:else if showSimonResult}
  <SimonResult />
{:else if showAntisaccadeResult}
  <AntisaccadeResult />
{:else if showStroopResult}
  <StroopResult />
{:else if showReactionTimeResult}
  <ReactionTimeResult onShare={handleShare} />
{:else if showBreathingTimer}
  <BreathingTimer />
{:else if showTrainingDetail}
  <TrainingDetail />
{:else}
  <div class="home-screen">
    <div class="container">
      <div class="header">
        <div class="header-logo">
          <img src="/icon.png" alt="Simo" class="header-icon" />
          <h1 class="title">Simo</h1>
        </div>
        <p class="subtitle">{t.home.subtitle}</p>
      </div>

      <!-- Gamification bar -->
      {#if profile}
        <div class="gamification-bar">
          <StreakBadge
            currentStreak={profile.currentStreak ?? 0}
            lastActivityDate={profile.lastActivityDate}
          />
          <BrainLevel
            level={profile.brainLevel ?? 1}
            totalXp={profile.totalXp ?? 0}
          />
        </div>
      {/if}

      <!-- Simon Task card -->
      <button class="simon-card" onclick={handleStartSimon}>
        <div class="simon-visual">
          <div class="simon-circle"></div>
        </div>
        <div class="simon-info">
          <h2 class="simon-title">{t.home.simonTitle}</h2>
          <p class="simon-desc">{t.home.simonDesc}</p>
        </div>
        <div class="simon-start">&#x25B6;</div>
      </button>

      <!-- Stroop Test card -->
      <button class="stroop-card" onclick={handleStartStroop}>
        <div class="stroop-visual">
          <svg width="28" height="28" viewBox="0 0 28 28">
            <circle cx="14" cy="14" r="13" fill="#38A169" />
            <circle cx="14" cy="14" r="6" fill="#E53E3E" />
          </svg>
        </div>
        <div class="stroop-info">
          <h2 class="stroop-title">{t.home.stroopTitle}</h2>
          <p class="stroop-desc">{t.home.stroopDesc}</p>
        </div>
        <div class="stroop-start">&#x25B6;</div>
      </button>

      <!-- Reaction Time card -->
      <button class="rt-card" onclick={handleStartReactionTime}>
        <div class="rt-visual">
          <div class="rt-circle"></div>
        </div>
        <div class="rt-info">
          <h2 class="rt-title">{t.home.reactionTimeTitle}</h2>
          <p class="rt-desc">{t.home.reactionTimeDesc}</p>
        </div>
        <div class="rt-start">&#x25B6;</div>
      </button>

      <!-- Trainings -->
      <TrainingLauncher {trainings} />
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

  /* Gamification bar */
  .gamification-bar {
    display: flex;
    gap: 12px;
    align-items: stretch;
  }

  /* Simon card */
  .simon-card, .rt-card, .stroop-card {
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

  .simon-card:active, .rt-card:active, .stroop-card:active {
    background: rgba(255, 255, 255, 0.08);
    transform: scale(0.98);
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

  .simon-info, .rt-info, .stroop-info {
    flex: 1;
    min-width: 0;
  }

  .simon-title, .rt-title, .stroop-title {
    font-size: 17px;
    font-weight: 600;
    margin: 0 0 4px;
  }

  .simon-desc, .rt-desc, .stroop-desc {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    line-height: 1.4;
  }

  .simon-start, .rt-start, .stroop-start {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
  }

  .simon-start {
    background: linear-gradient(135deg, #64ccff, #7877c6);
    box-shadow: 0 4px 20px rgba(100, 204, 255, 0.3);
  }

  /* Stroop card */
  .stroop-visual {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: rgba(56, 161, 105, 0.1);
    border: 1px solid rgba(56, 161, 105, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .stroop-start {
    background: linear-gradient(135deg, #38A169, #319795);
    box-shadow: 0 4px 20px rgba(56, 161, 105, 0.3);
  }

  /* Reaction Time card */
  .rt-visual {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: rgba(46, 204, 113, 0.1);
    border: 1px solid rgba(46, 204, 113, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .rt-circle {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #2ecc71;
    box-shadow: 0 0 20px rgba(46, 204, 113, 0.5);
  }

  .rt-start {
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    box-shadow: 0 4px 20px rgba(46, 204, 113, 0.3);
  }
</style>
