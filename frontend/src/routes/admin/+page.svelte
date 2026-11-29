<script lang="ts">
  import { onMount } from 'svelte';
  import { identityApi, type Role, type Team, type User } from '$lib/api/identity';
  import { ApiError } from '$lib/api/http';
  import { auth } from '$lib/stores/auth.svelte';

  let users = $state<User[]>([]);
  let teams = $state<Team[]>([]);
  let newTeamName = $state('');
  let loading = $state(true);
  let error = $state('');
  let savingUserId = $state<string | null>(null);

  const ROLES: Role[] = ['employee', 'manager', 'admin'];

  async function load() {
    if (!auth.token) return;
    loading = true;
    error = '';
    try {
      [users, teams] = await Promise.all([
        identityApi.listUsers(auth.token),
        identityApi.listTeams(auth.token),
      ]);
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to load admin data';
    } finally {
      loading = false;
    }
  }

  async function changeRole(userId: string, role: Role) {
    if (!auth.token) return;
    savingUserId = userId;
    error = '';
    try {
      const updated = await identityApi.updateUserRole(auth.token, userId, role);
      users = users.map((u) => (u.id === userId ? updated : u));
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to update role';
    } finally {
      savingUserId = null;
    }
  }

  async function handleCreateTeam(e: SubmitEvent) {
    e.preventDefault();
    if (!auth.token || !newTeamName.trim()) return;
    error = '';
    try {
      const created = await identityApi.createTeam(auth.token, newTeamName.trim());
      teams = [...teams, created].sort((a, b) => a.name.localeCompare(b.name));
      newTeamName = '';
    } catch (err) {
      error = err instanceof ApiError ? err.message : 'Failed to create team';
    }
  }

  onMount(load);
</script>

<div class="space-y-8">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight text-slate-900">Admin</h1>
    <p class="mt-1 text-sm text-slate-500">Manage users, roles, and teams.</p>
  </div>

  {#if error}
    <div class="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
  {/if}

  {#if loading}
    <p class="text-sm text-slate-500">Loading...</p>
  {:else}
    <!-- Teams -->
    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <h2 class="text-sm font-semibold text-slate-900">Teams ({teams.length})</h2>
      <form onsubmit={handleCreateTeam} class="mt-3 flex gap-2">
        <input
          type="text"
          bind:value={newTeamName}
          placeholder="New team name"
          minlength="2"
          required
          class="w-64 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          class="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer"
        >
          Add team
        </button>
      </form>

      <div class="mt-4 flex flex-wrap gap-2">
        {#each teams as team}
          <span class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
            {team.name}
          </span>
        {/each}
      </div>
    </section>

    <!-- Users -->
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div class="border-b border-slate-200 px-5 py-3.5">
        <h2 class="text-sm font-semibold text-slate-900">Users ({users.length})</h2>
      </div>
      <table class="w-full text-left text-sm">
        <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
          <tr>
            <th class="px-5 py-2.5 font-medium">Name</th>
            <th class="px-5 py-2.5 font-medium">Email</th>
            <th class="px-5 py-2.5 font-medium">Role</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          {#each users as u}
            <tr>
              <td class="px-5 py-3 font-medium text-slate-900">{u.fullName}</td>
              <td class="px-5 py-3 text-slate-600">{u.email}</td>
              <td class="px-5 py-3">
                <select
                  value={u.role}
                  disabled={savingUserId === u.id}
                  onchange={(e) => changeRole(u.id, (e.currentTarget as HTMLSelectElement).value as Role)}
                  class="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs capitalize focus:border-emerald-500 focus:outline-none"
                >
                  {#each ROLES as r}
                    <option value={r}>{r}</option>
                  {/each}
                </select>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>
  {/if}
</div>
