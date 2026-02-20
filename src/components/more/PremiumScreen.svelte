<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import FocusHeatmap from '../statistics/FocusHeatmap.svelte';
  import { fly } from 'svelte/transition';
  import { backOut } from 'svelte/easing';

  interface Props {
    onBack: () => void;
    userAge?: number;
  }
  let { onBack, userAge = 35 }: Props = $props();

  const t = $derived(localeStore.t);

  const headline = $derived(
    userAge > 50 ? t.premium.headlineOver50 : t.premium.headlineDefault
  );

  const MOCK_SESSIONS = [
    { day: 0, timeSlot: 0, es: 22 },
    { day: 0, timeSlot: 1, es: 35 },
    { day: 0, timeSlot: 2, es: 48 },
    { day: 1, timeSlot: 0, es: 20 },
    { day: 1, timeSlot: 1, es: 30 },
    { day: 1, timeSlot: 2, es: 45 },
    { day: 2, timeSlot: 0, es: 24 },
    { day: 2, timeSlot: 1, es: 32 },
    { day: 3, timeSlot: 0, es: 18 },
    { day: 3, timeSlot: 1, es: 28 },
    { day: 3, timeSlot: 2, es: 40 },
    { day: 4, timeSlot: 0, es: 26 },
    { day: 4, timeSlot: 1, es: 38 },
    { day: 4, timeSlot: 2, es: 52 },
    { day: 5, timeSlot: 1, es: 25 },
    { day: 5, timeSlot: 2, es: 35 },
    { day: 6, timeSlot: 1, es: 22 },
  ];

  const features = $derived([
    { icon: '🗺️', name: t.premium.features.heatmap, desc: t.premium.features.heatmapDesc },
    { icon: '🧠', name: t.premium.features.brainAge, desc: t.premium.features.brainAgeDesc },
    { icon: '🔮', name: t.premium.features.forecast, desc: t.premium.features.forecastDesc },
  ]);
</script>

<div class="premium-screen">
  <div class="container">
    <div class="header">
      <button class="back-btn" onclick={onBack}>← {t.more.back}</button>
      <h1 class="title">{t.premium.title}</h1>
    </div>

    <div class="hero-section">
      <div class="hero-blur">
        <FocusHeatmap sessions={MOCK_SESSIONS} userAge={userAge} />
      </div>
      <div class="hero-overlay">
        <span class="lock-icon">🔒</span>
      </div>
    </div>

    <h2 class="headline">{headline}</h2>
    <p class="subtitle">{t.premium.heroSubtitle}</p>

    <div class="features-list">
      {#each features as feature, i}
        <div class="feature-card" in:fly={{ y: 20, duration: 400, delay: 300 + i * 120, easing: backOut }}>
          <div class="feature-icon-box">
            <span class="feature-icon">{feature.icon}</span>
          </div>
          <div class="feature-info">
            <span class="feature-name">{feature.name}</span>
            <span class="feature-desc">{feature.desc}</span>
          </div>
        </div>
      {/each}
    </div>

    <div class="cta-section">
      <button class="cta-button">{t.premium.cta}</button>
      <button class="restore-link">{t.premium.restore}</button>
    </div>
  </div>
</div>

<style>
  .premium-screen {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 20px 20px 100px;
    color: white;
    background: #121214;
  }

  .container {
    max-width: 428px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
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
    background: linear-gradient(135deg, #ffd700, #f0a030);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
  }

  /* Hero section */
  .hero-section {
    position: relative;
    border-radius: 16px;
    overflow: hidden;
  }

  .hero-blur {
    filter: blur(8px);
    pointer-events: none;
    overflow: hidden;
    border-radius: 16px;
  }

  .hero-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(ellipse, rgba(18, 18, 20, 0.3), rgba(18, 18, 20, 0.85));
    border-radius: 16px;
  }

  .lock-icon {
    font-size: 48px;
    filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.5));
  }

  /* Headline & subtitle */
  .headline {
    font-size: 24px;
    font-weight: 700;
    color: white;
    margin: 8px 0 0;
    text-align: center;
  }

  .subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin: 0;
    text-align: center;
  }

  /* Features */
  .features-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 8px;
  }

  .feature-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 16px;
  }

  .feature-icon-box {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .feature-icon {
    font-size: 24px;
  }

  .feature-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .feature-name {
    font-size: 15px;
    font-weight: 600;
    color: white;
  }

  .feature-desc {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.45);
    line-height: 1.4;
  }

  /* CTA section */
  .cta-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    margin-top: 12px;
    padding-bottom: 20px;
  }

  .cta-button {
    width: 100%;
    padding: 16px 24px;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #00ff88, #00cc6a);
    color: #0a0a0a;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.2s ease;
  }

  .cta-button:active {
    transform: scale(0.97);
  }

  .cta-button::after {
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

  .restore-link {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.35);
    font-size: 13px;
    cursor: pointer;
    text-decoration: underline;
    padding: 4px 8px;
    -webkit-tap-highlight-color: transparent;
  }
</style>
