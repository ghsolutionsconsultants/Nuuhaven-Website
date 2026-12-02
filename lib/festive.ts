import { useEffect, useState } from "react";
import { CAMPAIGN, SEASON } from "./campaign";

export * from "./campaign";

// Browser-side helpers for the festive layer (import from client components only).

const t = (s: string) => new Date(s).getTime();

/** ?festive=on|off forces the decorations (handy for previews). */
function override(): boolean | null {
  try {
    const q = new URLSearchParams(location.search).get("festive");
    if (q === "on" || q === "1") { sessionStorage.setItem("nuu-festive", "on"); return true; }
    if (q === "off" || q === "0") { sessionStorage.setItem("nuu-festive", "off"); return false; }
    const s = sessionStorage.getItem("nuu-festive");
    return s === "on" ? true : s === "off" ? false : null;
  } catch {
    return null;
  }
}

export function isSeason(now = Date.now()) {
  const o = override();
  if (o !== null) return o;
  return now >= t(SEASON.start) && now <= t(SEASON.end);
}

export function isCampaignLive(now = Date.now()) {
  const o = override();
  if (o === true) return true;
  return now <= t(CAMPAIGN.ends);
}

export const isNewYear = (now = Date.now()) => now >= t(SEASON.newYear);
export const msTo = (iso: string, now = Date.now()) => Math.max(0, t(iso) - now);

/** Decided after mount, so the static HTML never disagrees with the browser. */
export function useFestive() {
  const [state, set] = useState({ ready: false, season: false, campaign: false, newYear: false });
  useEffect(() => {
    set({ ready: true, season: isSeason(), campaign: isCampaignLive(), newYear: isNewYear() });
  }, []);
  return state;
}

/** Ticks every `ms` milliseconds; used by countdowns. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

export function split(ms: number) {
  const s = Math.floor(ms / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// ── Cross-component events ───────────────────────────────────────────────────
export const OFFER_EVENT = "nuu:offer";
export const SANTA_EVENT = "nuu:santa";
export const openOffer = (source = "site") => window.dispatchEvent(new CustomEvent(OFFER_EVENT, { detail: source }));
export const santaSay = (text: string) => window.dispatchEvent(new CustomEvent(SANTA_EVENT, { detail: text }));

// ── Visitor preferences (snow / Santa can be switched off) ───────────────────
export type Pref = "snow" | "santa";
export const PREF_EVENT = "nuu:festive-pref";
export function getPref(k: Pref): boolean {
  try { return localStorage.getItem(`nuu-${k}`) !== "off"; } catch { return true; }
}
export function setPref(k: Pref, on: boolean) {
  try { localStorage.setItem(`nuu-${k}`, on ? "on" : "off"); } catch {}
  window.dispatchEvent(new CustomEvent(PREF_EVENT, { detail: { k, on } }));
}
export function usePref(k: Pref) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(getPref(k));
    const f = (e: Event) => { const d = (e as CustomEvent<{ k: Pref; on: boolean }>).detail; if (d.k === k) setOn(d.on); };
    window.addEventListener(PREF_EVENT, f);
    return () => window.removeEventListener(PREF_EVENT, f);
  }, [k]);
  return on;
}

/** Runs once the opening intro has finished (or straight away if it already has). */
export function afterIntro(cb: () => void) {
  if ((window as unknown as { __nuuIntroDone?: boolean }).__nuuIntroDone) {
    const id = window.setTimeout(cb, 0);
    return () => window.clearTimeout(id);
  }
  const f = () => cb();
  addEventListener("nuu:intro-done", f, { once: true });
  return () => removeEventListener("nuu:intro-done", f);
}
