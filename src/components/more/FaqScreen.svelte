<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';

  let { onBack }: { onBack: () => void } = $props();

  const t = $derived(localeStore.t);
</script>

<div class="faq-screen">
  <div class="container">
    <div class="header">
      <button class="back-btn" onclick={onBack}>← {t.more.back}</button>
      <h1 class="title">{t.faq.title}</h1>
    </div>

    <div class="faq-list">
      <div class="faq-item">
        <h3 class="faq-question">{t.faq.q1}</h3>
        <p class="faq-answer">{t.faq.a1}</p>
      </div>

      <div class="faq-item">
        <h3 class="faq-question">{t.faq.q2}</h3>
        <p class="faq-answer">{t.faq.a2}</p>
      </div>
    </div>

    <div class="disclaimer-card">
      <p class="disclaimer-text">{t.faq.disclaimer}</p>
    </div>
  </div>
</div>

<style>
  .faq-screen {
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
    gap: 20px;
  }

  .header {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 12px;
  }

  .back-btn {
    align-self: flex-start;
    background: none;
    border: none;
    color: #64ccff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    padding: 4px 0;
    -webkit-tap-highlight-color: transparent;
  }

  .title {
    font-size: 28px;
    font-weight: 700;
    background: linear-gradient(135deg, #64ccff, #7877c6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  .faq-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .faq-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 20px;
  }

  .faq-question {
    font-size: 16px;
    font-weight: 600;
    color: white;
    margin: 0 0 10px;
    line-height: 1.4;
  }

  .faq-answer {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.65);
    margin: 0;
    line-height: 1.6;
  }

  .disclaimer-card {
    background: rgba(255, 165, 0, 0.06);
    border: 1px solid rgba(255, 165, 0, 0.15);
    border-radius: 16px;
    padding: 16px 20px;
  }

  .disclaimer-text {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.45);
    margin: 0;
    line-height: 1.6;
  }
</style>
