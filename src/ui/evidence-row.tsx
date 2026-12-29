"use client";
import { useState } from "react";
import help from "../../data/help-draft.json";
import { evidenceOf, isSah, type EvidencePatch, type Role } from "@/audit-engine";
import { AutoField, Badge, NoteForm } from "./parts";
import { dispatch, type AuditData } from "./store";
import { EVIDENCE_WORD, formatDate } from "./words";

const EVIDENCE_HELP = help.evidence as Record<string, { why: string; contains: string; example: string }>;

/** One document: its link, its status, and the check. Used in the control form and in the evidence list. */
export function EvidenceRow({ data, code, role, editable }: { data: AuditData; code: string; role: Role; editable: boolean }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const record = evidenceOf(data.ctx.evidence, code);
  const name = data.library.evidence.find((e) => e.code === code)!.name;
  const { word, tone } = EVIDENCE_WORD[record.status];
  const set = (patch: EvidencePatch) => dispatch(role, { type: "setEvidence", auditId: data.audit.id, code, patch });
  const pick = (patch: EvidencePatch) => void set(patch).then(setError);

  return (
    <div className="evidence">
      <div className="evidence-name"><span>{name}</span> <span className="muted small">{code}</span></div>
      <Badge tone={tone}>{word}</Badge>
      <AutoField label={`Tautan ${name}`} hideLabel type="url" placeholder="Tempel tautan, contoh https://…" value={record.link} disabled={!editable} save={(link) => set({ link })} />
      <div className="row tight">
        {record.link && <a className="link" href={record.link} target="_blank" rel="noopener noreferrer">Buka</a>}
        {editable && record.link && !isSah(record) && (
          <>
            <button type="button" className="btn small" onClick={() => pick({ status: "Valid" })} aria-label={`Terima ${name}`}>Terima</button>
            <button type="button" className="link" onClick={() => setAsking(true)}>Minta Perbaikan</button>
            <button type="button" className="link" onClick={() => pick({ status: "Tidak ada (dikonfirmasi klien)" })} title="Klien menyatakan dokumen tidak ada. Tautan harus berisi surat pernyataannya.">Dokumen Tidak Ada</button>
          </>
        )}
        {isSah(record) && <span className="muted small">Sudah dicek oleh {record.checked!.by}, {formatDate(record.checked!.at)}</span>}
      </div>
      <details className="wide small">
        <summary>Penjelasan dan Contoh</summary>
        <p><b>Kegunaannya:</b> {EVIDENCE_HELP[code].why}</p>
        <p><b>Isi yang dicari:</b> {EVIDENCE_HELP[code].contains}</p>
        <p><b>Contoh fiktif:</b> {EVIDENCE_HELP[code].example}.</p>
        <p className="muted">{help.status}</p>
      </details>
      {record.absent && <p className="small wide"><b>Klien menyatakan dokumen ini tidak ada:</b> {record.absent} Periksa suratnya, lalu pilih Dokumen Tidak Ada atau Minta Perbaikan.</p>}
      {record.status === "Perlu klarifikasi" && <p className="small wide">Perlu diperbaiki: {record.note}</p>}
      {asking && (
        <div className="wide">
          <NoteForm label="Apa yang perlu diperbaiki?" button="Simpan" onCancel={() => setAsking(false)}
            onSubmit={async (note) => {
              const message = await set({ status: "Perlu klarifikasi", note });
              if (!message) setAsking(false);
              return message;
            }} />
        </div>
      )}
      {error && <p className="error wide" role="alert">{error}</p>}
    </div>
  );
}
