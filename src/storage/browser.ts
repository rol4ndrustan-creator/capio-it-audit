import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { EMPTY_WORKSPACE, type Audit, type EvidenceMap, type LogEntry, type Validations, type Workspace } from "@/audit-engine";
import type { AuditStore } from "./types";

type StateValue = Audit | EvidenceMap | Validations;

interface Schema extends DBSchema {
  /** Keys: "audits/<id>", "evidence/<engagementId>", "validations". */
  state: { key: string; value: StateValue };
  log: { key: number; value: LogEntry; indexes: { control: [string, string] } };
}

function toWorkspace(keys: string[], values: StateValue[]): Workspace {
  const ws: Workspace = structuredClone(EMPTY_WORKSPACE);
  keys.forEach((key, i) => {
    const [kind, id] = key.split("/");
    if (kind === "audits") ws.audits[id] = values[i] as Audit;
    else if (kind === "evidence") ws.evidence[id] = values[i] as EvidenceMap;
    else ws.validations = values[i] as Validations;
  });
  return ws;
}

/** Only the records that changed. */
function changedRecords(before: Workspace, after: Workspace): [string, StateValue][] {
  const out: [string, StateValue][] = [];
  for (const kind of ["audits", "evidence"] as const)
    for (const [id, value] of Object.entries(after[kind])) if (before[kind][id] !== value) out.push([`${kind}/${id}`, value]);
  if (before.validations !== after.validations) out.push(["validations", after.validations]);
  return out;
}

export function browserStore(): AuditStore {
  let opened: Promise<IDBPDatabase<Schema>> | undefined;
  const channel = new BroadcastChannel("capio-audit");
  const db = () =>
    (opened ??= openDB<Schema>("capio-audit", 1, {
      upgrade(d) {
        d.createObjectStore("state");
        d.createObjectStore("log", { autoIncrement: true }).createIndex("control", ["auditId", "controlId"]);
      },
    }));

  return {
    async load() {
      const tx = (await db()).transaction("state");
      const [keys, values] = await Promise.all([tx.store.getAllKeys(), tx.store.getAll()]);
      return toWorkspace(keys, values);
    },
    async update(change) {
      // One transaction, so tabs take turns and the log never disagrees with the state.
      const tx = (await db()).transaction(["state", "log"], "readwrite");
      const state = tx.objectStore("state");
      const [keys, values] = await Promise.all([state.getAllKeys(), state.getAll()]);
      const before = toWorkspace(keys, values);
      try {
        const { workspace, log } = change(before);
        for (const [key, value] of changedRecords(before, workspace)) void state.put(value, key);
        for (const entry of log) void tx.objectStore("log").add(entry);
        await tx.done;
        channel.postMessage("changed");
        return workspace;
      } catch (error) {
        tx.done.catch(() => {});
        try {
          tx.abort();
        } catch {
          // Already ended by the browser.
        }
        throw error;
      }
    },
    async clear() {
      const tx = (await db()).transaction(["state", "log"], "readwrite");
      await Promise.all([tx.objectStore("state").clear(), tx.objectStore("log").clear(), tx.done]);
      channel.postMessage("changed");
    },
    async history(auditId, controlId) {
      return (await (await db()).getAllFromIndex("log", "control", [auditId, controlId])).reverse();
    },
    onOutsideChange(listener) {
      channel.addEventListener("message", listener);
      return () => channel.removeEventListener("message", listener);
    },
  };
}
