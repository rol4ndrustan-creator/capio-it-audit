"use client";
import { useState } from "react";
import help from "../../data/help-draft.json";
import { evidenceOf, isSah, type EvidencePatch, type Role } from "@/audit-engine";
import { AutoField, NoteForm } from "./parts";
import { dispatch, type AuditData } from "./store";
import { Tag } from "./work-view";
import { EVIDENCE_WORD, formatDate } from "./words";

const EVIDENCE_HELP = help.evidence as Record<string, { why: string; contains: string; example: string }>;
export const LINK_HINT = "Tempel tautan Drive atau SharePoint";

/** One document: its link, its status, and the check. Used in the control form and in the document panel. */
export function EvidenceRow({ data, code, role, editable, titled = true }: { data: AuditData; code: string; role: Role; editable: boolean; /** Off where the name is already the heading. */ titled?: boolean }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const record = evidenceOf(data.ctx.evidence, code);
  // Once shown, the field stays until the panel closes, so nothing moves while someone types.
  const [linking, setLinking] = useState(!record.link);
  const name = data.library.evidence.find((e) => e.code === code)!.name;
  const { word, tone } = EVIDENCE_WORD[record.status];
  const set = (patch: EvidencePatch) => dispatch(role, { type: "setEvidence", auditId: data.audit.id, code, patch });
  const pick = (patch: EvidencePatch) => void set(patch).then(setError);

  return (
    <div className="evidence">
      <div className="row nowrap top">{titled && <span className="grow">{name}</span>}<Tag tone={tone}>{word}</Tag></div>
      {record.status === "Perlu klarifikasi" && <p className="small">Perlu diperbaiki: {record.note}</p>}
      {record.absent && !isSah(record) && <p className="small"><b>Klien menyatakan dokumen ini tidak ada:</b> {record.absent} Periksa suratnya, lalu pilih Dokumen Tidak Ada atau Minta Perbaikan.</p>}
      {editable && linking && <AutoField label={`Tautan ${name}`} hideLabel type="url" placeholder={LINK_HINT} value={record.link} save={(link) => set({ link })} />}
      <div className="row tight">
        {record.link && <a className="link" href={record.link} target="_blank" rel="noopener noreferrer">Buka</a>}
        {editable && record.link && !isSah(record) && (
          <>
            <button type="button" className="btn small" onClick={() => pick({ status: "Valid" })} aria-label={`Terima ${name}`}>Terima</button>
            <button type="button" className="link" onClick={() => setAsking(true)}>Minta Perbaikan</button>
            <button type="button" className="link" onClick={() => pick({ status: "Tidak ada (dikonfirmasi klien)" })} title="Klien menyatakan dokumen tidak ada. Tautan harus berisi surat pernyataannya.">Dokumen Tidak Ada</button>
          </>
        )}
        {editable && !linking && <button type="button" className="link quiet" onClick={() => setLinking(true)} aria-label={`Ubah tautan ${name}`}>Ubah Tautan</button>}
        {isSah(record) && <span className="muted small">Dicek {record.checked!.by}, {formatDate(record.checked!.at)}</span>}
      </div>
      {asking && (
        <NoteForm label="Apa yang perlu diperbaiki?" button="Simpan" onCancel={() => setAsking(false)}
          onSubmit={async (note) => {
            const message = await set({ status: "Perlu klarifikasi", note });
            if (!message) setAsking(false);
            return message;
          }} />
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <details className="small">
        <summary>Penjelasan dan Contoh</summary>
        <p><b>Isi yang dicari:</b> {EVIDENCE_HELP[code].contains}</p>
        <p><b>Kegunaannya:</b> {EVIDENCE_HELP[code].why}</p>
        <p><b>Contoh fiktif:</b> {EVIDENCE_HELP[code].example}.</p>
        <p className="muted">{help.status}</p>
      </details>
    </div>
  );
}
