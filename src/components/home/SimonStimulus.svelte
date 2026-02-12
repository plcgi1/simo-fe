<script lang="ts">
  import type { SimonColor, SimonPosition } from '../../types/simon';

  interface Props {
    color: SimonColor;
    position: SimonPosition;
  }

  let { color, position }: Props = $props();

  const colorMap: Record<SimonColor, string> = {
    RED: '#ff4444',
    GREEN: '#00e68a',
  };

  const glowMap: Record<SimonColor, string> = {
    RED: 'rgba(255, 68, 68, 0.5)',
    GREEN: 'rgba(0, 230, 138, 0.5)',
  };
</script>

<div
  class="stimulus-area"
>
  <div
    class="stimulus-circle"
    class:left={position === 'LEFT'}
    class:right={position === 'RIGHT'}
    style="background: {colorMap[color]}; box-shadow: 0 0 60px {glowMap[color]}, 0 0 120px {glowMap[color]};"
  ></div>
</div>

<style>
  .stimulus-area {
    position: relative;
    width: 100%;
    height: 200px;
    display: flex;
    align-items: center;
  }

  .stimulus-circle {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    position: absolute;
    transition: none;
    animation: appear 0.15s ease-out;
  }

  .stimulus-circle.left {
    left: 20%;
    transform: translateX(-50%);
  }

  .stimulus-circle.right {
    right: 20%;
    transform: translateX(50%);
  }

  @keyframes appear {
    from {
      opacity: 0;
      transform: scale(0.5);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .stimulus-circle.left {
    animation: appear-left 0.15s ease-out forwards;
  }

  .stimulus-circle.right {
    animation: appear-right 0.15s ease-out forwards;
  }

  @keyframes appear-left {
    from {
      opacity: 0;
      transform: translateX(-50%) scale(0.5);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
  }

  @keyframes appear-right {
    from {
      opacity: 0;
      transform: translateX(50%) scale(0.5);
    }
    to {
      opacity: 1;
      transform: translateX(50%) scale(1);
    }
  }
</style>
