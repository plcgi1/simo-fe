<script lang="ts">
  import { localeStore } from '../../stores/localeStore.svelte';
  import { onMount } from 'svelte';

  let { data, onClose }: {
    data: { type: string; result: any };
    onClose: () => void;
  } = $props();

  const t = $derived(localeStore.t);

  let canvas: HTMLCanvasElement;
  let imageUrl = $state<string | null>(null);

  onMount(() => {
    generateCard();
  });

  function generateCard() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 600;
    const h = 400;
    canvas.width = w;
    canvas.height = h;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f0f23');
    grad.addColorStop(0.5, '#1a1a2e');
    grad.addColorStop(1, '#16213e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Border glow
    ctx.strokeStyle = 'rgba(46, 204, 113, 0.3)';
    ctx.lineWidth = 2;
    ctx.roundRect(10, 10, w - 20, h - 20, 20);
    ctx.stroke();

    if (data.type === 'reactionTime' && data.result) {
      const r = data.result;

      // Title
      ctx.fillStyle = '#2ecc71';
      ctx.font = 'bold 28px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Reaction Time Test', w / 2, 60);

      // Main result
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 72px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(`${r.averageRtMs}`, w / 2, 160);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('ms average', w / 2, 190);

      // Stats row
      ctx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
      const stats = [
        { label: 'Best', value: `${r.bestRtMs} ms` },
        { label: 'Worst', value: `${r.worstRtMs} ms` },
        { label: 'Trials', value: `${r.totalTrials}` },
      ];

      const colW = w / stats.length;
      stats.forEach((s, i) => {
        const x = colW * i + colW / 2;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(s.value, x, 260);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(s.label, x, 282);
      });

      // Branding
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Simo — Cognitive Laboratory', w / 2, 350);
    }

    imageUrl = canvas.toDataURL('image/png');
  }

  async function handleShare() {
    if (!imageUrl) return;

    // Try Telegram WebApp share
    try {
      const webapp = (window as any).Telegram?.WebApp;
      if (webapp?.shareMessage) {
        // Convert data URL to blob
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], 'reaction-time.png', { type: 'image/png' });

        // Try native share API as fallback
        if (navigator.share) {
          await navigator.share({
            title: 'Reaction Time Test',
            text: `My reaction time: ${data.result?.averageRtMs}ms`,
            files: [file],
          });
          onClose();
          return;
        }
      }
    } catch (e) {
      // Fallback: download
    }

    // Fallback: download image
    const link = document.createElement('a');
    link.download = 'reaction-time.png';
    link.href = imageUrl;
    link.click();
    onClose();
  }
</script>

<div class="share-overlay">
  <div class="share-content">
    <canvas bind:this={canvas} class="share-canvas"></canvas>

    {#if imageUrl}
      <img src={imageUrl} alt="Share card" class="share-preview" />
    {/if}

    <div class="share-actions">
      <button class="btn btn-share" onclick={handleShare}>{t.reactionTime.share}</button>
      <button class="btn btn-close" onclick={onClose}>{t.result.close}</button>
    </div>
  </div>
</div>

<style>
  .share-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .share-content {
    max-width: 400px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .share-canvas {
    display: none;
  }

  .share-preview {
    width: 100%;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .share-actions {
    display: flex;
    gap: 12px;
    width: 100%;
  }

  .btn {
    flex: 1;
    padding: 14px;
    border: none;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-share {
    background: linear-gradient(135deg, #2ecc71, #27ae60);
    color: white;
    box-shadow: 0 4px 20px rgba(46, 204, 113, 0.3);
  }

  .btn-share:active {
    transform: scale(0.97);
  }

  .btn-close {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }
</style>
