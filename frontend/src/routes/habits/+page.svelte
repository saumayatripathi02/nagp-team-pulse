<script lang="ts">
  import { onMount } from 'svelte';
  import {
    CATEGORIES,
    habitApi,
    type Category,
    type Frequency,
    type Habit,
    type Visibility,
  } from '$lib/api/habit';
  import { eventsApi, type ActivityEvent, type Streak } from '$lib/api/events';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';

  let habits = $state<Habit[]>([]);
  let streaks = $state<Streak[]>([]);
  let recentEvents = $state<ActivityEvent[]>([]);
  let loading = $state(true);
  let error = $state('');

  // Reactive filters
  let search = $state('');
  let categoryFilter = $state<string>('all');
  let visibilityFilter = $state<string>('all');

  // Create form state
  let showForm = $state(false);
  let title = $state('');
  let category = $state<Category>('steps');
  let visibility = $state<Visibility>('private');
  let frequency = $state<Frequency>('daily');
  let targetValue = $state<string>('');
  let unit = $state('');
  let creating = $state(false);
  let checkingInId = $state<string | null>(null);

  const streakMap = $derived(new Map(streaks.map((s) => [s.habitId, s])));

  const todayStr = new Date().toISOString().slice(0, 10);
  const completedToday = $derived(
    new Set(recentEvents.filter((e) => e.occurredOn === todayStr && e.habitId).map((e) => e.habitId!)),
  );

  const filteredHabits = $derived(
    habits.filter((h) => {
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;
      if (visibilityFilter !== 'all' && h.visibility !== visibilityFilter) return false;
      if (search.trim() && !h.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
      return true;
    }),
  );

  async function load() {
    if (!auth.token) return;
    loading = true;
    error = '';
    try {
      const [h, s, e] = await Promise.all([
        habitApi.list(auth.token),
        eventsApi.streaks(auth.token).catch(() => [] as Streak[]),
        eventsApi.list(auth.token, { limit: 20 }).catch(() => [] as ActivityEvent[]),
      ]);
      habits = h;
      streaks = s;
      recentEvents = e;
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to load habits';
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
      const created = await habitApi.create(auth.token, {
        title: title.trim(),
        category,
        visibility,
        frequency,
        targetValue: targetValue ? Number(targetValue) : undefined,
        unit: unit.trim() || undefined,
        daysOfWeek: frequency === 'weekly' ? [1, 3, 5] : [],
      });
      habits = [created, ...habits];
      title = '';
      targetValue = '';
      unit = '';
      showForm = false;
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to create habit';
    } finally {
      creating = false;
    }
  }

  async function handleCheckIn(h: Habit) {
    if (!auth.token) return;
    checkingInId = h.id;
    error = '';
    try {
      const logged = await eventsApi.log(auth.token, {
        habitId: h.id,
        activityType: h.category,
        value: h.targetValue ?? 1,
      });
      recentEvents = [logged, ...recentEvents];
      streaks = await eventsApi.streaks(auth.token);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to log check-in';
    } finally {
      checkingInId = null;
    }
  }

  async function handleArchive(id: string) {
    if (!auth.token) return;
    error = '';
    try {
      await habitApi.archive(auth.token, id);
      habits = habits.filter((h) => h.id !== id);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to archive habit';
    }
  }

  async function handleUndoEvent(eventId: string) {
    if (!auth.token) return;
    error = '';
    try {
      await eventsApi.remove(auth.token, eventId);
      recentEvents = recentEvents.filter((e) => e.id !== eventId);
      streaks = await eventsApi.streaks(auth.token);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to undo check-in';
    }
  }

  onMount(load);
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Habits</h1>
      <p class="mt-1 text-sm text-slate-500">Your private goals and team-shared habits.</p>
    </div>
    <button
      onclick={() => (showForm = !showForm)}
      class="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer"
    >
      {showForm ? 'Cancel' : '+ New habit'}
    </button>
  </div>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {/if}

  {#if showForm}
    <form onsubmit={handleCreate} class="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="h-title" class="block text-xs font-medium text-slate-700">Title</label>
          <input
            id="h-title"
            type="text"
            required
            minlength="2"
            bind:value={title}
            placeholder="e.g. Walk 8,000 steps"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label for="h-cat" class="block text-xs font-medium text-slate-700">Category</label>
          <select
            id="h-cat"
            bind:value={category}
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
          >
            {#each CATEGORIES as c}
              <option value={c}>{c}</option>
            {/each}
          </select>
        </div>
        <div>
          <label for="h-vis" class="block text-xs font-medium text-slate-700">Visibility</label>
          <select
            id="h-vis"
            bind:value={visibility}
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
          >
            <option value="private">Private (only me)</option>
            <option value="team">Team-shared</option>
          </select>
        </div>
        <div>
          <label for="h-freq" class="block text-xs font-medium text-slate-700">Frequency</label>
          <select
            id="h-freq"
            bind:value={frequency}
            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
        <div>
          <label for="h-target" class="block text-xs font-medium text-slate-700">Target (optional)</label>
          <input
            id="h-target"
            type="number"
            min="1"
            bind:value={targetValue}
            placeholder="e.g. 8000"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label for="h-unit" class="block text-xs font-medium text-slate-700">Unit (optional)</label>
          <input
            id="h-unit"
            type="text"
            bind:value={unit}
            placeholder="e.g. steps, mins, glasses"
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
          {creating ? 'Saving...' : 'Create habit'}
        </button>
      </div>
    </form>
  {/if}

  <!-- Filter Bar -->
  <div class="flex flex-wrap gap-2">
    <input
      type="search"
      bind:value={search}
      placeholder="Search habits..."
      class="w-56 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
    />
    <select
      bind:value={categoryFilter}
      class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
    >
      <option value="all">All categories</option>
      {#each CATEGORIES as c}
        <option value={c}>{c}</option>
      {/each}
    </select>
    <select
      bind:value={visibilityFilter}
      class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
    >
      <option value="all">All visibility</option>
      <option value="private">Private</option>
      <option value="team">Team-shared</option>
    </select>
  </div>

  <!-- Habit List -->
  {#if loading}
    <p class="text-sm text-slate-500">Loading habits...</p>
  {:else if filteredHabits.length === 0}
    <div class="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
      No habits found. Create one to start tracking your streaks.
    </div>
  {:else}
    <div class="grid gap-3 sm:grid-cols-2">
      {#each filteredHabits as h}
        {@const st = streakMap.get(h.id)}
        {@const doneToday = completedToday.has(h.id)}
        {@const isOwner = h.ownerId === auth.user?.id}
        <div class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-medium text-slate-900">{h.title}</h3>
              <span
                class="shrink-0 rounded px-2 py-0.5 text-[11px] font-medium capitalize {h.visibility === 'team'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'}"
              >
                {h.visibility}
              </span>
            </div>
            <div class="mt-1 flex items-center gap-2 text-xs text-slate-500 capitalize">
              <span>{h.category}</span>
              <span>·</span>
              <span>{h.frequency}</span>
              {#if h.targetValue}
                <span>·</span>
                <span class="normal-case">{h.targetValue} {h.unit ?? ''}</span>
              {/if}
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <div class="text-xs text-slate-600">
              {#if st && st.currentStreak > 0}
                <span class="font-semibold text-emerald-600">{st.currentStreak}d streak</span>
                <span class="text-slate-400"> (best {st.longestStreak}d)</span>
              {:else}
                <span class="text-slate-400">No active streak</span>
              {/if}
            </div>
            <div class="flex items-center gap-2">
              {#if isOwner}
                <button
                  onclick={() => handleArchive(h.id)}
                  class="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  Archive
                </button>
              {/if}
              <button
                onclick={() => handleCheckIn(h)}
                disabled={checkingInId === h.id}
                class="rounded-lg px-3 py-1 text-xs font-medium cursor-pointer {doneToday
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-slate-900 text-white hover:bg-slate-800'}"
              >
                {checkingInId === h.id ? '...' : doneToday ? '✓ Logged today' : 'Check in'}
              </button>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}

  <!-- Recent Check-ins -->
  {#if recentEvents.length > 0}
    <section class="rounded-xl border border-slate-200 bg-white">
      <div class="border-b border-slate-200 px-5 py-3">
        <h2 class="text-sm font-semibold text-slate-900">Recent check-ins</h2>
      </div>
      <ul class="divide-y divide-slate-100 text-sm">
        {#each recentEvents.slice(0, 8) as ev}
          <li class="flex items-center justify-between px-5 py-2.5">
            <div>
              <span class="capitalize font-medium text-slate-800">{ev.activityType}</span>
              <span class="ml-2 text-xs text-slate-500">value: {ev.value} · {ev.occurredOn}</span>
            </div>
            <button
              onclick={() => handleUndoEvent(ev.id)}
              class="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
            >
              Undo
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</div>
