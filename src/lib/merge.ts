// Pure progress merge (no browser APIs) — used when an account signs in on a device that already has progress.
export interface Synced { watched: string[]; eps: Record<string, number[]>; log: Record<string, number>; planner: { hours: number; days: number[]; rewatch: boolean; buffer: number }; path: number; spoil: 0 | 1 | 2 }
/** Combine this browser's progress with the account's: nothing either side marked as watched is lost. */
export function mergeProgress(local: Synced, remote: Partial<Synced> | null): Synced {
  if (!remote) return local;
  const watched = [...new Set([...(remote.watched ?? []), ...local.watched])];
  const eps: Record<string, number[]> = { ...(remote.eps ?? {}) };
  for (const [id, list] of Object.entries(local.eps)) eps[id] = [...new Set([...(eps[id] ?? []), ...list])].sort((a, b) => a - b);
  const log: Record<string, number> = { ...(remote.log ?? {}) };
  for (const [id, ts] of Object.entries(local.log)) log[id] = Math.min(log[id] ?? ts, ts);
  return { watched, eps, log, planner: remote.planner ?? local.planner, path: remote.path ?? local.path, spoil: remote.spoil ?? local.spoil };
}

