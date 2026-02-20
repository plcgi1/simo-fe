<script lang="ts">
  import type { Snippet } from 'svelte';
  import { localeStore } from '../../stores/localeStore.svelte';

  interface Props {
    isFree: boolean;
    children: Snippet;
  }

  let { isFree, children }: Props = $props();

  const t = $derived(localeStore.t);

  function handleUnlock() {
    alert(t.premium.cta);
  }
</script>

{#if isFree}
  <div class="premium-wrapper">
    <div class="content-blur">
      {@render children()}
    </div>
    <div class="blur-overlay">
      <span class="lock-icon">🔒</span>
      <button class="unlock-btn" onclick={handleUnlock}>
        {t.premium.cta}
      </button>
    </div>
  </div>
{:else}
  {@render children()}
{/if}

<style>
  .premium-wrapper {
    position: relative;
    border-radius: 16px;
    overflow: hidden;
  }

  .content-blur {
    filter: blur(5px);
    pointer-events: none;
    overflow: hidden;
    border-radius: 16px;
  }

  .blur-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: radial-gradient(ellipse, rgba(18, 18, 20, 0.15), rgba(18, 18, 20, 0.6));
    border-radius: 16px;
  }

  .lock-icon {
    font-size: 32px;
    filter: drop-shadow(0 0 16px rgba(255, 215, 0, 0.5));
  }

  .unlock-btn {
    padding: 10px 24px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #00ff88, #00cc6a);
    color: #0a0a0a;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .unlock-btn:active {
    transform: scale(0.97);
  }

  .unlock-btn::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
    animation: shimmer 2.5s ease-in-out infinite;
  }

  @keyframes shimmer {
    0% { left: -100%; }
    100% { left: 100%; }
  }
</style>
