<script lang="ts">
  interface Props {
    title: string;
    value: string | number;
    subtitle?: string;
    accent?: 'emerald' | 'slate';
  }

  let { title, value, subtitle = '', accent = 'slate' }: Props = $props();
</script>

<div class="rounded-xl border border-slate-200 bg-white p-5">
  <div class="text-xs font-medium text-slate-500">{title}</div>
  <div class="mt-2 text-2xl font-semibold tracking-tight {accent === 'emerald' ? 'text-emerald-600' : 'text-slate-900'}">
    {value}
  </div>
  {#if subtitle}
    <p class="mt-1 text-xs text-slate-500">{subtitle}</p>
  {/if}
</div>
