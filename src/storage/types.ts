import type { LogEntry, Workspace } from "@/audit-engine";

export type Change = (workspace: Workspace) => { workspace: Workspace; log: LogEntry[] };

/** Everything the screens need from storage. A database can replace the browser version without changing a screen. */
export interface AuditStore {
  load(): Promise<Workspace>;
  /** Applies a change to the latest saved state and appends its log entries, all or nothing. */
  update(change: Change): Promise<Workspace>;
  /** Log entries of one control, newest first. */
  history(auditId: string, controlId: string): Promise<LogEntry[]>;
  /** Every log entry of one audit, oldest first within each control. */
  auditLog(auditId: string): Promise<LogEntry[]>;
  /** Removes everything, the log included. Only for resetting test data. */
  clear(): Promise<void>;
  /** Called when another tab saved something. Returns the unsubscribe function. */
  onOutsideChange(listener: () => void): () => void;
}
