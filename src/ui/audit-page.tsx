"use client";
import Link from "next/link";
import { useState } from "react";
import {
  addDays, can, controlPlan, documentPlan, evidenceOf, findingPlan, isSah, jakartaDate, leadQueue, profileProblems, requestedEvidence, unrequestedBySession,
  type Column, type ControlState, type Role,
} from "@/audit-engine";
import { ControlPanel } from "./control-panel";
import { TEAM } from "./demo";
import { EvidenceRow } from "./evidence-row";
import { downloadChecklist } from "./export";
import { FindingPanel } from "./finding-panel";
import { AutoField, Bar, Dialog, Menu, Notice, PanelHead, SidePanel } from "./parts";
import { usePlace } from "./place";
import { ProfileForm } from "./profile-form";
import { ReportPackDialog } from "./report-pack-panel";
import { Header } from "./shell";
import { NextStepButton, StageNav, type Tab } from "./stages";
import { dispatch, useAudit, usePref, useRole, useWorkspace, type AuditData } from "./store";
import { CONTROL_TONE, DOCUMENT_TONE, FINDING_STATE_TONE, formatDate, formatDay, LEVEL_WORD } from "./words";
import { WorkView, type Item, type ItemGroup } from "./work-view";

const LABELS = ["Wajib", "Bersyarat", "Praktik baik", "Pasal belum dicek"];
const SEARCH = { kontrol: "Cari kontrol atau pasal", bukti: "Cari dokumen", temuan: "Cari temuan" };

/** Column names per person: the first one always holds their own work. */
const COLUMNS = (role: Role): [Column, string][] =>
  role === "Lead" ? [["todo", "Perlu Anda Tinjau"], ["waiting", "Masih Dikerjakan Tim"], ["done", "Selesai"]]
  : role === "Konsultan" || role === "Junior" ? [["todo", "Kerjakan"], ["waiting", "Menunggu"], ["done", "Selesai"]]
  : [["todo", "Dikerjakan Tim"], ["waiting", "Menunggu"], ["done", "Selesai"]];

export function AuditPage({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  return data ? <Checklist data={data} /> : <Notice status={status === "ready" ? "missing" : status} />;
}

function Checklist({ data }: { data: AuditData }) {
  const { audit, library, ctx, views } = data;
  const [role] = useRole();
  const { ws } = useWorkspace();
  const place = usePlace();
  const [mode, setMode] = usePref("tampilan", ["tabel", "papan"] as const);
  const [length, setLength] = usePref("daftar", ["ringkas", "semua"] as const);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<ControlState | "junior" | "">("");
  const [session, setSession] = useState("");
  const [label, setLabel] = useState("");
  const [hideVerdict, setHideVerdict] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [packOpen, setPackOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const tab: Tab = place.tab === "bukti" || place.tab === "temuan" ? place.tab : "kontrol";
  const { open } = place;
  const control = tab === "kontrol" ? views.find((v) => v.control.id === open) : undefined;
  const finding = tab === "temuan" ? views.find((v) => v.control.id === open && audit.findings[open]) : undefined;
  const document = tab === "bukti" && open && views.some((v) => v.control.evidence.includes(open)) ? open : undefined;
  const openControl = (id: string) => place.go({ tab: null, open: id });
  const openFinding = (id: string) => place.go({ tab: "temuan", open: id });

  const problem = profileProblems(library, audit)[0];
  const locked = !!problem || !!audit.release.issued;
  const names = new Map(library.evidence.map((e) => [e.code, e.name]));
  const codes = requestedEvidence(views.map((v) => v.control));
  const plan = controlPlan(views, role, { highRisk: audit.highRisk, evidence: ctx.evidence });
  const today = jakartaDate(new Date());

  const q = query.trim().toLowerCase();
  const has = (...texts: string[]) => !q || texts.join(" ").toLowerCase().includes(q);
  const filtered = tab === "kontrol" && !!(state || session || label);
  const group = (items: (Item & { column: Column })[], empty: ItemGroup["empty"]): ItemGroup[] =>
    COLUMNS(role).map(([key, title]) => ({ key, title, items: items.filter((i) => i.column === key), empty: key === "todo" && !q && !filtered ? empty : undefined }));

  const shown = plan.filter(({ view: { control: c, work }, state: s }) =>
    (!state || (state === "junior" ? !!work.handover : s === state)) && (!session || c.session === Number(session)) && (!label || c.label === label) &&
    has(c.id, c.title, c.legal_basis, ...c.evidence.map((e) => names.get(e)!)));
  const unrequested = codes.some((c) => !evidenceOf(ctx.evidence, c).requested);
  const groups =
    tab === "bukti" ? group(documentPlan(codes, ctx.evidence, today).filter((d) => has(d.code, names.get(d.code)!)).map((d) => ({
      key: d.code, id: d.code, title: names.get(d.code)!, column: d.column, tone: DOCUMENT_TONE[d.state], word: d.due ? `${d.state}, ${formatDay(d.due)}` : d.state,
    })), "Tidak ada dokumen yang perlu dicek.")
    : tab === "temuan" ? group(findingPlan(audit, views, role).filter(({ view: { control: c } }) => has(c.id, c.title, audit.findings[c.id].condition, audit.findings[c.id].pic)).map((f) => ({
      key: f.view.control.id, id: f.view.control.id, title: f.view.control.title, column: f.column, tone: FINDING_STATE_TONE[f.state], word: f.state, note: f.level ? LEVEL_WORD[f.level] : "",
    })), "Tidak ada temuan yang perlu Anda kerjakan.")
    : group(shown.map(({ view: { control: c, work }, column, state: s, due }) => ({
      key: c.id, id: c.id, title: c.title, hint: c.legal_basis, column, tone: CONTROL_TONE[s], word: due && s === "Menunggu klien" ? `${s}, ${formatDay(due)}` : s,
      note: work.verdict && !hideVerdict ? work.verdict : audit.highRisk[c.id] ? "Risiko tinggi" : "",
    })), role === "Konsultan" || role === "Junior"
      ? <>Belum ada yang bisa dicek. {unrequested && <button type="button" className="link" onClick={() => place.go({ tab: "bukti", open: null })}>Minta Dokumen ke Klien</button>}</>
      : "Tidak ada yang perlu ditinjau.");
  const found = groups.some((g) => g.items.length);

  const approved = views.filter((v) => v.group === "Lengkap").length;
  const withLead = views.filter((v) => v.group === "Menunggu Lead").length;
  const linked = Object.values(ws.audits).filter((a) => a.engagementId === audit.engagementId && a.id !== audit.id);
  const active = [state, session, label, hideVerdict].filter(Boolean).length;
  const waiting = leadQueue(audit, views).total;

  const step = (direction: 1 | -1) => {
    const at = shown.findIndex((c) => c.view.control.id === open);
    const target = shown[Math.min(shown.length - 1, Math.max(0, at + direction))];
    if (target) openControl(target.view.control.id);
  };
  // The plan still shows the control where it was, so the next one is the next line of the same column.
  const done = () => {
    const mine = shown.filter((c) => c.column === "todo" && c.state !== "Nanti");
    const at = mine.findIndex((c) => c.view.control.id === open);
    const next = mine[at + 1] ?? mine.find((c) => c.view.control.id !== open);
    if (next) openControl(next.view.control.id);
    else place.close();
  };
  const panel =
    control ? <ControlPanel data={data} view={control} role={role} hideVerdict={hideVerdict} onStep={step} onDone={done} onClose={place.close} onFinding={() => openFinding(control.control.id)} />
    : finding ? <FindingPanel key={open} data={data} view={finding} finding={audit.findings[finding.control.id]} role={role} onClose={place.close} onControl={() => openControl(finding.control.id)} onNext={openFinding} />
    : document ? <DocumentPanel key={document} data={data} code={document} role={role} locked={locked} onClose={place.close} onControl={openControl} />
    : null;

  return (
    <div className="page board-page" data-panel={!!panel || undefined}>
      {/* On a phone the panel covers the list, so the list must not take the focus. */}
      <div inert={!!panel && !place.wide}>
        <Header title={audit.profile.nama || "Audit Baru"} subtitle={[audit.profile.jenis, audit.profile.peran].filter(Boolean).join(" · ")} data={data}>
          {views.length > 0 && <div className="overview small" role="group" aria-label="Kemajuan"><span><b>{approved} dari {views.length} disetujui</b>{withLead > 0 && <span className="muted">, {withLead} menunggu Lead</span>}</span><Bar approved={approved} finished={approved + withLead} total={views.length} /></div>}
          {role === "Lead" && <Link className="pill" href={`/audit/lead?id=${audit.id}`}>Antrean Lead ({waiting})</Link>}
          {linked.map((a) => <Link key={a.id} className="pill" href={`/audit?id=${a.id}`}>Audit {a.profile.peran || "peran lain"}</Link>)}
        </Header>
        <main>
          <StageNav data={data} tab={tab} onTab={(t) => { place.go({ tab: t === "kontrol" ? null : t, open: null }); setQuery(""); }} onProfile={() => setProfileOpen(true)} />
          {exportError && <p className="error" role="alert">{exportError}</p>}
          {audit.release.issued && <p className="alert info"><b>Laporan sudah terbit.</b> Isi audit terkunci. Tindak lanjut temuan masih bisa dicatat.</p>}
          {problem && (
            <div className={`alert row ${problem.stop ? "danger" : "warning"}`}>
              <span className="grow"><b>Pengujian terkunci.</b> {problem.message}</span>
              <button type="button" className="btn small" onClick={() => setProfileOpen(true)}>Buka Profil</button>
            </div>
          )}

          <div className="tools">
            {!problem && <NextStepButton data={data} role={role} onControl={openControl} onFinding={openFinding} />}
            <div className="row tight end" role="search">
              <span className="switch" role="group" aria-label="Tampilan">
                <button type="button" aria-pressed={mode === "tabel"} onClick={() => setMode("tabel")}>Tabel</button>
                <button type="button" aria-pressed={mode === "papan"} onClick={() => setMode("papan")}>Papan</button>
              </span>
              <input type="search" placeholder={SEARCH[tab]} aria-label="Cari" value={query} onChange={(e) => setQuery(e.target.value)} />
              {tab === "kontrol" && (
                <Menu label={active ? `Filter (${active})` : "Filter"} active={active > 0}>
                  <select aria-label="Status" value={state} onChange={(e) => setState(e.target.value as typeof state)}>
                    <option value="">Semua status ({views.length})</option>
                    {[...new Set(plan.map((c) => c.state))].map((s) => <option key={s} value={s}>{s} ({plan.filter((c) => c.state === s).length})</option>)}
                    <option value="junior">Tugas junior ({views.filter((v) => v.work.handover).length})</option>
                  </select>
                  <select aria-label="Sesi" value={session} onChange={(e) => setSession(e.target.value)}>
                    <option value="">Semua sesi rapat</option>{library.sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select aria-label="Label" value={label} onChange={(e) => setLabel(e.target.value)}>
                    <option value="">Semua label</option>{LABELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <button type="button" className="pill" aria-pressed={hideVerdict} onClick={() => setHideVerdict(!hideVerdict)}>Sembunyikan Putusan</button>
                </Menu>
              )}
              <button type="button" className="pill" onClick={() => setLength(length === "semua" ? "ringkas" : "semua")}>{length === "semua" ? "Ringkas Daftar" : "Buka Semua"}</button>
              {views.length > 0 && (
                <Menu label="Unduh">
                  <button type="button" className="pill" disabled={exporting} title="Unduh daftar periksa, detail, dan status. File internal, jangan dikirim ke klien."
                    onClick={() => { setExporting(true); void downloadChecklist(data, TEAM[role]).then((m) => { setExportError(m); setExporting(false); }); }}>{exporting ? "Menyiapkan…" : "Ekspor Excel"}</button>
                  <button type="button" className="pill" onClick={() => setPackOpen(true)}>Bahan Laporan</button>
                </Menu>
              )}
            </div>
          </div>

          {tab === "bukti" && can(role, "requestEvidence") && <Requests data={data} codes={codes} locked={locked} />}
          {tab === "temuan" && !Object.keys(audit.findings).length ? <p className="empty muted">Belum ada temuan. Putusan Memenuhi sebagian atau Tidak memenuhi membuat draf temuan otomatis.</p>
            : !found && (q || filtered) ? <p className="empty muted">{{ kontrol: "Tidak ada kontrol yang cocok.", bukti: "Tidak ada dokumen yang cocok.", temuan: "Tidak ada temuan yang cocok." }[tab]}</p>
            : !views.length ? <p className="empty muted">Belum ada kontrol. Isi Profil Audit dulu.</p>
            : <WorkView key={`${tab}-${length}-${!!q || filtered}`} mode={mode} groups={groups} open={open} everything={length === "semua" || !!q || filtered} onOpen={(key) => place.go({ open: key })} />}
        </main>
      </div>

      {panel && <SidePanel labelledBy={finding ? "finding-title" : document ? "document-title" : "panel-title"} subject={`${tab}-${open}`} onClose={place.close}>{panel}</SidePanel>}
      {packOpen && <ReportPackDialog data={data} onClose={() => setPackOpen(false)} />}
      {profileOpen && (
        <Dialog labelledBy="profile-title" onClose={() => setProfileOpen(false)}>
          <div className="panel-head row nowrap"><h2 className="grow" id="profile-title">Profil Audit</h2><button type="button" className="link quiet" onClick={() => setProfileOpen(false)}>Tutup</button></div>
          <div className="panel-body"><ProfileForm data={data} role={role} /></div>
        </Dialog>
      )}
    </div>
  );
}

/** Asks for documents one session at a time, each with its own deadline, so the client never gets everything at once. */
function Requests({ data, codes, locked }: { data: AuditData; codes: string[]; locked: boolean }) {
  const { audit, library, ctx, views } = data;
  const [role] = useRole();
  const [due, setDue] = useState(() => addDays(jakartaDate(new Date()), 7));
  const [picked, setPicked] = useState("");
  const [message, setMessage] = useState("");
  const batches = unrequestedBySession(ctx, views);
  const all = batches.flatMap((b) => b.codes);
  const batch = picked === "all" ? all : (batches.find((b) => String(b.session) === picked) ?? batches[0])?.codes ?? [];

  const request = async () => {
    const error = await dispatch(role, { type: "requestEvidence", auditId: audit.id, due, codes: batch });
    setMessage(error ?? `${batch.length} permintaan dicatat, batas ${formatDate(due)}. Salin daftarnya untuk klien.`);
    // The next session usually gets a later date.
    if (!error) { setPicked(""); setDue(addDays(due, 7)); }
  };
  const copy = async () => {
    const open = codes.filter((c) => evidenceOf(ctx.evidence, c).requested && !isSah(evidenceOf(ctx.evidence, c))).sort((a, b) => (evidenceOf(ctx.evidence, a).due || "9").localeCompare(evidenceOf(ctx.evidence, b).due || "9"));
    const text = open.map((c, i) => { const e = evidenceOf(ctx.evidence, c); return `${i + 1}. ${library.evidence.find((x) => x.code === c)!.name}${e.due ? ` (batas ${formatDate(e.due)})` : ""}`; }).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMessage(open.length ? "Daftar disalin." : "Belum ada dokumen yang diminta.");
    } catch {
      setMessage("Browser tidak mengizinkan penyalinan.");
    }
  };

  return (
    <div className="requests row">
      {all.length > 0 && (
        <>
          <label className="field inline"><span>Minta dokumen</span>
            <select value={picked || String(batches[0].session)} onChange={(e) => setPicked(e.target.value)}>
              {batches.map((b) => <option key={b.session} value={b.session}>{library.sessions.find((s) => s.id === b.session)!.name} ({b.codes.length})</option>)}
              <option value="all">Semua ({all.length})</option>
            </select>
          </label>
          <label className="field inline"><span>Batas</span><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></label>
          <button type="button" className="btn small" disabled={locked} onClick={() => void request()}>Catat {batch.length} Permintaan</button>
        </>
      )}
      <button type="button" className="link" onClick={() => void copy()}>Salin Daftar untuk Klien</button>
      <span className="muted small" role="status">{message || (locked && all.length ? "Terkunci sampai Lead menyetujui lingkup." : all.length ? "Aplikasi belum mengirim email. Salin daftarnya, lalu kirim sendiri." : "")}</span>
    </div>
  );
}

function DocumentPanel({ data, code, role, locked, onClose, onControl }: { data: AuditData; code: string; role: Role; locked: boolean; onClose: () => void; onControl: (id: string) => void }) {
  const { audit, library, ctx, views } = data;
  const record = evidenceOf(ctx.evidence, code);
  const editor = can(role, "setEvidence");
  return (
    <>
      <PanelHead id="document-title" title={library.evidence.find((e) => e.code === code)!.name} onClose={onClose} meta={<><span>{code}</span><span>{record.requested ? `Diminta ${formatDate(record.requested.at)}` : "Belum diminta"}</span></>} />
      <div className="panel-body">
        <EvidenceRow data={data} code={code} role={role} editable={editor && !locked} titled={false} />
        {editor && <AutoField label="Batas waktu" type="date" value={record.due} disabled={!!audit.release.issued} save={(value) => dispatch(role, { type: "setEvidence", auditId: audit.id, code, patch: { due: value } })} />}
        <section className="question" aria-labelledby="used"><h3 id="used">Dipakai di</h3>
          <ul className="plain">{views.filter((v) => v.control.evidence.includes(code)).map((v) => <li key={v.control.id}><button type="button" className="link" onClick={() => onControl(v.control.id)}>{v.control.id} {v.control.title}</button></li>)}</ul>
        </section>
      </div>
    </>
  );
}
