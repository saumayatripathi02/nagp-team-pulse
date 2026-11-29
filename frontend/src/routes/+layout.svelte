<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';

  let { children } = $props();

  const PUBLIC_ROUTES = ['/login', '/register'];
  const isPublic = $derived(PUBLIC_ROUTES.includes($page.url.pathname));

  onMount(() => {
    auth.init();
  });

  $effect(() => {
    if (!auth.ready) return;
    if (!auth.isAuthenticated && !isPublic) {
      goto('/login');
    } else if (auth.isAuthenticated && isPublic) {
      goto('/');
    } else if (auth.isAuthenticated && $page.url.pathname.startsWith('/admin') && !auth.isAdmin) {
      goto('/');
    }
  });
</script>

{#if !auth.ready}
  <div class="flex min-h-screen items-center justify-center text-sm text-slate-500">
    Loading...
  </div>
{:else if isPublic}
  {@render children()}
{:else if auth.isAuthenticated}
  <div class="flex min-h-screen bg-slate-50">
    <Sidebar />
    <main class="flex-1 overflow-y-auto p-8">
      <div class="mx-auto max-w-5xl">
        {@render children()}
      </div>
    </main>
  </div>
{/if}
