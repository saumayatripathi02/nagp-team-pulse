<script lang="ts">
  import { onMount } from 'svelte';
  import {
    notificationApi,
    type Notification,
    type NotificationPreferences,
  } from '$lib/api/notification';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';

  let items = $state<Notification[]>([]);
  let prefs = $state<NotificationPreferences | null>(null);
  let unreadOnly = $state(false);
  let loading = $state(true);
  let error = $state('');

  async function load() {
    if (!auth.token) return;
    loading = true;
    error = '';
    try {
      [items, prefs] = await Promise.all([
        notificationApi.list(auth.token, unreadOnly),
        notificationApi.getPreferences(auth.token),
      ]);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to load notifications';
    } finally {
      loading = false;
    }
  }

  async function markRead(id: string) {
    if (!auth.token) return;
    const updated = await notificationApi.markRead(auth.token, id);
    items = items.map((n) => (n.id === id ? updated : n));
  }

  async function markAllRead() {
    if (!auth.token) return;
    await notificationApi.markAllRead(auth.token);
    items = items.map((n) => ({ ...n, isRead: true }));
  }

  async function togglePref(key: keyof Omit<NotificationPreferences, 'userId'>) {
    if (!auth.token || !prefs) return;
    prefs = await notificationApi.updatePreferences(auth.token, { [key]: !prefs[key] });
  }

  onMount(load);
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Notifications</h1>
      <p class="mt-1 text-sm text-slate-500">Milestones, badge awards, and challenge updates.</p>
    </div>
    <button
      onclick={markAllRead}
      class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
    >
      Mark all read
    </button>
  </div>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {/if}

  {#if prefs}
    <section class="rounded-xl border border-slate-200 bg-white p-4">
      <h2 class="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferences</h2>
      <div class="mt-3 flex flex-wrap gap-4 text-sm">
        {#each [
          ['remindersEnabled', 'Reminders'],
          ['milestonesEnabled', 'Milestones & Badges'],
          ['challengeUpdatesEnabled', 'Challenge Updates'],
          ['emailEnabled', 'Email'],
        ] as const as [key, label]}
          <label class="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={prefs[key]}
              onchange={() => togglePref(key)}
              class="accent-emerald-600"
            />
            <span class="text-slate-700">{label}</span>
          </label>
        {/each}
      </div>
    </section>
  {/if}

  {#if loading}
    <p class="text-sm text-slate-500">Loading...</p>
  {:else if items.length === 0}
    <div class="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
      You're all caught up.
    </div>
  {:else}
    <ul class="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {#each items as n}
        <li class="flex items-start justify-between gap-4 px-5 py-3.5 {n.isRead ? '' : 'bg-emerald-50/40'}">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-medium text-slate-900">{n.title}</span>
              <span class="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] capitalize text-slate-500">
                {n.type.replace('_', ' ')}
              </span>
            </div>
            <p class="mt-0.5 text-sm text-slate-600">{n.message}</p>
          </div>
          {#if !n.isRead}
            <button
              onclick={() => markRead(n.id)}
              class="shrink-0 text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              Mark read
            </button>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>
