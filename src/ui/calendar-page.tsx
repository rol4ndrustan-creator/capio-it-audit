"use client";
import Link from "next/link";
import { useState } from "react";
import { calendarDate, incidentDeadlines, incidentReportVerdict, jakartaDate } from "@/audit-engine";
import { currentLibrary as library } from "@/library";
import { Badge, Notice } from "./parts";
import { Header } from "./shell";
import { dispatch, useRole, useWorkspace } from "./store";
import { formatDate } from "./words";

const TYPES = library.profile_questions.find((q) => q.key === "jenis")!.options!;

export function CalendarPage() {
  const { status, ws } = useWorkspace();
  const [role] = useRole();
  const [year, setYear] = useState(() => Number(jakartaDate(new Date()).slice(0, 4)));
  if (status !== "ready") return <Notice status={status} />;
  if (role === "Klien") return <div className="page narrow"><Header title="Kalender" /><main><p className="card pad">Halaman ini untuk tim audit. <Link className="link" href="/">Kembali ke Daftar Audit</Link></p></main></div>;
  const holidays = Object.keys(ws.holidays);
  const inYear = holidays.filter((d) => d.startsWith(`${year}-`)).sort();
  const today = jakartaDate(new Date());
  const rows = library.calendar.map((item) => ({ item, ...calendarDate(item, year, holidays) })).sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9"));
  return (
    <div className="page narrow">
      <Header title="Kalender dan Insiden" subtitle="Jatuh tempo laporan dan batas waktu insiden"><Link className="pill" href="/">Daftar Audit</Link></Header>
      <main className="stack">
        <Incident holidays={holidays} />
        <section className="card group" aria-labelledby="cal">
          <div className="pad">
            <div className="row"><h2 className="grow" id="cal">Kalender Laporan {year}</h2>
              <button type="button" className="icon" aria-label="Tahun sebelumnya" onClick={() => setYear(year - 1)}>←</button>
              <button type="button" className="icon" aria-label="Tahun berikutnya" onClick={() => setYear(year + 1)}>→</button>
            </div>
            <p className="muted">Tanggal yang jatuh pada akhir pekan atau libur resmi sudah digeser, jika aturannya ada di pustaka.</p>
          </div>
          {!inYear.length && <p className="alert warning inset"><b>Libur resmi {year} belum diisi.</b> Tanggal di bawah hanya memperhitungkan akhir pekan. Admin perlu mengisi libur resmi.</p>}
          {rows.map(({ item, date, unverifiedShift }) => (
            <div className="document" key={item.duty}>
              <div className="row top nowrap"><p className="grow"><b>{item.duty}</b></p><span className="nowrap"><b>{date ? formatDate(date) : "Tanya Lead"}</b></span></div>
              <p className="muted small">{item.applies_to} · {item.basis}</p>
              <p className="row tight">{date && date < today && <Badge tone="neutral">Sudah lewat</Badge>}{unverifiedShift && <Badge tone="warning">Aturan geser libur belum dicek. Tanya Lead</Badge>}</p>
            </div>
          ))}
        </section>
        <Holidays year={year} dates={inYear.map((d) => [d, ws.holidays[d]])} editable={role === "Admin"} />
      </main>
    </div>
  );
}

const showTime = (local: string) => `${formatDate(local.slice(0, 10))}, ${local.slice(11)} WIB`;

function Incident({ holidays }: { holidays: string[] }) {
  const [form, setForm] = useState({ type: "", occurred: "", known: "", reported: "" });
  const field = (key: "occurred" | "known" | "reported", label: string) => (
    <label className="field"><span>{label}</span><input type="datetime-local" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>
  );
  const complete = form.type && form.occurred && form.known;
  const early = complete && form.known < form.occurred;
  const result = complete && !early ? incidentDeadlines(library, form.type, form.occurred, form.known, holidays) : null;
  const verdict = result?.reportBy && form.reported ? incidentReportVerdict(library, form.type, form.occurred, form.known, form.reported, holidays) : null;
  const noHolidays = result?.reportBy && !holidays.some((d) => d.startsWith(result.reportBy!.slice(0, 4)));
  return (
    <section className="card pad stack" aria-labelledby="incident">
      <h2 id="incident">Hitung Batas Waktu Insiden</h2>
      <div className="two">
        <label className="field"><span>Jenis audit</span><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="">Pilih</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        {field("occurred", "Waktu kejadian (WIB)")}{field("known", "Waktu diketahui (WIB)")}{field("reported", "Waktu laporan dikirim (opsional)")}
      </div>
      <div className="stack tight" role="status">
        {early && <p className="error">Waktu diketahui tidak boleh sebelum waktu kejadian.</p>}
        {result?.notifyBy && <p>Beri tahu regulator paling lambat <b>{showTime(result.notifyBy)}</b></p>}
        {result?.reportBy && <p>Kirim laporan paling lambat <b>{formatDate(result.reportBy)}</b> {verdict && <Badge tone={verdict === "Tepat waktu" ? "success" : verdict === "Terlambat" ? "danger" : "warning"}>{verdict}</Badge>}</p>}
        {result?.notes.map((n) => <p key={n} className="alert warning">{n}</p>)}
        {noHolidays && <p className="muted small">Libur resmi tahun itu belum diisi. Batas yang dihitung dalam hari kerja bisa berubah.</p>}
        {!result && !early && <p className="muted">Isi jenis audit, waktu kejadian, dan waktu diketahui.</p>}
      </div>
    </section>
  );
}

function Holidays({ year, dates, editable }: { year: number; dates: [string, string][]; editable: boolean }) {
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const add = async () => {
    if (!name.trim()) return setError("Tulis nama hari liburnya.");
    const message = await dispatch("Admin", { type: "setHoliday", auditId: "", date, name });
    setError(message);
    if (!message) { setDate(""); setName(""); }
  };
  return (
    <section className="card pad stack" aria-labelledby="holidays">
      <h2 id="holidays">Libur Resmi {year}</h2>
      {dates.length ? <ul className="plain">{dates.map(([d, n]) => <li className="row" key={d}><span className="grow">{formatDate(d)}: {n}</span>{editable && <button type="button" className="link" aria-label={`Hapus ${n}`} onClick={() => void dispatch("Admin", { type: "setHoliday", auditId: "", date: d, name: "" }).then(setError)}>Hapus</button>}</li>)}</ul> : <p className="muted">Belum ada libur resmi untuk {year}.</p>}
      {editable ? (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); void add(); }}>
          <p className="muted small">Salin dari pengumuman resmi pemerintah. Tanggal ini menggeser jatuh tempo di semua audit.</p>
          <div className="two">
            <label className="field"><span>Tanggal</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="field"><span>Nama libur</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
          </div>
          <div><button className="btn small">Tambah Libur</button></div>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      ) : <p className="muted small">Libur resmi diisi Admin.</p>}
    </section>
  );
}
