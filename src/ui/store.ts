"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  activeControls, ActionError, applyAction, controlViews, EMPTY_WORKSPACE, type Action, type Audit, type ControlView, type EngineContext, type Role, type Workspace,
} from "@/audit-engine";
import { currentLibrary, getLibrary, type Library } from "@/library";
import { browserStore } from "@/storage/browser";
import type { AuditStore } from "@/storage/types";
import { TEAM } from "./demo";

interface Snapshot {
  status: "loading" | "ready" | "failed";
  ws: Workspace;
}

let snapshot: Snapshot = { status: "loading", ws: EMPTY_WORKSPACE };
const LOADING = snapshot;
const listeners = new Set<() => void>();
let store: AuditStore | undefined;

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

async function reload() {
  try {
    publish({ status: "ready", ws: await store!.load() });
  } catch {
    publish({ status: "failed", ws: EMPTY_WORKSPACE });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!store) {
    store = browserStore();
    store.onOutsideChange(() => void reload());
    void restore().then(reload);
  }
  return () => void listeners.delete(listener);
}

export const useWorkspace = () => useSyncExternalStore(subscribe, () => snapshot, () => LOADING);

/** Runs actions in order as one change. Returns an error message for the user, or null when saved. */
export async function dispatch(role: Role, ...actions: Action[]): Promise<string | null> {
  return dispatchAs(actions.map((action) => [role, action]));
}

interface Write {
  at: string;
  steps: [Role, Action][];
}

/** Writes that have started but are not on the disk yet. A browser drops them when the page unloads. */
const running = new Set<Write>();
const UNSAVED = "capio-unsaved";
/** Typed answers. Saving one twice changes nothing, so they can safely be repeated on the next load. */
const REPEATABLE: Action["type"][] = ["setWork", "setEvidence", "setProfile", "setFinding", "noteGaps"];
const repeatable = (w: Write) => w.steps.every(([, a]) => REPEATABLE.includes(a.type));

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", (e) => {
    if ([...running].some((w) => !repeatable(w))) e.preventDefault();
  });
  // localStorage is written at once, so it still works while the page closes.
  window.addEventListener("pagehide", () => {
    const open = [...running].filter(repeatable);
    if (open.length) localStorage.setItem(UNSAVED, JSON.stringify([...readUnsaved(), ...open]));
  });
}

function readUnsaved(): Write[] {
  try {
    return JSON.parse(localStorage.getItem(UNSAVED) ?? "[]") as Write[];
  } catch {
    return [];
  }
}

/** Finishes the writes that the last page could not. One that no longer fits, such as for a deleted audit, is skipped. */
async function restore() {
  const open = readUnsaved();
  for (const { steps, at } of open) await dispatchAs(steps, at);
  if (open.length) localStorage.removeItem(UNSAVED);
}

export async function dispatchAs(steps: [Role, Action][], at = new Date().toISOString()): Promise<string | null> {
  if (!store) return "Penyimpanan belum siap. Coba lagi.";
  const write = { at, steps };
  running.add(write);
  try {
    const ws = await store.update((start) => {
      let workspace = start;
      const log = [];
      for (const [role, action] of steps) {
        const version = workspace.audits[action.auditId]?.libraryVersion ?? currentLibrary.meta.version;
        const library = getLibrary(version);
        if (!library) throw new ActionError(`Versi pustaka ${version} tidak tersedia.`);
        const result = applyAction(library, workspace, action, { name: TEAM[role], role }, at);
        workspace = result.workspace;
        log.push(...result.log);
      }
      return { workspace, log };
    });
    publish({ status: "ready", ws });
    return null;
  } catch (error) {
    if (error instanceof ActionError) return error.message;
    console.error(error);
    return "Gagal menyimpan di browser ini. Muat ulang halaman, lalu coba lagi.";
  } finally {
    running.delete(write);
  }
}

/** Deletes all audits in this browser. For test data only: remove before phase 3. */
export async function clearAll(): Promise<string | null> {
  try {
    await store!.clear();
    publish({ status: "ready", ws: EMPTY_WORKSPACE });
    return null;
  } catch (error) {
    console.error(error);
    return "Data gagal dihapus. Muat ulang halaman, lalu coba lagi.";
  }
}

export const history = (auditId: string, controlId: string) => store?.history(auditId, controlId) ?? Promise.resolve([]);

export const auditLog = (auditId: string) => store?.auditLog(auditId) ?? Promise.resolve([]);

export interface AuditData {
  audit: Audit;
  library: Library;
  ctx: EngineContext;
  views: ControlView[];
}

/** One audit with its library version and calculated rows. */
export function useAudit(id: string): { status: Snapshot["status"] | "missing" | "no-library"; data: AuditData | null } {
  const { status, ws } = useWorkspace();
  const audit = ws.audits[id];
  const data = useMemo(() => {
    const library = audit && getLibrary(audit.libraryVersion);
    if (!library) return null;
    const ctx: EngineContext = { library, evidence: ws.evidence[audit.engagementId] ?? {}, validations: ws.validations };
    return { audit, library, ctx, views: controlViews(ctx, audit, activeControls(library, audit)) };
  }, [audit, ws]);
  if (status !== "ready") return { status, data: null };
  return { status: data ? "ready" : audit ? "no-library" : "missing", data };
}

const PREF_EVENT = "capio-pref";
function subscribePref(listener: () => void) {
  window.addEventListener(PREF_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(PREF_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

/** A personal display choice, remembered on this device. Never audit data. */
export function usePref<T extends string>(key: string, options: readonly T[]): [T, (value: T) => void] {
  const value = useSyncExternalStore(subscribePref, () => localStorage.getItem(key), () => null);
  return [options.find((o) => o === value) ?? options[0], (next) => {
    localStorage.setItem(key, next);
    window.dispatchEvent(new Event(PREF_EVENT));
  }];
}

/** Demo roles that have screens. */
export const ROLES = ["Konsultan", "Junior", "Lead", "QA", "Penandatangan", "Klien", "Admin"] as const;
export const useRole = () => usePref<Role>("peran", ROLES);

export function useMedia(query: string) {
  return useSyncExternalStore(
    (listener) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", listener);
      return () => m.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
