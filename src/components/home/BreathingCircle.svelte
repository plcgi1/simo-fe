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
  
  const MIN_SCALE = 0.5;
  const MAX_SCALE = 1.0;
  const scale = $derived(MIN_SCALE + progress * (MAX_SCALE - MIN_SCALE));
  
  const RADIUS = 100;
  const STROKE_WIDTH = 8;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const dashOffset = $derived(CIRCUMFERENCE * (1 - progress));
</script>

<div class="breathing-circle-container">
  <div class="info">
    <h2 class="practice-name">{practiceName}</h2>
    <span class="phase-label" style="color: {strokeColor}">{phaseLabel}</span>
    <span class="countdown">{currentTime}</span>
    <span class="round-info">{currentRound} / {totalRounds}</span>
  </div>

  <div class="circle-wrapper">
    <svg viewBox="0 0 250 250" class="circle-svg">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      <!-- Background circle -->
      <circle
        cx="125" cy="125" r={RADIUS}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        stroke-width={STROKE_WIDTH}
        stroke-linecap="round"
        class="bg-circle"
      />
      
      <!-- Progress circle - scales with progress -->
      <circle
        cx="125" cy="125" r={RADIUS}
        fill="none"
        stroke={strokeColor}
        stroke-width={STROKE_WIDTH}
        stroke-linecap="round"
        stroke-dasharray={CIRCUMFERENCE}
        stroke-dashoffset={dashOffset}
        transform="rotate(-90 125 125)"
        filter="url(#glow)"
        style="transform-origin: center; transform: rotate(-90deg) scale({scale}); opacity: {0.4 + progress * 0.6}"
        class="progress-circle"
      />
      
      <!-- Inner glow -->
      <circle
        cx="125" cy="125" r={RADIUS * 0.6 * scale}
        fill={strokeColor}
        opacity={progress * 0.2}
        class="inner-glow"
      />
    </svg>
  </div>
</div>

<style>
  .breathing-circle-container {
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

  .circle-wrapper {
    position: absolute;
    bottom: 180px;
    left: 50%;
    transform: translateX(-50%);
    width: 250px;
    height: 250px;
  }

  .circle-svg {
    width: 100%;
    height: 100%;
  }

  .bg-circle {
    transition: opacity 0.3s ease;
  }

  .progress-circle {
    transition: stroke 0.5s ease;
  }

  .inner-glow {
    transition: r 0.1s linear, fill 0.5s ease, opacity 0.1s linear;
  }
</style>
