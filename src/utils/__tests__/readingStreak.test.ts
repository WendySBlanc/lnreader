import { computeReadingStreak } from '../readingStreak';

const TODAY = new Date('2026-05-16T10:00:00');

describe('computeReadingStreak', () => {
  it('returns 0/0 for an empty list', () => {
    expect(computeReadingStreak([], TODAY)).toEqual({
      currentStreak: 0,
      longestStreak: 0,
    });
  });

  it('counts a single day as a streak of 1', () => {
    expect(computeReadingStreak(['2026-05-16 09:00:00'], TODAY)).toEqual({
      currentStreak: 1,
      longestStreak: 1,
    });
  });

  it('extends the current streak through yesterday', () => {
    const dates = [
      '2026-05-16 09:00:00',
      '2026-05-15 22:00:00',
      '2026-05-14 22:00:00',
    ];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 3,
      longestStreak: 3,
    });
  });

  it('treats yesterday as still-current if today has no reads', () => {
    const dates = ['2026-05-15 22:00:00', '2026-05-14 22:00:00'];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 2,
      longestStreak: 2,
    });
  });

  it('drops the current streak to 0 when the last read was more than a day ago', () => {
    const dates = ['2026-05-13 22:00:00', '2026-05-12 22:00:00'];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 0,
      longestStreak: 2,
    });
  });

  it('deduplicates multiple reads in the same day', () => {
    const dates = [
      '2026-05-16 08:00:00',
      '2026-05-16 12:00:00',
      '2026-05-16 22:00:00',
      '2026-05-15 22:00:00',
    ];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 2,
      longestStreak: 2,
    });
  });

  it('finds the longest historical streak even when current streak is short', () => {
    const dates = [
      '2026-05-16 10:00:00', // today
      // gap
      '2026-05-01 10:00:00',
      '2026-04-30 10:00:00',
      '2026-04-29 10:00:00',
      '2026-04-28 10:00:00',
      '2026-04-27 10:00:00',
    ];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 1,
      longestStreak: 5,
    });
  });

  it('ignores malformed date strings without crashing', () => {
    const dates = [
      '2026-05-16 10:00:00',
      'not-a-date',
      '',
      '2026-05-15 10:00:00',
    ];
    expect(computeReadingStreak(dates, TODAY)).toEqual({
      currentStreak: 2,
      longestStreak: 2,
    });
  });
});
