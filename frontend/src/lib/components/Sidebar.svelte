<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth.svelte';

  const navItems = $derived([
    { href: '/', label: 'Overview', show: true },
    { href: '/habits', label: 'Habits', show: true },
    { href: '/challenges', label: 'Challenges', show: true },
    { href: '/analytics', label: 'Analytics', show: true },
    { href: '/recommendations', label: 'Recommendations', show: true },
    { href: '/notifications', label: 'Notifications', show: true },
    { href: '/admin', label: 'Admin', show: auth.isAdmin },
  ].filter((item) => item.show));

  function handleLogout() {
    auth.logout();
    goto('/login');
  }
</script>

<aside class="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
  <div class="flex h-14 items-center gap-2 border-b border-slate-200 px-5">
    <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
    <span class="text-sm font-semibold tracking-tight text-slate-900">TeamPulse</span>
  </div>

  <nav class="flex-1 space-y-1 p-3">
    {#each navItems as item}
      {@const active = $page.url.pathname === item.href}
      <a
        href={item.href}
        class="block rounded-lg px-3 py-2 text-sm font-medium transition-colors {active
          ? 'bg-emerald-50 text-emerald-700'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
      >
        {item.label}
      </a>
    {/each}
  </nav>

  {#if auth.user}
    <div class="border-t border-slate-200 p-4 space-y-3">
      <div>
        <div class="truncate text-sm font-medium text-slate-900">{auth.user.fullName}</div>
        <span class="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium capitalize text-slate-600">
          {auth.user.role}
        </span>
      </div>
      <button
        onclick={handleLogout}
        class="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
      >
        Log out
      </button>
    </div>
  {/if}
</aside>
