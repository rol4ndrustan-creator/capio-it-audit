"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Tone } from "./words";

export const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={`badge ${tone}`}>{children}</span>;

export const Bar = ({ approved, finished, total }: { approved: number; finished: number; total: number }) => (
  <span className="bar" aria-hidden="true">
    <i style={{ width: `${total ? (approved / total) * 100 : 0}%` }} />
    <i style={{ width: `${total ? ((finished - approved) / total) * 100 : 0}%` }} />
  </span>
);

export function Choices<T extends string>({ label, options, value, onPick, disabled }: {
  label: string; options: readonly T[]; value: T | ""; onPick: (value: T | "") => void; disabled?: boolean;
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} disabled={disabled} onClick={() => onPick(value === o ? "" : o)}>{o}</button>
      ))}
    </div>
  );
}

interface AutoFieldProps {
  label: string;
  value: string;
  /** Saves the text. Resolves to an error message, or null when saved. */
  save: (value: string) => Promise<string | null>;
  multiline?: boolean;
  hideLabel?: boolean;
  type?: "text" | "url" | "number" | "date";
  placeholder?: string;
  disabled?: boolean;
  list?: string;
  className?: string;
}

const SAVE_DELAY = 400;

/** A text field that saves by itself: shortly after typing stops, on blur, and when it leaves the page. */
export function AutoField({ label, value, save, multiline, hideLabel, type = "text", placeholder, disabled, list, className = "" }: AutoFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<{ timer: number; run: () => void } | null>(null);

  const flush = () => pending.current?.run();
  useEffect(() => {
    // Browsers drop a save that starts while the page unloads. Save now and let the browser ask, which gives it time to finish.
    const leave = (e: BeforeUnloadEvent) => {
      if (!pending.current) return;
      pending.current.run();
      e.preventDefault();
    };
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("beforeunload", leave);
      pending.current?.run();
    };
  }, []);

  const change = (next: string) => {
    setDraft(next);
    setError(null);
    if (pending.current) window.clearTimeout(pending.current.timer);
    const run = () => {
      if (pending.current) window.clearTimeout(pending.current.timer);
      pending.current = null;
      void save(next).then((message) => {
        setError(message);
        // Show the saved value again, unless the user has typed on.
        if (!message) setDraft((d) => (d === next ? null : d));
      });
    };
    // A half-typed link waits for blur instead of showing an error.
    const wait = type === "url" && next !== "" && !/^https?:\/\/\S+\.\S+/i.test(next);
    pending.current = { run, timer: wait ? 0 : window.setTimeout(run, SAVE_DELAY) };
  };

  const field = {
    value: draft ?? value, placeholder, disabled, onBlur: flush, "aria-label": hideLabel ? label : undefined, "aria-invalid": error ? true : undefined,
  };
  return (
    <label className={`field ${className}`}>
      {!hideLabel && <span>{label}</span>}
      {multiline ? (
        <textarea {...field} rows={4} onChange={(e) => change(e.target.value)} />
      ) : (
        <input {...field} type={type} list={list} min={type === "number" ? 0 : undefined} onChange={(e) => change(e.target.value)} />
      )}
      {error && <span className="error" role="alert">{error}</span>}
    </label>
  );
}

/** A native modal: focus stays inside, Escape closes it. */
export function Dialog({ labelledBy, onClose, children }: { labelledBy: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={labelledBy} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      {children}
    </dialog>
  );
}

/** One text answer with a button, for notes and reasons. */
export function NoteForm({ label, button, onSubmit, onCancel }: {
  label: string; button: string; onSubmit: (text: string) => Promise<string | null>; onCancel?: () => void;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="note-form" onSubmit={(e) => {
      e.preventDefault();
      void onSubmit(text).then((message) => (message ? setError(message) : setText("")));
    }}>
      <label className="field"><span>{label}</span>
        <input value={text} onChange={(e) => setText(e.target.value)} aria-invalid={error ? true : undefined} />
        {error && <span className="error" role="alert">{error}</span>}
      </label>
      <div className="row">
        <button className="btn small">{button}</button>
        {onCancel && <button type="button" className="link" onClick={onCancel}>Batal</button>}
      </div>
    </form>
  );
}

export function Notice({ status }: { status: "loading" | "failed" | "missing" | "no-library" }) {
  const text = {
    loading: "Memuat…",
    failed: "Data tidak bisa dibuka di browser ini. Pastikan browser tidak dalam mode privat, lalu muat ulang halaman.",
    missing: "Audit ini tidak ada di browser ini.",
    "no-library": "Versi pustaka audit ini tidak tersedia. Tanya Lead.",
  }[status];
  return <div className="page"><p role="status">{text}</p>{status !== "loading" && <p><Link className="link" href="/">Kembali ke Daftar Audit</Link></p>}</div>;
}
