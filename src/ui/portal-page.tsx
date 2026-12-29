"use client";
import { useState } from "react";
import { clientMustAct, clientView, evidenceOf, jakartaDate, textKey, type Action, type ClientDocument, type ClientStatus } from "@/audit-engine";
import help from "../../data/help-draft.json";
import { Badge, Bar } from "./parts";
import { Header } from "./shell";
import { dispatch, useWorkspace, type AuditData } from "./store";
import { CLIENT_TONE, FINDING_TONE, FINDING_WORD, formatDate, LEVEL_TONE, LEVEL_WORD } from "./words";

const TEXTS = help.evidence as Record<string, { why: string; contains: string; example: string }>;
const STATUSES: ClientStatus[] = ["Belum dikirim", "Perlu diperbaiki", "Sedang dicek", "Diterima"];
const send = (action: Action) => dispatch("Klien", action);

/** What the client sees. It draws only from clientView(), which leaves out verdicts, facts, XP and internal notes. */
export function PortalPage({ data: { audit, library, ctx } }: { data: AuditData }) {
  const { ws } = useWorkspace();
  const [filter, setFilter] = useState<ClientStatus | "">("");
  // Linked audits on another library version keep their own portal, so texts and documents always match.
  const audits = Object.values(ws.audits).filter((a) => a.engagementId === audit.engagementId && a.libraryVersion === audit.libraryVersion);
  const { documents, findings } = clientView(library, audits, ctx.evidence);
  const names = new Map(library.evidence.map((e) => [e.code, e.name]));
  const count = (s: ClientStatus) => documents.filter((d) => d.status === s).length;
  const todo = documents.filter((d) => clientMustAct(evidenceOf(ctx.evidence, d.code))).length;
  const unanswered = findings.filter((f) => !f.locked && !f.response).length;
  const shown = documents.filter((d) => !filter || d.status === filter);

  return (
    <div className="page narrow">
      <Header title="Portal Klien" subtitle={audit.profile.nama} />
      <main className="stack">
        <section className="card pad" aria-label="Yang perlu Anda lakukan">
          <h2>{!documents.length ? "Belum ada dokumen yang diminta" : todo ? `Anda perlu menyiapkan ${todo} dokumen lagi` : "Semua dokumen sudah Anda kirim"}</h2>
          {documents.length > 0 && <><p className="muted">{count("Diterima")} dari {documents.length} diterima, {count("Sedang dicek")} sedang dicek</p><Bar approved={count("Diterima")} finished={documents.length - todo} total={documents.length} /></>}
          {unanswered > 0 && <p className="after"><a className="link" href="#temuan">{unanswered} temuan menunggu tanggapan Anda</a></p>}
        </section>

        {documents.length > 0 && (
          <section className="stack" aria-labelledby="docs">
            <h2 id="docs">Dokumen</h2>
            <div className="row tight" role="group" aria-label="Saring dokumen">
              <button type="button" className="pill" aria-pressed={!filter} onClick={() => setFilter("")}>Semua ({documents.length})</button>
              {STATUSES.map((s) => <button key={s} type="button" className="pill" aria-pressed={filter === s} onClick={() => setFilter(filter === s ? "" : s)}>{s} ({count(s)})</button>)}
            </div>
            {shown.map((d) => <DocumentCard key={d.code} document={d} name={names.get(d.code)!} text={ws.clientTexts[textKey(library.meta.version, d.code)] ? TEXTS[d.code] : undefined} />)}
            {!shown.length && <p className="card pad muted">Tidak ada dokumen dengan status ini.</p>}
          </section>
        )}

        {findings.length > 0 && (
          <section className="stack" aria-labelledby="temuan">
            <h2 id="temuan">Temuan</h2>
            {findings.map((f) => {
              const c = library.controls.find((x) => x.id === f.controlId)!;
              return (
                <article className="card pad stack" key={`${f.auditId}-${f.controlId}`} aria-label={c.title}>
                  <div className="row top nowrap"><h3 className="grow">{c.title}</h3><span className="row tight">{f.level && <Badge tone={LEVEL_TONE[f.level]}>{LEVEL_WORD[f.level]}</Badge>}<Badge tone={FINDING_TONE[f.status]}>{FINDING_WORD[f.status]}</Badge></span></div>
                  <p><b>Kondisi:</b> {f.condition}</p>
                  <p><b>Penyebab:</b> {f.cause}</p>
                  <p><b>Dampak:</b> {f.impact}</p>
                  <p><b>Rekomendasi:</b> {f.recommendation}</p>
                  {f.locked ? <p className="box">Tanggapan Anda: {f.response || "belum ada"}{f.pic && ` · PIC ${f.pic}`}{f.target && ` · target ${formatDate(f.target)}`}</p> : <AnswerForm finding={f} />}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

function DocumentCard({ document: d, name, text }: { document: ClientDocument; name: string; text?: { why: string; contains: string; example: string } }) {
  const [link, setLink] = useState("");
  const [absent, setAbsent] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accepted = d.status === "Diterima";
  const checking = d.status === "Sedang dicek";
  const late = !accepted && !checking && d.due && d.due < jakartaDate(new Date());
  const submit = async () => {
    const message = await send({ type: "clientEvidence", auditId: d.auditId, code: d.code, link, ...(absent !== null && { absent }) });
    setError(message);
    if (!message) { setLink(""); setAbsent(null); setChanging(false); }
  };
  return (
    <article className="card pad stack client-doc" aria-label={name}>
      <div className="row top nowrap"><h3 className="grow">{name}</h3><Badge tone={CLIENT_TONE[d.status]}>{d.status}</Badge></div>
      {d.fix && <p className="alert danger"><b>Yang perlu diperbaiki:</b> {d.fix}</p>}
      {!accepted && (text ? <div><p>{text.why}</p><p className="muted small">File yang baik: {text.contains} Contoh: {text.example}.</p></div> : <p className="muted">Penjelasan belum tersedia. Tanya konsultan Anda jika ragu.</p>)}
      {d.due && !accepted && <p className={late ? "error" : "small muted"}>{late ? "Lewat batas: " : "Batas: "}{formatDate(d.due)}</p>}
      {d.absent && <p className="small">Anda menyatakan dokumen ini tidak ada: {d.absent}</p>}
      {(accepted || checking) && !changing ? (
        <p className="row small">
          {d.link && <a className="link" href={d.link} target="_blank" rel="noopener noreferrer">{d.absent ? "Buka Surat" : "Buka File"}</a>}
          {checking && <button type="button" className="link" onClick={() => setChanging(true)}>Ganti Tautan</button>}
        </p>
      ) : (
        <form className="stack tight" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          {absent !== null && <label className="field"><span>Mengapa dokumen ini tidak ada?</span><textarea rows={2} value={absent} onChange={(e) => setAbsent(e.target.value)} /></label>}
          <label className="field"><span>{absent === null ? "Tautan file" : "Tautan surat pernyataan yang sudah ditandatangani"}</span>
            <input type="text" inputMode="url" value={link} placeholder="Tempel tautan, contoh https://…" aria-invalid={error ? true : undefined} onChange={(e) => setLink(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row after">
            <button className="btn small">{absent === null ? "Kirim Tautan" : "Kirim Pernyataan"}</button>
            <button type="button" className="link" onClick={() => { setAbsent(absent === null ? "" : null); setError(null); }}>{absent === null ? "Dokumen Ini Tidak Ada" : "Batal"}</button>
            {changing && absent === null && <button type="button" className="link" onClick={() => setChanging(false)}>Batal</button>}
          </div>
        </form>
      )}
    </article>
  );
}

function AnswerForm({ finding: f }: { finding: { auditId: string; controlId: string; response: string; pic: string; target: string } }) {
  const [form, setForm] = useState({ response: f.response, pic: f.pic, target: f.target });
  const [status, setStatus] = useState<{ error: boolean; text: string } | null>(null);
  const set = (patch: Partial<typeof form>) => { setForm({ ...form, ...patch }); setStatus(null); };
  return (
    <form className="stack" onSubmit={(e) => {
      e.preventDefault();
      void send({ type: "clientAnswer", auditId: f.auditId, controlId: f.controlId, ...form }).then((m) => setStatus(m ? { error: true, text: m } : { error: false, text: "Tanggapan terkirim." }));
    }}>
      <label className="field"><span>Tanggapan Anda</span><textarea rows={3} value={form.response} onChange={(e) => set({ response: e.target.value })} /></label>
      <div className="two">
        <label className="field"><span>PIC yang memperbaiki</span><input value={form.pic} onChange={(e) => set({ pic: e.target.value })} /></label>
        <label className="field"><span>Target selesai</span><input type="date" value={form.target} onChange={(e) => set({ target: e.target.value })} /></label>
      </div>
      <div className="row"><button className="btn small">{f.response ? "Perbarui Tanggapan" : "Kirim Tanggapan"}</button>{status && <span className={status.error ? "error" : "muted small"} role={status.error ? "alert" : "status"}>{status.text}</span>}</div>
    </form>
  );
}
