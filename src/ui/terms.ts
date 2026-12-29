import help from "../../data/help-draft.json";

export interface Term {
  term: string;
  meaning: string;
  also?: string[];
  /** The meaning still has to be compared with the official text. */
  check?: boolean;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Short capital forms such as SK or DC must match as written; ordinary words match in any case.
const pattern = (name: string) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, /^[A-Z0-9 ]+$/.test(name) ? "gu" : "giu");

/** Longest names first, so "SOC 2" is not also read as "SOC". */
const NAMES = (help.terms as Term[])
  .flatMap((term) => [term.term, ...(term.also ?? [])].map((name) => ({ term, name, find: pattern(name) })))
  .sort((a, b) => b.name.length - a.name.length);

/** The glossary entries used in a text, in alphabetical order. */
export function termsIn(text: string): Term[] {
  const found = new Set<Term>();
  let rest = text;
  for (const { term, find } of NAMES) {
    const next = rest.replace(find, "\n");
    if (next !== rest) found.add(term);
    rest = next;
  }
  return [...found].sort((a, b) => a.term.localeCompare(b.term, "id"));
}
