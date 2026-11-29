import "clsx";
import "../../../chunks/auth.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="space-y-8"><div><h1 class="text-2xl font-semibold tracking-tight text-slate-900">Admin</h1> <p class="mt-1 text-sm text-slate-500">Manage users, roles, and teams.</p></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push(`<!--[0--><p class="text-sm text-slate-500">Loading...</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
