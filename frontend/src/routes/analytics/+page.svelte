<script lang="ts">
  import { insightApi, type InsightSummary } from '$lib/api/insight';
  import { CATEGORIES, type Category } from '$lib/api/habit';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';
  import ProgressCard from '$lib/components/ProgressCard.svelte';
  import TrendChart from '$lib/components/TrendChart.svelte';

  type Tab = 'me' | 'team' | 'org';

  let tab = $state<Tab>('me');
  let from = $state(new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10));
  let to = $state(new Date().toISOString().slice(0, 10));
  let activityType = $state<string>('all');

  let summary = $state<InsightSummary | null>(null);
  let loading = $state(false);
  let error = $state('');

  $effect(() => {
    const token = auth.token;
    const currentTab = tab;
    const params = {
      from,
      to,
      activityType: activityType === 'all' ? undefined : (activityType as Category),
    };
    if (!token) return;

    loading = true;
    error = '';
    const req =
      currentTab === 'me'
        ? insightApi.personal(token, params)
        : currentTab === 'team'
          ? insightApi.team(token, params)
          : insightApi.org(token, params);

    req
      .then((res) => (summary = res))
      .catch((err) => {
        summary = null;
        error = err instanceof ApiError ? err.message : 'Failed to load analytics';
      })
      .finally(() => (loading = false));
  });
</script>

<div class="space-y-6">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Analytics</h1>
    <p class="mt-1 text-sm text-slate-500">
      Personal trends and privacy-safe aggregated team & org insights.
    </p>
  </div>

  <!-- Role-aware tabs -->
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-medium">
      <button
        onclick={() => (tab = 'me')}
        class="rounded-md px-3 py-1.5 cursor-pointer {tab === 'me' ? 'bg-slate-900 text-white' : 'text-slate-600'}"
      >
        My Trends
      </button>
      {#if auth.isManager}
        <button
          onclick={() => (tab = 'team')}
          class="rounded-md px-3 py-1.5 cursor-pointer {tab === 'team' ? 'bg-slate-900 text-white' : 'text-slate-600'}"
        >
          Team (Aggregated)
        </button>
      {/if}
      {#if auth.isAdmin}
        <button
          onclick={() => (tab = 'org')}
          class="rounded-md px-3 py-1.5 cursor-pointer {tab === 'org' ? 'bg-slate-900 text-white' : 'text-slate-600'}"
        >
          Organization
        </button>
      {/if}
    </div>

    <div class="flex flex-wrap items-center gap-2 text-xs">
      <input
        type="date"
        bind:value={from}
        class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 focus:border-emerald-500 focus:outline-none"
      />
      <span class="text-slate-400">to</span>
      <input
        type="date"
        bind:value={to}
        class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 focus:border-emerald-500 focus:outline-none"
      />
      <select
        bind:value={activityType}
        class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 capitalize focus:border-emerald-500 focus:outline-none"
      >
        <option value="all">All activities</option>
        {#each CATEGORIES as c}
          <option value={c}>{c}</option>
        {/each}
      </select>
    </div>
  </div>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {:else if loading || !summary}
    <p class="text-sm text-slate-500">Loading analytics...</p>
  {:else}
    <div class="grid gap-4 sm:grid-cols-3">
      <ProgressCard title="Total Completions" value={summary.totalCompletions} accent="emerald" />
      <ProgressCard title="Total Value" value={summary.totalValue} />
      {#if summary.activeMemberCount !== undefined}
        <ProgressCard
          title="Active Members"
          value={summary.activeMemberCount}
          subtitle={summary.activeTeamCount !== undefined ? `Across ${summary.activeTeamCount} team(s)` : 'Aggregated count only'}
        />
      {:else}
        <ProgressCard title="Active Days" value={summary.dailyTrend.length} subtitle="In selected range" />
      {/if}
    </div>

    <section class="space-y-2">
      <h2 class="text-sm font-semibold text-slate-900">Daily Completions</h2>
      <TrendChart points={summary.dailyTrend} />
    </section>
  {/if}
</div>
