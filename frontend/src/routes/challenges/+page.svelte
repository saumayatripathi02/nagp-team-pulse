<script lang="ts">
  import { onMount } from 'svelte';
  import {
    CHALLENGE_STATUSES,
    challengeApi,
    type Challenge,
    type ChallengeMetric,
    type ChallengeScope,
    type UserBadge,
  } from '$lib/api/challenge';
  import { CATEGORIES, type Category } from '$lib/api/habit';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';

  let challenges = $state<Challenge[]>([]);
  let badges = $state<UserBadge[]>([]);
  let loading = $state(true);
  let error = $state('');

  // Reactive filters
  let search = $state('');
  let statusFilter = $state('all');
  let activityFilter = $state('all');

  // Create form (manager / admin)
  let showForm = $state(false);
  let title = $state('');
  let activityType = $state<Category>('steps');
  let metric = $state<ChallengeMetric>('steps');
  let scope = $state<ChallengeScope>('team');
  let targetValue = $state('');
  let startDate = $state(new Date().toISOString().slice(0, 10));
  let endDate = $state(new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));
  let creating = $state(false);

  const filtered = $derived(
    challenges.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (activityFilter !== 'all' && c.activityType !== activityFilter) return false;
      if (search.trim() && !c.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
      return true;
    }),
  );

  async function load() {
    if (!auth.token) return;
    loading = true;
    error = '';
    try {
      [challenges, badges] = await Promise.all([
        challengeApi.list(auth.token),
        challengeApi.myBadges(auth.token).catch(() => []),
      ]);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to load challenges';
    } finally {
      loading = false;
    }
  }

  async function handleCreate(e: SubmitEvent) {
    e.preventDefault();
    if (!auth.token) return;
    creating = true;
    error = '';
    try {
      const created = await challengeApi.create(auth.token, {
        title: title.trim(),
        activityType,
        metric,
        scope: auth.isAdmin ? scope : 'team',
        targetValue: targetValue ? Number(targetValue) : undefined,
        startDate,
        endDate,
      });
      challenges = [created, ...challenges];
      title = '';
      targetValue = '';
      showForm = false;
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to create challenge';
    } finally {
      creating = false;
    }
  }

  async function toggleJoin(c: Challenge) {
    if (!auth.token) return;
    error = '';
    try {
      if (c.joined) {
        await challengeApi.leave(auth.token, c.id);
        challenges = challenges.map((x) =>
          x.id === c.id ? { ...x, joined: false, participantCount: Math.max(0, x.participantCount - 1) } : x,
        );
      } else {
        const updated = await challengeApi.join(auth.token, c.id);
        challenges = challenges.map((x) => (x.id === c.id ? updated : x));
      }
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Action failed';
    }
  }

  onMount(load);
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Challenges</h1>
      <p class="mt-1 text-sm text-slate-500">Join team or company-wide wellness competitions.</p>
    </div>
    {#if auth.isManager}
      <button
        onclick={() => (showForm = !showForm)}
        class="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer"
      >
        {showForm ? 'Cancel' : '+ New challenge'}
      </button>
    {/if}
  </div>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {/if}

  {#if badges.length > 0}
    <div class="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span class="text-xs font-medium text-slate-500">Your badges:</span>
      {#each badges as b}
        <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          {b.name}
        </span>
      {/each}
    </div>
  {/if}

  {#if showForm}
    <form onsubmit={handleCreate} class="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="c-title" class="block text-xs font-medium text-slate-700">Title</label>
          <input
            id="c-title"
            type="text"
            required
            minlength="2"
            bind:value={title}
            placeholder="e.g. November Step Sprint"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label for="c-act" class="block text-xs font-medium text-slate-700">Activity type</label>
          <select
            id="c-act"
            bind:value={activityType}
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
          >
            {#each CATEGORIES as c}
              <option value={c}>{c}</option>
            {/each}
          </select>
        </div>
        <div>
          <label for="c-metric" class="block text-xs font-medium text-slate-700">Metric</label>
          <select
            id="c-metric"
            bind:value={metric}
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
          >
            <option value="steps">steps</option>
            <option value="minutes">minutes</option>
            <option value="count">count</option>
          </select>
        </div>
        {#if auth.isAdmin}
          <div>
            <label for="c-scope" class="block text-xs font-medium text-slate-700">Scope</label>
            <select
              id="c-scope"
              bind:value={scope}
              class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
            >
              <option value="team">Team</option>
              <option value="company">Company-wide</option>
            </select>
          </div>
        {/if}
        <div>
          <label for="c-start" class="block text-xs font-medium text-slate-700">Start date</label>
          <input
            id="c-start"
            type="date"
            required
            bind:value={startDate}
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label for="c-end" class="block text-xs font-medium text-slate-700">End date</label>
          <input
            id="c-end"
            type="date"
            required
            bind:value={endDate}
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
      <div class="flex justify-end">
        <button
          type="submit"
          disabled={creating}
          class="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
        >
          {creating ? 'Creating...' : 'Create challenge'}
        </button>
      </div>
    </form>
  {/if}

  <!-- Filters -->
  <div class="flex flex-wrap gap-2">
    <input
      type="search"
      bind:value={search}
      placeholder="Search challenges..."
      class="w-56 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
    />
    <select
      bind:value={statusFilter}
      class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
    >
      <option value="all">All statuses</option>
      {#each CHALLENGE_STATUSES as s}
        <option value={s}>{s}</option>
      {/each}
    </select>
    <select
      bind:value={activityFilter}
      class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
    >
      <option value="all">All activities</option>
      {#each CATEGORIES as c}
        <option value={c}>{c}</option>
      {/each}
    </select>
  </div>

  {#if loading}
    <p class="text-sm text-slate-500">Loading challenges...</p>
  {:else if filtered.length === 0}
    <div class="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
      No challenges match your filters.
    </div>
  {:else}
    <div class="grid gap-3 sm:grid-cols-2">
      {#each filtered as c}
        <div class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <div class="flex items-start justify-between gap-2">
              <a href="/challenges/{c.id}" class="font-medium text-slate-900 hover:text-emerald-700">
                {c.title}
              </a>
              <span class="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
                {c.status}
              </span>
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 capitalize">
              <span>{c.activityType}</span>
              <span>·</span>
              <span>{c.scope}</span>
              <span>·</span>
              <span class="normal-case">{c.startDate} → {c.endDate}</span>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span class="text-xs text-slate-500">{c.participantCount} participants</span>
            <div class="flex items-center gap-2">
              <a href="/challenges/{c.id}" class="text-xs font-medium text-slate-600 hover:text-slate-900">
                Leaderboard →
              </a>
              {#if c.status !== 'completed' && c.status !== 'cancelled'}
                <button
                  onclick={() => toggleJoin(c)}
                  class="rounded-lg px-3 py-1 text-xs font-medium cursor-pointer {c.joined
                    ? 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'}"
                >
                  {c.joined ? 'Leave' : 'Join'}
                </button>
              {/if}
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
