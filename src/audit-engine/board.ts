import { evidenceOf, isLinked, isSah } from "./evidence";
import { findingLevel, findingProblems, findingStep, isObsolete, type Level } from "./findings";
import { clientStatus, type ClientDocument } from "./portal";
import type { ControlView } from "./status";
import type { Audit, EngineContext, EvidenceMap, Role } from "./types";

/** The table and the board show the same three columns, in the same order. */
export type Column = "todo" | "waiting" | "done";

export type ControlState =
  | "Pertanyaan" | "Perlu disetujui" | "Dikembalikan" | "Tugas Anda" | "Belum selesai" | "Siap dicek" | "Nanti"
  | "Menunggu klien" | "Dokumen belum diminta" | "Menunggu jawaban" | "Dikerjakan junior" | "Sedang diuji" | "Belum diuji" | "Menunggu Lead" | "Disetujui";

export interface ControlCard {
  view: ControlView;
  column: Column;
  state: ControlState;
  /** The nearest deadline of a document that has not arrived. */
  due: string;
}

const COLUMN_ORDER: Record<Column, number> = { todo: 0, waiting: 1, done: 2 };

function place(view: ControlView, role: Role, evidence: EvidenceMap): [Column, ControlState, number] {
  const { group, work, control } = view;
  const arrived = view.arrivedCount === control.evidence.length;
  const asked = !!work.question && !work.question.answer;
  const missing = (): ControlState => control.evidence.some((c) => !isLinked(evidenceOf(evidence, c)) && !evidenceOf(evidence, c).requested) ? "Dokumen belum diminta" : "Menunggu klien";
  if (role === "Lead") {
    if (asked) return ["todo", "Pertanyaan", 0];
    if (group === "Menunggu Lead") return ["todo", "Perlu disetujui", 1];
    if (group === "Lengkap") return ["done", "Disetujui", 0];
    if (group === "Dikembalikan") return ["waiting", "Dikembalikan", 0];
    if (work.handover) return ["waiting", "Dikerjakan junior", 1];
    if (group === "Sedang dikerjakan") return ["waiting", "Sedang diuji", 2];
    return arrived ? ["waiting", "Belum diuji", 3] : ["waiting", missing(), 4];
  }
  if (group === "Lengkap") return ["done", "Disetujui", 0];
  if (group === "Menunggu Lead") return ["waiting", "Menunggu Lead", 3];
  if (work.handover && role !== "Junior") return ["waiting", "Dikerjakan junior", 2];
  if (group === "Dikembalikan") return ["todo", "Dikembalikan", work.handover ? 0 : 2];
  if (work.later) return ["todo", "Nanti", 9];
  if (work.handover) return ["todo", "Tugas Anda", 1];
  if (asked) return ["waiting", "Menunggu jawaban", 1];
  if (group === "Sedang dikerjakan") return ["todo", "Belum selesai", 3];
  return arrived ? ["todo", "Siap dicek", 4] : ["waiting", missing(), 0];
}

/** Every control in its column, most urgent first. High risk goes first among controls that can be tested now. */
export function controlPlan(views: ControlView[], role: Role, { highRisk = {}, evidence = {} }: { highRisk?: Audit["highRisk"]; evidence?: EvidenceMap } = {}): ControlCard[] {
  return views
    .map((view) => {
      const [column, state, rank] = place(view, role, evidence);
      const dates = view.control.evidence.map((c) => evidenceOf(evidence, c)).filter((e) => !isLinked(e) && e.due).map((e) => e.due).sort();
      const unchecked = view.sahCount === view.control.evidence.length ? 0 : 1;
      return { card: { view, column, state, due: dates[0] ?? "" }, key: [COLUMN_ORDER[column], rank, state === "Siap dicek" ? (highRisk[view.control.id] ? 0 : 1) : 0, state === "Siap dicek" ? unchecked : 0] };
    })
    .sort((a, b) => a.key.map((n, i) => n - b.key[i]).find((d) => d) ?? (a.card.column === "waiting" ? (a.card.due || "9").localeCompare(b.card.due || "9") : 0))
    .map((x) => x.card);
}

export type DocumentState = "Klien: tidak ada" | "Perlu dicek" | "Belum diminta" | "Perlu diperbaiki" | "Lewat batas" | "Menunggu klien" | "Diterima" | "Tidak ada";
export interface DocumentCard { code: string; column: Column; state: DocumentState; due: string }

/** The audit team's side of the documents: check first, then ask, then wait. */
export function documentPlan(codes: string[], evidence: EvidenceMap, today: string): DocumentCard[] {
  return codes
    .map((code) => {
      const e = evidenceOf(evidence, code);
      const [column, state, rank]: [Column, DocumentState, number] =
        isSah(e) ? ["done", e.status === "Valid" ? "Diterima" : "Tidak ada", 0]
        : clientStatus(e) === "Perlu diperbaiki" ? ["waiting", "Perlu diperbaiki", 0]
        : isLinked(e) ? ["todo", e.absent ? "Klien: tidak ada" : "Perlu dicek", e.absent ? 0 : 1]
        : !e.requested ? ["todo", "Belum diminta", 2]
        : ["waiting", e.due && e.due < today ? "Lewat batas" : "Menunggu klien", 1];
      return { card: { code, column, state, due: column === "waiting" ? e.due : "" }, rank };
    })
    .sort((a, b) => COLUMN_ORDER[a.card.column] - COLUMN_ORDER[b.card.column] || a.rank - b.rank || (a.card.due || "9").localeCompare(b.card.due || "9"))
    .map((x) => x.card);
}

export type FindingState = "Tidak cocok lagi" | "Dikembalikan" | "Draf" | "Perlu dirilis" | "Perlu diverifikasi" | "Menunggu Lead" | "Menunggu tanggapan" | "Sedang diperbaiki" | "Ditutup";
export interface FindingCard { view: ControlView; column: Column; state: FindingState; level: Level | null }

export function findingPlan(audit: Audit, views: ControlView[], role: Role): FindingCard[] {
  const lead = role === "Lead";
  return views
    .filter((v) => audit.findings[v.control.id])
    .map((view) => {
      const f = audit.findings[view.control.id];
      const step = findingStep(f);
      const [column, state, rank]: [Column, FindingState, number] =
        isObsolete(audit, view.control.id) ? ["todo", "Tidak cocok lagi", 0]
        : f.status === "Closed terverifikasi" ? ["done", "Ditutup", 0]
        : step === "Dikembalikan" ? [lead ? "waiting" : "todo", "Dikembalikan", 1]
        : step === "Draf" ? [lead ? "waiting" : "todo", "Draf", 2]
        : step === "Menunggu Lead" ? (lead ? ["todo", "Perlu dirilis", 1] : ["waiting", "Menunggu Lead", 1])
        : f.repairEvidence ? (lead ? ["todo", "Perlu diverifikasi", 2] : ["waiting", "Menunggu Lead", 1])
        : findingProblems(f).length ? ["waiting", "Menunggu tanggapan", 3]
        : ["waiting", "Sedang diperbaiki", 4];
      return { card: { view, column, state, level: findingLevel(f) }, rank };
    })
    .sort((a, b) => COLUMN_ORDER[a.card.column] - COLUMN_ORDER[b.card.column] || a.rank - b.rank)
    .map((x) => x.card);
}

export interface ClientPlan {
  /** To send now: repairs, and everything due on the nearest date. */
  now: ClientDocument[];
  later: ClientDocument[];
  checking: ClientDocument[];
  accepted: ClientDocument[];
  /** The date for `now`. Empty when no document in it has one. */
  due: string;
  late: boolean;
}

/** What the client should do first. One date at a time, so a long list never looks like one task. */
export function clientPlan(documents: ClientDocument[], today: string): ClientPlan {
  const open = documents.filter((d) => d.status === "Belum dikirim" || d.status === "Perlu diperbaiki");
  const dates = open.map((d) => d.due).filter(Boolean).sort();
  const late = !!dates[0] && dates[0] < today;
  const due = late ? dates.filter((d) => d < today).at(-1)! : dates[0] ?? "";
  const first = (d: ClientDocument) => d.status === "Perlu diperbaiki" || !due || (!!d.due && d.due <= due);
  const repairsFirst = (a: ClientDocument, b: ClientDocument) => Number(b.status === "Perlu diperbaiki") - Number(a.status === "Perlu diperbaiki");
  return {
    now: open.filter(first).sort(repairsFirst), later: open.filter((d) => !first(d)),
    checking: documents.filter((d) => d.status === "Sedang dicek"), accepted: documents.filter((d) => d.status === "Diterima"), due, late,
  };
}

/** The documents of one session that nobody has asked for yet. A document counts for the first session that needs it. */
export function unrequestedBySession(ctx: EngineContext, views: ControlView[]): { session: number; codes: string[] }[] {
  const seen = new Set<string>();
  return [...new Set(views.map((v) => v.control.session))].sort((a, b) => a - b).map((id) => {
    const codes = views.filter((v) => v.control.session === id).flatMap((v) => v.control.evidence)
      .filter((c) => !seen.has(c) && !!seen.add(c) && !evidenceOf(ctx.evidence, c).requested);
    return { session: id, codes };
  }).filter((s) => s.codes.length);
}

export interface NextControl {
  id: string;
  reason: string;
}

/** The control to open next: the first in the plan. When nothing can be tested, one that still lacks documents, then the ones marked for later. */
export function nextControl(views: ControlView[], role: Role = "Konsultan", context: Parameters<typeof controlPlan>[2] = {}): NextControl | null {
  const plan = controlPlan(views, role, context);
  const pick = (reason: string, card?: ControlCard) => (card ? { id: card.view.control.id, reason } : null);
  const first = plan.find((c) => c.column === "todo" && c.state !== "Nanti");
  const reason = !first ? "" : first.view.work.handover ? "Diserahkan kepada Anda" : first.state === "Dikembalikan" ? "Dikembalikan oleh Lead" : first.state === "Belum selesai" ? "Belum selesai"
    : first.view.sahCount === first.view.control.evidence.length ? "Semua dokumen sudah diterima" : "Dokumen sudah masuk, siap dicek";
  return (
    pick(reason, first) ??
    pick("Dokumen masih perlu dilengkapi", plan.find((c) => c.state === "Menunggu klien" || c.state === "Dokumen belum diminta")) ??
    pick("Menunggu jawaban Lead", plan.find((c) => c.state === "Menunggu jawaban")) ??
    pick("Ditandai nanti", plan.find((c) => c.state === "Nanti"))
  );
}
