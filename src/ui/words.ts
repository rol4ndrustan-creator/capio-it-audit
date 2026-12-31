import type { ClientStatus, ControlState, DocumentState, EvidenceStatus, FindingState, FindingStatus, FindingStep, Level, Role, StatusGroup, Verdict } from "@/audit-engine";

export type Tone = "neutral" | "info" | "warning" | "danger" | "success" | "violet" | "orange" | "teal";

export const STATUS_TONE: Record<StatusGroup, Tone> = {
  "Belum mulai": "neutral", "Sedang dikerjakan": "info", "Menunggu Lead": "warning", Dikembalikan: "danger", Lengkap: "success", "Di luar lingkup": "neutral",
};
/** The Excel file uses the same words as the table. */
export const STATUS_WORD: Record<StatusGroup, string> = { "Belum mulai": "Belum mulai", "Sedang dikerjakan": "Belum selesai", "Menunggu Lead": "Menunggu Lead", Dikembalikan: "Dikembalikan", Lengkap: "Disetujui", "Di luar lingkup": "Di luar lingkup" };
export const CONTROL_TONE: Record<ControlState, Tone> = {
  Pertanyaan: "warning", "Perlu disetujui": "info", Dikembalikan: "danger", "Tugas Anda": "info", "Belum selesai": "warning", "Siap dicek": "info", Nanti: "neutral",
  "Menunggu klien": "neutral", "Dokumen belum diminta": "neutral", "Menunggu jawaban": "neutral", "Dikerjakan junior": "neutral", "Sedang diuji": "neutral", "Belum diuji": "neutral", "Menunggu Lead": "neutral", Disetujui: "success",
};
export const DOCUMENT_TONE: Record<DocumentState, Tone> = {
  "Klien: tidak ada": "warning", "Perlu dicek": "info", "Belum diminta": "warning", "Perlu diperbaiki": "danger", "Lewat batas": "danger", "Menunggu klien": "neutral", Diterima: "success", "Tidak ada": "success",
};
export const FINDING_STATE_TONE: Record<FindingState, Tone> = {
  "Tidak cocok lagi": "danger", Dikembalikan: "danger", Draf: "warning", "Perlu dirilis": "info", "Perlu diverifikasi": "info", "Menunggu Lead": "neutral", "Menunggu tanggapan": "neutral", "Sedang diperbaiki": "neutral", Ditutup: "success",
};
export const VERDICT_TONE: Record<Verdict, Tone> = {
  Memenuhi: "success", "Memenuhi sebagian": "warning", "Bukti belum cukup": "warning", "Tidak memenuhi": "danger", "Tidak berlaku": "neutral",
};
/** The library says "Diterima" for received; the interface keeps that word for accepted. */
export const EVIDENCE_WORD: Record<EvidenceStatus, { word: string; tone: Tone }> = {
  "Belum diterima": { word: "Belum dikirim", tone: "neutral" },
  Diterima: { word: "Perlu dicek", tone: "info" },
  "Perlu klarifikasi": { word: "Perlu diperbaiki", tone: "danger" },
  Valid: { word: "Diterima", tone: "success" },
  "Tidak ada (dikonfirmasi klien)": { word: "Tidak ada (dikonfirmasi klien)", tone: "neutral" },
};
export const FINDING_TONE: Record<FindingStatus, Tone> = { Open: "danger", "In Progress": "info", "Closed terverifikasi": "success" };
/** The library keeps English words for these. The interface and the exports use Indonesian. */
export const FINDING_WORD: Record<FindingStatus, string> = { Open: "Terbuka", "In Progress": "Sedang diperbaiki", "Closed terverifikasi": "Ditutup" };
export const LEVEL_WORD: Record<Level, string> = { Critical: "Kritis", High: "Tinggi", Medium: "Sedang", Low: "Rendah" };
/** The QA hints in the library name sheets of the old spreadsheet. This says where to look in the app. */
export const QA_PLACE: Record<number, string> = {
  1: "Profil Audit", 2: "Profil Audit", 3: "Profil Audit, Tanggal cek ulang regulasi", 4: "Temuan", 5: "Kontrol", 6: "Ekspor Excel, lembar Detail Kontrol", 7: "Kontrol, pilih label Praktik baik",
  8: "Ekspor Excel, lembar Ringkasan", 9: "Profil Audit, Tingkat pengujian", 10: "Tiga Keputusan di atas", 11: "Profil Audit", 12: "Tidak ada di aplikasi, cek di luar", 13: "Temuan", 14: "Dokumen laporan",
};
export const FINDING_STEP_TONE: Record<FindingStep, Tone> = { Draf: "neutral", Dikembalikan: "danger", "Menunggu Lead": "warning", Dirilis: "info" };
export const LEVEL_TONE: Record<Level, Tone> = { Low: "info", Medium: "warning", High: "danger", Critical: "danger" };
export const DECISION_TONE: Record<string, Tone> = { Ya: "success", Tidak: "danger", "Putusan Lead": "warning", "Belum bisa dinilai": "neutral" };
export const CLIENT_TONE: Record<ClientStatus, Tone> = { "Belum dikirim": "neutral", "Sedang dicek": "warning", "Perlu diperbaiki": "danger", Diterima: "success" };
/** What each demo role can do, shown in the role menu. */
export const ROLE_HELP: Record<Role, string> = {
  Konsultan: "Mengisi profil, mengecek bukti, menguji kontrol, menulis temuan, dan mengirimnya ke Lead. Tidak bisa menyetujui.",
  Junior: "Mengecek bukti, menguji semua kontrol, menulis temuan, dan mengirimnya ke Lead, sama seperti konsultan. Tidak bisa mengisi profil atau menyetujui.",
  Lead: "Menyetujui lingkup, memvalidasi pasal, menjawab pertanyaan, membagi tugas ke junior, menyetujui atau mengembalikan kontrol, merilis temuan ke klien, dan menyetujui laporan. Tidak bisa mengubah jawaban.",
  QA: "Mengisi 14 pemeriksaan QA dan menyetujui laporan. Hanya melihat isi audit, tidak bisa mengubahnya.",
  Klien: "Mengirim tautan dokumen dan menanggapi temuan yang sudah dirilis. Tidak melihat putusan, fakta, atau catatan internal.",
  Admin: "Mengisi libur resmi di halaman Kalender. Hanya melihat isi audit, tidak bisa mengubahnya.",
  Penandatangan: "Menyetujui laporan setelah Lead dan QA. Hanya melihat isi audit, tidak bisa mengubahnya.",
};

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));
/** "6 Jan", for lists. */
export const formatDay = (iso: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(new Date(iso));
export const formatTime = (iso: string) =>
  `${formatDate(iso)}, ${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(iso))}`;
