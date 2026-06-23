"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { IconSparkle, IconCheck, IconAlert, IconX } from "./icons";
import { GATE_LABELS, gateColor } from "@/lib/engine";
import type { Gate, GateState, RiskLevel, BookingStatus } from "@/lib/types";

// ---- Toasts ------------------------------------------------------------------
interface Toast {
  id: number;
  kind: "ok" | "warn" | "err" | "info";
  title: string;
  desc?: string;
}
const ToastCtx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.floor(performance.now());
    setToasts((p) => [...p, { ...t, id }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind === "info" ? "" : t.kind}`}>
            <span style={{ color: t.kind === "err" ? "var(--steer-red)" : t.kind === "warn" ? "var(--steer-amber)" : "var(--steer-green)", marginTop: 1 }}>
              {t.kind === "err" || t.kind === "warn" ? <IconAlert size={18} /> : <IconCheck size={18} />}
            </span>
            <div>
              <div className="t-title">{t.title}</div>
              {t.desc && <div className="t-desc">{t.desc}</div>}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ---- Badges ------------------------------------------------------------------
export function StatusBadge({ status }: { status: BookingStatus }) {
  const map: Record<BookingStatus, string> = {
    Confirmed: "badge-green",
    Pending: "badge-amber",
    Draft: "badge-grey",
    Waitlisted: "badge-purple",
    Hold: "badge-red",
    Cancelled: "badge-grey",
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}

export function RiskBadge({ level, confidence }: { level: RiskLevel; confidence?: number }) {
  const cls = level === "High" ? "badge-red" : level === "Medium" ? "badge-amber" : "badge-green";
  return (
    <span className={`badge ${cls}`}>
      {level} risk{confidence != null ? ` · ${Math.round(confidence * 100)}%` : ""}
    </span>
  );
}

// ---- Three-state traffic light ----------------------------------------------
export function TrafficLight({ state }: { state: GateState }) {
  return (
    <span className="traffic" title={state}>
      <span className={`lamp red ${state === "blocked" ? "on" : ""}`} />
      <span className={`lamp amber ${state === "pending" || state === "locked" ? "on" : ""}`} />
      <span className={`lamp green ${state === "passed" ? "on" : ""}`} />
    </span>
  );
}

// ---- Gate rail ---------------------------------------------------------------
const GATE_GLYPH: Record<GateState, string> = { passed: "✓", pending: "•", blocked: "!", locked: "—" };

export function GateRail({ gates, onSelect }: { gates: Gate[]; onSelect?: (g: Gate) => void }) {
  return (
    <div className="card gate-rail">
      {gates.map((g) => (
        <div key={g.key} className="gate" onClick={() => onSelect?.(g)}>
          <span className="gate-light" style={{ background: gateColor(g.state) }}>
            {GATE_GLYPH[g.state]}
          </span>
          <span className="gate-label">{GATE_LABELS[g.key]}</span>
          <span className="gate-status">{g.status}</span>
        </div>
      ))}
    </div>
  );
}

// ---- Mini gate dots (for board blocks / rows) -------------------------------
export function GateDots({ gates }: { gates: Gate[] }) {
  return (
    <span className="flex gap-sm">
      {gates.map((g) => (
        <span key={g.key} className="dot" style={{ background: gateColor(g.state) }} title={`${GATE_LABELS[g.key]}: ${g.status}`} />
      ))}
    </span>
  );
}

// ---- AI suggestion card ------------------------------------------------------
export function AiCard({
  title,
  children,
  confidence,
  reasoning,
}: {
  title: string;
  children?: React.ReactNode;
  confidence?: number;
  reasoning?: string[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ai-card">
      <div className="flex between items-center">
        <span className="ai-badge">
          <IconSparkle size={13} /> Steer Studio AI
        </span>
        {confidence != null && <span className="badge badge-purple">{Math.round(confidence * 100)}% confidence</span>}
      </div>
      <div className="mt-sm" style={{ color: "var(--steer-navy)", fontWeight: 600 }}>{title}</div>
      {children}
      {reasoning && reasoning.length > 0 && (
        <>
          <button className="btn btn-sm btn-ghost" style={{ marginTop: 10 }} onClick={() => setOpen((o) => !o)}>
            {open ? "Hide reasoning" : "Why?"}
          </button>
          {open && (
            <ul className="ai-reasoning">
              {reasoning.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// ---- Modal -------------------------------------------------------------------
export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close">
            <IconX size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

// ---- Empty state -------------------------------------------------------------
export function EmptyState({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <IconCheck size={40} className="ico" />
      <h3>{title}</h3>
      <p>{desc}</p>
      {action}
    </div>
  );
}

// ---- PHI mask ----------------------------------------------------------------
export function PHI({ value }: { value: string }) {
  const [shown, setShown] = useState(false);
  return (
    <span
      onClick={() => setShown((s) => !s)}
      style={{ cursor: "pointer", borderBottom: "1px dashed var(--steer-muted)" }}
      title={shown ? "Click to hide" : "Click to reveal PHI"}
    >
      {shown ? value : "•••• ••••"}
    </span>
  );
}
