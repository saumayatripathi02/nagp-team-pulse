const dayNumber = (d: string) => Date.parse(`${d}T00:00:00Z`) / 86_400_000;

export interface StreakResult {
  current: number;
  longest: number;
  lastCompletedOn: string;
}

/** `dates` must be distinct 'YYYY-MM-DD' strings in ascending order. Returns null when empty. */
export function calcStreaks(dates: string[]): StreakResult | null {
  if (dates.length === 0) return null;
  let longest = 1;
  let run = 1;
  for (let i = 1; i < dates.length; i++) {
    run = dayNumber(dates[i]) - dayNumber(dates[i - 1]) === 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }
  return { current: run, longest, lastCompletedOn: dates[dates.length - 1] };
}

export { dayNumber };
