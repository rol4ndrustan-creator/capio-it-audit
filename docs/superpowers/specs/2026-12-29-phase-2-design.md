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

## Still open

- A Lead must review the client explanations, terms and samples. All are drafts.
- Library 0.6 changed 42 titles and test instructions. A Lead validates articles again for 0.6. Audits started on 0.5 keep their old texts.
- Phase 3 needs written approval of hosting and security.
