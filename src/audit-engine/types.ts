/** Library content, as defined in data/audit-library.json. The schema in src/library checks these shapes at build time. */
export type Rule = { all: Rule[] } | { any: Rule[] } | { field: string; in: string[] };
export type ControlLabel = "Wajib" | "Bersyarat" | "Praktik baik" | "Pasal belum dicek";

export interface Control {
  id: string;
  group: string;
  session: number;
  title: string;
  label: ControlLabel;
  legal_basis: string;
  rule_summary: string;
  source: string | null;
  article_status: string;
  evidence: string[];
  test_design: string;
  test_operation: string;
  pass_if: string;
  fail_if: string;
  common_mistake: string;
  example_note: string;
  sample_frequency: string | null;
  applies_when: Rule;
  minimum_by_package?: Record<string, string>;
  override_for_non_pjp?: Pick<Control, "label" | "legal_basis" | "rule_summary" | "pass_if" | "fail_if" | "common_mistake">;
}

export interface Question {
  key: string;
  section: string;
  question: string;
  type: "text" | "choice" | "date" | "person";
  options: string[] | null;
  tip: string;
  show_when: Rule | null;
  required: boolean;
  answered_by: "consultant" | "lead";
}

/** The part of the library the engine needs. */
export interface EngineLibrary {
  meta: { version: string };
  controls: Control[];
  profile_questions: Question[];
  evidence: { code: string; name: string }[];
  sampling: { table: Record<string, { normal: number; high_risk: number }> };
  incident_limits: { audit_types: string[]; notify: string | null; report: string | null; message?: string }[];
  calendar: { duty: string; applies_to: string; date: string; if_holiday: string | null; basis: string }[];
  qa_checks: { no: number; check: string; how: string }[];
}

export type Profile = Record<string, string>;
export type Design = "Sesuai" | "Tidak sesuai" | "Tidak diuji";
export type Operation = "Berjalan" | "Ada pengecualian" | "Tidak berjalan" | "Tidak diuji";
export type Verdict = "Memenuhi" | "Memenuhi sebagian" | "Tidak memenuhi" | "Bukti belum cukup" | "Tidak berlaku";
export type EvidenceStatus = "Belum diterima" | "Diterima" | "Perlu klarifikasi" | "Valid" | "Tidak ada (dikonfirmasi klien)";
export type Role = "Konsultan" | "Junior" | "Lead" | "QA" | "Klien" | "Admin" | "Penandatangan";

/** Who did something, and when (ISO timestamp). */
export interface Stamp {
  by: string;
  at: string;
}

export interface Evidence {
  status: EvidenceStatus;
  link: string;
  note: string;
  due: string;
  /** The client says this document does not exist, in their own words. The link then holds their signed letter. */
  absent?: string;
  requested: Stamp | null;
  checked: Stamp | null;
}

export interface Sample {
  population: number | null;
  populationComplete: boolean;
  method: string;
  items: string;
  tested: number | null;
  failed: number | null;
}

export interface Work {
  design: Design | "";
  operation: Operation | "";
  sample: Sample;
  facts: string;
  verdict: Verdict | "";
  /** Limitation for "Bukti belum cukup", reason for "Tidak berlaku". */
  reason: string;
  articleRead: Stamp | null;
  sent: Stamp | null;
  approval: Stamp | null;
  returned: (Stamp & { note: string }) | null;
  /** Set once a returned control has been corrected and sent again. */
  returnedFixed: boolean;
  later: boolean;
  /** Set aside for a junior, with a note. It divides the work and locks nothing. */
  handover: { note: string } | null;
  question: { text: string; answer: string } | null;
}

export type FindingStatus = "Open" | "In Progress" | "Closed terverifikasi";

export interface Finding {
  controlId: string;
  createdAt: string;
  condition: string;
  cause: string;
  impact: string;
  recommendation: string;
  evidence: string;
  likelihood: number | null;
  impactScore: number | null;
  scoreReason: string;
  clientResponse: string;
  noResponseAsOf: string;
  pic: string;
  target: string;
  status: FindingStatus;
  repairEvidence: string;
  verifier: string;
  /** Sent to the Lead, then released to the client. Missing on findings from phase 1. */
  sent?: Stamp | null;
  released?: Stamp | null;
  returned?: (Stamp & { note: string }) | null;
}

export type QaResult = "Lulus" | "Tidak lulus" | "Tidak berlaku";

export interface QaAnswer {
  result: QaResult;
  reason: string;
  checked?: Stamp;
  /** The audit changed after this check, so QA has to look again. */
  stale?: boolean;
}

export interface Release {
  lead: Stamp | null;
  qa: Stamp | null;
  signatory: Stamp | null;
  /** The Lead's ruling, needed when the engine answers "Putusan Lead". */
  ruling?: (Stamp & { answer: "Ya" | "Tidak"; reason: string }) | null;
  /** The report is out. The audit is locked, except for following up on findings. */
  issued?: (Stamp & { conclusion: string; reasons: string[] }) | null;
}

export interface Audit {
  id: string;
  /** Audits of the same client engagement (for example two SNAP roles) share evidence through this id. */
  engagementId: string;
  libraryVersion: string;
  createdAt: string;
  profile: Profile;
  gapsReviewed: Stamp | null;
  /** What the Lead decided about the gaps, in their own words. Optional. */
  gapsNote?: string;
  leadScope: Record<string, { decision: "in" | "out"; reason: string }>;
  highRisk: Record<string, { reason: string; by: string }>;
  work: Record<string, Work>;
  findings: Record<string, Finding>;
  qa: Record<number, QaAnswer>;
  release: Release;
}

export type EvidenceMap = Record<string, Evidence>;
/** Article validations, keyed by articleKey(). They belong to the library version, not to a client. */
export type Validations = Record<string, Stamp & { demo: boolean }>;

export interface EngineContext {
  library: EngineLibrary;
  evidence: EvidenceMap;
  validations: Validations;
}
