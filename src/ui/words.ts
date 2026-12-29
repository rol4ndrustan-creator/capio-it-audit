import type { ControlLabel, EvidenceStatus, Role, StatusGroup, Verdict } from "@/audit-engine";

export type Tone = "neutral" | "info" | "warning" | "danger" | "success" | "violet" | "orange" | "teal";

export const STATUS_TONE: Record<StatusGroup, Tone> = {
  "Belum mulai": "neutral", "Sedang dikerjakan": "info", "Menunggu Lead": "warning", Dikembalikan: "danger", Lengkap: "success", "Di luar lingkup": "neutral",
};
/** Marks for the small tiles, so status never depends on colour alone. */
export const STATUS_MARK: Record<StatusGroup, string> = {
  "Belum mulai": "", "Sedang dikerjakan": "•", "Menunggu Lead": "→", Dikembalikan: "↩", Lengkap: "✓", "Di luar lingkup": "",
};
export const VERDICT_TONE: Record<Verdict, Tone> = {
  Memenuhi: "success", "Memenuhi sebagian": "warning", "Bukti belum cukup": "warning", "Tidak memenuhi": "danger", "Tidak berlaku": "neutral",
};
/** The library says "Diterima" for received; the interface keeps that word for accepted. */
export const EVIDENCE_WORD: Record<EvidenceStatus, { word: string; tone: Tone }> = {
  "Belum diterima": { word: "Belum dikirim", tone: "neutral" },
  Diterima: { word: "Sedang dicek", tone: "warning" },
  "Perlu klarifikasi": { word: "Perlu diperbaiki", tone: "danger" },
  Valid: { word: "Diterima", tone: "success" },
  "Tidak ada (dikonfirmasi klien)": { word: "Tidak ada (dikonfirmasi klien)", tone: "neutral" },
};
/** What each demo role can do, shown in the role menu. */
export const ROLE_HELP: Partial<Record<Role, string>> = {
  Konsultan: "Mengisi profil, mengecek bukti, menguji kontrol, dan mengirimnya ke Lead. Tidak bisa menyetujui.",
  Junior: "Mengecek bukti, menguji semua kontrol, dan mengirimnya ke Lead, sama seperti konsultan. Tidak bisa mengisi profil atau menyetujui.",
  Lead: "Menyetujui lingkup, memvalidasi pasal, menjawab pertanyaan, membagi tugas ke junior, dan menyetujui atau mengembalikan kontrol. Tidak bisa mengubah jawaban.",
};
export const LABEL_TONE: Record<ControlLabel, Tone> = { Wajib: "violet", Bersyarat: "orange", "Praktik baik": "teal", "Pasal belum dicek": "warning" };

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));
export const formatTime = (iso: string) =>
  `${formatDate(iso)}, ${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(iso))}`;
