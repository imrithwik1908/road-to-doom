import { describe, it, expect } from "vitest";
import { timeLeft, plan, toICS, canSee, localDate } from "../src/lib/logic";
import { PRODUCTIONS, PATHS, CHAR_PATHS, REL, UNIVERSES, NARR, ROAD_ORDER, SIDE_QUESTS } from "../src/data/productions";
import { CHARACTERS, INTEL } from "../src/data/lore";
import { CONFIG } from "../src/data/config";
import { TITLES, TITLE, remaining, inPath } from "../src/lib/catalog";

describe("countdown", () => {
  it("splits time", () => { const t = timeLeft(new Date(2026, 11, 18), +new Date(2026, 11, 17, 22, 58, 30)); expect([t.d, t.h, t.m, t.s]).toEqual([0, 1, 1, 30]); });
  it("clamps at zero", () => expect(timeLeft(0, 1000).ms).toBe(0));
  it("config date is 18 Dec 2026", () => expect(localDate(CONFIG.releaseDate).toDateString()).toBe(new Date(2026, 11, 18).toDateString()));
});
describe("dataset integrity", () => {
  const ids = new Set(PRODUCTIONS.map(p => p.id));
  it("unique ids, valid refs", () => {
    expect(ids.size).toBe(PRODUCTIONS.length);
    for (const p of PRODUCTIONS) { expect(REL[p.rel]).toBeTruthy(); expect(UNIVERSES[p.u]).toBeTruthy(); p.conn.forEach(c => expect(ids.has(c), `${p.id}->${c}`).toBe(true)); }
    CHAR_PATHS.forEach(c => c.ids.forEach(i => expect(ids.has(i), i).toBe(true)));
    CHARACTERS.forEach(c => { c.ap.forEach(i => expect(ids.has(i), i).toBe(true)); if (c.spoil) expect(ids.has(c.spoil)).toBe(true); });
  });
  it("relevance ↔ path consistency", () => {
    for (const p of PRODUCTIONS) { if (p.rel === "E") expect(p.path).toBe(1); if (p.rel === "N") expect(p.path).toBe(9); else expect(p.path).toBeLessThanOrEqual(4); }
  });
  it("roads are nested and strictly growing", () => { for (let i = 1; i < 4; i++) expect(inPath(i).length).toBeLessThan(inPath(i + 1).length); });
  it("road order covers every title, side quests after their anchor step", () => {
    expect(NARR.length).toBe(70); expect(ROAD_ORDER.length).toBe(PRODUCTIONS.length);
    expect(NARR[0]).toBe("iron-man"); expect(NARR[NARR.length - 1]).toBe("visionquest");
    SIDE_QUESTS.forEach(q => q.ids?.forEach(id => expect(ROAD_ORDER.indexOf(id)).toBeGreaterThan(ROAD_ORDER.indexOf(q.after))));
  });
  it("stop points sit on the steps the guide marks", () => ["black-widow", "loki-s1", "hawkeye", "daredevil-ba-s2"].forEach(id => expect(PRODUCTIONS.find(p => p.id === id)!.stop).toBeTruthy()));
  it("every intel item has a date", () => INTEL.forEach(i => expect(i.d).toBeTruthy()));
  it("4 paths", () => expect(PATHS).toHaveLength(4));
});
describe("episode-aware remaining runtime", () => {
  const loki = TITLE["loki-s1"];
  it("full when untouched, zero when watched", () => { expect(remaining(loki, new Set(), {})).toBeGreaterThan(0); expect(remaining(loki, new Set(["loki-s1"]), {})).toBe(0); });
  it("subtracts watched episodes", () => { const full = remaining(loki, new Set(), {}); expect(remaining(loki, new Set(), { "loki-s1": [1, 2] })).toBeLessThan(full); });
  it("TMDB-verified runtimes present when assets fetched", () => { const v = TITLES.filter(t => t.verified).length; expect(v === 0 || v >= TITLES.length - 2).toBe(true); });
});
describe("planner", () => {
  const items = [{ id: "a", t: "A", min: 120 }, { id: "b", t: "B", min: 90 }];
  const base = { items, totalMin: 210, days: [0, 1, 2, 3, 4, 5, 6], start: new Date(2026, 10, 1), release: new Date(2026, 11, 18), buffer: 0 };
  it("splits across days", () => { const r = plan({ ...base, hoursPerDay: 2 }); expect(r.sched).toHaveLength(2); expect(r.sched[1].entries[0].min).toBe(90); expect(r.ok).toBe(true); });
  it("partial titles flagged", () => { const r = plan({ ...base, hoursPerDay: 1 }); expect(r.sched[0].entries[0].part).toBe(true); });
  it("fails when impossible", () => expect(plan({ ...base, hoursPerDay: .5, start: new Date(2026, 11, 16) }).ok).toBe(false));
  it("respects viewing days", () => { const r = plan({ ...base, hoursPerDay: 2, days: [6] }); r.sched.forEach(d => expect(new Date(d.date + "T00:00").getDay()).toBe(6)); });
  it("ICS export", () => expect(toICS(plan({ ...base, hoursPerDay: 2 }).sched)).toMatch(/BEGIN:VEVENT[\s\S]*DTSTART;VALUE=DATE:20261101/));
});
describe("spoiler gate", () => {
  const done = (s: string[]) => (id: string) => s.includes(id);
  it("modes", () => { expect(canSee(0, "x", done(["x"]))).toBe(false); expect(canSee(1, "x", done(["x"]))).toBe(true); expect(canSee(1, "x", done([]))).toBe(false); expect(canSee(2, "x", done([]))).toBe(true); expect(canSee(0, null, done([]))).toBe(true); });
});

import { pace, projectFinish } from "../src/lib/logic";
describe("progress pace", () => {
  const now = +new Date(2026, 10, 26, 12);
  it("averages recent viewing only", () => {
    const p = pace({ a: now - 86400000, b: now - 3 * 86400000, old: now - 40 * 86400000 }, () => 140, now, 14);
    expect(p.titles).toBe(2); expect(p.perDay).toBe(20);
  });
  it("projects a finish date", () => {
    expect(projectFinish(600, 100, now)!.getDate()).toBe(new Date(2026, 11, 2).getDate());
    expect(projectFinish(600, 0, now)).toBeNull(); expect(+projectFinish(0, 0, now)!).toBe(now);
  });
});

import { mergeProgress } from "../src/lib/merge";
describe("cloud merge", () => {
  const base = { planner: { hours: 2, days: [0], rewatch: false, buffer: 1 }, path: 2, spoil: 0 as const };
  it("keeps everything either side watched", () => {
    const m = mergeProgress({ ...base, watched: ["a", "b"], eps: { s: [1, 2] }, log: { a: 50, b: 60 } }, { watched: ["c", "a"], eps: { s: [3] }, log: { a: 10, c: 70 } });
    expect(m.watched.sort()).toEqual(["a", "b", "c"]); expect(m.eps.s).toEqual([1, 2, 3]); expect(m.log).toEqual({ a: 10, b: 60, c: 70 });
  });
  it("with no account data, keeps this browser's", () => { const l = { ...base, watched: ["x"], eps: {}, log: {} }; expect(mergeProgress(l, null)).toBe(l); });
});
