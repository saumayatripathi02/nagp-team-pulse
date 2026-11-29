import { e as escape_html, c as attr, a as ensure_array_like } from "../../../chunks/index.js";
import { C as CATEGORIES } from "../../../chunks/habit.js";
import "../../../chunks/auth.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let recentEvents = [];
    let search = "";
    let categoryFilter = "all";
    let visibilityFilter = "all";
    (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h1 class="text-2xl font-semibold tracking-tight text-slate-900">Habits</h1> <p class="mt-1 text-sm text-slate-500">Your private goals and team-shared habits.</p></div> <button class="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer">${escape_html("+ New habit")}</button></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="flex flex-wrap gap-2"><input type="search"${attr("value", search)} placeholder="Search habits..." class="w-56 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"/> `);
    $$renderer2.select(
      {
        value: categoryFilter,
        class: "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "all" }, ($$renderer4) => {
          $$renderer4.push(`All categories`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array_1 = ensure_array_like(CATEGORIES);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let c = each_array_1[$$index_1];
          $$renderer3.option({ value: c }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(c)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(` `);
    $$renderer2.select(
      {
        value: visibilityFilter,
        class: "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "all" }, ($$renderer4) => {
          $$renderer4.push(`All visibility`);
        });
        $$renderer3.option({ value: "private" }, ($$renderer4) => {
          $$renderer4.push(`Private`);
        });
        $$renderer3.option({ value: "team" }, ($$renderer4) => {
          $$renderer4.push(`Team-shared`);
        });
      }
    );
    $$renderer2.push(`</div> `);
    {
      $$renderer2.push(`<!--[0--><p class="text-sm text-slate-500">Loading habits...</p>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (recentEvents.length > 0) {
      $$renderer2.push(`<!--[0--><section class="rounded-xl border border-slate-200 bg-white"><div class="border-b border-slate-200 px-5 py-3"><h2 class="text-sm font-semibold text-slate-900">Recent check-ins</h2></div> <ul class="divide-y divide-slate-100 text-sm"><!--[-->`);
      const each_array_3 = ensure_array_like(recentEvents.slice(0, 8));
      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
        let ev = each_array_3[$$index_3];
        $$renderer2.push(`<li class="flex items-center justify-between px-5 py-2.5"><div><span class="capitalize font-medium text-slate-800">${escape_html(ev.activityType)}</span> <span class="ml-2 text-xs text-slate-500">value: ${escape_html(ev.value)} · ${escape_html(ev.occurredOn)}</span></div> <button class="text-xs text-slate-400 hover:text-red-600 cursor-pointer">Undo</button></li>`);
      }
      $$renderer2.push(`<!--]--></ul></section>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
