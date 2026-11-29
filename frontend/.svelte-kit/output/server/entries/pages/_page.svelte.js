import { h as attr_style, c as attr, e as escape_html, f as derived, i as stringify, d as attr_class } from "../../chunks/index.js";
import { a as auth } from "../../chunks/auth.svelte.js";
function ProgressRing($$renderer, $$props) {
  let { value, max, size = 88, stroke = 8, label = "" } = $$props;
  const radius = derived(() => (size - stroke) / 2);
  const circumference = derived(() => 2 * Math.PI * radius());
  const pct = derived(() => max > 0 ? Math.min(100, Math.round(value / max * 100)) : 0);
  const offset = derived(() => circumference() - pct() / 100 * circumference());
  $$renderer.push(`<div class="inline-flex flex-col items-center gap-1.5"><div class="relative inline-flex items-center justify-center"${attr_style(`width:${stringify(size)}px;height:${stringify(size)}px`)}><svg${attr("width", size)}${attr("height", size)} class="-rotate-90"><circle${attr("cx", size / 2)}${attr("cy", size / 2)}${attr("r", radius())} fill="none"${attr("stroke-width", stroke)} class="stroke-slate-100"></circle><circle${attr("cx", size / 2)}${attr("cy", size / 2)}${attr("r", radius())} fill="none"${attr("stroke-width", stroke)} stroke-linecap="round"${attr("stroke-dasharray", circumference())}${attr("stroke-dashoffset", offset())} class="stroke-emerald-500 transition-all duration-300"></circle></svg> <span class="absolute text-sm font-semibold text-slate-900">${escape_html(pct())}%</span></div> `);
  if (label) {
    $$renderer.push(`<!--[0--><span class="text-xs text-slate-500">${escape_html(label)}</span>`);
  } else {
    $$renderer.push("<!--[-1-->");
  }
  $$renderer.push(`<!--]--></div>`);
}
function ProgressCard($$renderer, $$props) {
  let { title, value, subtitle = "", accent = "slate" } = $$props;
  $$renderer.push(`<div class="rounded-xl border border-slate-200 bg-white p-5"><div class="text-xs font-medium text-slate-500">${escape_html(title)}</div> <div${attr_class(`mt-2 text-2xl font-semibold tracking-tight ${accent === "emerald" ? "text-emerald-600" : "text-slate-900"}`)}>${escape_html(value)}</div> `);
  if (subtitle) {
    $$renderer.push(`<!--[0--><p class="mt-1 text-xs text-slate-500">${escape_html(subtitle)}</p>`);
  } else {
    $$renderer.push("<!--[-1-->");
  }
  $$renderer.push(`<!--]--></div>`);
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let habits = [];
    let streaks = [];
    let events = [];
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const completedTodayCount = derived(() => new Set(events.filter((e) => e.occurredOn === today && e.habitId).map((e) => e.habitId)).size);
    const bestStreak = derived(() => streaks.reduce((m, s) => Math.max(m, s.currentStreak), 0));
    $$renderer2.push(`<div class="space-y-6"><div><h1 class="text-2xl font-semibold tracking-tight text-slate-900">Welcome back, ${escape_html(auth.user?.fullName)}</h1> <p class="mt-1 text-sm text-slate-500">${escape_html(auth.user?.email)} · <span class="capitalize">${escape_html(auth.user?.role)}</span></p></div> <div class="grid gap-4 sm:grid-cols-4"><div class="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-5">`);
    ProgressRing($$renderer2, {
      value: completedTodayCount(),
      max: habits.length || 1,
      label: "Today's habits"
    });
    $$renderer2.push(`<!----></div> `);
    ProgressCard($$renderer2, {
      title: "Active Habits",
      value: habits.length,
      subtitle: "Private & team-shared"
    });
    $$renderer2.push(`<!----> `);
    ProgressCard($$renderer2, {
      title: "Best Active Streak",
      value: `${stringify(bestStreak())}d`,
      subtitle: "Across your habits",
      accent: "emerald"
    });
    $$renderer2.push(`<!----> `);
    ProgressCard($$renderer2, {
      title: "Completed Today",
      value: completedTodayCount(),
      subtitle: "Logged via Event Tracking"
    });
    $$renderer2.push(`<!----></div></div>`);
  });
}
export {
  _page as default
};
