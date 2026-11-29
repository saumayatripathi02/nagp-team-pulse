export const ACTIVITY_TYPES = [
  'steps',
  'hydration',
  'meditation',
  'exercise',
  'sleep',
  'nutrition',
  'other',
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export interface EventRecord {
  id: string;
  habitId: string | null;
  activityType: ActivityType;
  value: number;
  occurredOn: string;
  createdAt: string;
}

export interface StreakRecord {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedOn: string;
}

export interface HabitRecord {
  id: string;
  title: string;
  category: ActivityType;
  frequency: 'daily' | 'weekly';
  isArchived: boolean;
}

export type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TimingRecommendation {
  activityType: ActivityType;
  bestWindow: string;
  timeBucket: TimeBucket;
  peakHour: number;
  confidence: 'high' | 'medium' | 'baseline';
  source: 'history' | 'baseline';
  sampleCount: number;
  reason: string;
}

export interface ActionSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'streak' | 'timing' | 'habit' | 'balance';
  title: string;
  description: string;
  recommendedWindow: string;
  activityType?: ActivityType;
}

export interface RecommendationReport {
  generatedAt: string;
  dataSource: 'personalized' | 'baseline';
  analyzedEvents: number;
  summary: {
    peakWindow: string;
    peakBucket: TimeBucket;
    bestWeekday: string;
    weakestWeekday: string;
    consistencyScore: number; // 0-100 based on active days in last 14 days
    activeDaysLast14: number;
  };
  bucketDistribution: Record<TimeBucket, number>;
  bestTimings: TimingRecommendation[];
  suggestions: ActionSuggestion[];
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const BASELINE_TIMINGS: Record<ActivityType, { window: string; bucket: TimeBucket; hour: number; reason: string }> = {
  steps: {
    window: '07:30 – 09:00',
    bucket: 'morning',
    hour: 8,
    reason: 'Morning walks boost energy before work and have the highest daily completion rate.',
  },
  hydration: {
    window: '10:00 – 11:30 & 14:30 – 16:00',
    bucket: 'morning',
    hour: 10,
    reason: 'Mid-morning and mid-afternoon reminders prevent afternoon energy dips.',
  },
  meditation: {
    window: '07:00 – 08:00',
    bucket: 'morning',
    hour: 7,
    reason: 'Short morning mindfulness before meetings builds the most durable habit loop.',
  },
  exercise: {
    window: '17:30 – 19:00',
    bucket: 'evening',
    hour: 18,
    reason: 'Post-work sessions align with peak body temperature and help decompress after work.',
  },
  sleep: {
    window: '22:00 – 23:00',
    bucket: 'night',
    hour: 22,
    reason: 'A consistent wind-down anchor 45 minutes before bed improves sleep consistency.',
  },
  nutrition: {
    window: '12:00 – 13:30',
    bucket: 'afternoon',
    hour: 12,
    reason: 'Midday meal check-ins are easiest to keep consistent during the workday.',
  },
  other: {
    window: '09:00 – 11:00',
    bucket: 'morning',
    hour: 9,
    reason: 'Front-loading wellness habits in the morning avoids late-day schedule conflicts.',
  },
};

function hourToBucket(hour: number): TimeBucket {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

function formatHourWindow(hour: number): string {
  const pad = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;
  return `${pad(hour)} – ${pad(hour + 2)}`;
}

function toLocalHour(iso: string, tzOffsetMinutes: number): number {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return 9;
  // JS Date.getTimezoneOffset() is UTC - local (e.g. -330 for IST +05:30).
  const local = new Date(ms - tzOffsetMinutes * 60_000);
  return local.getUTCHours();
}

function todayString(tzOffsetMinutes: number): string {
  const local = new Date(Date.now() - tzOffsetMinutes * 60_000);
  return local.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  const da = Date.parse(`${a}T00:00:00Z`);
  const db = Date.parse(`${b}T00:00:00Z`);
  return Math.round((db - da) / 86_400_000);
}

export function buildRecommendations(
  events: EventRecord[],
  streaks: StreakRecord[],
  habits: HabitRecord[],
  tzOffsetMinutes = 0,
): RecommendationReport {
  const today = todayString(tzOffsetMinutes);
  const activeHabits = habits.filter((h) => !h.isArchived);
  const bucketCounts: Record<TimeBucket, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  const hourCounts = new Array<number>(24).fill(0);
  const weekdayCounts = new Array<number>(7).fill(0);
  const perActivityHours = new Map<ActivityType, number[]>();
  const activeDays14 = new Set<string>();

  for (const ev of events) {
    const h = toLocalHour(ev.createdAt, tzOffsetMinutes);
    hourCounts[h] += 1;
    bucketCounts[hourToBucket(h)] += 1;

    const wd = new Date(`${ev.occurredOn}T00:00:00Z`).getUTCDay();
    if (!Number.isNaN(wd)) weekdayCounts[wd] += 1;

    const age = daysBetween(ev.occurredOn, today);
    if (age >= 0 && age < 14) activeDays14.add(ev.occurredOn);

    const list = perActivityHours.get(ev.activityType) ?? [];
    list.push(h);
    perActivityHours.set(ev.activityType, list);
  }

  const hasHistory = events.length >= 3;
  let peakHour = 8;
  if (hasHistory) {
    let bestScore = -1;
    for (let h = 0; h < 24; h++) {
      const score = hourCounts[h] + hourCounts[(h + 1) % 24];
      if (score > bestScore) {
        bestScore = score;
        peakHour = h;
      }
    }
  }

  let bestWeekdayIdx = 1; // Monday default
  let weakestWeekdayIdx = 3; // Wednesday default
  if (hasHistory) {
    let maxW = -1;
    let minW = Infinity;
    weekdayCounts.forEach((c, i) => {
      if (c > maxW) {
        maxW = c;
        bestWeekdayIdx = i;
      }
      if (c < minW) {
        minW = c;
        weakestWeekdayIdx = i;
      }
    });
  }

  const peakBucket = hourToBucket(peakHour);
  const peakWindow = hasHistory ? formatHourWindow(peakHour) : '07:30 – 09:30';
  const consistencyScore = Math.min(100, Math.round((activeDays14.size / 14) * 100));

  // Choose activities to recommend timings for: user's active habits + logged types, or core defaults
  const relevantTypes = new Set<ActivityType>();
  for (const h of activeHabits) relevantTypes.add(h.category);
  for (const k of perActivityHours.keys()) relevantTypes.add(k);
  if (relevantTypes.size === 0) {
    (['steps', 'hydration', 'meditation', 'exercise', 'sleep'] as ActivityType[]).forEach((t) => relevantTypes.add(t));
  }

  const bestTimings: TimingRecommendation[] = Array.from(relevantTypes).map((activityType) => {
    const hours = perActivityHours.get(activityType) ?? [];
    if (hours.length >= 2) {
      const counts = new Array<number>(24).fill(0);
      for (const h of hours) counts[h] += 1;
      let topHour = hours[0];
      let topScore = -1;
      for (let h = 0; h < 24; h++) {
        const s = counts[h] + counts[(h + 1) % 24];
        if (s > topScore) {
          topScore = s;
          topHour = h;
        }
      }
      const bucket = hourToBucket(topHour);
      return {
        activityType,
        bestWindow: formatHourWindow(topHour),
        timeBucket: bucket,
        peakHour: topHour,
        confidence: hours.length >= 5 ? 'high' : 'medium',
        source: 'history',
        sampleCount: hours.length,
        reason: `You completed ${hours.length} ${activityType} check-ins recently, most often in the ${bucket}.`,
      };
    }
    const base = BASELINE_TIMINGS[activityType];
    return {
      activityType,
      bestWindow: base.window,
      timeBucket: base.bucket,
      peakHour: base.hour,
      confidence: 'baseline',
      source: 'baseline',
      sampleCount: hours.length,
      reason: base.reason,
    };
  });

  // Sort history-backed timings first, then by sampleCount desc
  bestTimings.sort((a, b) => Number(b.source === 'history') - Number(a.source === 'history') || b.sampleCount - a.sampleCount);

  const suggestions: ActionSuggestion[] = [];
  const habitById = new Map(activeHabits.map((h) => [h.id, h]));

  // 1. At-risk streaks (currentStreak >= 2 and not logged today)
  for (const s of streaks) {
    if (s.currentStreak >= 2 && s.lastCompletedOn !== today) {
      const habit = habitById.get(s.habitId);
      const timing = habit ? bestTimings.find((t) => t.activityType === habit.category) : undefined;
      suggestions.push({
        id: `streak-${s.habitId}`,
        priority: 'high',
        category: 'streak',
        title: `Protect your ${s.currentStreak}-day streak${habit ? ` on "${habit.title}"` : ''}`,
        description: `Log a quick check-in today to keep your streak alive.`,
        recommendedWindow: timing?.bestWindow ?? peakWindow,
        activityType: habit?.category,
      });
    }
  }

  // 2. Active habits with no recent activity in the last 3 days
  const lastLogByHabit = new Map<string, string>();
  for (const ev of events) {
    if (!ev.habitId) continue;
    const prev = lastLogByHabit.get(ev.habitId);
    if (!prev || ev.occurredOn > prev) lastLogByHabit.set(ev.habitId, ev.occurredOn);
  }
  for (const h of activeHabits) {
    const last = lastLogByHabit.get(h.id);
    if (!last || daysBetween(last, today) >= 3) {
      const timing = bestTimings.find((t) => t.activityType === h.category);
      suggestions.push({
        id: `habit-${h.id}`,
        priority: 'medium',
        category: 'habit',
        title: `Restart "${h.title}"`,
        description: last
          ? `Last logged ${daysBetween(last, today)} days ago. Schedule a quick slot in your best window.`
          : `You haven't logged this habit yet — try anchoring it to your recommended window.`,
        recommendedWindow: timing?.bestWindow ?? BASELINE_TIMINGS[h.category].window,
        activityType: h.category,
      });
    }
  }

  // 3. Weakest weekday suggestion (only when user has history)
  if (hasHistory && weekdayCounts[weakestWeekdayIdx] < weekdayCounts[bestWeekdayIdx]) {
    suggestions.push({
      id: 'weakest-day',
      priority: 'medium',
      category: 'timing',
      title: `Boost your ${WEEKDAYS[weakestWeekdayIdx]} routine`,
      description: `${WEEKDAYS[bestWeekdayIdx]} is your strongest day (${weekdayCounts[bestWeekdayIdx]} logs), while ${WEEKDAYS[weakestWeekdayIdx]} dips to ${weekdayCounts[weakestWeekdayIdx]}. Set a lighter goal on ${WEEKDAYS[weakestWeekdayIdx]}.`,
      recommendedWindow: peakWindow,
    });
  }

  // 4. Wellness balance suggestion
  const loggedTypes = new Set(events.map((e) => e.activityType));
  const missingCore = (['steps', 'hydration', 'meditation', 'sleep'] as ActivityType[]).find((t) => !loggedTypes.has(t));
  if (missingCore) {
    suggestions.push({
      id: `balance-${missingCore}`,
      priority: 'low',
      category: 'balance',
      title: `Add a ${missingCore} habit for balance`,
      description: BASELINE_TIMINGS[missingCore].reason,
      recommendedWindow: BASELINE_TIMINGS[missingCore].window,
      activityType: missingCore,
    });
  }

  // 5. Cold-start onboarding suggestion
  if (!hasHistory) {
    suggestions.unshift({
      id: 'starter-window',
      priority: 'medium',
      category: 'timing',
      title: 'Log 3+ check-ins to unlock personalized peak timings',
      description: 'Right now you are seeing evidence-based baseline timings. Once you log a few activities, we will tailor windows to your actual schedule.',
      recommendedWindow: peakWindow,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    dataSource: hasHistory ? 'personalized' : 'baseline',
    analyzedEvents: events.length,
    summary: {
      peakWindow,
      peakBucket,
      bestWeekday: WEEKDAYS[bestWeekdayIdx],
      weakestWeekday: WEEKDAYS[weakestWeekdayIdx],
      consistencyScore,
      activeDaysLast14: activeDays14.size,
    },
    bucketDistribution: bucketCounts,
    bestTimings,
    suggestions: suggestions.slice(0, 6),
  };
}
