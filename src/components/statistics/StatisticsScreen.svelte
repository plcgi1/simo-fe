<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';

  const t = $derived(localeStore.t);
</script>

<div class="statistics-screen">
  <div class="container">
    <div class="header">
      <h1 class="title">{t.stats.title}</h1>
      <p class="subtitle">{t.stats.subtitle}</p>
    </div>
    <div class="placeholder-card">
      <span class="placeholder-icon">📊</span>
      <p class="placeholder-text">{t.stats.placeholder}</p>
    </div>
  </div>
</div>

<style>
  .statistics-screen {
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

  .placeholder-card {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 48px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .placeholder-icon {
    font-size: 48px;
  }

  .placeholder-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.4);
    margin: 0;
  }
</style>
