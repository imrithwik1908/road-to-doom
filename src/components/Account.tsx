import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { activeId, checkPin, createProfile, deleteProfile, listProfiles, signIn, signOut, startLocalSync, type Profile } from "../lib/localdb";

/** The account pill in the header and the profile panel. Profiles and progress live in this browser's database. */
export function Account() {
  const [profiles, setProfiles] = useState<Profile[]>([]); const [active, setActive] = useState<string | null>(activeId());
  const [open, setOpen] = useState(false); const [mode, setMode] = useState<"list" | "new" | { pin: Profile }>("list");
  const [name, setName] = useState(""); const [pin, setPin] = useState(""); const [msg, setMsg] = useState(""); const [saved, setSaved] = useState(false);
  const refresh = () => listProfiles().then(setProfiles).catch(() => setMsg("This browser blocks local storage, so profiles aren't available."));
  useEffect(() => { refresh(); return startLocalSync(() => { setSaved(true); setTimeout(() => setSaved(false), 1500); }); }, []);
  useEffect(() => { if (!open) return; setMode("list"); setMsg(""); const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  const me = profiles.find(p => p.id === active);
  const enter = async (p: Profile, code = "") => { if (!(await checkPin(p, code))) { setMsg("That PIN doesn't match."); return; } await signIn(p); setActive(p.id); setOpen(false); };
  const create = async () => { if (!name.trim()) return; if (pin && !/^\d{4}$/.test(pin)) { setMsg("A PIN is four digits (or leave it empty)."); return; }
    const p = await createProfile(name, pin || undefined); setActive(p.id); setName(""); setPin(""); await refresh(); setOpen(false); };
  const field = "h-12 w-full rounded-full bg-white/[.05] px-5 text-[15px] ring-1 ring-white/10 outline-none focus:ring-emerald/60";
  return <>
    <button onClick={() => setOpen(true)} data-testid="account" aria-label={me ? `Profile: ${me.name}` : "Sign in to save progress"}
      className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3.5 text-[12px] backdrop-blur-md transition hover:border-white/50">
      <i className={`h-2 w-2 rounded-full ${me ? (saved ? "bg-emerald-hi" : "bg-emerald") : "bg-white/30"}`} />{me ? <span className="max-w-[10ch] truncate">{me.name}</span> : <span className="hidden sm:inline">Sign in</span>}
    </button>
    <AnimatePresence>{open && <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && setOpen(false)} role="dialog" aria-modal aria-label="Profiles">
      <motion.div initial={{ y: 30, scale: .96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 24 }}
        className="relative w-[min(440px,94vw)] rounded-3xl bg-[#0b0b0c] p-7 ring-1 ring-white/10 shadow-[0_40px_120px_#000]">
        <button onClick={() => setOpen(false)} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/5 hover:bg-white/10">✕</button>
        <p className="kicker text-emerald">Profiles</p>
        <h3 className="mt-2 font-display text-[34px] uppercase leading-none text-paper">{me ? me.name : "Who's watching?"}</h3>
        <p className="mt-3 text-[13px] leading-relaxed text-mute">Progress is saved in this browser's own database, separately for each profile. Nothing is sent anywhere; use Export / Import in the Watch plan to move it to another device.</p>
        {mode === "list" && <>
          <ul className="mt-6 space-y-2">{profiles.map(p => <li key={p.id} className="flex items-center gap-2">
            <button onClick={() => p.id === active ? setOpen(false) : p.pin ? (setMode({ pin: p }), setPin(""), setMsg("")) : enter(p)}
              className={`flex h-12 flex-1 items-center gap-3 rounded-2xl px-4 text-left text-[15px] ring-1 transition ${p.id === active ? "bg-emerald/10 ring-emerald/50" : "bg-white/[.03] ring-white/10 hover:ring-white/30"}`}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald/20 font-display text-[16px] text-emerald">{p.name[0]?.toUpperCase()}</span>
              <span className="flex-1 truncate">{p.name}</span>{p.pin && <span className="text-[12px] text-mute">PIN</span>}{p.id === active && <span className="text-[12px] text-emerald">Signed in</span>}</button>
            <button onClick={() => confirm(`Delete ${p.name} and their saved progress from this browser?`) && deleteProfile(p.id).then(() => { setActive(activeId()); refresh(); })}
              aria-label={`Delete ${p.name}`} className="grid h-12 w-12 place-items-center rounded-2xl text-mute ring-1 ring-white/10 hover:text-[#ff7a5c]">✕</button></li>)}</ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => { setMode("new"); setMsg(""); }} className="h-11 rounded-full bg-paper px-5 text-[14px] font-semibold text-black hover:bg-white">+ New profile</button>
            {me && <button onClick={() => signOut().then(() => { setActive(null); setOpen(false); })} className="h-11 rounded-full px-5 text-[14px] ring-1 ring-white/15 hover:ring-white/40">Sign out</button>}
          </div>
        </>}
        {mode === "new" && <form onSubmit={e => { e.preventDefault(); create(); }} className="mt-6 space-y-3">
          <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Your name" aria-label="Profile name" maxLength={40} className={field} />
          <input value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="4-digit PIN (optional)" aria-label="PIN" className={field} />
          <p className="text-[12px] text-mute">The new profile starts with everything already ticked in this browser.</p>
          <div className="flex gap-2"><button className="h-11 rounded-full bg-emerald px-5 text-[14px] font-semibold text-black">Create & sign in</button>
            <button type="button" onClick={() => setMode("list")} className="h-11 rounded-full px-5 text-[14px] ring-1 ring-white/15">Back</button></div>
        </form>}
        {typeof mode === "object" && <form onSubmit={e => { e.preventDefault(); enter(mode.pin, pin); }} className="mt-6 space-y-3">
          <p className="text-[14px] text-silver">PIN for {mode.pin.name}</p>
          <input autoFocus value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" aria-label="PIN" className={field} />
          <div className="flex gap-2"><button className="h-11 rounded-full bg-emerald px-5 text-[14px] font-semibold text-black">Sign in</button>
            <button type="button" onClick={() => setMode("list")} className="h-11 rounded-full px-5 text-[14px] ring-1 ring-white/15">Back</button></div>
        </form>}
        {msg && <p role="status" className="mt-4 text-[13px] text-[#ff9c8a]">{msg}</p>}
      </motion.div>
    </motion.div>}</AnimatePresence>
  </>;
}
