# Phase 2 design: findings, QA, release, portal, calendar, working paper

Scope from `PROMPT.md` section 11, phase 2. Started at the owner's request on 29 December 2026. Fictional data only.

## Decisions

- **A finding has four stages:** draft, waiting for the Lead, returned, released. Changing its content after release takes it back from the client. An answer from the client does not.
- **Ready for QA** needs every control Lengkap and every finding complete and released.
- **Later changes cancel approvals.** A change that affects the audit result removes report approvals and marks finished QA checks "Cek ulang".
- **An issued audit is locked,** except follow-up of findings. Only the Lead can reopen it, with a reason, and it is logged.
- **The portal is one view of the engagement.** Two linked SNAP audits ask for a shared document once. Audits on different library versions stay separate, so texts always match.
- **The engine decides what a client sees** (`clientView`), not the screens. Verdicts, facts, score reasons, XP and internal notes are not in it; a test checks this.
- **A client cannot confirm that a document does not exist.** They explain it and link a signed letter; the consultant confirms.
- **Holidays are never guessed.** Calendar items whose holiday rule the library marks as unverified say so.

## Differences from the brief

- **No XP for "a finding with a clear cause".** Findings only come from failed verdicts, so this would reward a verdict, which rule 3 forbids.
- **The report itself is not produced.** The app records approvals and the issue date.
- **QA check 12 asks about team certificates.** The app does not store them, so QA checks this outside the app.
- **Role names are demo names.** They are not matched with the names in the profile until phase 3 adds sign-in.

## Path to the report (added after the phase 2 review)

- **Five stages are the main navigation** (`stages` in the engine): profile, documents, controls, findings, QA and release. The list of audits uses the same answer.
- **One next step per role** (`nextStep`) carries people from the last control to findings, QA and approval.
- **The library's English status words are translated on screen and in exports.** Stored values and the JSON are unchanged. QA hints keep the library text and add where to look in the app.
- **An AI writes the report from one file.** The app decides verdicts, levels, counts and conclusion; the AI only writes. A Lead must check the format against what the regulator asks for.

## Less on one screen (added after the owner tried the app)

- **One step at a time.** The control form and the profile open the next step when the last one is done. Finished steps stay open, and any step can be opened early. Lead, QA and the compact view see everything.
- **One session at a time.** The checklist opens the session with the next control. "Buka Semua" opens the rest and is remembered. The session cards are gone: the group headings show the same counts.
- **Filters and downloads are in two small menus.** The compact view keeps them in one row.
- **A first visit has one blue button,** a role choice and three lines on how it works.

## Report outline

- **The AI file follows Capio's report template BI-02** (`src/audit-engine/report.ts`, `src/ui/report-pack.ts`): same chapters, numbers and tables. The template itself is not in this public repository. Its fixed sentences are marked "[SALIN DARI TEMPLATE]", so attach the template together with the file.
- **The link from control to template area is a draft** until a Lead checks it. Other audit types keep the chapters and use the control groups as areas.
- **Articles come only from the library,** also where the template prints its own.
- **Area conclusions are proposals.** The app proposes the four template words from verdicts and levels. An open Medium finding, or open advice, always goes to the Lead. An area with an unfinished control has no conclusion yet.

## Still open

- A Lead must review the client explanations, terms and samples. All are drafts.
- Library 0.6 changed 42 titles and test instructions. A Lead validates articles again for 0.6. Audits started on 0.5 keep their old texts.
- Phase 3 needs written approval of hosting and security.
