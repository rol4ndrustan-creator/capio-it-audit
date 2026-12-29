import type { NextConfig } from "next";
import raw from "./data/audit-library.json";
import raw05 from "./data/audit-library-0.5.json";
import { parseLibrary } from "./src/library/schema";

// The build stops here if the library (or an older version still in use) does not match its schema or its own counts.
parseLibrary(raw);
parseLibrary(raw05);

/** Set only for GitHub Pages, e.g. "/capio-it-audit": exports static files served under that path. */
const pagesPath = process.env.PAGES_BASE_PATH;

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  ...(pagesPath
    ? { output: "export", basePath: pagesPath, trailingSlash: true, images: { unoptimized: true } }
    : { output: "standalone" }),
};
export default config;
