<script lang="ts">
  import { onMount } from 'svelte';
  import { auth } from '$lib/stores/auth.svelte';
  import {
    recommendationApi,
    type RecommendationReport,
    type TimeBucket,
  } from '$lib/api/recommendation';
  import { CATEGORIES, type Category } from '$lib/api/habit';
  import ProgressRing from '$lib/components/ProgressRing.svelte';

  let report = $state<RecommendationReport | null>(null);
  let loading = $state(true);
  let error = $state('');
  let activityFilter = $state<Category | 'all'>('all');

  const filteredTimings = $derived(
    !report
      ? []
      : activityFilter === 'all'
        ? report.bestTimings
        : report.bestTimings.filter((t) => t.activityType === activityFilter),
  );

  const totalBucketEvents = $derived(
    !report
      ? 0
      : Object.values(report.bucketDistribution).reduce((sum, n) => sum + n, 0),
  );

  const bucketLabels: { key: TimeBucket; label: string; range: string }[] = [
    { key: 'morning', label: 'Morning', range: '06:00 – 12:00' },
    { key: 'afternoon', label: 'Afternoon', range: '12:00 – 17:00' },
    { key: 'evening', label: 'Evening', range: '17:00 – 21:00' },
    { key: 'night', label: 'Night', range: '21:00 – 06:00' },
  ];

  async function load() {
    if (!auth.token) return;
    loading = true;
    error = '';
    try {
      report = await recommendationApi.me(auth.token);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to load recommendations';
    } finally {
      loading = false;
    }
  }

  onMount(load);

  function priorityClasses(p: 'high' | 'medium' | 'low') {
    if (p === 'high') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (p === 'medium') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  }
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Recommendations</h1>
      <p class="mt-1 text-sm text-slate-500">
        Best timings and personalized wellness suggestions based on your activity patterns.
      </p>
    </div>

    <div class="flex items-center gap-2">
      {#if report}
        <span
          class="rounded-full px-2.5 py-1 text-xs font-medium {report.dataSource === 'personalized'
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-slate-100 text-slate-600'}"
        >
          {report.dataSource === 'personalized'
            ? `Personalized (${report.analyzedEvents} events)`
            : 'Starter baseline'}
        </span>
      {/if}
      <button
        onclick={load}
        disabled={loading}
        class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
      >
        Refresh
      </button>
    </div>
  </div>

  {#if error}
    <div class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {error}
    </div>
  {/if}

  {#if loading}
    <div class="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
      Analyzing your recent activity timings…
    </div>
  {:else if report}
    <!-- Top Summary -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-slate-200 bg-white p-5">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500">Peak Window</div>
        <div class="mt-2 text-xl font-semibold text-slate-900">{report.summary.peakWindow}</div>
        <div class="mt-1 text-xs capitalize text-emerald-700">{report.summary.peakBucket} focus</div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500">Strongest Day</div>
        <div class="mt-2 text-xl font-semibold text-slate-900">{report.summary.bestWeekday}</div>
        <div class="mt-1 text-xs text-slate-500">Weakest: {report.summary.weakestWeekday}</div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-3">
        <div>
          <div class="text-xs font-medium uppercase tracking-wide text-slate-500">14-Day Consistency</div>
          <div class="mt-2 text-xl font-semibold text-slate-900">{report.summary.activeDaysLast14} / 14 days</div>
          <div class="mt-1 text-xs text-slate-500">Active check-in days</div>
        </div>
        <ProgressRing value={report.summary.consistencyScore} max={100} size={56} />
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500">Time-of-Day Split</div>
        <div class="mt-2 space-y-1.5">
          {#each bucketLabels as b}
            {@const count = report.bucketDistribution[b.key]}
            {@const pct = totalBucketEvents > 0 ? Math.round((count / totalBucketEvents) * 100) : 0}
            <div class="flex items-center gap-2 text-xs">
              <span class="w-16 text-slate-600">{b.label}</span>
              <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full rounded-full bg-emerald-500" style="width: {pct}%"></div>
              </div>
              <span class="w-8 text-right text-slate-500">{pct}%</span>
            </div>
          {/each}
        </div>
      </div>
    </div>

    <!-- Best Timings by Activity -->
    <section class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-base font-semibold text-slate-900">Best Timings by Activity</h2>
        <select
          bind:value={activityFilter}
          class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="all">All activities</option>
          {#each CATEGORIES as cat}
            <option value={cat}>{cat}</option>
          {/each}
        </select>
      </div>

      {#if filteredTimings.length === 0}
        <div class="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No timing recommendation for this activity filter.
        </div>
      {:else}
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each filteredTimings as item}
            <div class="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold capitalize text-slate-900">{item.activityType}</span>
                <span
                  class="rounded-full px-2 py-0.5 text-[11px] font-medium {item.source === 'history'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'}"
                >
                  {item.source === 'history' ? `${item.confidence} confidence` : 'baseline'}
                </span>
              </div>
              <div class="text-lg font-semibold text-emerald-700">{item.bestWindow}</div>
              <p class="text-xs leading-relaxed text-slate-600">{item.reason}</p>
            </div>
          {/each}
        </div>
      {/if}
    </section>

    <!-- Suggested Actions -->
    <section class="space-y-3">
      <h2 class="text-base font-semibold text-slate-900">Suggested Actions</h2>
      <div class="space-y-3">
        {#each report.suggestions as s}
          <div class="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="rounded border px-1.5 py-0.5 text-[11px] font-medium uppercase {priorityClasses(s.priority)}">
                  {s.priority}
                </span>
                <span class="text-sm font-semibold text-slate-900">{s.title}</span>
              </div>
              <p class="text-xs text-slate-600">{s.description}</p>
              <div class="text-xs font-medium text-emerald-700">Suggested window: {s.recommendedWindow}</div>
            </div>
            <a
              href="/habits"
              class="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Go to Habits
            </a>
          </div>
        {/each}
      </div>
    </section>
  {/if}
</div>
