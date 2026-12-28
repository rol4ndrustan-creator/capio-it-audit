import { NO_EVIDENCE, evidenceOf } from "./evidence";
import { draftFinding } from "./findings";
import { activeControls, articleKey, effectiveControl, profileReady, visibleProfile } from "./scope";
import { controlStatus, isFailedVerdict, workOf } from "./status";
import type { Audit, Control, EngineContext, EngineLibrary, Evidence, EvidenceMap, Finding, Role, Stamp, Validations, Work } from "./types";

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
}

export const EMPTY_WORKSPACE: Workspace = { audits: {}, evidence: {}, validations: {} };

export interface Actor {
  name: string;
  role: Role;
}

/** Sample fields are saved one by one, so two quick edits never overwrite each other. */
export type WorkPatch = Partial<Pick<Work, "design" | "operation" | "facts" | "verdict" | "reason"> & { sample: Partial<Work["sample"]> }>;
export type EvidencePatch = Partial<Pick<Evidence, "status" | "link" | "note" | "due">>;

export type Action =
  | { type: "createAudit"; auditId: string; profile?: Record<string, string> }
  | { type: "copyForRole"; auditId: string; newId: string }
  | { type: "setProfile"; auditId: string; key: string; value: string }
  | { type: "reviewGaps"; auditId: string; done: boolean }
  | { type: "setLeadScope"; auditId: string; controlId: string; decision: "in" | "out" | null; reason: string }
  | { type: "setHighRisk"; auditId: string; controlId: string; on: boolean; reason: string }
  | { type: "setWork"; auditId: string; controlId: string; patch: WorkPatch }
  | { type: "setLater"; auditId: string; controlId: string; later: boolean }
  | { type: "handOver"; auditId: string; controlId: string; note: string }
  | { type: "juniorDone"; auditId: string; controlId: string }
  | { type: "takeBack"; auditId: string; controlId: string }
  | { type: "ask"; auditId: string; controlId: string; text: string }
  | { type: "answer"; auditId: string; controlId: string; text: string }
  | { type: "setEvidence"; auditId: string; code: string; patch: EvidencePatch }
  | { type: "requestEvidence"; auditId: string; due: string }
  | { type: "send"; auditId: string; controlId: string }
  | { type: "readArticle"; auditId: string; controlId: string }
  /** demo marks a validation that was not a real reading of the article. It never replaces an existing one. */
  | { type: "validateArticle"; auditId: string; controlId: string; demo?: boolean }
  | { type: "validateAllDemo"; auditId: string }
  | { type: "approve"; auditId: string; controlId: string }
  | { type: "return"; auditId: string; controlId: string; note: string };

/** An action that the rules do not allow. The message is shown to the user. */
export class ActionError extends Error {}

const PERMISSIONS: Record<Action["type"], Role[]> = {
  createAudit: ["Konsultan"], copyForRole: ["Konsultan"], setProfile: ["Konsultan", "Lead"], reviewGaps: ["Lead"], setLeadScope: ["Lead"],
  setHighRisk: ["Lead"], setWork: ["Konsultan", "Junior"], setLater: ["Konsultan"], handOver: ["Konsultan"], juniorDone: ["Junior"],
  takeBack: ["Konsultan"], ask: ["Konsultan", "Junior"], answer: ["Lead"], setEvidence: ["Konsultan", "Junior"], requestEvidence: ["Konsultan"],
  send: ["Konsultan"], readArticle: ["Lead"], validateArticle: ["Lead"], validateAllDemo: ["Lead"], approve: ["Lead"], return: ["Lead"],
};

export const can = (role: Role, type: Action["type"]) => PERMISSIONS[type].includes(role);

const LEAD_ANSWERS = ["terima", "scope", "tglscope", "tglreg"];
/** Answers that change what a control asks for, so earlier approvals no longer hold. */
const CONTENT_ANSWERS = ["peran", "paket", "tingkat"];
const FIELD_NAMES: Record<string, string> = {
  design: "Desain", operation: "Pelaksanaan", sample: "Sampel", facts: "Fakta", verdict: "Putusan", reason: "Alasan atau batasan",
  status: "Status", link: "Tautan", note: "Catatan", due: "Batas",
};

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
function syncFinding(audit: Audit, control: Control, at: string): Record<string, Finding> {
  const work = workOf(audit, control.id);
  const existing = audit.findings[control.id];
  if (existing && !isUntouched(existing)) return audit.findings;
  const rest = { ...audit.findings };
  delete rest[control.id];
  return isFailedVerdict(work.verdict)
    ? { ...rest, [control.id]: draftFinding(control.id, work.facts, control.evidence, existing?.createdAt ?? at) }
    : rest;
}

/** Withdraws a control from the Lead after a change. Returns the same work if nothing was sent. */
const withdraw = (w: Work): Work => (w.sent || w.approval ? { ...w, sent: null, approval: null } : w);

/**
 * The only way state changes. Pure: same input, same output. Checks the role and the rules, and returns the log entries to append.
 * A server can run this unchanged in phase 3.
 */
export function applyAction(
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

  const audit = ws.audits[action.auditId] ?? deny("Audit tidak ditemukan.");
  if (audit.libraryVersion !== library.meta.version) deny("Versi pustaka tidak cocok dengan audit ini.");
  const evidence = ws.evidence[audit.engagementId] ?? {};
  const ctx: EngineContext = { library, evidence, validations: ws.validations };
  const ready = () => profileReady(library, audit) || deny("Terkunci sampai Lead menyetujui lingkup.");
  const control = () => {
    const c = library.controls.find((x) => x.id === controlId) ?? deny("Kontrol tidak ditemukan.");
    return effectiveControl(library, audit.profile, c);
  };
  const saveWork = (patch: Partial<Work>, base = audit) =>
    saveAudit({ ...base, work: { ...base.work, [controlId]: { ...workOf(base, controlId), ...patch } } });
  const done = (workspace: Workspace) => ({ workspace, log });
  const unchanged = { workspace: ws, log: [] };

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
      if (actor.role === "Junior" && w.handover?.state !== "dikerjakan") deny("Kontrol ini tidak diserahkan kepada junior.");
      const { sample, ...rest } = action.patch;
      const patch: Partial<Work> = sample ? { ...rest, sample: { ...w.sample, ...sample } } : rest;
      const diff = changed(w, patch);
      if (!diff.length) return unchanged;
      for (const [k, v] of diff) note(`${FIELD_NAMES[k]} diubah`, `${show(w[k as keyof Work])} → ${show(v)}`);
      const reset = withdraw(w);
      if (w.approval) note("Persetujuan kontrol dibatalkan", "Jawaban berubah setelah disetujui");
      else if (w.sent) note("Ditarik dari Lead", "Jawaban berubah setelah dikirim");
      const next: Audit = { ...audit, work: { ...audit.work, [controlId]: { ...reset, ...patch, later: false } } };
      return done(saveAudit({ ...next, findings: syncFinding(next, c, at) }));
    }

    case "setLater":
      note(action.later ? "Ditandai nanti" : "Tanda nanti dicabut");
      return done(saveWork({ later: action.later }));

    case "handOver":
      ready();
      if (workOf(audit, controlId).sent) deny("Kontrol ini sudah dikirim ke Lead.");
      note("Diserahkan ke junior", action.note);
      return done(saveWork({ handover: { note: action.note, state: "dikerjakan" } }));

    case "juniorDone":
      if (workOf(audit, controlId).handover?.state !== "dikerjakan") deny("Kontrol ini tidak diserahkan kepada junior.");
      note("Selesai dikerjakan junior");
      return done(saveWork({ handover: { note: workOf(audit, controlId).handover!.note, state: "ditinjau" } }));

    case "takeBack":
      note("Diambil kembali oleh konsultan");
      return done(saveWork({ handover: null }));

    case "ask":
      if (actor.role === "Junior" && !workOf(audit, controlId).handover) deny("Kontrol ini tidak diserahkan kepada junior.");
      note("Bertanya kepada Lead", action.text.trim() || deny("Tulis pertanyaannya."));
      return done(saveWork({ question: { text: action.text.trim(), answer: "" } }));

    case "answer": {
      const q = workOf(audit, controlId).question ?? deny("Tidak ada pertanyaan.");
      note("Jawaban Lead", action.text.trim() || deny("Tulis jawabannya."));
      return done(saveWork({ question: { ...q, answer: action.text.trim() } }));
    }

    case "setEvidence": {
      const code = action.code;
      if (!library.evidence.some((e) => e.code === code)) deny("Bukti tidak dikenal.");
      const before = evidenceOf(evidence, code);
      const diff = changed(before, action.patch);
      if (!diff.length) return unchanged;
      if (diff.some(([k]) => k === "link" || k === "status")) ready();
      if (actor.role === "Junior") {
        if (diff.some(([k]) => k === "status" || k === "due")) deny("Konsultan yang memeriksa bukti.");
        const handed = activeControls(library, audit).some((c) => c.evidence.includes(code) && workOf(audit, c.id).handover?.state === "dikerjakan");
        if (!handed) deny("Bukti ini bukan bagian dari kontrol yang diserahkan.");
      }
      const next: Evidence = { ...before, ...action.patch };
      if ("link" in action.patch && action.patch.link !== before.link) {
        // A new link has not been checked yet.
        next.link = next.link.trim();
        if (next.link && !/^https?:\/\/\S+$/i.test(next.link)) deny("Tautan harus diawali http:// atau https://");
        if (!action.patch.status) next.status = next.link ? "Diterima" : "Belum diterima";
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
      return done({ ...ws, audits, evidence: { ...ws.evidence, [audit.engagementId]: { ...evidence, [code]: next } } });
    }

    case "requestEvidence": {
      ready();
      if (!action.due) deny("Isi batas waktu.");
      const map: EvidenceMap = { ...evidence };
      let n = 0;
      for (const code of new Set(activeControls(library, audit).flatMap((c) => c.evidence))) {
        const e = map[code] ?? NO_EVIDENCE;
        if (e.requested) continue;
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
      if (w.handover?.state === "dikerjakan") deny("Kontrol ini masih dikerjakan junior.");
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
  }
}

