"use client";

// Site assistant launcher. Sits at the foot of the floating action stack on
// every page. The panel, its matcher and the knowledge base load only when a
// visitor first opens it (or hovers / focuses the launcher), so they cost
// nothing on page load.

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import s from "./chat.module.css";

const loadPanel = () => import("./ChatPanel");
const ChatPanel = dynamic(loadPanel, { ssr: false });

export default function ChatBot() {
  // Open state lives in memory: it carries across page changes (the layout
  // stays mounted) and a reload starts closed. ChatPanel keeps the
  // conversation for the session.
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  }, []);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={`${s.launcher} ${open ? s.launcherOpen : ""}`}
        aria-label={open ? "Close the Nuuhaven assistant" : "Ask Nuuhaven a question"}
        aria-expanded={open}
        aria-controls="nuu-chat"
        title={open ? "Close" : "Ask us anything"}
        onClick={() => (open ? close() : (setMounted(true), setOpen(true)))}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
      >
        {open ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z" />
            <path d="M8.5 11h7M8.5 14h4.5" />
          </svg>
        )}
      </button>
      {mounted && <ChatPanel open={open} onClose={close} />}
    </>
  );
}
