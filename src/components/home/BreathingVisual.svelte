<script lang="ts">
  import type { BreathingPhase } from '../../types/breathing';

  let {
    progress = 0,
    phase = 'inhale' as BreathingPhase,
    phaseLabel = '',
    currentTime = 0,
    currentRound = 1,
    totalRounds = 1,
    practiceName = '',
  }: {
    progress?: number;
    phase?: BreathingPhase;
    phaseLabel?: string;
    currentTime?: number;
    currentRound?: number;
    totalRounds?: number;
    practiceName?: string;
  } = $props();

  const phaseColors: Record<BreathingPhase, string> = {
    inhale: '#64ccff',
    holdIn: '#7877c6',
    exhale: '#4488ff',
    holdOut: '#666666',
  };

  const strokeColor = $derived(phaseColors[phase] ?? '#64ccff');
  
  const scale = $derived.by(() => {
    if (phase === 'inhale') {
      return 0.85 + progress * 0.25;
    } else if (phase === 'holdIn') {
      return 1.1;
    } else if (phase === 'exhale') {
      return 1.1 - progress * 0.25;
    } else {
      return 0.85;
    }
  });
  
  const fillOpacity = $derived.by(() => {
    if (phase === 'inhale' || phase === 'holdIn') {
      return progress * 0.25;
    } else if (phase === 'exhale') {
      return (1 - progress) * 0.25;
    } else {
      return 0;
    }
  });
</script>

<div class="breathing-visual-container">
  <div class="top-info">
    <h2 class="practice-name">{practiceName}</h2>
    <span class="phase-label" style="color: {strokeColor}">{phaseLabel}</span>
  </div>

  <div class="circle-wrapper">
    <div 
      class="circle-visual"
      style="
        --scale: {scale};
        --glow-color: {strokeColor};
        --fill-opacity: {fillOpacity};
      "
    ></div>
    
    <div class="circle-content">
      <span class="countdown">{currentTime}</span>
    </div>
  </div>

  <div class="round-info">{currentRound} / {totalRounds}</div>
</div>

<style>
  .breathing-visual-container {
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

  .circle-wrapper {
    position: relative;
    width: 200px;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .circle-visual {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: radial-gradient(circle, var(--glow-color) 0%, rgba(42, 42, 42, 0) 70%);
    box-shadow: 
      0 0 30px var(--glow-color),
      inset 0 0 30px var(--glow-color);
    transform: scale(var(--scale));
    transition: transform 0.1s linear;
    opacity: 0.3;
  }

  .circle-visual::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--glow-color);
    opacity: var(--fill-opacity);
    transition: opacity 0.1s linear;
  }

  .circle-content {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .countdown {
    font-size: 56px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: white;
  }

  .top-info {
    position: absolute;
    top: 80px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .practice-name {
    font-size: 16px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .phase-label {
    font-size: 14px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 2px;
  }

  .round-info {
    position: absolute;
    bottom: 180px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
  }
</style>
