# Phase 1 plan: Capio Audit Quest

Status: revision 2, waiting for approval. No app code exists yet.
Wireframes: `docs/wireframes/one-page.html` (working screen, clickable). `docs/wireframes/phase-1.html` is kept only for the client portal; its home map, control card and Mode Rapat are replaced.

## Revision 2: one working screen

Requested by the owner after revision 1: simpler, full checklist on one page, smaller type, less scrolling, easy tracking and input, no moving between pages.

- **One screen, three parts.** A tracker strip with every active control as a small tile, the checklist, and the form of the selected control. Selecting a control never changes the page.
- **All fields together.** Bukti, Desain, Pelaksanaan, Sampel, Fakta and Putusan sit in one form. The six steps are gone. The footer always says what is still missing.
- **Moving around:** click a tile or row, use the up and down keys, or press Ctrl+Enter to send and open the next unfinished control. Group by session, regulation or status; search by article.
- **Bukti** is a second view of the same list. Each document links to the controls that use it.
- **Profil** opens as a panel over the screen, with all questions on one form.
- **Type:** 12.5px body and 11px labels, both existing Capio Blue sizes (`small`, `overline`). Targets are at least 24px high, 36px on phones for form controls.
- **Mode Rapat** becomes one button, "Sembunyikan Putusan".
- **Capi's tips** become the line "Contoh dan kesalahan umum" in the form.
- **Removed from phase 1:** separate home map, large gauge, daily goal, badges, celebrations. XP is still calculated in the engine and shown only in the user's menu.

This replaces these parts of `PROMPT.md`: section 5 (one control at a time, one question per step, list not default) and most of section 6. Section 2 rules and section 8 logic do not change.

Known trade-off: a dense form teaches a first-time junior less than guided steps. The junior test will show whether that matters; if it does, the fix is better hints in this form, not new pages.

## Goal

A junior who has never seen the app finishes three SNAP controls without asking anyone. We note every hesitation. That test decides whether phase 1 passes, on top of the checks in `PROMPT.md` section 12.

Design effort goes to the four known pains: knowing what is next, chasing evidence, writing facts, choosing the verdict.

## Library check

274 controls, 120 evidence types; all group and session counts match `meta.integrity`. All 12 golden tests reproduce. 14 controls appear in no golden test and get their own scope tests: B06, D14, F05, F06, F07, F08, G03, G04, G05, K22, S11, S20, S21, S22.

## Decisions from the interview

1. **Progress** shows finished work (Menunggu Lead + Lengkap) as the main number, with the approved part separate.
2. **Phase 1 adds** an automatic view-only draft finding and a small Lead queue with Setujui and Kembalikan. The draft satisfies "has a finding" in phase 1; section 8's full finding fields arrive in phase 2.
3. **High risk** is set by the Lead per control, with a reason. Default is normal.
4. **Client texts** for the 120 evidence types are drafted in a separate file and hidden from clients until a Lead approves each one. Phase 2.
5. **Before scope approval** the consultant can prepare the request list. Sending requests and Uji stay locked.
6. **Lead review** is a queue open at any time, grouped by session, approved one control at a time.
7. **Client portal** lists all documents, with those needing action first, then by due date.
8. **Two SNAP roles** make two linked audits with a copied profile. A document is requested and checked once for both.
9. **The Lead may be an auditor on the same audit**, with no special mark. The approver's name and date are still recorded, as for every approval. QA stays separate.
10. **Meetings and desk work** use the same screen. "Sembunyikan Putusan" hides verdicts when the client can see it (revision 2).

## Approaches

| Approach | Trade-off |
|---|---|
| **A. Current state plus change log (recommended)** | Each audit is one record in IndexedDB, and each change adds a log entry. Simple to read and test, and approval resets are traceable. Moves to PostgreSQL cleanly. |
| B. Full event sourcing | Everything is rebuilt from events. Strongest history, but much more work, and phase 1 does not need it. |
| C. localStorage only | Least code. No history, a small size limit, and a rewrite in phase 3. |

The browser log in phase 1 is not tamper-proof. The log nobody can edit comes in phase 3.

## Calls made by the builder; correct any that are wrong

- **Evidence words.** "Diterima" means *received* in the JSON but *accepted* in the interface. Mapping: Belum diterima → Belum dikirim; Diterima → Sedang dicek; Perlu klarifikasi → Perlu diperbaiki; Valid → Diterima; "Tidak ada (dikonfirmasi klien)" keeps its own words, neutral. The engine uses only the JSON words.
- **Next control order:** returned by the Lead; in progress, latest first; ready to test (all evidence Sah), current session first; evidence waiting for a check; marked for later. The card always gives the reason. If nothing can be done, it says who we are waiting for.
- **Hidden answers** do not count. If the audit type changes, old answers to hidden questions are kept but ignored.
- **`minimum_by_package`** (X01 to X08) is shown as written for the client's package. "Tidak disebut" shows "Tanya Lead".
- **Sessions with no controls** (for example, bank kaji ulang uses only session 1) show "Tidak ada kontrol di sesi ini".
- **XP** is given once per control: evidence checked 5, facts complete 10, sample documented 10, returned control fixed 10, finding with a clear cause 10 (phase 2).
- **Verdict conflicts:** every verdict can be chosen and saved. A conflicting one cannot be sent to the Lead.
- **Mascots and logo:** no Capi or Scout files exist yet, so placeholders are used. The logo is a JPEG; a PNG is needed.

## Build order

1. Project setup, tokens from Capio Blue, build-time check of the JSON.
2. `src/audit-engine`, tests first: scope, evidence, sampling, status, findings, three decisions, deadlines, XP. The full engine is built now; phase 2 adds screens.
3. Storage interface with the browser version and change log.
4. Profil and Bukti.
5. Working screen: tracker strip, checklist, control form, sample fields, draft finding.
6. Lead queue on the same screen, role switcher, demo validation.
7. `data/samples-draft.json` for the 32 SNAP controls, then stop for review.
8. Browser tests, accessibility, README, junior test script.

Stack: Next.js, TypeScript strict, Tailwind reading the tokens, Zod for the schema, `idb` for IndexedDB, Vitest, Playwright.

## Not in phase 1

Client portal, full Temuan, QA and rilis screens, calendar screens, Excel export, real sign-in, server, real data.

## Risks

- The repository is public and holds the whole library.
- 84 of 274 controls are not marked as read in the official text: 66 read as summaries, 4 unread, 14 good practice without an article. All 32 SNAP controls are in the summary or unread group. The demo validation action must not hide this.
- Browser storage is per device, so consultant and Lead cannot work from two laptops until phase 3. The demo uses one browser and the role switcher.
