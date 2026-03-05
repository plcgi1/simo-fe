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
  
  const scale = $derived(0.7 + progress * 0.3);
  const opacity = $derived(0.4 + progress * 0.6);
</script>

<div class="breathing-pulse-container">
  <div class="info">
    <h2 class="practice-name">{practiceName}</h2>
    <span class="phase-label" style="color: {strokeColor}">{phaseLabel}</span>
    <span class="countdown">{currentTime}</span>
    <span class="round-info">{currentRound} / {totalRounds}</span>
  </div>

  <div class="rings-container">
    <svg viewBox="0 0 300 300" class="rings-svg">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      <!-- Ring 1 -->
      <circle
        cx="150" cy="150" r="100"
        fill="none"
        stroke={strokeColor}
        stroke-width="4"
        stroke-linecap="round"
        opacity={opacity * 0.3}
        transform="translate(150, 150) scale({scale * 1.4}) translate(-150, -150)"
        filter="url(#glow)"
        class="pulse-ring"
      />
      
      <!-- Ring 2 -->
      <circle
        cx="150" cy="150" r="100"
        fill="none"
        stroke={strokeColor}
        stroke-width="6"
        stroke-linecap="round"
        opacity={opacity * 0.5}
        transform="translate(150, 150) scale({scale * 1.2}) translate(-150, -150)"
        filter="url(#glow)"
        class="pulse-ring"
      />
      
      <!-- Ring 3 - Main -->
      <circle
        cx="150" cy="150" r="100"
        fill="none"
        stroke={strokeColor}
        stroke-width="8"
        stroke-linecap="round"
        opacity={opacity}
        transform="translate(150, 150) scale({scale}) translate(-150, -150)"
        filter="url(#glow)"
        class="pulse-ring"
      />
      
      <!-- Inner circle fill -->
      <circle
        cx="150" cy="150" r="60"
        fill={strokeColor}
        opacity={opacity * 0.15}
        transform="translate(150, 150) scale({scale}) translate(-150, -150)"
        class="inner-circle"
      />
    </svg>
  </div>
</div>

<style>
  .breathing-pulse-container {
    position: fixed;
    inset: 0;
    background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
    z-index: 100;
    display: flex;
    flex-direction: column;
    color: white;
  }

  .info {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 20px;
  }

  .practice-name {
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .phase-label {
    font-size: 16px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 2px;
  }

  .countdown {
    font-size: 72px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: white;
  }

  .round-info {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.4);
  }

  .rings-container {
    position: absolute;
    bottom: 180px;
    left: 50%;
    transform: translateX(-50%);
    width: 280px;
    height: 280px;
  }

  .rings-svg {
    width: 100%;
    height: 100%;
  }

  .pulse-ring,
  .inner-circle {
    transition: transform 0.1s linear, opacity 0.1s linear, stroke 0.5s ease, fill 0.5s ease;
    transform-origin: center;
  }
</style>
