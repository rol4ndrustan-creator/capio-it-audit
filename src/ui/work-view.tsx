"use client";
import { useState, type ReactNode } from "react";
import type { Tone } from "./words";

export interface Item { key: string; id: string; title: string; word: string; tone: Tone; /** Short extra fact, only where there is room. */ note?: string; hint?: string }
export interface ItemGroup {
  key: string;
  title: string;
  items: Item[];
  /** Shown instead of an empty list. */
  empty?: ReactNode;
  /** How many to show first. */
  limit?: number;
  /** Follows "+ 12 lagi". */
  more?: string;
}

const LIMIT = 10;

export const Tag = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={`badge ${tone}`}>{children}</span>;

/** The same groups as a table with foldable parts, or as a board with columns. Nothing can be dragged: work moves by itself when it is sent or approved. */
export function WorkView({ mode, groups, open, everything, onOpen }: { mode: "tabel" | "papan"; groups: ItemGroup[]; open: string | null; /** No folding and no limits. */ everything?: boolean; onOpen: (key: string) => void }) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const [full, setFull] = useState<Record<string, boolean>>({});
  // Work to do is open. When there is none, the first part that has something is.
  const start = groups[0]?.items.length ? groups[0].key : groups.find((g) => g.items.length)?.key;

  const list = (g: ItemGroup) => {
    const limit = g.limit ?? LIMIT;
    // One or two hidden rows are not worth a click.
    const shown = everything || full[g.key] || g.items.length <= (g.limit ?? LIMIT + 2) ? g.items : g.items.slice(0, limit);
    const rest = g.items.length - shown.length;
    return (
      <>
        {!g.items.length && g.empty && <div className="empty muted">{g.empty}</div>}
        {shown.map((i) => (
          <button key={i.key} type="button" className="item" aria-current={i.key === open || undefined} title={i.hint} onClick={() => onOpen(i.key)}>
            <span className="item-title">{i.title}</span><Tag tone={i.tone}>{i.word}</Tag><span className="muted item-note">{i.note}</span><span className="muted item-id">{i.id}</span>
          </button>
        ))}
        {rest > 0 && <button type="button" className="more muted" onClick={() => setFull({ ...full, [g.key]: true })}>+ {rest} lagi{g.more}</button>}
      </>
    );
  };

  if (mode === "papan")
    return <div className="board">{groups.map((g) => <section className="col" key={g.key} aria-labelledby={`col-${g.key}`} tabIndex={-1}><h2 id={`col-${g.key}`}>{g.title} <span className="muted">{g.items.length}</span></h2>{list(g)}</section>)}</div>;
  return (
    <div className="table">
      {groups.map((g) => {
        const isOpen = !(folded[g.key] ?? (!everything && g.key !== start));
        return (
          <section className="group" key={g.key}>
            <h2><button type="button" aria-expanded={isOpen} onClick={() => setFolded({ ...folded, [g.key]: isOpen })}><span className="caret" aria-hidden="true">{isOpen ? "▾" : "▸"}</span>{g.title} <span className="muted">{g.items.length}</span></button></h2>
            {isOpen && list(g)}
          </section>
        );
      })}
    </div>
  );
}
