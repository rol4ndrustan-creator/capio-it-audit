import { NO_EVIDENCE, evidenceOf } from "./evidence";
import { pendingQaChecks, positiveConclusion, readyForQa, reportCanIssue, reportConclusion } from "./decisions";
import { draftFinding, findingContentProblems, isObsolete } from "./findings";
import { clientStatus, textKey, type ClientTexts } from "./portal";
import { activeControls, articleKey, effectiveControl, profileReady, visibleProfile } from "./scope";
import { controlStatus, isFailedVerdict, workOf } from "./status";
import type { Audit, Control, EngineContext, EngineLibrary, Evidence, EvidenceMap, Finding, QaResult, Role, Stamp, Validations, Work } from "./types";

export interface LogEntry {
  at: string;
  by: string;
  role: Role;
  auditId: string;
  controlId: string;
  action: string;
  detail: string;
}

export interface Workspace {
  audits: Record<string, Audit>;
  /** Evidence per engagement, so linked audits ask for a document once. */
  evidence: Record<string, EvidenceMap>;
  validations: Validations;
  /** Explanations of documents a Lead approved for clients. */
  clientTexts: ClientTexts;
  /** Official holidays by date, entered by an Admin. Never guessed. */
  holidays: Record<string, string>;
}

export const EMPTY_WORKSPACE: Workspace = { audits: {}, evidence: {}, validations: {}, clientTexts: {}, holidays: {} };

export interface Actor {
  name: string;
  role: Role;
}

/** Sample fields are saved one by one, so two quick edits never overwrite each other. */
export type WorkPatch = Partial<Pick<Work, "design" | "operation" | "facts" | "verdict" | "reason"> & { sample: Partial<Work["sample"]> }>;
export type EvidencePatch = Partial<Pick<Evidence, "status" | "link" | "note" | "due" | "absent">>;
/** Written by the consultant. A change after sending or release takes the finding back to draft. */
const CONTENT_FIELDS = ["condition", "cause", "impact", "recommendation", "evidence", "likelihood", "impactScore", "scoreReason"] as const;
const FOLLOW_UP_FIELDS = ["status", "repairEvidence"] as const;
export type FindingPatch = Partial<Pick<Finding, (typeof CONTENT_FIELDS)[number] | "clientResponse" | "noResponseAsOf" | "pic" | "target" | "repairEvidence"> & { status: "Open" | "In Progress" }>;
export type Signer = "lead" | "qa" | "signatory";

export type Action =
  | { type: "createAudit"; auditId: string; profile?: Record<string, string> }
  | { type: "copyForRole"; auditId: string; newId: string }
  | { type: "setProfile"; auditId: string; key: string; value: string }
  | { type: "reviewGaps"; auditId: string; done: boolean }
  | { type: "noteGaps"; auditId: string; text: string }
  | { type: "setLeadScope"; auditId: string; controlId: string; decision: "in" | "out" | null; reason: string }
  | { type: "setHighRisk"; auditId: string; controlId: string; on: boolean; reason: string }
  | { type: "setWork"; auditId: string; controlId: string; patch: WorkPatch }
  | { type: "setLater"; auditId: string; controlId: string; later: boolean }
  | { type: "handOver"; auditId: string; controlId: string; note: string }
  | { type: "takeBack"; auditId: string; controlId: string }
  | { type: "ask"; auditId: string; controlId: string; text: string }
  | { type: "answer"; auditId: string; controlId: string; text: string }
  | { type: "setEvidence"; auditId: string; code: string; patch: EvidencePatch }
  /** Without codes, asks for everything that is still open. */
  | { type: "requestEvidence"; auditId: string; due: string; codes?: string[] }
  | { type: "send"; auditId: string; controlId: string }
  | { type: "readArticle"; auditId: string; controlId: string }
  /** demo marks a validation that was not a real reading of the article. It never replaces an existing one. */
  | { type: "validateArticle"; auditId: string; controlId: string; demo?: boolean }
  | { type: "validateAllDemo"; auditId: string }
  | { type: "approve"; auditId: string; controlId: string }
  | { type: "return"; auditId: string; controlId: string; note: string }
  | { type: "setFinding"; auditId: string; controlId: string; patch: FindingPatch }
  | { type: "sendFinding"; auditId: string; controlId: string }
  | { type: "releaseFinding"; auditId: string; controlId: string }
  | { type: "returnFinding"; auditId: string; controlId: string; note: string }
  | { type: "closeFinding"; auditId: string; controlId: string }
  | { type: "dropFinding"; auditId: string; controlId: string; reason: string }
  | { type: "setQa"; auditId: string; no: number; result: QaResult; reason: string }
  | { type: "setRuling"; auditId: string; answer: "Ya" | "Tidak"; reason: string }
  | { type: "sign"; auditId: string; as: Signer }
  | { type: "issueReport"; auditId: string }
  | { type: "reopen"; auditId: string; reason: string }
  | { type: "clientEvidence"; auditId: string; code: string; link: string; absent?: string }
  | { type: "clientAnswer"; auditId: string; controlId: string; response: string; pic: string; target: string }
  | { type: "approveText"; auditId: string; codes: string[]; demo?: boolean }
  /** Not about one audit: auditId stays empty. An empty name removes the date. */
  | { type: "setHoliday"; auditId: ""; date: string; name: string };

/** An action that the rules do not allow. The message is shown to the user. */
export class ActionError extends Error {}

const PERMISSIONS: Record<Action["type"], Role[]> = {
  createAudit: ["Konsultan"], copyForRole: ["Konsultan"], setProfile: ["Konsultan", "Lead"], reviewGaps: ["Lead"], noteGaps: ["Lead"], setLeadScope: ["Lead"],
  setHighRisk: ["Lead"], setWork: ["Konsultan", "Junior"], setLater: ["Konsultan", "Junior"], handOver: ["Konsultan", "Lead"],
  takeBack: ["Konsultan", "Lead"], ask: ["Konsultan", "Junior"], answer: ["Lead"], setEvidence: ["Konsultan", "Junior"], requestEvidence: ["Konsultan", "Junior"],
  send: ["Konsultan", "Junior"], readArticle: ["Lead"], validateArticle: ["Lead"], validateAllDemo: ["Lead"], approve: ["Lead"], return: ["Lead"],
  setFinding: ["Konsultan", "Junior"], sendFinding: ["Konsultan", "Junior"], releaseFinding: ["Lead"], returnFinding: ["Lead"], closeFinding: ["Lead"],
  dropFinding: ["Konsultan", "Junior", "Lead"], setQa: ["QA"], setRuling: ["Lead"], sign: ["Lead", "QA", "Penandatangan"], issueReport: ["Lead"], reopen: ["Lead"],
  clientEvidence: ["Klien"], clientAnswer: ["Klien"], approveText: ["Lead"], setHoliday: ["Admin"],
};

export const can = (role: Role, type: Action["type"]) => PERMISSIONS[type].includes(role);

const LEAD_ANSWERS = ["terima", "scope", "tglscope", "tglreg"];
/** Answers that change what a control asks for, so earlier approvals no longer hold. */
const CONTENT_ANSWERS = ["peran", "paket", "tingkat"];
const FIELD_NAMES: Record<string, string> = {
  design: "Desain", operation: "Pelaksanaan", sample: "Sampel", facts: "Fakta", verdict: "Putusan", reason: "Alasan atau batasan",
  status: "Status", link: "Tautan", note: "Catatan", due: "Batas", absent: "Pernyataan dokumen tidak ada",
  condition: "Kondisi", cause: "Penyebab", impact: "Dampak", recommendation: "Rekomendasi", evidence: "Bukti", likelihood: "Skor kemungkinan", impactScore: "Skor dampak",
  scoreReason: "Alasan skor", clientResponse: "Tanggapan klien", noResponseAsOf: "Belum ada tanggapan per", pic: "PIC", target: "Target", repairEvidence: "Bukti perbaikan",
};

const SIGNERS: Record<Signer, { role: Role; name: string }> = {
  lead: { role: "Lead", name: "Lead" }, qa: { role: "QA", name: "QA" }, signatory: { role: "Penandatangan", name: "Penandatangan" },
};

/** Changes to what the report says. They undo the approvals of the report. */
const MATERIAL: Action["type"][] = [
  "setProfile", "reviewGaps", "setLeadScope", "setHighRisk", "setWork", "setEvidence", "send", "approve", "return",
  "setFinding", "sendFinding", "releaseFinding", "returnFinding", "closeFinding", "dropFinding", "clientEvidence", "clientAnswer",
];
/** Still possible after the report is out. */
const AFTER_ISSUE: Action["type"][] = ["setFinding", "closeFinding", "reopen", "copyForRole", "validateArticle", "validateAllDemo", "setEvidence", "clientEvidence", "approveText"];

export function newAudit(id: string, engagementId: string, libraryVersion: string, at: string, profile: Record<string, string> = {}): Audit {
  return {
    id, engagementId, libraryVersion, createdAt: at, profile, gapsReviewed: null, leadScope: {}, highRisk: {}, work: {}, findings: {}, qa: {},
    release: { lead: null, qa: null, signatory: null },
  };
}

function deny(message: string): never {
  throw new ActionError(message);
}

const changed = (before: object, patch: object) =>
  Object.entries(patch).filter(([k, v]) => JSON.stringify((before as Record<string, unknown>)[k]) !== JSON.stringify(v));

const show = (v: unknown) => (v === "" || v === null || v === undefined ? "kosong" : typeof v === "object" ? JSON.stringify(v) : String(v));

const isUntouched = (f: Finding) => !(f.cause || f.impact || f.recommendation || f.scoreReason || f.clientResponse || f.pic || f.target);

/** Keeps the automatic draft in step with the verdict, until someone has worked on the finding. */
function syncFinding(before: Audit, audit: Audit, control: Control, at: string): Record<string, Finding> {
  const work = workOf(audit, control.id);
  const existing = audit.findings[control.id];
  if (existing && (!isUntouched(existing) || existing.condition !== workOf(before, control.id).facts)) return audit.findings;
  const rest = { ...audit.findings };
  delete rest[control.id];
  return isFailedVerdict(work.verdict)
    ? { ...rest, [control.id]: draftFinding(control.id, work.facts, control.evidence, existing?.createdAt ?? at) }
    : rest;
}

/** Withdraws a control from the Lead after a change. Returns the same work if nothing was sent. */
const withdraw = (w: Work): Work => (w.sent || w.approval ? { ...w, sent: null, approval: null } : w);

/** A finding rests on its control. When the control is withdrawn, the finding goes back to draft. */
const withdrawFinding = (f: Finding): Finding => (f.sent || f.released ? { ...f, sent: null, released: null } : f);

/** After a change to the content: approvals of the report fall away, and QA has to look again. */
function resetRelease(audit: Audit): Audit {
  const { lead, qa, signatory, ruling } = audit.release;
  const checks = Object.entries(audit.qa);
  if (!lead && !qa && !signatory && !ruling && !checks.some(([, c]) => !c.stale)) return audit;
  return {
    ...audit, qa: Object.fromEntries(checks.map(([no, c]) => [no, { ...c, stale: true }])),
    release: { ...audit.release, lead: null, qa: null, signatory: null, ruling: null },
  };
}

/**
 * The only way state changes. Pure: same input, same output. Checks the role and the rules, and returns the log entries to append.
 * A server can run this unchanged in phase 3.
 */
export function applyAction(
  library: EngineLibrary, ws: Workspace, action: Action, actor: Actor, at: string,
): { workspace: Workspace; log: LogEntry[] } {
  const result = change(library, ws, action, actor, at);
  if (!MATERIAL.includes(action.type)) return result;
  // Knock-on effects, for every audit this change touched.
  const audits = { ...result.workspace.audits };
  const log = [...result.log];
  const note = (auditId: string, controlId: string, name: string, detail: string) =>
    log.push({ at, by: actor.name, role: actor.role, auditId, controlId, action: name, detail });
  for (const after of Object.values(result.workspace.audits)) {
    const before = ws.audits[after.id];
    if (!before || before === after || before.release.issued) continue;
    const findings = Object.fromEntries(Object.entries(after.findings).map(([id, f]) => {
      const lost = !!workOf(before, id).sent && !workOf(after, id).sent;
      const next = lost ? withdrawFinding(f) : f;
      if (next !== f) note(after.id, id, "Temuan kembali ke draf", "Kontrolnya berubah atau dikembalikan");
      return [id, next];
    }));
    const reset = resetRelease({ ...after, findings });
    if (before.release.lead) note(after.id, "", "Persetujuan laporan dibatalkan", "Isi audit berubah");
    audits[after.id] = reset;
  }
  return { workspace: { ...result.workspace, audits }, log };
}

function change(
  library: EngineLibrary, ws: Workspace, action: Action, actor: Actor, at: string,
): { workspace: Workspace; log: LogEntry[] } {
  if (!can(actor.role, action.type)) deny(`Peran ${actor.role} tidak boleh melakukan ini.`);
  const stamp: Stamp = { by: actor.name, at };
  const log: LogEntry[] = [];
  const controlId = "controlId" in action ? action.controlId : "";
  const note = (name: string, detail = "", id = controlId, auditId = action.auditId) =>
    log.push({ at, by: actor.name, role: actor.role, auditId, controlId: id, action: name, detail });
  const saveAudit = (audit: Audit, base = ws): Workspace => ({ ...base, audits: { ...base.audits, [audit.id]: audit } });

  if (action.type === "createAudit") {
    if (ws.audits[action.auditId]) deny("ID audit sudah dipakai.");
    note("Audit dibuat");
    return { workspace: saveAudit(newAudit(action.auditId, action.auditId, library.meta.version, at, action.profile)), log };
  }

  if (action.type === "setHoliday") {
    if (!/^\d{4}-\d\d-\d\d$/.test(action.date) || Number.isNaN(Date.parse(action.date))) deny("Isi tanggal libur.");
    const holidays = { ...ws.holidays };
    if (action.name.trim()) holidays[action.date] = action.name.trim();
    else delete holidays[action.date];
    note(action.name.trim() ? "Libur resmi dicatat" : "Libur resmi dihapus", `${action.date} ${action.name.trim() || ws.holidays[action.date] || ""}`.trim());
    return { workspace: { ...ws, holidays }, log };
  }

  const audit = ws.audits[action.auditId] ?? deny("Audit tidak ditemukan.");
  if (audit.libraryVersion !== library.meta.version) deny("Versi pustaka tidak cocok dengan audit ini.");
  if (audit.release.issued && !AFTER_ISSUE.includes(action.type)) deny("Laporan sudah terbit. Lead harus membuka kembali audit ini dulu.");
  const evidence = ws.evidence[audit.engagementId] ?? {};
  const ctx: EngineContext = { library, evidence, validations: ws.validations };
  const ready = () => profileReady(library, audit) || deny("Terkunci sampai Lead menyetujui lingkup.");
  const control = () => {
    const c = library.controls.find((x) => x.id === controlId) ?? deny("Kontrol tidak ditemukan.");
    return effectiveControl(library, audit.profile, c);
  };
  const saveWork = (patch: Partial<Work>, base = audit) =>
    saveAudit({ ...base, work: { ...base.work, [controlId]: { ...workOf(base, controlId), ...patch } } });
  const finding = () => audit.findings[controlId] ?? deny("Temuan tidak ditemukan.");
  const saveFinding = (f: Finding) => saveAudit({ ...audit, findings: { ...audit.findings, [controlId]: f } });
  const done = (workspace: Workspace) => ({ workspace, log });
  const unchanged = { workspace: ws, log: [] };
  /** Shared by the audit team and the client: a new link is unchecked, and approvals that relied on the old one fall away. */
  const saveEvidence = (code: string, patch: EvidencePatch): Workspace => {
    if (!library.evidence.some((e) => e.code === code)) deny("Bukti tidak dikenal.");
    const before = evidenceOf(evidence, code);
    const diff = changed(before, patch);
    if (!diff.length) return ws;
    if (diff.some(([k]) => k === "link" || k === "status")) ready();
    if (Object.values(ws.audits).some((a) => a.engagementId === audit.engagementId && a.release.issued && activeControls(library, a).some((c) => c.evidence.includes(code))))
      deny("Bukti ini dipakai di laporan yang sudah terbit.");
    const next: Evidence = { ...before, ...patch };
    if ("link" in patch && patch.link !== before.link) {
      // A new link has not been checked yet.
      next.link = next.link.trim();
      next.absent = patch.absent ?? "";
      if (next.link && !/^https?:\/\/\S+$/i.test(next.link)) deny("Tautan harus diawali http:// atau https://");
      if (!patch.status) next.status = next.link ? "Diterima" : "Belum diterima";
    }
    const accepted = next.status === "Valid" || next.status === "Tidak ada (dikonfirmasi klien)";
    if (accepted && !next.link) deny("Tempel tautannya dulu.");
    if (next.status === "Perlu klarifikasi" && !next.note.trim()) deny("Tulis apa yang perlu diperbaiki.");
    if (next.status !== before.status || next.link !== before.link) next.checked = accepted ? stamp : null;
    for (const [k, v] of diff) note(`Bukti ${code}: ${FIELD_NAMES[k]}`, `${show(before[k as keyof Evidence])} → ${show(v)}`, "");
    // Approvals that relied on the old evidence no longer hold, in every audit of this engagement.
    const audits = { ...ws.audits };
    if (next.status !== before.status || next.link !== before.link) {
      const users = library.controls.filter((c) => c.evidence.includes(code));
      for (const a of Object.values(ws.audits).filter((x) => x.engagementId === audit.engagementId))
        for (const c of users) {
          const w = audits[a.id].work[c.id];
          if (!w || withdraw(w) === w) continue;
          audits[a.id] = { ...audits[a.id], work: { ...audits[a.id].work, [c.id]: withdraw(w) } };
          note(w.approval ? "Persetujuan kontrol dibatalkan" : "Ditarik dari Lead", `Bukti ${code} berubah`, c.id, a.id);
        }
    }
    return { ...ws, audits, evidence: { ...ws.evidence, [audit.engagementId]: { ...evidence, [code]: next } } };
  };

  switch (action.type) {
    case "copyForRole": {
      const { answers } = visibleProfile(library, audit.profile);
      if (!("tujuan" in answers || "peran" in answers)) deny("Hanya untuk audit yang memeriksa SNAP.");
      if (ws.audits[action.newId]) deny("ID audit sudah dipakai.");
      const profile: Record<string, string> = { ...audit.profile, peran: "" };
      for (const k of LEAD_ANSWERS) delete profile[k];
      note("Salinan untuk peran lain", `Dari audit ${audit.id}`, "", action.newId);
      return done(saveAudit(newAudit(action.newId, audit.engagementId, audit.libraryVersion, at, profile)));
    }

    case "setProfile": {
      const q = library.profile_questions.find((x) => x.key === action.key) ?? deny("Pertanyaan tidak dikenal.");
      if ((q.answered_by === "lead") !== (actor.role === "Lead")) deny(q.answered_by === "lead" ? "Hanya Lead yang mengisi ini." : "Hanya konsultan yang mengisi ini.");
      if (action.value && q.options && !q.options.includes(action.value)) deny("Pilihan tidak dikenal.");
      const before = audit.profile[action.key] ?? "";
      if (before === action.value) return unchanged;
      if (action.key === "scope" && action.value === "Ya" && !audit.gapsReviewed) deny("Periksa batas cakupan dulu, lalu centang Sudah saya periksa.");
      note("Profil diubah", `${q.question}: ${show(before)} → ${show(action.value)}`);
      let next: Audit = { ...audit, profile: { ...audit.profile, [action.key]: action.value } };
      if (q.answered_by === "consultant" && (audit.profile.scope === "Ya" || audit.gapsReviewed)) {
        next = { ...next, gapsReviewed: null, profile: { ...next.profile, scope: "", tglscope: "" } };
        note("Persetujuan lingkup dibatalkan", "Profil berubah setelah disetujui");
      }
      if (CONTENT_ANSWERS.includes(action.key)) {
        const work = Object.fromEntries(Object.entries(next.work).map(([id, w]) => {
          const reset = withdraw(w);
          if (reset !== w) note("Persetujuan kontrol dibatalkan", `${q.question} berubah`, id);
          return [id, reset];
        }));
        next = { ...next, work };
      }
      return done(saveAudit(next));
    }

    case "reviewGaps":
      note(action.done ? "Batas cakupan sudah diperiksa" : "Tanda periksa batas cakupan dicabut");
      return done(saveAudit({
        ...audit, gapsReviewed: action.done ? stamp : null,
        profile: action.done ? audit.profile : { ...audit.profile, scope: "", tglscope: "" },
      }));

    case "noteGaps": {
      const text = action.text.trim();
      if (text === (audit.gapsNote ?? "")) return unchanged;
      note("Catatan cakupan Lead diubah", `${show(audit.gapsNote)} → ${show(text)}`);
      return done(saveAudit({ ...audit, gapsNote: text }));
    }

    case "setLeadScope": {
      control();
      const leadScope = { ...audit.leadScope };
      if (action.decision === null) delete leadScope[controlId];
      else leadScope[controlId] = { decision: action.decision, reason: action.reason.trim() || deny("Tulis alasan perubahan lingkup.") };
      note("Lingkup diubah Lead", action.decision === null ? "Kembali ke aturan" : `${action.decision === "in" ? "Masuk" : "Di luar"} lingkup: ${action.reason}`);
      return done(saveAudit({ ...audit, leadScope }));
    }

    case "setHighRisk": {
      control();
      const highRisk = { ...audit.highRisk };
      if (action.on) highRisk[controlId] = { reason: action.reason.trim() || deny("Tulis alasan risiko tinggi."), by: actor.name };
      else delete highRisk[controlId];
      note(action.on ? "Ditandai risiko tinggi" : "Tanda risiko tinggi dicabut", action.reason);
      const w = workOf(audit, controlId);
      const reset = withdraw(w);
      if (reset !== w) note("Persetujuan kontrol dibatalkan", "Tingkat risiko berubah");
      return done(saveAudit({ ...audit, highRisk, work: reset === w ? audit.work : { ...audit.work, [controlId]: reset } }));
    }

    case "setWork": {
      ready();
      const c = control();
      if (!activeControls(library, audit).some((x) => x.id === c.id)) deny("Kontrol ini di luar lingkup.");
      const w = workOf(audit, controlId);
      const { sample, ...rest } = action.patch;
      const patch: Partial<Work> = sample ? { ...rest, sample: { ...w.sample, ...sample } } : rest;
      const diff = changed(w, patch);
      if (!diff.length) return unchanged;
      for (const [k, v] of diff) note(`${FIELD_NAMES[k]} diubah`, `${show(w[k as keyof Work])} → ${show(v)}`);
      const reset = withdraw(w);
      if (w.approval) note("Persetujuan kontrol dibatalkan", "Jawaban berubah setelah disetujui");
      else if (w.sent) note("Ditarik dari Lead", "Jawaban berubah setelah dikirim");
      const next: Audit = { ...audit, work: { ...audit.work, [controlId]: { ...reset, ...patch, later: false } } };
      return done(saveAudit({ ...next, findings: syncFinding(audit, next, c, at) }));
    }

    case "setLater":
      note(action.later ? "Ditandai nanti" : "Tanda nanti dicabut");
      return done(saveWork({ later: action.later }));

    case "handOver":
      ready();
      if (workOf(audit, controlId).sent) deny("Kontrol ini sudah dikirim ke Lead.");
      note("Diserahkan ke junior", action.note);
      return done(saveWork({ handover: { note: action.note.trim() } }));

    case "takeBack":
      note("Tugas junior dibatalkan");
      return done(saveWork({ handover: null }));

    case "ask":
      note("Bertanya kepada Lead", action.text.trim() || deny("Tulis pertanyaannya."));
      return done(saveWork({ question: { text: action.text.trim(), answer: "" } }));

    case "answer": {
      const q = workOf(audit, controlId).question ?? deny("Tidak ada pertanyaan.");
      note("Jawaban Lead", action.text.trim() || deny("Tulis jawabannya."));
      return done(saveWork({ question: { ...q, answer: action.text.trim() } }));
    }

    case "setEvidence":
      return done(saveEvidence(action.code, action.patch));

    case "requestEvidence": {
      ready();
      if (!action.due) deny("Isi batas waktu.");
      const map: EvidenceMap = { ...evidence };
      let n = 0;
      for (const code of new Set(activeControls(library, audit).flatMap((c) => c.evidence))) {
        const e = map[code] ?? NO_EVIDENCE;
        if (e.requested || (action.codes && !action.codes.includes(code))) continue;
        map[code] = { ...e, requested: stamp, due: e.due || action.due };
        n++;
      }
      if (!n) return unchanged;
      note("Bukti diminta ke klien", `${n} dokumen, batas ${action.due}`);
      return done({ ...ws, evidence: { ...ws.evidence, [audit.engagementId]: map } });
    }

    case "send": {
      const status = controlStatus(ctx, audit, control());
      const w = workOf(audit, controlId);
      if (status.code !== "to-send" && status.code !== "returned") deny(status.message);
      note("Dikirim ke Lead");
      return done(saveWork({ sent: stamp, handover: null, returned: null, returnedFixed: w.returnedFixed || !!w.returned, later: false }));
    }

    case "readArticle":
      note("Pasal dibaca Lead");
      return done(saveWork({ articleRead: stamp }));

    case "validateArticle": {
      if (!workOf(audit, controlId).articleRead) deny("Tandai pasal sudah dibaca dulu.");
      const key = articleKey(library, audit.profile, control());
      if (action.demo && ws.validations[key]) return unchanged;
      note(action.demo ? "DEMO: pasal ditandai tervalidasi" : "Pasal divalidasi", control().legal_basis);
      return done({ ...ws, validations: { ...ws.validations, [key]: { ...stamp, demo: !!action.demo } } });
    }

    case "validateAllDemo": {
      const validations = { ...ws.validations };
      for (const c of library.controls)
        for (const key of c.override_for_non_pjp ? ["", ":non-pjp"] : [""]) validations[`${library.meta.version}:${c.id}${key}`] ??= { ...stamp, demo: true };
      note("DEMO: semua pasal ditandai tervalidasi");
      return done({ ...ws, validations });
    }

    case "approve": {
      const status = controlStatus(ctx, audit, control());
      if (status.code !== "approval") deny(status.message);
      note("Disetujui Lead");
      return done(saveWork({ approval: stamp }));
    }

    case "return": {
      const w = workOf(audit, controlId);
      if (!w.sent) deny("Kontrol ini belum dikirim.");
      note("Dikembalikan Lead", action.note.trim() || deny("Tulis catatan untuk konsultan."));
      return done(saveWork({ sent: null, approval: null, returned: { ...stamp, note: action.note.trim() } }));
    }

    case "setFinding": {
      const f = finding();
      const diff = changed(f, action.patch);
      if (!diff.length) return unchanged;
      const keys = diff.map(([k]) => k);
      const has = (list: readonly string[]) => keys.some((k) => list.includes(k));
      if (audit.release.issued && !keys.every((k) => (FOLLOW_UP_FIELDS as readonly string[]).includes(k))) deny("Laporan sudah terbit. Hanya tindak lanjut yang bisa diubah.");
      if (has(["clientResponse", "noResponseAsOf"]) && !f.released) deny("Tanggapan dicatat setelah Lead merilis temuan.");
      if (has(FOLLOW_UP_FIELDS) && !f.released) deny("Tindak lanjut dicatat setelah Lead merilis temuan.");
      const { likelihood, impactScore, repairEvidence } = action.patch;
      for (const score of [likelihood, impactScore]) if (score !== undefined && score !== null && ![1, 2, 3, 4].includes(score)) deny("Skor harus 1 sampai 4.");
      if (repairEvidence?.trim() && !/^https?:\/\/\S+$/i.test(repairEvidence.trim())) deny("Tautan harus diawali http:// atau https://");
      for (const [k, v] of diff) note(`Temuan: ${FIELD_NAMES[k]}`, `${show(f[k as keyof Finding])} → ${show(v)}`);
      let next: Finding = { ...f, ...action.patch };
      if (has(CONTENT_FIELDS) && (f.sent || f.released)) {
        next = withdrawFinding(next);
        note("Temuan kembali ke draf", "Isi temuan berubah");
      }
      // A closed finding whose repair changes has to be verified again.
      if (f.status === "Closed terverifikasi" && has([...CONTENT_FIELDS, ...FOLLOW_UP_FIELDS])) next = { ...next, status: action.patch.status ?? "In Progress", verifier: "" };
      return done(saveFinding(next));
    }

    case "sendFinding": {
      const f = finding();
      if (isObsolete(audit, controlId)) deny("Kontrol ini tidak lagi gagal, jadi temuannya tidak bisa dikirim.");
      const missing = findingContentProblems(f);
      if (missing.length) deny(`Belum ada: ${missing.join(", ")}.`);
      if (f.sent) return unchanged;
      note("Temuan dikirim ke Lead");
      return done(saveFinding({ ...f, sent: stamp, returned: null }));
    }

    case "releaseFinding": {
      const f = finding();
      if (!f.sent) deny("Temuan ini belum dikirim konsultan.");
      if (f.released) return unchanged;
      if (controlStatus(ctx, audit, control()).code !== "done") deny("Setujui kontrolnya dulu, lalu rilis temuannya.");
      note("Temuan dirilis ke klien");
      return done(saveFinding({ ...f, released: stamp }));
    }

    case "returnFinding": {
      const f = finding();
      if (!f.sent) deny("Temuan ini belum dikirim konsultan.");
      note("Temuan dikembalikan Lead", action.note.trim() || deny("Tulis catatan untuk konsultan."));
      return done(saveFinding({ ...f, sent: null, released: null, returned: { ...stamp, note: action.note.trim() } }));
    }

    case "closeFinding": {
      const f = finding();
      if (!f.released) deny("Temuan ini belum dirilis.");
      if (!f.repairEvidence.trim()) deny("Belum ada tautan bukti perbaikan.");
      if (f.status === "Closed terverifikasi") return unchanged;
      note("Temuan ditutup setelah diverifikasi", f.repairEvidence);
      return done(saveFinding({ ...f, status: "Closed terverifikasi", verifier: actor.name }));
    }

    case "dropFinding": {
      finding();
      if (!isObsolete(audit, controlId)) deny("Putusan kontrol ini masih gagal, jadi temuannya harus tetap ada.");
      note("Temuan dihapus", action.reason.trim() || deny("Tulis alasannya."));
      const findings = { ...audit.findings };
      delete findings[controlId];
      return done(saveAudit({ ...audit, findings }));
    }

    case "setQa": {
      const { answers: a } = visibleProfile(library, audit.profile);
      if ([a.lead, a.aud1, a.aud2, a.aud3].includes(actor.name)) deny("QA tidak boleh sama dengan Lead atau auditor di audit ini.");
      const check = library.qa_checks.find((c) => c.no === action.no) ?? deny("Pemeriksaan tidak dikenal.");
      if (readyForQa(ctx, audit).answer !== "Ya") deny("Audit belum siap untuk QA.");
      const reason = action.reason.trim();
      if (action.result !== "Lulus" && !reason) deny("Tulis alasannya.");
      note(`QA ${check.no}: ${action.result}`, reason);
      return done(saveAudit({
        ...audit, qa: { ...audit.qa, [check.no]: { result: action.result, reason, checked: stamp, stale: false } },
        release: { ...audit.release, qa: null, signatory: null },
      }));
    }

    case "setRuling": {
      if (positiveConclusion(ctx, audit).answer !== "Putusan Lead") deny("Kesimpulan audit ini tidak memerlukan putusan Lead.");
      const reason = action.reason.trim() || deny("Tulis alasan putusan.");
      note("Putusan Lead atas kesimpulan", `${action.answer}: ${reason}`);
      return done(saveAudit({ ...audit, release: { ...audit.release, ruling: { ...stamp, answer: action.answer, reason }, lead: null, qa: null, signatory: null } }));
    }

    case "sign": {
      const signer = SIGNERS[action.as];
      if (actor.role !== signer.role) deny(`Hanya ${signer.name} yang bisa memberi persetujuan ini.`);
      const { lead, qa } = audit.release;
      if (audit.release[action.as]) return unchanged;
      if (readyForQa(ctx, audit).answer !== "Ya") deny("Audit belum siap untuk QA.");
      if (action.as === "lead" && reportConclusion(ctx, audit).answer === "Putusan Lead") deny("Tulis putusan Lead atas kesimpulan dulu.");
      if (action.as === "qa") {
        const { answers: a } = visibleProfile(library, audit.profile);
        if ([a.lead, a.aud1, a.aud2, a.aud3].includes(actor.name)) deny("QA tidak boleh sama dengan Lead atau auditor di audit ini.");
        if (!lead) deny("Lead harus menyetujui dulu.");
        const pending = pendingQaChecks(ctx, audit).length;
        if (pending) deny(`${pending} pemeriksaan QA belum lulus.`);
      }
      if (action.as === "signatory" && !(lead && qa)) deny("Lead dan QA harus menyetujui dulu.");
      note(`Laporan disetujui ${signer.name}`);
      return done(saveAudit({ ...audit, release: { ...audit.release, [action.as]: stamp } }));
    }

    case "issueReport": {
      const { answer, reasons } = reportCanIssue(ctx, audit);
      if (answer !== "Ya") deny(reasons.join(". "));
      const conclusion = reportConclusion(ctx, audit);
      note("Laporan terbit", `Kesimpulan positif: ${conclusion.answer}`);
      return done(saveAudit({ ...audit, release: { ...audit.release, issued: { ...stamp, conclusion: conclusion.answer, reasons: conclusion.reasons } } }));
    }

    case "reopen": {
      if (!audit.release.issued) deny("Laporan belum terbit.");
      note("Audit dibuka kembali", action.reason.trim() || deny("Tulis alasannya."));
      return done(saveAudit(resetRelease({ ...audit, release: { ...audit.release, issued: null } })));
    }

    case "clientEvidence": {
      const e = evidenceOf(evidence, action.code);
      if (!e.requested || !activeControls(library, audit).some((c) => c.evidence.includes(action.code))) deny("Dokumen ini belum diminta.");
      if (clientStatus(e) === "Diterima") deny("Dokumen ini sudah diterima. Hubungi konsultan jika perlu diganti.");
      if (!action.link.trim()) deny(action.absent === undefined ? "Tempel tautannya dulu." : "Tempel tautan surat yang sudah ditandatangani.");
      const absent = action.absent === undefined ? "" : action.absent.trim() || deny("Tulis penjelasan singkat.");
      // Sent again after a request to repair, even when the link itself stayed the same.
      return done(saveEvidence(action.code, { link: action.link.trim(), status: "Diterima", absent }));
    }

    case "clientAnswer": {
      const f = audit.findings[controlId];
      if (!f?.released) deny("Temuan tidak ditemukan.");
      if (f.status === "Closed terverifikasi") deny("Temuan ini sudah ditutup.");
      const [response, pic, target] = [action.response.trim() || deny("Tulis tanggapan Anda."), action.pic.trim() || deny("Tulis nama PIC."), action.target || deny("Isi target selesai.")];
      const next = { ...f, clientResponse: response, noResponseAsOf: "", pic, target };
      const diff = changed(f, next);
      if (!diff.length) return unchanged;
      note("Klien menanggapi temuan", `${response} (PIC ${pic}, target ${target})`);
      return done(saveFinding(next));
    }

    case "approveText": {
      const clientTexts = { ...ws.clientTexts };
      const fresh = action.codes.filter((code) => library.evidence.some((e) => e.code === code) && !clientTexts[textKey(library.meta.version, code)]);
      if (!fresh.length) return unchanged;
      for (const code of fresh) clientTexts[textKey(library.meta.version, code)] = { ...stamp, demo: !!action.demo };
      note(action.demo ? "DEMO: teks untuk klien disetujui" : "Teks untuk klien disetujui", fresh.join(", "));
      return done({ ...ws, clientTexts });
    }
  }
}
