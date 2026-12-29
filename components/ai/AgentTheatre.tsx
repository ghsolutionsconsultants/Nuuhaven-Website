"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AGENTS, agentContactHref, agentHref, type Agent } from "@/lib/agents";

// "Watch AI agents at work": each agent's workflow plays like a short film,
// with a timeline you can scrub, captions, play/pause and auto-advance to the
// next agent. Plays only while on screen; reduced-motion users get the
// finished state. Demo content is simulated and labelled as such.

const LEAD = 1.4;   // trigger appears
const STEP = 3.1;   // per workflow step
const HOLD = 3.4;   // result on screen before moving on
const total = (a: Agent) => LEAD + a.steps.length * STEP + HOLD;
const fmt = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

export default function AgentTheatre({ initial, autoAdvance = true, compact = false }: { initial?: string; autoAdvance?: boolean; compact?: boolean }) {
  const start = Math.max(0, AGENTS.findIndex((a) => a.slug === initial));
  const [idx, setIdx] = useState(start);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const agent = AGENTS[idx];
  const dur = total(agent);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); setPlaying(false); setT(total(AGENTS[start]) - 0.01); }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, [start]);

  useEffect(() => {
    if (!playing || !visible) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.5, (now - last) / 1000); last = now; // real time, even at low frame rates
      setT((v) => v + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible]);

  useEffect(() => {
    if (t < dur) return;
    if (autoAdvance) { setIdx((i) => (i + 1) % AGENTS.length); setT(0); }
    else { setT(0); }
  }, [t, dur, autoAdvance]);

  // Keep the active tab in view in the scrolling tab bar (phones), without moving the page.
  useEffect(() => {
    const bar = tabs.current, el = bar?.children[idx] as HTMLElement | undefined;
    if (bar && el) bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [idx]);

  const choose = useCallback((i: number) => { setIdx(i); setT(still ? total(AGENTS[i]) - 0.01 : 0); if (!still) setPlaying(true); }, [still]);
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setT(Math.max(0, Math.min(dur - 0.05, ((e.clientX - r.left) / r.width) * dur)));
  };

  const k = (t - LEAD) / STEP;                       // workflow position
  const done = Math.max(0, Math.min(agent.steps.length, Math.floor(k)));
  const within = k < 0 ? 0 : k >= agent.steps.length ? 1 : k - Math.floor(k);
  const current = k < 0 ? -1 : Math.min(agent.steps.length - 1, Math.floor(k));
  const finished = k >= agent.steps.length;
  const caption = k < 0 ? agent.trigger : finished ? `${agent.name}: done. ${agent.tagline}` : agent.steps[current].text;

  return (
    <div ref={root} className={`th${compact ? " th--compact" : ""}`} aria-label="AI agent demonstrations">
      <div className="th-top">
        <span className="th-live"><i />Live demo</span>
        <div className="th-tabs" role="tablist" aria-label="Choose an agent" ref={tabs}>
          {AGENTS.map((a, i) => (
            <button key={a.slug} role="tab" aria-selected={i === idx} className={`th-tab${i === idx ? " is-on" : ""}`} onClick={() => choose(i)} data-no-water="">
              {a.short}
              {i === idx && <span className="th-tab-bar" style={{ transform: `scaleX(${Math.min(1, t / dur)})` }} />}
            </button>
          ))}
        </div>
        <span className="th-sim">Simulated data</span>
      </div>

      <div className="th-stage" key={agent.slug}>
        <div className="th-col th-col--log">
          <div className="th-agent">
            <span className="th-orb" aria-hidden="true"><i /><i /></span>
            <div><b>{agent.name}</b><span>{agent.tagline}</span></div>
          </div>
          <div className={`th-trigger${t > 0.3 ? " is-in" : ""}`}><span>Trigger</span>{agent.trigger}</div>
          <ol className="th-steps">
            {agent.steps.map((s, i) => {
              const state = i < done ? "done" : i === current ? "run" : "wait";
              const text = state === "run" ? s.text.slice(0, Math.ceil(s.text.length * Math.min(1, within * 1.6))) : s.text;
              return (
                <li key={s.tool} className={`th-step is-${state}`}>
                  <span className="th-dot" aria-hidden="true" />
                  <span className="th-tool">{s.tool}</span>
                  <span className="th-text">{state === "wait" ? "" : text}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="th-col th-col--out">
          <div className="th-out-head"><span>Result</span>{finished ? <em className="th-ok">Complete</em> : <em className="th-busy">Working</em>}</div>
          <Result agent={agent} n={done} p={within} fin={finished} t={t - LEAD - agent.steps.length * STEP} />
        </div>
      </div>

      <div className="th-caption" aria-live="polite">{caption}</div>

      <div className="th-controls">
        <button className="th-play" onClick={() => { if (finished && !playing) setT(0); setPlaying((v) => !v); }} aria-label={playing ? "Pause demo" : "Play demo"} data-no-water="">
          {playing ? <svg viewBox="0 0 16 16" width="14" height="14"><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>
                   : <svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 2.5v11l9.5-5.5z" /></svg>}
        </button>
        <div className="th-track" onClick={seek} role="slider" aria-label="Demo timeline" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(t)} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") setT((v) => Math.min(dur - 0.05, v + 2)); if (e.key === "ArrowLeft") setT((v) => Math.max(0, v - 2)); }}>
          <div className="th-track-fill" style={{ width: `${Math.min(100, (t / dur) * 100)}%` }} />
          {agent.steps.map((_, i) => <span key={i} className="th-tick" style={{ left: `${((LEAD + i * STEP) / dur) * 100}%` }} />)}
        </div>
        <span className="th-time">{fmt(Math.min(t, dur))} / {fmt(dur)}</span>
        <Link href={agentHref(agent)} className="th-link">How it works</Link>
        <Link href={agentContactHref(agent)} className="th-cta">Get the {agent.name} →</Link>
      </div>
    </div>
  );
}

/* ── Results, revealed as the workflow runs (n = steps completed) ─────────── */
function Result({ agent, n, p, fin, t }: { agent: Agent; n: number; p: number; fin: boolean; t: number }) {
  const on = (i: number) => (n >= i ? " is-in" : "");
  const count = (to: number) => (fin ? Math.round(Math.min(1, t / 2.6) * to) : 0);
  switch (agent.result) {
    case "linkedin": {
      const body = "Most South African businesses lose leads after 5pm. Here is how we now answer every enquiry in under a minute, even on a Sunday, and what it did for our bookings.";
      return (
        <div className={`r-li${on(2)}`}>
          <div className="r-li-head"><span className="r-av">YC</span><div><b>Your Company</b><span>Company page · Tue 08:30</span></div></div>
          <p>{n >= 3 ? body : n === 2 ? body.slice(0, Math.floor(body.length * p)) : ""}<span className="r-caret" /></p>
          <div className={`r-li-slides${on(3)}`}>{[1, 2, 3, 4, 5].map((s) => <span key={s}>{s === 1 ? "After 5pm" : s === 5 ? "Book a demo" : `Step ${s - 1}`}</span>)}</div>
          <div className="r-li-foot">
            <span className={`r-badge${n >= 4 ? " is-in" : ""}${n >= 5 ? " is-ok" : ""}`}>{n >= 5 ? "Approved · scheduled" : "Awaiting your approval"}</span>
            <span className="r-react">{count(148)} reactions · {count(23)} comments</span>
          </div>
        </div>
      );
    }
    case "social":
      return (
        <div className="r-so">
          {[["Instagram", "New in. Hand-finished, made in Joburg. Tap to shop."], ["Facebook", "Our newest piece just landed. Limited run, local delivery this week."], ["TikTok", "POV: you find the gift before December does."]].map(([pl, cap], i) => (
            <div key={pl} className={`r-so-card${on(1 + (i > 0 ? 1 : 0))}`} style={{ transitionDelay: `${i * 0.15}s` }}>
              <div className="r-so-img"><span>{pl}</span>{n >= 2 && i === 2 && <em>Reel · 0:15</em>}</div>
              <p>{n >= 1 ? cap : ""}</p>
              <span className={`r-so-time${on(3)}`}>{["Tue 12:00", "Tue 18:30", "Wed 19:00"][i]} · #shoplocal</span>
            </div>
          ))}
          <div className={`r-so-replies${on(5)}`}>{n >= 5 ? "14 comments answered overnight · 2 flagged for you" : ""}</div>
        </div>
      );
    case "marketing":
      return (
        <div className="r-mk">
          <div className={`r-mk-bars${on(1)}`}>
            {[["Ad A", 46], ["Ad B", 78], ["Ad C", 58]].map(([l, v]) => (
              <div key={l} className="r-mk-bar"><span>{l}</span><i style={{ width: n >= 4 ? `${v}%` : n >= 2 ? "20%" : "0%" }} />{n >= 4 && l === "Ad B" && <b>Winner</b>}</div>
            ))}
          </div>
          <div className={`r-mk-mail${on(3)}`}><span>Newsletter</span><b>{n >= 4 ? "Subject B: Winter is here. So is 20% off." : "Drafting subject lines…"}</b><em>To: 2,140 customers</em></div>
          <div className={`r-mk-rep${on(5)}`}><b>Friday report</b>Ad B is cheapest per click. Move budget from A to B and resend to people who opened but did not buy.</div>
        </div>
      );
    case "sales":
      return (
        <div className="r-sa">
          <div className={`r-msg r-msg--in is-in`}>Hi, I need a quote for a new website and branding.</div>
          <div className={`r-msg r-msg--out${on(1)}`}>Hi Thandi, thanks for reaching out. Happy to help. Is this for a new business or an existing one?</div>
          <div className={`r-msg r-msg--in${on(2)}`}>Existing. Budget around R15k, we want it live in March.</div>
          <div className={`r-sa-card${on(3)}`}>
            <div><b>Thandi M.</b><span>Retail · Pretoria</span></div>
            <span className="r-hot">Hot lead</span>
            <dl><dt>Need</dt><dd>Website and branding</dd><dt>Budget</dt><dd>R15,000</dd><dt>When</dt><dd>March</dd></dl>
            <div className={`r-sa-cal${on(4)}`}>Call booked · Thu 10:00</div>
            <div className={`r-sa-crm${on(5)}`}>Added to CRM · team alerted</div>
          </div>
        </div>
      );
    case "support":
      return (
        <div className="r-wa">
          <div className="r-wa-head"><i />WhatsApp · Your Practice</div>
          <div className="r-msg r-msg--in is-in">Hi, can I book a check-up for Thursday afternoon?</div>
          <div className={`r-msg r-msg--out${on(2)}`}>Of course. Dr Mokoena has 14:30 or 16:00 free on Thursday. Which suits you?</div>
          <div className={`r-msg r-msg--in${on(3)}`}>16:00 please.</div>
          <div className={`r-msg r-msg--out${on(3)}`}>Booked: Thursday at 16:00.</div>
          <div className={`r-msg r-msg--out${on(4)}`}>I have sent your confirmation and will remind you on Wednesday.</div>
          <div className={`r-wa-log${on(5)}`}>Front desk: 1 new booking logged</div>
        </div>
      );
    case "admin":
      return (
        <div className="r-ad">
          <div className="r-ad-row r-ad-row--h"><span>Supplier</span><span>Amount</span><span>Status</span></div>
          {[["Build-It Supplies", "R 12,480.00"], ["Metro Electrical", "R 3,915.50"], ["Karoo Transport", "R 8,200.00"], ["Office Hub", "R 1,146.90"], ["Cape Steel", "R 22,760.00"]].map(([s, a], i) => {
            const flag = i === 2;
            const st = n >= 3 ? (flag ? "Check" : "Captured") : n >= 2 ? (flag ? "Mismatch" : "Checked") : n >= 1 ? "Read" : "";
            return (
              <div key={s} className={`r-ad-row${n >= 1 ? " is-in" : ""}`} style={{ transitionDelay: `${i * 0.12}s` }}>
                <span>{s}</span><span>{n >= 1 ? a : ""}</span><span className={`r-st${flag && n >= 2 ? " is-flag" : st ? " is-ok" : ""}`}>{st}</span>
              </div>
            );
          })}
          <div className={`r-ad-sum${on(5)}`}>11 captured and filed · 1 to check: Karoo Transport VAT does not add up</div>
        </div>
      );
  }
}
