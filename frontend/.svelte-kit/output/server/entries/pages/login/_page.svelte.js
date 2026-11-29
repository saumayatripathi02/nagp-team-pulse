import { c as attr, e as escape_html, a as ensure_array_like } from "../../../chunks/index.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import "../../../chunks/auth.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let email = "";
    let password = "";
    let loading = false;
    $$renderer2.push(`<div class="flex min-h-screen items-center justify-center px-4"><div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xs"><div class="mb-6 flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> <h1 class="text-lg font-semibold text-slate-900">Sign in to TeamPulse</h1></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <form class="space-y-4"><div><label for="email" class="block text-xs font-medium text-slate-700">Email</label> <input id="email" type="email" required=""${attr("value", email)} placeholder="you@teampulse.dev" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"/></div> <div><label for="password" class="block text-xs font-medium text-slate-700">Password</label> <input id="password" type="password" required=""${attr("value", password)} class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"/></div> <button type="submit"${attr("disabled", loading, true)} class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer">${escape_html("Sign in")}</button></form> <p class="mt-4 text-center text-xs text-slate-500">No account? <a href="/register" class="font-medium text-emerald-600 hover:underline">Register</a></p> <div class="mt-5 border-t border-slate-100 pt-4"><p class="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">Dev accounts</p> <div class="flex flex-wrap gap-1.5"><!--[-->`);
    const each_array = ensure_array_like([
      "admin@teampulse.dev",
      "manager@teampulse.dev",
      "employee@teampulse.dev"
    ]);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let acct = each_array[$$index];
      $$renderer2.push(`<button type="button" class="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer">${escape_html(acct.split("@")[0])}</button>`);
    }
    $$renderer2.push(`<!--]--></div></div></div></div>`);
  });
}
export {
  _page as default
};
