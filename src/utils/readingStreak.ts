/**
 * Reading streak math. Inputs are `YYYY-MM-DD` strings (read dates, any order).
 * Current streak: consecutive days ending today or yesterday (so closing a book
 * at midnight doesn't break the streak the next morning).
 */
export interface ReadingStreak {
  currentStreak: number;
  longestStreak: number;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const toDayStart = (date: Date): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const parseDay = (iso: string): Date | null => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return toDayStart(d);
};

const diffDays = (a: Date, b: Date): number =>
  Math.round((a.getTime() - b.getTime()) / ONE_DAY_MS);

export const computeReadingStreak = (
  readDates: string[],
  today: Date = new Date(),
): ReadingStreak => {
  if (!readDates.length) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueDays = Array.from(
    new Set(
      readDates
        .map(parseDay)
        .filter((d): d is Date => d !== null)
        .map(d => d.getTime()),
    ),
  )
    .map(t => new Date(t))
    .sort((a, b) => b.getTime() - a.getTime());

  if (!uniqueDays.length) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const todayStart = toDayStart(today);
  const mostRecent = uniqueDays[0];
  const gapFromToday = diffDays(todayStart, mostRecent);

  let currentStreak = 0;
  if (gapFromToday <= 1) {
    currentStreak = 1;
    for (let i = 1; i < uniqueDays.length; i++) {
      if (diffDays(uniqueDays[i - 1], uniqueDays[i]) === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (diffDays(uniqueDays[i - 1], uniqueDays[i]) === 1) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
};
