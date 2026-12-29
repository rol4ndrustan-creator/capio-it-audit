"use client";
import { useState } from "react";
import { reportCanIssue } from "@/audit-engine";
import { download } from "./download";
import { Badge, Dialog } from "./parts";
import { packName, placeholders, reportPack } from "./report-pack";
import type { AuditData } from "./store";

/** Download of the audit as one file for an AI. The same content on the checklist (pop-up) and on the release page. */
export function ReportPack({ data }: { data: AuditData }) {
  const { audit, ctx } = data;
  const [saved, setSaved] = useState(false);
  const issued = !!audit.release.issued;
  const reasons = issued ? [] : reportCanIssue(ctx, audit).reasons;
  const save = () => {
    const at = new Date().toISOString();
    download(new Blob([reportPack(data, at)], { type: "text/markdown;charset=utf-8" }), packName(at));
    setSaved(true);
  };
  return (
    <div className="stack">
      <p>Satu file berisi petunjuk untuk AI, susunan laporan sesuai template Capio, dan semua hasil audit ini. Lampirkan ke AI bersama template laporan Capio (BI-02), lalu tulis: <b>Buat laporan sesuai file ini.</b></p>
      <p className="row tight"><Badge tone={issued ? "success" : "warning"}>{issued ? "Hasil audit final" : "Hasil audit belum final"}</Badge><span className="muted small">{issued ? "Naskah dari AI tetap bertanda draf sampai Lead memeriksanya." : `Yang belum selesai: ${reasons.join(". ")}.`}</span></p>
      <div className="alert warning">
        <p><b>Sebelum mengirim ke AI</b></p>
        <ul>
          <li>Bab II, lampiran D sampai G, dan sertifikasi tim tidak ada di aplikasi. Lengkapi sendiri setelah laporan jadi.</li>
          <li>Pakai hanya AI yang diizinkan Capio dan klien.</li>
          <li>Nama klien, nama orang, nomor izin, email, dan tautan diganti kode. Nama yang ditulis sebagian atau disingkat bisa lolos, jadi baca dulu filenya.</li>
          <li>Hasil AI tetap draf. Lead mencocokkan isi, pasal, dan format dengan permintaan regulator.</li>
        </ul>
      </div>
      <div className="row"><button type="button" className="btn primary" onClick={save}>Unduh Bahan Laporan</button><span className="muted small" role="status">{saved ? "File dibuat. Cek folder unduhan Anda." : "Format .md, bisa dibaca AI mana pun."}</span></div>
      <details>
        <summary>Arti Kode di Laporan</summary>
        <p className="muted small">Daftar ini tidak ikut di dalam file. Pakai untuk mengembalikan nama setelah laporan jadi.</p>
        <ul className="plain">{placeholders(data).map((p) => <li key={p.code}>{p.code}: {p.value}</li>)}</ul>
      </details>
    </div>
  );
}

export function ReportPackDialog({ data, onClose }: { data: AuditData; onClose: () => void }) {
  return (
    <Dialog labelledBy="pack-title" onClose={onClose}>
      <div className="panel-head row nowrap"><h2 className="grow" id="pack-title">Bahan Laporan untuk AI</h2><button type="button" className="icon" aria-label="Tutup" onClick={onClose}>✕</button></div>
      <div className="panel-body"><ReportPack data={data} /></div>
    </Dialog>
  );
}
