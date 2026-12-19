const DAY_MS = 24 * 60 * 60 * 1000

// Midnight UTC of the calendar day that `date` falls on in UTC.
// DailyActivity.date is a Postgres DATE (@db.Date), which Prisma reads and
// writes as the UTC date part, so day keys must be UTC midnights. Using the
// server's local midnight puts activity on the wrong day whenever the server
// isn't on UTC (e.g. local dev in Asia/Kolkata).
export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

export function utcTodayAndYesterday(now: Date): { today: Date; yesterday: Date } {
  const today = startOfUtcDay(now)
  return { today, yesterday: new Date(today.getTime() - DAY_MS) }
}
