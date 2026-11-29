import { c as attr, e as escape_html } from "../../../chunks/index.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
import "../../../chunks/auth.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let fullName = "";
    let email = "";
    let password = "";
    let loading = false;
    $$renderer2.push(`<div class="flex min-h-screen items-center justify-center px-4"><div class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xs"><div class="mb-6 flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> <h1 class="text-lg font-semibold text-slate-900">Create account</h1></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <form class="space-y-4"><div><label for="fullName" class="block text-xs font-medium text-slate-700">Full name</label> <input id="fullName" type="text" required="" minlength="2"${attr("value", fullName)} placeholder="Jane Doe" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"/></div> <div><label for="email" class="block text-xs font-medium text-slate-700">Email</label> <input id="email" type="email" required=""${attr("value", email)} placeholder="jane@teampulse.dev" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"/></div> <div><label for="password" class="block text-xs font-medium text-slate-700">Password</label> <input id="password" type="password" required="" minlength="8"${attr("value", password)} placeholder="At least 8 characters" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"/></div> <button type="submit"${attr("disabled", loading, true)} class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer">${escape_html("Create account")}</button></form> <p class="mt-4 text-center text-xs text-slate-500">Already have an account? <a href="/login" class="font-medium text-emerald-600 hover:underline">Sign in</a></p></div></div>`);
  });
}
export {
  _page as default
};
