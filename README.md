# Capio Audit Quest

Guided IT audit workspace for PT Capio Teknologi Indonesia. Phase 1 is a prototype with fictional data only: everything is stored in the browser, and there is no sign-in or server storage.

## Run it

Needs Node.js 22.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and choose "Contoh SNAP" or "Contoh BI PJP Tahunan". Switch between Konsultan, Junior and Lead in the menu at the top right. Juniors test controls in parallel with the consultant; only the Lead approves. Help texts live in `data/help-draft.json` and are drafts until a Lead has checked them.

`npm run build` then `npm start` runs the production version. The build output in `.next/standalone` needs only Node.js, so it can go into a container.

## Public demo

https://rol4ndrustan-creator.github.io/capio-it-audit/

`.github/workflows/pages.yml` publishes it on every push to `main`, after the types, lint and engine tests pass. The site is static: each visitor's data stays in their own browser. It has no sign-in, so anyone with the link can read the whole audit library. Fictional data only.

One-time setup: Settings, Pages, Source: GitHub Actions. To stop the site, choose Unpublish site on the same page.

To run the browser tests against it:

```bash
SITE_URL=https://rol4ndrustan-creator.github.io/capio-it-audit/ npm run e2e
```

## Test data and use cases

"Muat Data Uji" on the start page loads 16 fictional audits in different states (`src/ui/demo-scenarios.ts`). They are built with normal actions, so each state is one the app can really reach. "Hapus Semua Data" clears the browser, log included.

`docs/use-case-test.xlsx` has 45 use cases for a person to run. `tests/e2e/use-cases.spec.ts` runs the same cases, with the same numbers. Change both together.

## Excel export

"Ekspor Excel" downloads the checklist as it stands: summary, one row per control, all details, and the documents (`src/ui/export.ts`). It is an internal file and holds verdicts and facts, so it must not go to a client. The file is made in the browser with `write-excel-file`, loaded only on click. This is not yet the full working paper of phase 2: complete findings, QA and release are missing.

## Check it

`npm run check` runs types, lint, engine tests, the build and the browser tests. The browser tests use the production build, so run `npm run build` before `npm run e2e` on its own. On a new machine, run `npx playwright install chromium` once.

## Where things are

| Path | Holds |
|---|---|
| `data/audit-library.json` | All audit content. The only source of controls, articles and limits |
| `data/samples-draft.json` | Draft samples for the SNAP controls, waiting for a Lead's review |
| `src/library` | Schema and integrity check of the library |
| `src/audit-engine` | All audit logic. Pure, no UI code. `applyAction` is the only way state changes |
| `src/storage` | Storage interface and the browser version |
| `src/ui`, `src/app` | Screens and styles. Raw colours and fonts live only in `src/app/tokens.css` |

## Update the library

An audit keeps the library version it started with.

1. Copy the current file to `data/audit-library-<version>.json`.
2. Replace `data/audit-library.json`. Raise `meta.version` and update `meta.integrity`.
3. In `src/library/index.ts`, import the old copy and add it to `versions`, so older audits still open.
4. Update `library_version` in `data/samples-draft.json` after checking the samples against the new text.
5. Run `npm run check`. The build stops if the file does not match its schema or its own counts.

Article validations belong to one library version, so a Lead validates again after an update.

## Limits of phase 1

- Data stays in one browser on one device. Clearing browser data deletes it.
- Roles are a demo switch, not access control. The change log is not tamper-proof.
- Not built yet: full Temuan, QA and release screens, calendar, client portal, Excel export. Their rules are already in the engine and tested.
- Remove "Validasi Semua untuk Demo", "Muat Data Uji" and "Hapus Semua Data" before phase 3.
