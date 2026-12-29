import { findingLevel, findingType } from "./findings";
import { isFinished, type ControlView } from "./status";
import type { Audit } from "./types";

/**
 * Chapter IV of Capio's yearly PJP report template (BI-02): area, then the controls reported in it.
 * The template lists areas, the library lists controls. This link between them is a draft until a Lead checks it.
 */
const YEARLY_AREAS: [name: string, controls: string][] = [
  ["Tata Kelola dan Manajemen Risiko", "A01 A03 B01 B02 B04 B05 B06 B07 C01 C02 C03 C04 C05 D01 D15"],
  ["Kerahasiaan dan Pelindungan Data", "D06 D07 I05"],
  ["Otentikasi dan Pengendalian Akses", "D03 D04 D05 F08 G10 G11"],
  ["Integritas Transaksi, Fraud, Rekonsiliasi, dan Setelmen", "G01 G02 G03 G04 G05 G06 G07 G08 G12 I03"],
  ["Pemantauan, Ketersediaan, dan Audit Trail", "D10 F02"],
  ["Penanganan Insiden dan Ketahanan Siber", "D08 D09 D16 D17 E01 E02 E03 E08 E10 E11"],
  ["BCP, DRP, Backup, dan Pusat Data", "E04 E05 E06 E07 E09"],
  ["Pihak Ketiga dan Mitra", "G09 H01 H02 H03 H04 H05 I06"],
  ["Pengembangan dan Perubahan Sistem", "D14 F01 F03 F04 F05 F06 F07"],
  ["Kompetensi SDM", "B03 D12 D13"],
  ["Kepatuhan Pelaporan", "A02 A04 A05 D02 I01 I02 I04 I07 I08"],
  ["Penetration Test dan Tindak Lanjut", "D11"],
];
const MINIMUM = "Pemenuhan Persyaratan Minimum Paket Aktivitas";
const PREVIOUS = "Tindak Lanjut Audit Sebelumnya";

export interface ReportArea {
  no: string;
  name: string;
  views: ControlView[];
}

export interface ReportOutline {
  /** The yearly PJP report follows the template to the letter. Other audits keep its chapters, with the control groups as areas. */
  yearly: boolean;
  /** Every active control is in exactly one area. */
  areas: ReportArea[];
  findings: string;
  improvements: string;
}

export function reportOutline(auditType: string, views: ControlView[]): ReportOutline {
  const yearly = auditType === "BI PJP tahunan";
  const group = (v: ControlView) => v.control.group.replace(/^[A-Z]\. /, "");
  const of = (test: (v: ControlView) => boolean) => views.filter(test);
  if (!yearly) {
    const names = [...new Set(views.map(group))];
    const areas = names.map((name, i) => ({ no: `4.${i + 2}`, name, views: of((v) => group(v) === name) }));
    areas.push({ no: `4.${names.length + 2}`, name: PREVIOUS, views: [] });
    return { yearly, areas, findings: `4.${names.length + 3}`, improvements: `4.${names.length + 4}` };
  }
  const areas: ReportArea[] = YEARLY_AREAS.map(([name, ids], i) => ({ no: `4.${i + 2}`, name, views: of((v) => ids.split(" ").includes(v.control.id)) }));
  areas.push({ no: "4.14", name: MINIMUM, views: of((v) => !!v.control.minimum_by_package) }, { no: "4.15", name: PREVIOUS, views: of((v) => v.control.id === "B08") });
  // Controls the template has no place for, such as SNAP, come after its last section.
  const placed = new Set(areas.flatMap((a) => a.views));
  const rest = of((v) => !placed.has(v));
  [...new Set(rest.map(group))].forEach((name, i) => areas.push({ no: `4.${18 + i}`, name: `Pemeriksaan Tambahan: ${name}`, views: rest.filter((v) => group(v) === name) }));
  return { yearly, areas, findings: "4.16", improvements: "4.17" };
}

const score = (audit: Audit, id: string) => (audit.findings[id].likelihood ?? 0) * (audit.findings[id].impactScore ?? 0);

/** T: findings, highest score first. OFI: good-practice advice. R: controls without enough evidence. */
export function reportItems(audit: Audit, views: ControlView[]): Map<string, string> {
  const out = new Map<string, string>();
  const number = (prefix: string, list: ControlView[]) => list.forEach((v, i) => out.set(v.control.id, `${prefix}-${String(i + 1).padStart(2, "0")}`));
  const found = views.filter((v) => audit.findings[v.control.id]).sort((a, b) => score(audit, b.control.id) - score(audit, a.control.id));
  const advice = (v: ControlView) => findingType(v.control.label) === "Saran perbaikan";
  number("T", found.filter((v) => !advice(v)));
  number("OFI", found.filter(advice));
  number("R", views.filter((v) => !out.has(v.control.id) && v.work.verdict === "Bukti belum cukup"));
  return out;
}

export type AreaConclusion = "Memadai" | "Memadai dengan catatan" | "Belum memadai" | "Belum dapat disimpulkan" | "Putusan Lead" | "Di luar lingkup";

/** A proposal in the words of the template. The Lead decides, and always where the template leaves room for judgement. */
export function areaConclusion(audit: Audit, views: ControlView[]): AreaConclusion {
  const rows = views.filter((v) => v.work.verdict !== "Tidak berlaku");
  if (!rows.length) return "Di luar lingkup";
  const unsolved = rows.filter((v) => audit.findings[v.control.id] && audit.findings[v.control.id].status !== "Closed terverifikasi");
  const open = unsolved.filter((v) => findingType(v.control.label) !== "Saran perbaikan").map((v) => audit.findings[v.control.id]);
  const levels = open.map(findingLevel);
  if (levels.some((l) => l === "Critical" || l === "High")) return "Belum memadai";
  // A control still on the consultant's desk may contradict itself, such as a failed sample next to "Memenuhi".
  if (rows.some((v) => !isFinished(v.group) || !v.work.verdict || v.work.verdict === "Bukti belum cukup")) return "Belum dapat disimpulkan";
  // Open advice breaks no rule, but the area is not simply fine either.
  if (!unsolved.length) return "Memadai";
  if (open.length < unsolved.length) return "Putusan Lead";
  return open.every((f, i) => levels[i] === "Low" && f.pic.trim() && f.target) ? "Memadai dengan catatan" : "Putusan Lead";
}
