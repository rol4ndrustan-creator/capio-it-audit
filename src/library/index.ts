import raw from "../../data/audit-library.json";
import type { Library } from "./schema";

// next.config.ts validates this file with the schema before every build and dev start.
const current = raw as unknown as Library;

/** Every version still used by an audit. See README, "Update the library". */
const versions: Record<string, Library> = { [current.meta.version]: current };

export const currentLibrary = current;
export const getLibrary = (version: string): Library | undefined => versions[version];
export type { Library };
