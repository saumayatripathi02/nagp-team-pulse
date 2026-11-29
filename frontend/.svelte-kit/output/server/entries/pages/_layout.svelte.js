import { g as getContext, a as ensure_array_like, b as store_get, c as attr, d as attr_class, e as escape_html, u as unsubscribe_stores, f as derived } from "../../chunks/index.js";
import "clsx";
import "@sveltejs/kit/internal";
import "../../chunks/exports.js";
import "../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../chunks/root.js";
import "../../chunks/state.svelte.js";
import { a as auth } from "../../chunks/auth.svelte.js";
const getStores = () => {
  const stores = getContext("__svelte__");
  return {
    /** @type {typeof page} */
    page: {
      subscribe: stores.page.subscribe
    },
    /** @type {typeof navigating} */
    navigating: {
      subscribe: stores.navigating.subscribe
    },
    /** @type {typeof updated} */
    updated: stores.updated
  };
};
const page = {
  subscribe(fn) {
    const store = getStores().page;
    return store.subscribe(fn);
  }
};
function Sidebar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    const navItems = derived(() => [
      { href: "/", label: "Overview", show: true },
      { href: "/habits", label: "Habits", show: true },
      { href: "/challenges", label: "Challenges", show: true },
      { href: "/analytics", label: "Analytics", show: true },
      {
        href: "/recommendations",
        label: "Recommendations",
        show: true
      },
      { href: "/notifications", label: "Notifications", show: true },
      { href: "/admin", label: "Admin", show: auth.isAdmin }
    ].filter((item) => item.show));
    $$renderer2.push(`<aside class="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white"><div class="flex h-14 items-center gap-2 border-b border-slate-200 px-5"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> <span class="text-sm font-semibold tracking-tight text-slate-900">TeamPulse</span></div> <nav class="flex-1 space-y-1 p-3"><!--[-->`);
    const each_array = ensure_array_like(navItems());
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      const active = store_get($$store_subs ??= {}, "$page", page).url.pathname === item.href;
      $$renderer2.push(`<a${attr("href", item.href)}${attr_class(`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`)}>${escape_html(item.label)}</a>`);
    }
    $$renderer2.push(`<!--]--></nav> `);
    if (auth.user) {
      $$renderer2.push(`<!--[0--><div class="border-t border-slate-200 p-4 space-y-3"><div><div class="truncate text-sm font-medium text-slate-900">${escape_html(auth.user.fullName)}</div> <span class="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium capitalize text-slate-600">${escape_html(auth.user.role)}</span></div> <button class="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer">Log out</button></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></aside>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function _layout($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { children } = $$props;
    const PUBLIC_ROUTES = ["/login", "/register"];
    const isPublic = derived(() => PUBLIC_ROUTES.includes(store_get($$store_subs ??= {}, "$page", page).url.pathname));
    if (!auth.ready) {
      $$renderer2.push(`<!--[0--><div class="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading...</div>`);
    } else if (isPublic()) {
      $$renderer2.push("<!--[1-->");
      children($$renderer2);
      $$renderer2.push(`<!---->`);
    } else if (auth.isAuthenticated) {
      $$renderer2.push(`<!--[2--><div class="flex min-h-screen bg-slate-50">`);
      Sidebar($$renderer2);
      $$renderer2.push(`<!----> <main class="flex-1 overflow-y-auto p-8"><div class="mx-auto max-w-5xl">`);
      children($$renderer2);
      $$renderer2.push(`<!----></div></main></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _layout as default
};
