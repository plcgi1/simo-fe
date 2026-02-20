<script lang="ts">
  import { onMount } from 'svelte';

  interface Props {
    seconds?: number;
    onComplete?: () => void;
  }

  let { seconds = 5, onComplete }: Props = $props();

  let countdown = $state(0);

  // Initialize from prop
  countdown = seconds;

  onMount(() => {
    const intervalId = window.setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        clearInterval(intervalId);
        onComplete?.();
      }
    }, 1000);

    return () => clearInterval(intervalId);
  });
</script>

<div class="fullscreen">
  <div class="divider-body">
    <div class="countdown-timer">
      <div class="countdown-number">{countdown}</div>
    </div>
  </div>
</div>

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

  .divider-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 40px 20px;
    text-align: center;
  }

  .countdown-timer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .countdown-number {
    font-size: 80px;
    font-weight: 700;
    color: #64ccff;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    text-shadow: 0 0 30px rgba(100, 204, 255, 0.5);
  }
</style>
