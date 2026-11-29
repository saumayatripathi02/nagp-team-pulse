import { d as attr_class, c as attr, a as ensure_array_like, e as escape_html } from "../../../chunks/index.js";
import { C as CATEGORIES } from "../../../chunks/habit.js";
import { a as auth } from "../../../chunks/auth.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let from = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
    let to = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    let activityType = "all";
    $$renderer2.push(`<div class="space-y-6"><div><h1 class="text-2xl font-semibold tracking-tight text-slate-900">Analytics</h1> <p class="mt-1 text-sm text-slate-500">Personal trends and privacy-safe aggregated team &amp; org insights.</p></div> <div class="flex flex-wrap items-center justify-between gap-3"><div class="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-medium"><button${attr_class(`rounded-md px-3 py-1.5 cursor-pointer ${"bg-slate-900 text-white"}`)}>My Trends</button> `);
    if (auth.isManager) {
      $$renderer2.push(`<!--[0--><button${attr_class(`rounded-md px-3 py-1.5 cursor-pointer ${"text-slate-600"}`)}>Team (Aggregated)</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (auth.isAdmin) {
      $$renderer2.push(`<!--[0--><button${attr_class(`rounded-md px-3 py-1.5 cursor-pointer ${"text-slate-600"}`)}>Organization</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="flex flex-wrap items-center gap-2 text-xs"><input type="date"${attr("value", from)} class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 focus:border-emerald-500 focus:outline-none"/> <span class="text-slate-400">to</span> <input type="date"${attr("value", to)} class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 focus:border-emerald-500 focus:outline-none"/> `);
    $$renderer2.select(
      {
        value: activityType,
        class: "rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 capitalize focus:border-emerald-500 focus:outline-none"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "all" }, ($$renderer4) => {
          $$renderer4.push(`All activities`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(CATEGORIES);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let c = each_array[$$index];
          $$renderer3.option({ value: c }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(c)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(`</div></div> `);
    {
      $$renderer2.push(`<!--[1--><p class="text-sm text-slate-500">Loading analytics...</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
