"use client";
import Link from "next/link";
import { useState } from "react";
import {
  addDays, can, evidenceOf, findingStep, isFinished, isObsolete, isSah, jakartaDate, nextControl, profileProblems, requestedEvidence, type ControlView, type Role, type StatusGroup,
} from "@/audit-engine";
import { ControlPanel } from "./control-panel";
import { TEAM } from "./demo";
import { FindingDialog, FindingRow } from "./finding-panel";
import { EvidenceRow } from "./evidence-row";
import { downloadChecklist } from "./export";
import { AutoField, Badge, Bar, Dialog, Notice } from "./parts";
import { ProfileForm } from "./profile-form";
import { Header } from "./shell";
import { dispatch, useAudit, useMedia, usePref, useRole, useWorkspace, type AuditData } from "./store";
import { formatDate, STATUS_MARK, STATUS_TONE, VERDICT_TONE } from "./words";

const FILTERS: StatusGroup[] = ["Belum mulai", "Sedang dikerjakan", "Dikembalikan", "Menunggu Lead", "Lengkap"];
const LABELS = ["Wajib", "Bersyarat", "Praktik baik", "Pasal belum dicek"];
type Grouping = "sesi" | "aturan" | "status";

const counts = (views: ControlView[]) => ({
  approved: views.filter((v) => v.group === "Lengkap").length, finished: views.filter((v) => isFinished(v.group)).length, total: views.length,
});

export function AuditPage({ id }: { id: string }) {
  const { status, data } = useAudit(id);
  return data ? <Checklist data={data} /> : <Notice status={status === "ready" ? "missing" : status} />;
}

function Checklist({ data }: { data: AuditData }) {
  const { audit, library, ctx } = data;
  const [role] = useRole();
  const [density, setDensity] = usePref("tampilan", ["nyaman", "ringkas"] as const);
  const wide = useMedia("(min-width: 901px)");
  const compact = density === "ringkas" && wide;
  const { ws } = useWorkspace();

  const [tab, setTab] = useState<"kontrol" | "bukti" | "temuan">("kontrol");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusGroup | "junior" | "">("");
  const [label, setLabel] = useState("");
  const [grouping, setGrouping] = useState<Grouping>("sesi");
  const [closed, setClosed] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [findingId, setFindingId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [hideVerdict, setHideVerdict] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const { views } = data;
  const suggestion = nextControl(views, role);
  const problem = profileProblems(library, audit)[0];
  const names = new Map(library.evidence.map((e) => [e.code, e.name]));

  const q = query.trim().toLowerCase();
  const shown = views.filter(({ control: c, group, work }) =>
    (!filter || (filter === "junior" ? !!work.handover : group === filter)) && (!label || c.label === label) &&
    (!q || [c.id, c.title, c.legal_basis, ...c.evidence.map((e) => names.get(e))].join(" ").toLowerCase().includes(q)));
  const groupOf = (v: ControlView) =>
    grouping === "sesi" ? library.sessions.find((s) => s.id === v.control.session)!.name
    : grouping === "status" ? v.group
    : v.control.legal_basis.split(/ Pasal| butir|;/)[0];
  const groups = new Map<string, ControlView[]>();
  for (const v of shown) groups.set(groupOf(v), [...(groups.get(groupOf(v)) ?? []), v]);
  const order = [...groups.values()].flat();

  const codes = requestedEvidence(data.views.map((v) => v.control));
  const accepted = codes.filter((c) => isSah(evidenceOf(ctx.evidence, c))).length;
  const all = counts(views);
  const linked = Object.values(ws.audits).filter((a) => a.engagementId === audit.engagementId && a.id !== audit.id);

  // The compact view always shows a control beside the list.
  const current = views.find((v) => v.control.id === openId) ?? (compact ? (views.find((v) => v.control.id === suggestion?.id) ?? views[0]) : undefined);
  const step = (direction: 1 | -1) => {
    const list = order.length ? order : views;
    const at = list.findIndex((v) => v.control.id === current?.control.id);
    const target = list[Math.min(list.length - 1, Math.max(0, at + direction))];
    if (target) setOpenId(target.control.id);
  };
  const done = () => {
    const list = order.some((v) => v.control.id === current?.control.id) ? order : views;
    const at = list.findIndex((v) => v.control.id === current?.control.id);
    const open = (v: ControlView) => v.control.id !== current?.control.id && (role === "Lead" ? v.group === "Menunggu Lead" : !isFinished(v.group) && !v.work.later && (role === "Junior" || !v.work.handover));
    setOpenId([...list.slice(at + 1), ...list.slice(0, Math.max(0, at))].find(open)?.control.id ?? null);
  };
  const jump = (name: string) => {
    setTab("kontrol"); setGrouping("sesi"); setFilter(""); setLabel(""); setQuery("");
    setClosed((c) => c.filter((x) => x !== name));
    requestAnimationFrame(() => document.getElementById(`grup-${name}`)?.scrollIntoView());
  };

  const panel = current && <ControlPanel data={data} view={current} role={role} hideVerdict={hideVerdict} onStep={step} onDone={done} onFinding={() => setFindingId(current.control.id)} onClose={compact ? undefined : () => setOpenId(null)} />;
  const exportButton = data.views.length > 0 && (
    <button type="button" className="pill" disabled={exporting} title="Unduh daftar periksa, detail, dan status. File internal, jangan dikirim ke klien."
      onClick={() => { setExporting(true); void downloadChecklist(data, TEAM[role]).then((m) => { setExportError(m); setExporting(false); }); }}>{exporting ? "Menyiapkan…" : "Ekspor Excel"}</button>
  );
  const findings = views.filter((v) => audit.findings[v.control.id]);
  const waiting = data.views.filter((v) => v.group === "Menunggu Lead").length + findings.filter((v) => findingStep(audit.findings[v.control.id]) === "Menunggu Lead").length;
  const tester = can(role, "setWork");
  const finding = views.find((v) => v.control.id === findingId);

  return (
    <div className={compact ? "page compact" : "page"}>
      <Header title={audit.profile.nama || "Audit Baru"} subtitle={[audit.profile.jenis, audit.profile.peran].filter(Boolean).join(" · ")} data={data}>
        {compact && <span className="small"><b>{all.finished} dari {all.total} selesai</b> <span className="muted">· {all.approved} disetujui Lead · bukti {accepted} dari {codes.length}</span></span>}
        {wide && (
          <span className="switch" role="group" aria-label="Tampilan">
            <button type="button" aria-pressed={density === "nyaman"} onClick={() => setDensity("nyaman")}>Nyaman</button>
            <button type="button" aria-pressed={density === "ringkas"} onClick={() => setDensity("ringkas")}>Ringkas</button>
          </span>
        )}
        <button type="button" className="pill" onClick={() => setProfileOpen(true)}>Profil Audit</button>
        <button type="button" className="pill" aria-pressed={hideVerdict} onClick={() => setHideVerdict(!hideVerdict)}>Sembunyikan Putusan</button>
        {(compact || !wide) && exportButton}
        {role === "Lead" && <Link className="pill" href={`/audit/lead?id=${audit.id}`}>Antrean Lead ({waiting})</Link>}
        <Link className="pill" href={`/audit/rilis?id=${audit.id}`}>QA dan Rilis</Link>
        {linked.map((a) => <Link key={a.id} className="pill" href={`/audit?id=${a.id}`}>Audit {a.profile.peran || "peran lain"}</Link>)}
      </Header>

      <main>
        {exportError && <p className="error" role="alert">{exportError}</p>}
        {audit.release.issued && <p className="alert info"><b>Laporan sudah terbit.</b> Isi audit terkunci. Tindak lanjut temuan masih bisa dicatat.</p>}
        {problem && (
          <div className={`alert row ${problem.stop ? "danger" : "warning"}`}>
            <span className="grow"><b>Pengujian terkunci.</b> {problem.message}</span>
            <button type="button" className="btn small" onClick={() => setProfileOpen(true)}>Buka Profil</button>
          </div>
        )}

        {!compact && (
          <section className="card pad overview" aria-label="Kemajuan">
            <div className="grow">
              <h2>{all.finished} dari {all.total} kontrol selesai</h2>
              <p className="muted">{all.approved} disetujui Lead, {all.finished - all.approved} menunggu Lead · Bukti {accepted} dari {codes.length} diterima</p>
              <Bar {...all} />
            </div>
            {!problem && tester && !audit.release.issued && (
              <div className="next">
                {suggestion ? <><button type="button" className="btn primary" onClick={() => setOpenId(suggestion.id)}>Lanjutkan {suggestion.id}</button><p className="muted small">{suggestion.reason}</p></>
                  : <p className="muted">{all.total && all.approved === all.total ? "Semua kontrol disetujui. Lanjutkan ke Temuan, lalu QA dan Rilis." : all.total ? "Semua kontrol sudah dikirim. Menunggu Lead." : "Isi profil untuk melihat kontrol."}</p>}
              </div>
            )}
          </section>
        )}

        <div className={compact ? "tiles" : "sessions"}>
          {library.sessions.map((s) => {
            const list = views.filter((v) => v.control.session === s.id);
            const c = counts(list);
            return compact ? (
              <section key={s.id} aria-label={s.name}>
                <b>{s.name}</b> <span className="muted">{c.finished} dari {c.total}</span>
                <div>
                  {list.map((v) => (
                    <button key={v.control.id} type="button" className={STATUS_TONE[v.group]} aria-current={v.control.id === current?.control.id || undefined}
                      title={`${v.control.title} (${v.group})`} aria-label={`${v.control.id}, ${v.group}`} onClick={() => setOpenId(v.control.id)}>{v.control.id}{STATUS_MARK[v.group]}</button>
                  ))}
                </div>
              </section>
            ) : (
              <button key={s.id} type="button" className="card" onClick={() => jump(s.name)} disabled={!c.total}>
                <b>{s.name}</b><span className="muted small">{c.total ? `${c.finished} dari ${c.total}` : "Tidak ada kontrol di sesi ini"}</span><Bar {...c} />
              </button>
            );
          })}
        </div>

        <div className="split">
          <div className="list-side">
            <div className="tools" role="search">
              <button type="button" className="pill" aria-pressed={tab === "kontrol"} onClick={() => setTab("kontrol")}>Kontrol</button>
              <button type="button" className="pill" aria-pressed={tab === "bukti"} onClick={() => setTab("bukti")}>Bukti</button>
              <button type="button" className="pill" aria-pressed={tab === "temuan"} onClick={() => setTab("temuan")}>Temuan ({findings.length})</button>
              <input type="search" placeholder={{ kontrol: "Cari pasal atau kontrol", bukti: "Cari dokumen", temuan: "Cari temuan" }[tab]} aria-label="Cari" value={query} onChange={(e) => setQuery(e.target.value)} />
              {tab === "kontrol" && (
                <>
                  <select aria-label="Kelompokkan" value={grouping} onChange={(e) => setGrouping(e.target.value as Grouping)}>
                    <option value="sesi">Per sesi</option><option value="aturan">Per aturan</option><option value="status">Per status</option>
                  </select>
                  <select aria-label="Status" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
                    <option value="">Semua status ({views.length})</option>
                    {FILTERS.map((f) => <option key={f} value={f}>{f} ({views.filter((v) => v.group === f).length})</option>)}
                    <option value="junior">Tugas junior ({views.filter((v) => v.work.handover).length})</option>
                  </select>
                  <select aria-label="Label" value={label} onChange={(e) => setLabel(e.target.value)}>
                    <option value="">Semua label</option>{LABELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </>
              )}
              {wide && !compact && exportButton}
            </div>
            <div className="list">
              {tab === "bukti" ? <EvidenceList data={data} codes={codes} query={q} role={role} locked={!!problem || !!audit.release.issued} onOpen={setOpenId} />
                : tab === "temuan" ? <FindingList data={data} views={findings} query={q} onOpen={setFindingId} />
                : [...groups].map(([name, list]) => {
                  const isClosed = closed.includes(name) && !q && !filter && !label;
                  return (
                    <section className="card group" key={name} id={`grup-${name}`}>
                      <h2><button type="button" aria-expanded={!isClosed} onClick={() => setClosed(isClosed ? closed.filter((x) => x !== name) : [...closed, name])}>
                        <span>{name}</span><span className="muted normal">{counts(list).finished} dari {list.length} selesai</span><span className="muted normal end">{isClosed ? "Buka ▾" : "Tutup ▴"}</span>
                      </button></h2>
                      {!isClosed && list.map((v) => <Row key={v.control.id} view={v} selected={compact && v.control.id === current?.control.id} hideVerdict={hideVerdict} onOpen={() => setOpenId(v.control.id)} />)}
                    </section>
                  );
                })}
              {tab === "kontrol" && !order.length && <p className="card pad muted">{views.length ? "Tidak ada kontrol yang cocok." : "Belum ada kontrol."}</p>}
            </div>
          </div>
          {compact && <aside className="card side" aria-label="Detail kontrol">{panel}</aside>}
        </div>
      </main>

      {!compact && panel && <Dialog labelledBy="panel-title" onClose={() => setOpenId(null)}>{panel}</Dialog>}
      {finding && <FindingDialog data={data} view={finding} role={role} onClose={() => setFindingId(null)} onControl={() => { setFindingId(null); setOpenId(finding.control.id); }} />}
      {profileOpen && (
        <Dialog labelledBy="profile-title" onClose={() => setProfileOpen(false)}>
          <div className="panel-head row nowrap"><h2 className="grow" id="profile-title">Profil Audit</h2><button type="button" className="icon" aria-label="Tutup" onClick={() => setProfileOpen(false)}>✕</button></div>
          <div className="panel-body canvas"><ProfileForm data={data} role={role} /></div>
        </Dialog>
      )}
    </div>
  );
}

function Row({ view: { control, group, work, sahCount }, selected, hideVerdict, onOpen }: { view: ControlView; selected: boolean; hideVerdict: boolean; onOpen: () => void }) {
  return (
    <button type="button" className="item" aria-current={selected || undefined} title={`${control.title} (${control.legal_basis})`} onClick={onOpen}>
      <span className="muted">{control.id}</span>
      <span className="item-text"><b>{control.title}</b><span className="muted small">{control.legal_basis}</span></span>
      <span className="muted small wide-only">Bukti {sahCount}/{control.evidence.length}</span>
      <span className="wide-only">{!hideVerdict && work.verdict && <Badge tone={VERDICT_TONE[work.verdict]}>{work.verdict}</Badge>}</span>
      <span><Badge tone={STATUS_TONE[group]}>{group}</Badge>{work.later && <span className="muted small"> Nanti</span>}{work.handover && <span className="muted small"> Junior</span>}</span>
    </button>
  );
}

function FindingList({ data: { audit }, views, query, onOpen }: { data: AuditData; views: ControlView[]; query: string; onOpen: (id: string) => void }) {
  const shown = views.filter(({ control: c }) => !query || `${c.id} ${c.title} ${audit.findings[c.id].condition} ${audit.findings[c.id].pic}`.toLowerCase().includes(query));
  const released = views.filter((v) => audit.findings[v.control.id].released).length;
  const closed = views.filter((v) => audit.findings[v.control.id].status === "Closed terverifikasi").length;
  return (
    <section className="card group">
      <div className="pad">
        <h2>Daftar Temuan</h2>
        <p className="muted">{views.length ? `${views.length} temuan · ${released} dirilis ke klien · ${closed} ditutup. Draf dibuat otomatis dari kontrol yang gagal.` : "Belum ada temuan. Putusan Memenuhi sebagian atau Tidak memenuhi membuat draf temuan otomatis."}</p>
      </div>
      {shown.map((v) => <FindingRow key={v.control.id} view={v} finding={audit.findings[v.control.id]} obsolete={isObsolete(audit, v.control.id)} onOpen={() => onOpen(v.control.id)} />)}
      {views.length > 0 && !shown.length && <p className="pad muted">Tidak ada temuan yang cocok.</p>}
    </section>
  );
}

function EvidenceList({ data, codes, query, role, locked, onOpen }: { data: AuditData; codes: string[]; query: string; role: Role; locked: boolean; onOpen: (id: string) => void }) {
  const { audit, library, ctx, views } = data;
  const [due, setDue] = useState(() => addDays(jakartaDate(new Date()), 7));
  const [message, setMessage] = useState("");
  const names = new Map(library.evidence.map((e) => [e.code, e.name]));
  const shown = codes.filter((c) => !query || `${c} ${names.get(c)}`.toLowerCase().includes(query));
  const waiting = codes.filter((c) => !evidenceOf(ctx.evidence, c).requested).length;
  const editor = can(role, "setEvidence");

  const request = async () => setMessage((await dispatch(role, { type: "requestEvidence", auditId: audit.id, due })) ?? "Permintaan dicatat. Salin daftarnya untuk dikirim ke klien.");
  const copy = async () => {
    const text = codes.filter((c) => !isSah(evidenceOf(ctx.evidence, c))).map((c, i) => {
      const e = evidenceOf(ctx.evidence, c);
      return `${i + 1}. ${names.get(c)}${e.due ? ` (batas ${formatDate(e.due)})` : ""}`;
    }).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Daftar disalin.");
    } catch {
      setMessage("Browser tidak mengizinkan penyalinan.");
    }
  };

  return (
    <section className="card group">
      <div className="pad">
        <h2>Daftar Bukti</h2>
        <p className="muted">{codes.length} dokumen. Setiap dokumen diminta satu kali, walau dipakai banyak kontrol.</p>
        {editor && (
          <div className="row">
            {waiting > 0 && (
              <>
                <label className="field inline"><span>Batas</span><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></label>
                <button type="button" className="btn small" disabled={locked} onClick={() => void request()}>Catat {waiting} Permintaan</button>
              </>
            )}
            <button type="button" className="btn small" onClick={() => void copy()}>Salin Daftar untuk Klien</button>
            <span className="muted small" role="status">{message || (locked ? "Permintaan terkunci sampai Lead menyetujui lingkup. Batas waktu sudah bisa disiapkan." : "Belum ada email otomatis.")}</span>
          </div>
        )}
      </div>
      {shown.map((code) => {
        const record = evidenceOf(ctx.evidence, code);
        const users = views.filter((v) => v.control.evidence.includes(code));
        const editable = !locked && editor;
        return (
          <div className="document" key={code}>
            <EvidenceRow data={data} code={code} role={role} editable={editable} />
            <div className="row tight small">
              {editor && <AutoField className="inline" label="Batas" type="date" value={record.due} save={(value) => dispatch(role, { type: "setEvidence", auditId: audit.id, code, patch: { due: value } })} />}
              <span className="muted">Dipakai di</span>
              {users.map((v) => <button key={v.control.id} type="button" className="link" title={v.control.title} onClick={() => onOpen(v.control.id)}>{v.control.id}</button>)}
            </div>
          </div>
        );
      })}
      {!shown.length && <p className="pad muted">Tidak ada dokumen yang cocok.</p>}
    </section>
  );
}
