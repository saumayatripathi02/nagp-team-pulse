<script lang="ts">
  import { onMount } from 'svelte';
  import { auth } from '$lib/stores/auth.svelte';
  import { habitApi, type Habit } from '$lib/api/habit';
  import { eventsApi, type ActivityEvent, type Streak } from '$lib/api/events';
  import ProgressRing from '$lib/components/ProgressRing.svelte';
  import ProgressCard from '$lib/components/ProgressCard.svelte';

  let habits = $state<Habit[]>([]);
  let streaks = $state<Streak[]>([]);
  let events = $state<ActivityEvent[]>([]);

  const today = new Date().toISOString().slice(0, 10);
  const completedTodayCount = $derived(
    new Set(events.filter((e) => e.occurredOn === today && e.habitId).map((e) => e.habitId!)).size,
  );
  const bestStreak = $derived(streaks.reduce((m, s) => Math.max(m, s.currentStreak), 0));

  onMount(async () => {
    if (!auth.token) return;
    [habits, streaks, events] = await Promise.all([
      habitApi.list(auth.token).catch(() => []),
      eventsApi.streaks(auth.token).catch(() => []),
      eventsApi.list(auth.token, { from: today, to: today }).catch(() => []),
    ]);
  });
</script>

<div class="space-y-6">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight text-slate-900">
      Welcome back, {auth.user?.fullName}
    </h1>
    <p class="mt-1 text-sm text-slate-500">
      {auth.user?.email} · <span class="capitalize">{auth.user?.role}</span>
    </p>
  </div>

  <div class="grid gap-4 sm:grid-cols-4">
    <div class="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-5">
      <ProgressRing value={completedTodayCount} max={habits.length || 1} label="Today's habits" />
    </div>
    <ProgressCard title="Active Habits" value={habits.length} subtitle="Private & team-shared" />
    <ProgressCard title="Best Active Streak" value="{bestStreak}d" subtitle="Across your habits" accent="emerald" />
    <ProgressCard title="Completed Today" value={completedTodayCount} subtitle="Logged via Event Tracking" />
  </div>
</div>
