"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { match, byId } from "./chatMatch";
import { CONTACT, STARTERS, GREETING, FALLBACK, entryForPath, type Entry } from "@/lib/chatKnowledge";
import s from "./chat.module.css";

type Msg =
  | { id: string; from: "user"; text: string }
  | { id: string; from: "bot"; entry: string; also?: string; q?: string };

const LOG_KEY = "nuu-chat-log";
const GREET: Entry = { id: "__greeting", title: "Hello", keywords: [], text: [GREETING] };
const entryOf = (id: string): Entry => (id === "__greeting" ? GREET : byId[id] || FALLBACK);

const isPhone = () => window.matchMedia("(max-width: 640px)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${seq++}`;

function loadLog(): Msg[] {
  try {
    const log = JSON.parse(sessionStorage.getItem(LOG_KEY) || "null");
    if (Array.isArray(log) && log.length) return log;
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return [{ id: uid(), from: "bot", entry: "__greeting" }];
}

const mailto = (q?: string) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent("Website enquiry")}` +
  (q ? `&body=${encodeURIComponent(`Hi Tshepang,\n\n${q}\n\n`)}` : "");
const whatsapp = (q?: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(q ? `Hi Nuuhaven. ${q}` : "Hi Nuuhaven.")}`;

/* Ways to reach a person. The visitor's question is carried into the
   WhatsApp or email draft so they don't have to type it again. */
function Handoff({ q, onNavigate }: { q?: string; onNavigate: () => void }) {
  return (
    <div className={s.handoff} role="group" aria-label="Contact Nuuhaven">
      <a className={`${s.act} ${s.actPrimary}`} href={whatsapp(q)} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.6a8.2 8.2 0 0 1-12.2 7.2L3.5 20l1.2-4.1A8.2 8.2 0 1 1 20 11.6z" /><path d="M9 8.6c.2-.4.5-.4.8-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.4.8-.6.3-1.4.5-2.3.2a8.6 8.6 0 0 1-5.4-5.4c-.2-.8 0-1.6.4-2.1z" /></svg>
        WhatsApp {CONTACT.whatsappLabel}
      </a>
      <a className={s.act} href={mailto(q)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="M3 6l9 7 9-7" /></svg>
        Email {CONTACT.email}
      </a>
      <Link className={s.act} href="/contact" onClick={onNavigate}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        Contact form
      </Link>
    </div>
  );
}

function Answer({ entry, q, onNavigate }: { entry: Entry; q?: string; onNavigate: () => void }) {
  return (
    <>
      {entry.text.map((t, i) => <p key={i}>{t}</p>)}
      {entry.bullets && <ul>{entry.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
      {entry.links && (
        <div className={s.links}>
          {entry.links.map((l) =>
            l.href ? (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<span aria-hidden="true">↗</span></a>
            ) : (
              <Link key={l.label} href={l.to!} onClick={onNavigate}>{l.label}<span aria-hidden="true">→</span></Link>
            ),
          )}
        </div>
      )}
      {entry.handoff && <Handoff q={q} onNavigate={onNavigate} />}
    </>
  );
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [log, setLog] = useState<Msg[]>(loadLog);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lastBot = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    try {
      sessionStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-40)));
    } catch {
      /* ignore */
    }
  }, [log]);

  // Show the start of the newest answer, not the bottom of it.
  useLayoutEffect(() => {
    const box = body.current;
    if (!box) return;
    const el = lastBot.current;
    if (typing || !el) box.scrollTop = box.scrollHeight;
    else box.scrollTop = Math.max(0, el.offsetTop - 12);
  }, [log, typing, open]);

  // Focus, Escape, and the phone sheet's scroll lock.
  useEffect(() => {
    if (!open) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const t = setTimeout(() => (fine ? input.current : panel.current)?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const lock = isPhone();
    if (lock) document.documentElement.classList.add(s.lock);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      if (lock) document.documentElement.classList.remove(s.lock);
    };
  }, [open, onClose]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = (raw: string) => {
    const q = raw.trim().slice(0, 300);
    if (!q || typing) return;
    setDraft("");
    setLog((l) => [...l, { id: uid(), from: "user", text: q }]);
    setTyping(true);
    const { best, also } = match(q);
    timer.current = setTimeout(() => {
      setTyping(false);
      setLog((l) => [...l, { id: uid(), from: "bot", entry: best ? best.id : FALLBACK.id, also: also?.id, q }]);
    }, reducedMotion() ? 150 : 450 + Math.min(q.length * 6, 350));
  };

  const restart = () => {
    clearTimeout(timer.current);
    setTyping(false);
    setLog([{ id: uid(), from: "bot", entry: "__greeting" }]);
    input.current?.focus({ preventScroll: true });
  };

  const onNavigate = () => {
    if (isPhone()) onClose();
  };

  // Suggestions follow the latest answer. On an agent page the opening
  // suggestions lead with that agent.
  const last = log[log.length - 1];
  let chips: string[] = [];
  if (!typing && last?.from === "bot") {
    const entry = entryOf(last.entry);
    if (entry.id === "__greeting") {
      const here = entryForPath(pathname || "");
      chips = here ? [`Tell me about the ${here.title}`, ...STARTERS.slice(0, 5)] : STARTERS;
    } else {
      chips = [...(last.also && byId[last.also] ? [byId[last.also].title] : []), ...(entry.chips || [])];
    }
    const asked = new Set(log.flatMap((m) => (m.from === "user" ? [m.text.toLowerCase()] : [])));
    chips = [...new Set(chips)].filter((c) => !asked.has(c.toLowerCase())).slice(0, 6);
  }
  const lastBotId = [...log].reverse().find((m) => m.from === "bot")?.id;

  return (
    <div
      id="nuu-chat"
      ref={panel}
      className={`${s.panel} ${open ? s.panelOpen : ""}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="nuu-chat-title"
      tabIndex={-1}
      inert={!open}
      data-no-water
    >
      <header className={s.head}>
        <div className={s.headText}>
          <h2 id="nuu-chat-title">
            <Image src="/images/brand/logo-transparent.png" alt="Nuuhaven" width={96} height={35} className={s.logo} />
          </h2>
          <p><span className={s.live} aria-hidden="true" />Answers from our site. Tshepang handles the rest.</p>
        </div>
        <button type="button" className={s.iconBtn} onClick={restart} aria-label="Start a new conversation" title="Start over">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4.5h4.5" /></svg>
        </button>
        <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close the assistant" title="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      <div className={s.body} ref={body} role="log" aria-live="polite" aria-relevant="additions" data-lenis-prevent>
        {log.map((m) =>
          m.from === "user" ? (
            <div key={m.id} className={`${s.msg} ${s.msgUser}`}><p>{m.text}</p></div>
          ) : (
            <div key={m.id} ref={m.id === lastBotId ? lastBot : undefined} className={`${s.msg} ${s.msgBot}`}>
              <Answer entry={entryOf(m.entry)} q={m.q} onNavigate={onNavigate} />
            </div>
          ),
        )}
        {typing && (
          <div className={`${s.msg} ${s.msgBot} ${s.typing}`} aria-label="Typing">
            <span /><span /><span />
          </div>
        )}
        {chips.length > 0 && (
          <div className={s.chips} role="group" aria-label="Suggested questions">
            {chips.map((c) => (
              <button type="button" key={c} onClick={() => ask(c)}>{c}</button>
            ))}
          </div>
        )}
      </div>

      <form className={s.foot} onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
        <label htmlFor="nuu-chat-input" className={s.sr}>Your question</label>
        <input
          id="nuu-chat-input"
          ref={input}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about AI agents, websites, prices..."
          autoComplete="off"
          enterKeyHint="send"
          maxLength={300}
        />
        <button type="submit" className={s.send} aria-label="Send" disabled={!draft.trim() || typing}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
        </button>
      </form>
      <button type="button" className={s.human} onClick={() => ask("I would like to talk to a person")}>
        Talk to Tshepang
      </button>
    </div>
  );
}
