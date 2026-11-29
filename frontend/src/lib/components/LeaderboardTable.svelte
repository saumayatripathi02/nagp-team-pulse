<script lang="ts">
  import type { LeaderboardEntry } from '$lib/api/challenge';

  interface Props {
    entries: LeaderboardEntry[];
    currentUserId?: string | null;
    unit?: string;
  }

  let { entries, currentUserId = null, unit = 'pts' }: Props = $props();
</script>

<div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
  {#if entries.length === 0}
    <div class="p-6 text-center text-sm text-slate-500">No participants yet.</div>
  {:else}
    <table class="w-full text-left text-sm">
      <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
        <tr>
          <th class="w-16 px-5 py-2.5 font-medium">Rank</th>
          <th class="px-5 py-2.5 font-medium">Participant</th>
          <th class="px-5 py-2.5 text-right font-medium">Score</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        {#each entries as entry}
          {@const isMe = entry.userId === currentUserId}
          <tr class={isMe ? 'bg-emerald-50/60' : ''}>
            <td class="px-5 py-3 font-semibold text-slate-700">#{entry.rank}</td>
            <td class="px-5 py-3 font-medium text-slate-900">
              {entry.displayName}
              {#if isMe}
                <span class="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                  You
                </span>
              {/if}
            </td>
            <td class="px-5 py-3 text-right font-semibold text-slate-900">
              {entry.score} <span class="text-xs font-normal text-slate-500">{unit}</span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
</div>
