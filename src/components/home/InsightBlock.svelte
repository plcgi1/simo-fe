<script lang="ts">
  import type { Insight } from '../../insights/insightEngine';

  let { insight }: { insight: Insight } = $props();
</script>

<div class="insight-block">
  <div class="insight-header">
    <span class="insight-icon">&#x1F9E0;</span>
    <span class="insight-short">{insight.short}</span>
  </div>
  <p class="insight-long">{insight.long}</p>
</div>

<style>
  .insight-block {
    width: 100%;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 14px 16px;
    color: white;
    text-align: left;
  }

  .insight-header {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .insight-icon {
    font-size: 18px;
    line-height: 1.4;
    flex-shrink: 0;
  }

  .insight-short {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
    color: rgba(255, 255, 255, 0.9);
  }

  .insight-long {
    font-size: 13px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.6);
    margin: 10px 0 0;
    padding-top: 10px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
</style>
