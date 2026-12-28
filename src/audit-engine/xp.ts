import { sampleProblems } from "./sampling";
import { factsComplete, type ControlView } from "./status";
import type { Audit, EngineLibrary } from "./types";

export const XP = { evidence: 5, facts: 10, sample: 10, returnFixed: 10 } as const;

/**
 * XP for good work on one control, each item once. The verdict is never read here, so no answer can pay more than another.
 */
export function controlXp(library: EngineLibrary, audit: Audit, view: ControlView): number {
  const { control, work } = view;
  const evidenceChecked = view.sahCount === control.evidence.length;
  const sampleDone =
    !!control.sample_frequency && !sampleProblems(library, control.sample_frequency, !!audit.highRisk[control.id], work.sample, view.sahCount > 0).length;
  return (
    (evidenceChecked ? XP.evidence : 0) + (factsComplete(work.facts) ? XP.facts : 0) + (sampleDone ? XP.sample : 0) + (work.returnedFixed ? XP.returnFixed : 0)
  );
}

export const totalXp = (library: EngineLibrary, audit: Audit, views: ControlView[]) => views.reduce((sum, v) => sum + controlXp(library, audit, v), 0);
