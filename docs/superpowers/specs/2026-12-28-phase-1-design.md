# Phase 1 plan: Capio Audit Quest

Status: revision 4, approved by the owner on 28 December 2026. Phase 1 is built; the junior test is still open.

Changes made while building:
- Plain CSS that reads `src/app/tokens.css`, not Tailwind. One dependency fewer; a test keeps raw colours out of other files.
- All sessions start open, so the full checklist is visible at once. Each can be folded.
- Next control: returned, in progress, all evidence accepted, all evidence waiting for a check, evidence incomplete, marked for later. Within each step the library order is used.
- No mascot appears in the phase 1 screens, because the files do not exist yet.
- An audit with SNAP added also shows the known gaps of the SNAP audit.
- The audit id is in the query (`/audit?id=`), so the app also builds as static files.
- 28 December 2026: the owner chose an open GitHub Pages link for the demo, without sign-in, knowing the library is readable there. Fictional data only. This is not the hosting approval that phase 3 needs.
- 29 December 2026: at the owner's request, a checklist export to Excel was pulled forward from phase 2. The high-risk option shows only for controls with a sample, because it changes nothing else.
Wireframes: `docs/wireframes/checklist.html` (main page and pop-up, clickable). `docs/wireframes/phase-1.html` is kept only for the client portal; its home map, control card and Mode Rapat are replaced.

## Revision 3: one main page, details in a pop-up

Requested by the owner: fewer pages, full checklist in one place, easy tracking and input, but not cramped. Scrolling is fine.

- **Main page, scrolls normally.** Overall progress with one "Lanjutkan" button, four session cards, then the full checklist. Each row shows the full title, full article, evidence count, verdict and status.
- **Sessions fold open and closed.** A session card jumps to its section. The search and filter bar stays visible while scrolling. Group by session, regulation or status.
- **Pop-up for one control.** Rule, evidence links, design, operation, sample, facts and verdict in one form. Arrows move to the previous or next control. "Kirim dan Lanjut" sends it and opens the next unfinished one. The footer always says what is still missing. On phones it fills the screen.
- **Bukti** is a second view of the same page. Each document links to the controls that use it.
- **Profil** also opens as a pop-up.
- **A separate page only when a pop-up is too small:** first-time audit setup, the Lead queue, and in phase 2 Temuan, QA and the client portal.
- **Two views, one switch** (revision 4). "Nyaman" is the default described above. "Ringkas" shows everything on one screen: a tile for every control, the list, and the form beside it instead of in a pop-up. The choice belongs to the user, is remembered, and never changes data. Both views use the same components and the same form, so rules cannot differ between them. Under 900px wide only Nyaman is available.
- **Type:** Nyaman uses Capio Blue `body` (14px) and `small` (12.5px). Ringkas uses `small` and `overline` (11px).
- **Mode Rapat** becomes one button, "Sembunyikan Putusan". **Capi's tips** become "Contoh dan kesalahan umum" in the pop-up.
- **Removed from phase 1:** separate home map, large gauge, daily goal, badges, celebrations. XP is still calculated in the engine and shown only in the user's menu.

This replaces these parts of `PROMPT.md`: section 5 (one control at a time, one question per step, list not default) and most of section 6. Section 2 rules and section 8 logic do not change.

Known trade-off: one form teaches a first-time junior less than guided steps. The junior test will show whether that matters; if it does, the fix is better hints in this form, not new pages.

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
10. **Meetings and desk work** use the same page. "Sembunyikan Putusan" hides verdicts when the client can see it.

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

## Changes after the owner's review, 29 December 2026

- **Junior works in parallel.** The brief says a junior works only on items handed over and that the consultant reviews them. The owner asked for juniors to work side by side, so a junior can now check evidence, test any control and send it to the Lead. Handing over is optional: it puts a control at the top of the junior's list and locks nothing. The Lead can hand over too. The Lead still approves every control and validates every article; a junior cannot, because CLAUDE.md rule 2 reserves that for a Lead.
- **Help texts.** `data/help-draft.json` explains the terms and the 120 document types, with a fictional example each. They are drafts and marked as such. `check: true` marks terms whose meaning has not been compared with the official text. The owner then approved 42 simpler titles and test instructions, applied as library 0.6 and listed in `docs/wording-proposal.md`. Rule texts are unchanged.
- **Lead note on the gaps.** Optional, saved as `gapsNote`, logged, and included in the Excel export. It does not affect approval.

## Build order

1. Project setup, tokens from Capio Blue, build-time check of the JSON.
2. `src/audit-engine`, tests first: scope, evidence, sampling, status, findings, three decisions, deadlines, XP. The full engine is built now; phase 2 adds screens.
3. Storage interface with the browser version and change log.
4. Profil and Bukti.
5. Main page: progress, session cards, checklist; control pop-up, sample fields, draft finding.
6. Lead queue, role switcher, demo validation.
7. `data/samples-draft.json` for the 32 SNAP controls, then stop for review.
8. Browser tests, accessibility, README, junior test script.

Stack: Next.js, TypeScript strict, Tailwind reading the tokens, Zod for the schema, `idb` for IndexedDB, Vitest, Playwright.

## Not in phase 1

Client portal, full Temuan, QA and rilis screens, calendar screens, Excel export, real sign-in, server, real data.

## Risks

- The repository is public and holds the whole library.
- 84 of 274 controls are not marked as read in the official text: 66 read as summaries, 4 unread, 14 good practice without an article. All 32 SNAP controls are in the summary or unread group. The demo validation action must not hide this.
- Browser storage is per device, so consultant and Lead cannot work from two laptops until phase 3. The demo uses one browser and the role switcher.
