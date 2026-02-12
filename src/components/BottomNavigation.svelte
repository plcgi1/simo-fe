<script lang="ts">
  import type { TabId } from '../types/common';
  import { localeStore } from '../stores/localeStore.svelte';

  interface Props {
    activeTab: TabId;
    onTabChange: (tab: TabId) => void;
  }

  let { activeTab, onTabChange }: Props = $props();

  const t = $derived(localeStore.t);

  const tabs: { id: TabId; labelKey: 'home' | 'statistics' | 'more'; icon: string }[] = [
    { id: 'home', labelKey: 'home', icon: 'home' },
    { id: 'statistics', labelKey: 'statistics', icon: 'chart' },
    { id: 'more', labelKey: 'more', icon: 'dots' },
  ];
</script>

<nav class="bottom-nav">
  <div class="nav-container">
    {#each tabs as tab}
      <button
        class="nav-item"
        class:active={activeTab === tab.id}
        onclick={() => onTabChange(tab.id)}
        aria-label={t.nav[tab.labelKey]}
      >
        {#if tab.icon === 'home'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        {:else if tab.icon === 'chart'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        {:else if tab.icon === 'dots'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
          </svg>
        {/if}
        <span class="nav-label">{t.nav[tab.labelKey]}</span>
      </button>
    {/each}
  </div>
</nav>

<style>
  .bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(15, 15, 35, 0.95);
    backdrop-filter: blur(20px);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 8px 0 20px;
    z-index: 50;
  }

  .nav-container {
    max-width: 428px;
    margin: 0 auto;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }

  .nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 20px;
    border-radius: 12px;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
    color: rgba(255, 255, 255, 0.4);
    -webkit-tap-highlight-color: transparent;
  }

  .nav-item:active {
    transform: scale(0.95);
  }

  .nav-item.active {
    color: #64ccff;
  }

  .nav-item svg {
    width: 22px;
    height: 22px;
  }

  .nav-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  @media (min-width: 480px) {
    .bottom-nav {
      border-radius: 20px 20px 0 0;
      left: 50%;
      transform: translateX(-50%);
      width: 428px;
    }
  }
</style>
