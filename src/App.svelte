<script lang="ts">
  import { onMount } from 'svelte';
  import type { TabId } from './types/common';
  import BottomNavigation from './components/BottomNavigation.svelte';
  import HomeScreen from './components/home/HomeScreen.svelte';
  import StatisticsScreen from './components/statistics/StatisticsScreen.svelte';
  import MoreScreen from './components/more/MoreScreen.svelte';
  import { initTelegram } from './services/telegram.js';
  import { loadProfile } from './stores/user.svelte';

  let activeTab = $state<TabId>('home');

  function handleTabChange(tab: TabId) {
    activeTab = tab;
  }

  onMount(async () => {
    initTelegram();
    loadProfile()
  });
</script>

<div class="app">
  <div class="content">
    {#if activeTab === 'home'}
      <HomeScreen />
    {:else if activeTab === 'statistics'}
      <StatisticsScreen />
    {:else if activeTab === 'more'}
      <MoreScreen />
    {/if}
  </div>

  <BottomNavigation {activeTab} onTabChange={handleTabChange} />
</div>

<style>
  .app {
    min-height: 100vh;
    min-height: 100dvh;
  }
</style>
