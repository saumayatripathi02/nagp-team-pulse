<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth.svelte';
  import { ApiError } from '$lib/api/http';

  let fullName = $state('');
  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    loading = true;
    try {
      await auth.register({ fullName, email, password });
      goto('/');
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Unable to register';
    } finally {
      loading = false;
    }
  }
</script>

<div class="flex min-h-screen items-center justify-center px-4">
  <div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
    <div class="mb-6 flex items-center gap-2">
      <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
      <h1 class="text-lg font-semibold text-slate-900">Create account</h1>
    </div>

    {#if error}
      <div class="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
    {/if}

    <form onsubmit={handleSubmit} class="space-y-4">
      <div>
        <label for="fullName" class="block text-xs font-medium text-slate-700">Full name</label>
        <input
          id="fullName"
          type="text"
          required
          minlength="2"
          bind:value={fullName}
          placeholder="Jane Doe"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label for="email" class="block text-xs font-medium text-slate-700">Email</label>
        <input
          id="email"
          type="email"
          required
          bind:value={email}
          placeholder="jane@teampulse.dev"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label for="password" class="block text-xs font-medium text-slate-700">Password</label>
        <input
          id="password"
          type="password"
          required
          minlength="8"
          bind:value={password}
          placeholder="At least 8 characters"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
      >
        {loading ? 'Creating...' : 'Create account'}
      </button>
    </form>

    <p class="mt-4 text-center text-xs text-slate-500">
      Already have an account? <a href="/login" class="font-medium text-emerald-600 hover:underline">Sign in</a>
    </p>
  </div>
</div>
