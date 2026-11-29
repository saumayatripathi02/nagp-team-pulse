<script lang="ts">
  interface Props {
    value: number;
    max: number;
    size?: number;
    stroke?: number;
    label?: string;
  }

  let { value, max, size = 88, stroke = 8, label = '' }: Props = $props();

  const radius = $derived((size - stroke) / 2);
  const circumference = $derived(2 * Math.PI * radius);
  const pct = $derived(max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0);
  const offset = $derived(circumference - (pct / 100) * circumference);
</script>

<div class="inline-flex flex-col items-center gap-1.5">
  <div class="relative inline-flex items-center justify-center" style="width:{size}px;height:{size}px">
    <svg width={size} height={size} class="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke-width={stroke}
        class="stroke-slate-100"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke-width={stroke}
        stroke-linecap="round"
        stroke-dasharray={circumference}
        stroke-dashoffset={offset}
        class="stroke-emerald-500 transition-all duration-300"
      />
    </svg>
    <span class="absolute text-sm font-semibold text-slate-900">{pct}%</span>
  </div>
  {#if label}
    <span class="text-xs text-slate-500">{label}</span>
  {/if}
</div>
