<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import FaqScreen from './FaqScreen.svelte';

  const t = $derived(localeStore.t);

  let showFaq = $state(false);
</script>

{#if showFaq}
  <FaqScreen onBack={() => { showFaq = false; }} />
{:else}
  <div class="more-screen">
    <div class="container">
      <div class="header">
        <h1 class="title">{t.more.title}</h1>
        <p class="subtitle">{t.more.subtitle}</p>
      </div>

      <div class="menu-list">
        <button class="menu-item" onclick={() => { showFaq = true; }}>
          <span class="menu-icon">?</span>
          <span class="menu-label">{t.more.faq}</span>
          <span class="menu-arrow">›</span>
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .more-screen {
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

  .title {
    font-size: 28px;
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

  .menu-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 16px 18px;
    color: white;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    width: 100%;
    text-align: left;
  }

  .menu-item:active {
    background: rgba(255, 255, 255, 0.08);
  }

  .menu-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: rgba(100, 204, 255, 0.1);
    border: 1px solid rgba(100, 204, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 700;
    color: #64ccff;
    flex-shrink: 0;
  }

  .menu-label {
    flex: 1;
  }

  .menu-arrow {
    font-size: 20px;
    color: rgba(255, 255, 255, 0.3);
    flex-shrink: 0;
  }
</style>
