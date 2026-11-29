<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth.svelte';
  import { ApiError } from '$lib/api/http';

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    loading = true;
    try {
      await auth.login(email, password);
      goto('/');
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Unable to sign in';
    } finally {
      loading = false;
    }
  }

  function fillDev(addr: string) {
    email = addr;
    password = 'Password123!';
  }
</script>

<div class="flex min-h-screen items-center justify-center px-4">
  <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
    <div class="mb-6 flex items-center gap-2">
      <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
      <h1 class="text-lg font-semibold text-slate-900">Sign in to TeamPulse</h1>
    </div>

    {#if error}
      <div class="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
    {/if}

    <form onsubmit={handleSubmit} class="space-y-4">
      <div>
        <label for="email" class="block text-xs font-medium text-slate-700">Email</label>
        <input
          id="email"
          type="email"
          required
          bind:value={email}
          placeholder="you@teampulse.dev"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label for="password" class="block text-xs font-medium text-slate-700">Password</label>
        <input
          id="password"
          type="password"
          required
          bind:value={password}
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>

    <p class="mt-4 text-center text-xs text-slate-500">
      No account? <a href="/register" class="font-medium text-emerald-600 hover:underline">Register</a>
    </p>

    <div class="mt-5 border-t border-slate-100 pt-4">
      <p class="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">Dev accounts</p>
      <div class="flex flex-wrap gap-1.5">
        {#each ['admin@teampulse.dev', 'manager@teampulse.dev', 'employee@teampulse.dev'] as acct}
          <button
            type="button"
            onclick={() => fillDev(acct)}
            class="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {acct.split('@')[0]}
          </button>
        {/each}
      </div>
    </div>
  </div>
</div>
