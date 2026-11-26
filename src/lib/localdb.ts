/* Local accounts and progress, stored in the browser's own database (IndexedDB) — nothing leaves the device.
   Several people can share one browser, each with their own profile and progress; an optional PIN keeps a
   profile from being opened by accident (it is a convenience lock, not real security: anyone with access to
   the device's browser storage can read it).
   Stores: profiles {id, name, pin?, createdAt} and progress {id (= profile id), data, updatedAt}. */
import { useStore } from "../store";
import { mergeProgress, type Synced } from "./merge";

export interface Profile { id: string; name: string; pin?: string; createdAt: number }
const DB = "road-to-doom", VER = 1, ACTIVE = "rtd-active-profile";

let dbp: Promise<IDBDatabase> | null = null;
const open = () => dbp ??= new Promise((res, rej) => {
  const r = indexedDB.open(DB, VER);
  r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains("profiles")) d.createObjectStore("profiles", { keyPath: "id" }); if (!d.objectStoreNames.contains("progress")) d.createObjectStore("progress", { keyPath: "id" }); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async <T,>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void) => { const d = await open();
  return new Promise<T>((res, rej) => { const t = d.transaction(store, mode); const req = fn(t.objectStore(store)); t.oncomplete = () => res(req ? req.result : (undefined as T)); t.onerror = () => rej(t.error); }); };

export const listProfiles = () => tx<Profile[]>("profiles", "readonly", s => s.getAll()).then(l => l.sort((a, b) => a.createdAt - b.createdAt));
const hash = async (pin: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rtd:" + pin)))].map(b => b.toString(16).padStart(2, "0")).join("");
export const checkPin = async (p: Profile, pin: string) => !p.pin || p.pin === await hash(pin);

const pick = (): Synced => { const s = useStore.getState(); return { watched: s.watched, eps: s.eps, log: s.log, planner: s.planner, path: s.path, spoil: s.spoil }; };
const EMPTY: Pick<Synced, "watched" | "eps" | "log"> = { watched: [], eps: {}, log: {} };
export const saveProgress = (id: string) => tx("progress", "readwrite", s => s.put({ id, data: pick(), updatedAt: Date.now() }));
const loadProgress = (id: string) => tx<{ data: Synced } | undefined>("progress", "readonly", s => s.get(id));

export const activeId = () => { try { return localStorage.getItem(ACTIVE); } catch { return null; } };
const setActive = (id: string | null) => { try { id ? localStorage.setItem(ACTIVE, id) : localStorage.removeItem(ACTIVE); } catch { /* ignore */ } };

/** New profile: it starts with whatever this browser has already ticked. */
export async function createProfile(name: string, pin?: string) {
  const p: Profile = { id: crypto.randomUUID(), name: name.trim().slice(0, 40), createdAt: Date.now(), ...(pin ? { pin: await hash(pin) } : {}) };
  await tx("profiles", "readwrite", s => s.put(p)); await saveProgress(p.id); setActive(p.id); return p;
}
/** Sign in: the profile's saved progress, merged with anything ticked here as a guest (nothing is lost). */
export async function signIn(p: Profile) {
  const saved = await loadProgress(p.id); const guest = activeId() ? null : pick();
  useStore.getState().set(saved ? (guest ? mergeProgress(guest, saved.data) : saved.data) : (guest ?? { ...pick(), ...EMPTY }));
  setActive(p.id); await saveProgress(p.id);
}
/** Sign out: progress stays saved in the profile; this browser goes back to a clean guest session. */
export async function signOut() { const id = activeId(); if (id) await saveProgress(id); setActive(null); useStore.getState().set({ ...EMPTY }); }
export async function deleteProfile(id: string) { await tx("profiles", "readwrite", s => s.delete(id)); await tx("progress", "readwrite", s => s.delete(id)); if (activeId() === id) await signOut(); }

/** Keep the signed-in profile's record up to date (debounced), and restore it on load. */
export function startLocalSync(onSaved: () => void) {
  let timer = 0;
  const id = activeId(); if (id) loadProgress(id).then(r => { if (r) useStore.getState().set(r.data); }).catch(() => undefined);
  const unsub = useStore.subscribe((now, prev) => { const pid = activeId(); if (!pid) return;
    if (now.watched !== prev.watched || now.eps !== prev.eps || now.log !== prev.log || now.planner !== prev.planner || now.path !== prev.path || now.spoil !== prev.spoil) {
      clearTimeout(timer); timer = window.setTimeout(() => saveProgress(pid).then(onSaved).catch(() => undefined), 600); } });
  return () => { unsub(); clearTimeout(timer); };
}
