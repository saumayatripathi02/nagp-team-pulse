<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { challengeApi, type Challenge, type LeaderboardEntry } from '$lib/api/challenge';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';
  import LeaderboardTable from '$lib/components/LeaderboardTable.svelte';

  let challenge = $state<Challenge | null>(null);
  let leaderboard = $state<LeaderboardEntry[]>([]);
  let loading = $state(true);
  let error = $state('');

  const id = $derived($page.params.id ?? '');

  async function load() {
    if (!auth.token || !id) return;
    loading = true;
    error = '';
    try {
      [challenge, leaderboard] = await Promise.all([
        challengeApi.get(auth.token, id),
        challengeApi.leaderboard(auth.token, id),
      ]);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to load challenge';
    } finally {
      loading = false;
    }
  }

  onMount(load);
</script>

<div class="space-y-6">
  <a href="/challenges" class="text-xs font-medium text-slate-500 hover:text-slate-900">← Back to challenges</a>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {:else if loading || !challenge}
    <p class="text-sm text-slate-500">Loading...</p>
  {:else}
    <div>
      <div class="flex items-center gap-2.5">
        <h1 class="text-2xl font-semibold tracking-tight text-slate-900">{challenge.title}</h1>
        <span class="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-600">
          {challenge.status}
        </span>
      </div>
      <p class="mt-1 text-sm text-slate-500 capitalize">
        {challenge.activityType} · {challenge.scope} ·
        <span class="normal-case">{challenge.startDate} to {challenge.endDate}</span>
      </p>
    </div>

    <section class="space-y-2">
      <h2 class="text-sm font-semibold text-slate-900">Leaderboard</h2>
      <LeaderboardTable entries={leaderboard} currentUserId={auth.user?.id} unit={challenge.metric} />
    </section>
  {/if}
</div>
