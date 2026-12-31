"use client";
import { useState } from "react";
import { clientPlan, clientView, jakartaDate, textKey, type Action, type ClientDocument } from "@/audit-engine";
import help from "../../data/help-draft.json";
import { LINK_HINT } from "./evidence-row";
import { Badge, Bar, PanelHead, SidePanel } from "./parts";
import { usePlace } from "./place";
import { Header } from "./shell";
import { dispatch, useWorkspace, type AuditData } from "./store";
import { CLIENT_TONE, FINDING_TONE, FINDING_WORD, formatDate, formatDay, LEVEL_TONE, LEVEL_WORD } from "./words";
import { WorkView, type ItemGroup } from "./work-view";

const TEXTS = help.evidence as Record<string, { why: string; contains: string; example: string }>;
const send = (action: Action) => dispatch("Klien", action);
const weekday = (iso: string) => new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "Asia/Jakarta" }).format(new Date(iso));

/** What the client sees. It draws only from clientView(), which leaves out verdicts, facts, XP and internal notes. */
export function PortalPage({ data: { audit, library, ctx } }: { data: AuditData }) {
  const { ws } = useWorkspace();
  const { open, wide, go, close } = usePlace();
  // Linked audits on another library version keep their own portal, so texts and documents always match.
  const audits = Object.values(ws.audits).filter((a) => a.engagementId === audit.engagementId && a.libraryVersion === audit.libraryVersion);
  const { documents, findings } = clientView(library, audits, ctx.evidence);
  const today = jakartaDate(new Date());
  const plan = clientPlan(documents, today);
  const names = new Map(library.evidence.map((e) => [e.code, e.name]));
  const titleOf = (id: string) => library.controls.find((x) => x.id === id)!.title;
  const keyOf = (f: { auditId: string; controlId: string }) => `temuan-${f.controlId}-${f.auditId}`;

  const item = (d: ClientDocument) => ({
    key: d.code, id: "", title: names.get(d.code)!, tone: CLIENT_TONE[d.status],
    word: d.status === "Perlu diperbaiki" ? "Perbaiki" : d.status !== "Belum dikirim" ? d.status : !d.due ? "Kirim" : d.due < today ? `Lewat ${formatDay(d.due)}` : formatDay(d.due),
  });
  const answer = findings.filter((f) => !f.locked && !f.response);
  const answered = findings.filter((f) => f.locked || f.response);
  const findingItem = (f: (typeof findings)[number]) => ({ key: keyOf(f), id: "", title: titleOf(f.controlId), tone: FINDING_TONE[f.status], word: answer.includes(f) ? "Perlu dijawab" : FINDING_WORD[f.status], note: f.level ? LEVEL_WORD[f.level] : "" });
  const todo = [...plan.now, ...plan.later];
  const next = plan.later[0]?.due;
  const groups: ItemGroup[] = [
    ...(documents.length ? [{ key: "kirim", title: "Kirim", items: todo.map(item), empty: "Tidak ada yang perlu dikirim.", ...(plan.now.length <= 12 && plan.later.length && { limit: Math.max(plan.now.length, 1), more: next ? `, mulai ${formatDay(next)}` : "" }) }] : []),
    ...(answer.length ? [{ key: "jawab", title: "Jawab Temuan", items: answer.map(findingItem) }] : []),
    ...(documents.length ? [{ key: "dicek", title: "Sedang Dicek", items: plan.checking.map(item) }, { key: "diterima", title: "Diterima", items: plan.accepted.map(item) }] : []),
    ...(answered.length ? [{ key: "dijawab", title: "Temuan yang Sudah Dijawab", items: answered.map(findingItem) }] : []),
  ].filter((g) => g.items.length || g.key === "kirim");
  // Nothing to send: then the answers are the work.
  if (!todo.length && answer.length) groups.sort((a, b) => Number(b.key === "jawab") - Number(a.key === "jawab"));

  const heading = !documents.length && !findings.length ? "Belum ada dokumen yang diminta"
    : plan.now.length ? (plan.late ? `Kirim ${plan.now.length} dokumen sekarang, batasnya sudah lewat` : `Kirim ${plan.now.length} dokumen${plan.due ? ` sampai ${weekday(plan.due)}, ${formatDay(plan.due)}` : ""}`)
    : answer.length ? `Jawab ${answer.length} temuan` : "Semua sudah Anda kirim";
  const document = documents.find((d) => d.code === open);
  const finding = findings.find((f) => keyOf(f) === open);
  const panel = document ? <DocumentPanel key={document.code} document={document} name={names.get(document.code)!} today={today} text={ws.clientTexts[textKey(library.meta.version, document.code)] ? TEXTS[document.code] : undefined} onClose={close}
      onDone={() => { const at = todo.findIndex((d) => d.code === document.code); const following = todo[at + 1] ?? todo.find((d) => d.code !== document.code); if (following) go({ open: following.code }); else close(); }} />
    : finding ? (
      <>
        <PanelHead id="client-panel" title={titleOf(finding.controlId)} onClose={close} meta={<><span>Temuan</span>{finding.level && <Badge tone={LEVEL_TONE[finding.level]}>{LEVEL_WORD[finding.level]}</Badge>}<Badge tone={FINDING_TONE[finding.status]}>{FINDING_WORD[finding.status]}</Badge></>} />
        <div className="panel-body" key={open}>
          <dl className="criteria"><dt>Kondisi</dt><dd>{finding.condition}</dd><dt>Penyebab</dt><dd>{finding.cause}</dd><dt>Dampak</dt><dd>{finding.impact}</dd><dt>Rekomendasi</dt><dd>{finding.recommendation}</dd></dl>
          {finding.locked ? <p className="box">Tanggapan Anda: {finding.response || "belum ada"}{finding.pic && ` · PIC ${finding.pic}`}{finding.target && ` · target ${formatDate(finding.target)}`}</p> : <AnswerForm finding={finding} />}
        </div>
      </>
    ) : null;

  return (
    <div className="page board-page" data-panel={!!panel || undefined}>
      <div inert={!!panel && !wide}>
        <Header title={heading} subtitle={`Portal Klien · ${audit.profile.nama ?? ""}`}>
          {documents.length > 0 && <div className="overview small" role="group" aria-label="Kemajuan"><span>{plan.accepted.length} dari {documents.length} diterima</span><Bar approved={plan.accepted.length} finished={plan.accepted.length + plan.checking.length} total={documents.length} /></div>}
        </Header>
        <main>
          {plan.now.length > 0 && answer.length > 0 && <p className="muted small">Setelah itu, jawab {answer.length} temuan.</p>}
          <WorkView mode="tabel" groups={groups} open={open} onOpen={(key) => go({ open: key })} />
        </main>
      </div>
      {panel && <SidePanel labelledBy="client-panel" subject={open!} onClose={close}>{panel}</SidePanel>}
    </div>
  );
}

function DocumentPanel({ document: d, name, today, text, onClose, onDone }: { document: ClientDocument; name: string; today: string; text?: { why: string; contains: string; example: string }; onClose: () => void; onDone: () => void }) {
  const [link, setLink] = useState("");
  const [absent, setAbsent] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mustSend = d.status === "Belum dikirim" || d.status === "Perlu diperbaiki";
  const late = mustSend && !!d.due && d.due < today;
  const submit = async () => {
    const message = await send({ type: "clientEvidence", auditId: d.auditId, code: d.code, link, ...(absent !== null && { absent }) });
    setError(message);
    if (!message) onDone();
  };
  return (
    <>
      <PanelHead id="client-panel" title={name} onClose={onClose} meta={<><Badge tone={CLIENT_TONE[d.status]}>{d.status}</Badge>{d.due && mustSend && <span className={late ? "error" : ""}>{late ? "Lewat batas" : "Batas"} {formatDate(d.due)}</span>}</>} />
      <div className="panel-body">
        {d.fix && <p className="alert danger"><b>Perbaiki:</b> {d.fix}</p>}
        {text ? <div><p><b>Isi yang dicari:</b> {text.contains}</p><details className="small"><summary>Mengapa diminta?</summary><p>{text.why}</p><p>Contoh: {text.example}.</p></details></div>
          : d.status !== "Diterima" && <p className="muted">Penjelasan belum tersedia. Tanya konsultan Anda jika ragu.</p>}
        {d.absent && <p>Anda menyatakan dokumen ini tidak ada: {d.absent}</p>}
        {!mustSend && !changing ? (
          <p className="row">
            {d.link && <a className="link" href={d.link} target="_blank" rel="noopener noreferrer">{d.absent ? "Buka Surat" : "Buka File"}</a>}
            {d.status === "Sedang dicek" && <button type="button" className="link quiet" onClick={() => setChanging(true)}>Ganti Tautan</button>}
          </p>
        ) : (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            {absent !== null && <label className="field"><span>Mengapa dokumen ini tidak ada?</span><textarea rows={2} value={absent} onChange={(e) => setAbsent(e.target.value)} /></label>}
            <label className="field"><span>{absent === null ? "Tautan file" : "Tautan surat pernyataan yang sudah ditandatangani"}</span>
              <input type="text" inputMode="url" value={link} placeholder={LINK_HINT} aria-invalid={error ? true : undefined} onChange={(e) => { setLink(e.target.value); setError(null); }} />
              <span className="muted small">Pastikan konsultan bisa membukanya.</span>
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button className="btn primary">Kirim</button>
              <button type="button" className="link quiet" onClick={() => { setAbsent(absent === null ? "" : null); setError(null); }}>{absent === null ? "Dokumen Tidak Ada" : "Batal"}</button>
              {changing && absent === null && <button type="button" className="link quiet" onClick={() => setChanging(false)}>Batal</button>}
            </div>
          </form>
        )}
      </div>
    </>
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
      <label className="field"><span>Apa tanggapan Anda?</span><textarea rows={3} value={form.response} onChange={(e) => set({ response: e.target.value })} /></label>
      <div className="two">
        <label className="field"><span>Siapa yang memperbaiki?</span><input value={form.pic} onChange={(e) => set({ pic: e.target.value })} /></label>
        <label className="field"><span>Kapan selesai?</span><input type="date" value={form.target} onChange={(e) => set({ target: e.target.value })} /></label>
      </div>
      <div className="row"><button className="btn small">{f.response ? "Perbarui Tanggapan" : "Kirim Tanggapan"}</button>{status && <span className={status.error ? "error" : "muted small"} role={status.error ? "alert" : "status"}>{status.text}</span>}</div>
    </form>
  );
}
