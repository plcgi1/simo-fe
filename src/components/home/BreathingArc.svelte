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

  const VIEWBOX_WIDTH = 400;
  const VIEWBOX_HEIGHT = 200;
  const CENTER_X = VIEWBOX_WIDTH / 2;
  const RADIUS = 160;
  const START_ANGLE = 180;
  const END_ANGLE = 0;

  function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number): string {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  }

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }

  const halfArcLength = Math.PI * RADIUS / 2;
  const leftDashOffset = $derived(halfArcLength * (1 - progress));
  const rightDashOffset = $derived(halfArcLength * (1 - progress));

  const arcPath = $derived(describeArc(CENTER_X, VIEWBOX_HEIGHT, RADIUS, START_ANGLE, END_ANGLE));
</script>

<div class="breathing-arc-container">
  <div class="info">
    <h2 class="practice-name">{practiceName}</h2>
    <span class="phase-label" style="color: {strokeColor}">{phaseLabel}</span>
    <span class="countdown">{currentTime}</span>
    <span class="round-info">{currentRound} / {totalRounds}</span>
  </div>

  <svg viewBox="0 0 {VIEWBOX_WIDTH} {VIEWBOX_HEIGHT}" class="arc-svg">
    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    
    <path
      d={arcPath}
      fill="none"
      stroke="rgba(255,255,255,0.08)"
      stroke-width="8"
      stroke-linecap="round"
    />
    
    <path
      d={arcPath}
      fill="none"
      stroke={strokeColor}
      stroke-width="8"
      stroke-linecap="round"
      stroke-dasharray="{halfArcLength} {halfArcLength}"
      stroke-dashoffset={leftDashOffset}
      filter="url(#glow)"
      class="arc-left"
    />
    
    <path
      d={arcPath}
      fill="none"
      stroke={strokeColor}
      stroke-width="8"
      stroke-linecap="round"
      stroke-dasharray="{halfArcLength} {halfArcLength}"
      stroke-dashoffset={rightDashOffset}
      transform="scale(-1, 1) translate(-{VIEWBOX_WIDTH}, 0)"
      filter="url(#glow)"
      class="arc-right"
    />
  </svg>
</div>

<style>
  .breathing-arc-container {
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
    padding-bottom: 20px;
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

  .arc-svg {
    width: 100%;
    height: 220px;
  }

  .arc-left,
  .arc-right {
    transition: stroke 0.5s ease, stroke-dashoffset 0.3s linear;
  }
</style>
