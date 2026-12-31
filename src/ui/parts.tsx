"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Tone } from "./words";

export const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={`badge ${tone}`}>{children}</span>;

export const Bar = ({ approved, finished, total }: { approved: number; finished: number; total: number }) => (
  <span className="bar" aria-hidden="true">
    <i style={{ width: `${total ? (approved / total) * 100 : 0}%` }} />
    <i style={{ width: `${total ? ((finished - approved) / total) * 100 : 0}%` }} />
  </span>
);

export function Choices<T extends string>({ label, options, words, value, onPick, disabled }: {
  label: string; options: readonly T[]; /** What to show, when it differs from the stored value. */ words?: Partial<Record<T, string>>; value: T | ""; onPick: (value: T | "") => void; disabled?: boolean;
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} disabled={disabled} onClick={() => onPick(value === o ? "" : o)}>{words?.[o] ?? o}</button>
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
  /** One line under the label that says what to write. */
  hint?: string;
  type?: "text" | "url" | "number" | "date";
  placeholder?: string;
  disabled?: boolean;
  list?: string;
  className?: string;
}

const SAVE_DELAY = 400;

/** A text field that saves by itself: shortly after typing stops, on blur, and when it leaves the page. */
export function AutoField({ label, value, save, multiline, hideLabel, hint, type = "text", placeholder, disabled, list, className = "" }: AutoFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const id = useId();
  const pending = useRef<{ timer: number; run: () => void } | null>(null);

  const flush = () => pending.current?.run();
  useEffect(() => {
    // Start the save now. If the page closes before it ends, the store finishes it on the next load.
    const leave = () => pending.current?.run();
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("beforeunload", leave);
      pending.current?.run();
    };
  }, []);

  const change = (next: string) => {
    setDraft(next);
    setError(null);
    setSaved(false);
    if (pending.current) window.clearTimeout(pending.current.timer);
    const run = () => {
      if (pending.current) window.clearTimeout(pending.current.timer);
      pending.current = null;
      void save(next).then((message) => {
        setError(message);
        setSaved(!message);
        // Show the saved value again, unless the user has typed on.
        if (!message) setDraft((d) => (d === next ? null : d));
      });
    };
    // A half-typed link waits for blur instead of showing an error.
    const wait = type === "url" && next !== "" && !/^https?:\/\/\S+\.\S+/i.test(next);
    pending.current = { run, timer: wait ? 0 : window.setTimeout(run, SAVE_DELAY) };
  };

  const field = {
    id, value: draft ?? value, placeholder, disabled, onBlur: flush, "aria-label": hideLabel ? label : undefined, "aria-invalid": error ? true : undefined,
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };
  return (
    <div className={`field ${className}`}>
      {!hideLabel && <label htmlFor={id}>{label}</label>}
      {hint && <span className="muted small" id={`${id}-hint`}>{hint}</span>}
      {multiline ? (
        <textarea {...field} rows={4} onChange={(e) => change(e.target.value)} />
      ) : (
        <input {...field} type={type} list={list} min={type === "number" ? 0 : undefined} onChange={(e) => change(e.target.value)} />
      )}
      {error ? <span className="error" role="alert">{error}</span> : saved && <span className="saved" role="status">Tersimpan</span>}
    </div>
  );
}

/** One question with a short list of answers. */
export function Select<T extends string>({ label, hint, options, words, value, onPick, disabled }: {
  label: string; hint?: string; options: readonly T[]; words?: Partial<Record<T, string>>; value: T | ""; onPick: (value: T | "") => void; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <span className="muted small" id={`${id}-hint`}>{hint}</span>}
      <select id={id} value={value} disabled={disabled} data-empty={!value || undefined} aria-describedby={hint ? `${id}-hint` : undefined} onChange={(e) => onPick(e.target.value as T | "")}>
        <option value="">Pilih</option>
        {options.map((o) => <option key={o} value={o}>{words?.[o] ?? o}</option>)}
      </select>
    </div>
  );
}

/**
 * Shows a long form one step at a time. Finished steps stay open, the next one opens by itself, and later ones are one line each.
 * Any step can be opened early. `start` skips steps that were already finished when the form opened.
 */
export function useSteps(done: boolean[], { all = false, start }: { all?: boolean; start?: number } = {}) {
  const missing = done.indexOf(false);
  const reach = missing < 0 ? done.length : missing;
  const [first] = useState(start ?? reach);
  const [far, setFar] = useState(reach);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  // Never close a step again while someone works in it.
  if (reach > far) setFar(reach);
  return (key: string, index: number, filled = false) => {
    const open = all || (picked[key] ?? (filled || (index >= first && index <= Math.max(far, reach))));
    return { open, onToggle: all ? undefined : () => setPicked({ ...picked, [key]: !open }) };
  };
}

export function Step({ id, title, note, done, open, onToggle, className, as: Heading = "h3", children }: {
  id: string; title: string; /** Shown while the step is closed. */ note?: string; done: boolean; open: boolean; onToggle?: () => void; className: string; as?: "h2" | "h3"; children: ReactNode;
}) {
  return (
    <section className={`${className} step`} aria-labelledby={id} data-open={open}>
      <Heading id={onToggle ? undefined : id}>
        {onToggle ? (
          <button type="button" className="step-head" aria-expanded={open} onClick={onToggle}>
            <span id={id}>{title}</span><span className="muted small normal">{open ? "" : note ?? (done ? "Terisi" : "")}</span><span className="muted small" aria-hidden="true">{open ? "▴" : "▾"}</span>
          </button>
        ) : title}
      </Heading>
      {open && children}
    </section>
  );
}

/** A small pop-up under a button. It closes when the focus leaves it. */
export const Menu = ({ label, active, children }: { label: string; active?: boolean; children: ReactNode }) => (
  <details className="menu tool" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
    <summary className="pill" data-active={active || undefined}>{label}</summary>
    <div className="menu-body" tabIndex={-1}>{children}</div>
  </details>
);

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

/**
 * Details open in this panel on the right, and the list stays beside it. On a phone it fills the screen.
 * It takes the focus when it opens and when `subject` changes from inside it, and gives it back when it closes.
 */
export function SidePanel({ labelledBy, subject, onClose, children }: { labelledBy: string; subject: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    opener.current = document.activeElement;
    return () => { if (opener.current instanceof HTMLElement && opener.current.isConnected) opener.current.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => ref.current?.focus({ preventScroll: true }), [subject]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return <aside ref={ref} className="side" aria-labelledby={labelledBy} tabIndex={-1}>{children}</aside>;
}

export const PanelHead = ({ id, meta, title, onClose, children }: { id: string; meta: ReactNode; title: string; onClose: () => void; children?: ReactNode }) => (
  <div className="panel-head">
    <div className="row nowrap"><p className="row tight grow muted small">{meta}</p><button type="button" className="link quiet" onClick={onClose}>Tutup</button></div>
    <h2 id={id}>{title}</h2>
    {children}
  </div>
);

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
