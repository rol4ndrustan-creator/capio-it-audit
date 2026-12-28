import type { NextConfig } from "next";
import raw from "./data/audit-library.json";
import { parseLibrary } from "./src/library/schema";

// The build stops here if the library does not match its schema or its own counts.
parseLibrary(raw);

const config: NextConfig = { output: "standalone", poweredByHeader: false, reactStrictMode: true };
export default config;
