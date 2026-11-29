import { e as escape_html, a as ensure_array_like, c as attr } from "../../../chunks/index.js";
import { C as CATEGORIES } from "../../../chunks/habit.js";
import { a as auth } from "../../../chunks/auth.svelte.js";
const CHALLENGE_STATUSES = ["upcoming", "active", "completed", "cancelled"];
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let badges = [];
    let search = "";
    let statusFilter = "all";
    let activityFilter = "all";
    (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h1 class="text-2xl font-semibold tracking-tight text-slate-900">Challenges</h1> <p class="mt-1 text-sm text-slate-500">Join team or company-wide wellness competitions.</p></div> `);
    if (auth.isManager) {
      $$renderer2.push(`<!--[0--><button class="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 cursor-pointer">${escape_html("+ New challenge")}</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (badges.length > 0) {
      $$renderer2.push(`<!--[0--><div class="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3"><span class="text-xs font-medium text-slate-500">Your badges:</span> <!--[-->`);
      const each_array = ensure_array_like(badges);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let b = each_array[$$index];
        $$renderer2.push(`<span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">${escape_html(b.name)}</span>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="flex flex-wrap gap-2"><input type="search"${attr("value", search)} placeholder="Search challenges..." class="w-56 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"/> `);
    $$renderer2.select(
      {
        value: statusFilter,
        class: "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "all" }, ($$renderer4) => {
          $$renderer4.push(`All statuses`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array_2 = ensure_array_like(CHALLENGE_STATUSES);
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let s = each_array_2[$$index_2];
          $$renderer3.option({ value: s }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(s)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(` `);
    $$renderer2.select(
      {
        value: activityFilter,
        class: "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm capitalize focus:border-emerald-500 focus:outline-none"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "all" }, ($$renderer4) => {
          $$renderer4.push(`All activities`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array_3 = ensure_array_like(CATEGORIES);
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let c = each_array_3[$$index_3];
          $$renderer3.option({ value: c }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(c)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(`</div> `);
    {
      $$renderer2.push(`<!--[0--><p class="text-sm text-slate-500">Loading challenges...</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
