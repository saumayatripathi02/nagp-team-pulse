<script lang="ts">
  import type { DailyPoint } from '$lib/api/insight';

  interface Props {
    points: DailyPoint[];
    metric?: 'completions' | 'totalValue';
    height?: number;
  }

  let { points, metric = 'completions', height = 180 }: Props = $props();

  const maxVal = $derived(
    Math.max(1, ...points.map((p) => (metric === 'completions' ? p.completions : p.totalValue))),
  );
</script>

<div class="rounded-xl border border-slate-200 bg-white p-5">
  {#if points.length === 0}
    <div class="flex items-center justify-center text-sm text-slate-400" style="height:{height}px">
      No activity data in this date range.
    </div>
  {:else}
    <div class="flex items-end gap-1.5" style="height:{height}px">
      {#each points as pt}
        {@const val = metric === 'completions' ? pt.completions : pt.totalValue}
        {@const pct = Math.max(4, Math.round((val / maxVal) * 100))}
        <div class="group relative flex h-full flex-1 flex-col items-center justify-end">
          <div
            class="w-full max-w-8 rounded-t bg-emerald-500 transition-all hover:bg-emerald-600"
            style="height:{pct}%"
            title="{pt.date}: {val}"
          ></div>
          <span class="mt-1.5 truncate text-[10px] text-slate-400">{pt.date.slice(5)}</span>
        </div>
      {/each}
    </div>
  {/if}
</div>
