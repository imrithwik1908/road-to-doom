// Pure logic — no DOM. Unit-tested in tests/logic.test.ts
export const FALLBACK_RT = 130;
export interface PlanItem { id: string; t: string; min: number; }
export interface DayEntry { id: string; t: string; min: number; part: boolean; }
export interface Day { date: string; entries: DayEntry[]; }

export function timeLeft(target: number | Date, now: number = Date.now()) {
  const ms = Math.max(0, +target - now); const s = Math.floor(ms / 1000);
  return { ms, d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
export const localDate = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
export const isoDay = (dt: Date) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
export const fmtH = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, "0")}m`;

export function countDays(from: Date, to: Date, days: number[]) {
  let n = 0; const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (d < to) { if (days.includes(d.getDay())) n++; d.setDate(d.getDate() + 1); }
  return n;
}

/** items carry REMAINING minutes (already net of watched episodes); totalMin is the full path runtime. */
export function plan(o: { items: PlanItem[]; totalMin: number; hoursPerDay: number; days: number[]; start: Date; release: Date; buffer: number }) {
  const queue = o.items.filter(i => i.min > 0);
  const remainMin = queue.reduce((a, p) => a + p.min, 0);
  const deadline = new Date(o.release); deadline.setDate(deadline.getDate() - o.buffer);
  const cap = Math.round(o.hoursPerDay * 60);
  const sched: Day[] = []; let i = 0, left = queue[0]?.min ?? 0; let finish: Date | null = null;
  const day = new Date(o.start.getFullYear(), o.start.getMonth(), o.start.getDate());
  for (let g = 0; i < queue.length && g < 3650 && cap > 0 && o.days.length; g++, day.setDate(day.getDate() + 1)) {
    if (!o.days.includes(day.getDay())) continue;
    let budget = cap; const entries: DayEntry[] = [];
    while (budget > 0 && i < queue.length) {
      const take = Math.min(budget, left);
      entries.push({ id: queue[i].id, t: queue[i].t, min: take, part: take < queue[i].min });
      budget -= take; left -= take;
      if (left <= 0) { i++; left = queue[i]?.min ?? 0; }
    }
    sched.push({ date: isoDay(day), entries });
    if (i >= queue.length) finish = new Date(day);
  }
  const daysLeft = Math.max(0, Math.ceil((+deadline - +o.start) / 86400000));
  const viewingDaysAvail = countDays(o.start, deadline, o.days);
  const needPerDay = viewingDaysAvail ? remainMin / viewingDaysAvail : Infinity;
  const ok = remainMin === 0 || (finish !== null && finish < deadline);
  const slack = finish ? Math.floor((+deadline - +finish) / 86400000) : null;
  return { sched, totalMin: o.totalMin, remainMin, daysLeft, viewingDaysAvail, needPerDay, perWeek: needPerDay * o.days.length, finish, ok, slack, count: queue.length };
}
export type PlanResult = ReturnType<typeof plan>;

export function toICS(sched: Day[]) {
  const esc = (s: string) => s.replace(/[,;\\]/g, m => "\\" + m);
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Road to Doom//Fan Planner//EN", "CALSCALE:GREGORIAN"];
  sched.forEach((d, k) => {
    const dt = d.date.replace(/-/g, ""); const next = new Date(d.date + "T00:00:00"); next.setDate(next.getDate() + 1);
    L.push("BEGIN:VEVENT", `UID:road-to-doom-${dt}-${k}@fan`, `DTSTAMP:${dt}T000000Z`, `DTSTART;VALUE=DATE:${dt}`, `DTEND;VALUE=DATE:${isoDay(next).replace(/-/g, "")}`,
      `SUMMARY:${esc("Road to Doom: " + d.entries.map(e => e.t).join(" + "))}`,
      `DESCRIPTION:${esc(d.entries.map(e => `${e.t} (${e.min} min${e.part ? ", partial" : ""})`).join(" | "))}`, "END:VEVENT");
  });
  L.push("END:VCALENDAR"); return L.join("\r\n");
}

/** Spoiler gate. mode 0 none, 1 watched-only, 2 all */
export const canSee = (mode: number, gate: string | null | undefined, isDone: (id: string) => boolean) => !gate || mode === 2 || (mode === 1 && isDone(gate));

/** Viewing pace in minutes per day over the last `windowDays`, from a log of { id: watchedAt }. */
export function pace(log: Record<string, number>, minutesOf: (id: string) => number, now = Date.now(), windowDays = 14) {
  const from = now - windowDays * 86400000; let min = 0, n = 0;
  for (const [id, ts] of Object.entries(log)) if (ts >= from && ts <= now) { min += minutesOf(id); n++; }
  return { perDay: min / windowDays, titles: n };
}
/** Date the remaining minutes are done at `perDay` minutes a day (null if no pace). */
export function projectFinish(leftMin: number, perDay: number, now = Date.now()) {
  if (leftMin <= 0) return new Date(now); if (perDay <= 0) return null;
  const d = new Date(now); d.setDate(d.getDate() + Math.ceil(leftMin / perDay)); return d;
}
