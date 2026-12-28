# Build "Capio Audit Quest": the guided IT audit workspace

You are building a web app for PT Capio Teknologi Indonesia, an IT security and compliance consultancy in Jakarta. It replaces a heavy spreadsheet that consultants use to run IT audits of Indonesian payment companies, banks and commodity traders.

Two files in this repo are your sources. Read both before you plan. You have no access to the earlier conversations or spreadsheets, and you do not need them.

| File | Decides |
|---|---|
| `data/audit-library.json` | All controls, legal articles, evidence types, profile questions, tips, examples, deadlines and test cases |
| `docs/capio-blue.md` | All colours, type, spacing and components (the Capio Blue design system) |

If they conflict with this file: the JSON wins on audit content, this file wins on behaviour, and Capio Blue wins on looks, except where section 9 says otherwise.

## 1. The goal

One consultant usually handles a whole audit. A junior joins only as backup. The app must make that one person feel guided at every moment: one clear thing to do, a tip, an example, and visible progress.

Judge every screen by this: **a junior consultant who has never seen the app can finish a control without asking anyone.**

Order of priority when two things conflict:
1. The audit result is correct and traceable.
2. It is simple.
3. It is fun.

## 2. Rules you may not break

1. **Never invent or reword regulation.** Show `legal_basis`, `rule_summary`, `pass_if` and `fail_if` exactly as they are in the JSON. Do not add controls, articles, deadlines or numbers. If something is missing, show "Tanya Lead".
2. **Block unvalidated articles.** A control cannot reach "Lengkap" until a Lead has validated its article in the library. Validation happens once per control and library version, not once per client.
3. **Never reward a verdict.** "Tidak memenuhi" and "Memenuhi" earn the same XP. No XP for speed. Points must never push someone towards a nicer audit result.
4. **QA is independent.** The QA person cannot be the Lead or an auditor on the same audit.
5. **Clients never see draft work.** They see their evidence requests, their answers to released findings, and nothing else.
6. **No real client data in this phase.** Use a fictional client, "PT Contoh Pay Indonesia". Do not commit secrets, real client names or evidence.
7. **Be honest about coverage.** Show `known_gaps` to the Lead during scope approval, filtered by audit type. The Lead must tick "Sudah saya periksa" before approving. The app never says that an audit guarantees regulator acceptance.
8. **Evidence is stored as a link, not as an uploaded file**, until hosting and security are approved (section 11).

## 3. Who uses it

| Role | Can do |
|---|---|
| Konsultan | Runs the audit: profile, evidence, testing, findings |
| Junior | Works only on items the consultant hands over; the consultant reviews them |
| Lead | Validates articles, approves scope, approves or returns each control |
| QA | Runs the 14 QA checks and signs off |
| Klien | Provides evidence links and responds to released findings |
| Admin | Manages users, team certificates, library versions |

Enforce permissions on the server as soon as there is one. Hiding a button is not access control.

## 4. The journey

Five stages on one map. A stage opens when it can be worked on, and always says why if it is locked.

1. **Profil.** Ask `profile_questions` one at a time, like a short interview. Use `show_when`, show `tip`. End with "Audit ini punya 65 kontrol dan N dokumen", calculated live.
2. **Bukti.** Build the request list automatically from the active controls. Each evidence type is requested once even if many controls need it.
3. **Uji.** Test by client meeting, not by control ID. Use the four `sessions`. This is the heart of the app (section 5).
4. **Temuan.** A failed control creates a draft finding with the title, article and facts already filled in.
5. **QA dan rilis.** The 14 `qa_checks`, final approvals, then release.

Starting work in stage 3 does not require all evidence, only the evidence for that control.

## 5. The main screen: one control at a time

Never show the full list as the default. Show one card with a short step flow. One question per step, large buttons, Enter to continue, autosave always.

1. **Pahami:** the title and rule in two or three lines. "Kenapa ini penting?" opens the article and official link.
2. **Siapkan bukti:** the documents needed and their status. Missing one? One tap adds it to the client request.
3. **Cek desain:** show `test_design`. Answer with `answer_options.design`.
4. **Cek pelaksanaan:** show `test_operation`. Answer with `answer_options.operation`. If the control has a `sample_frequency`, open the sample helper here.
5. **Tulis fakta:** a guided sentence, not an empty box: *Saya memeriksa [apa], [jumlah], hasilnya [hasil], pengecualian [apa atau tidak ada].* The consultant can edit the final sentence.
6. **Putusan:** show `pass_if` and `fail_if` side by side. Suggest which verdicts fit the answers so far, but the consultant always chooses.

A side panel, "Capi bantu", stays available and changes with each step: tip, `common_mistake`, and samples.

**Samples.** Each control needs three: one Memenuhi, one Tidak memenuhi, one Bukti belum cukup. The JSON has one, in `example_note`.
- Show `example_note` with the label "Contoh fiktif". Do not label its verdict automatically, because it varies by control.
- Draft the missing samples in a separate file, `data/samples-draft.json`. Base them only on that control's `pass_if`, `fail_if` and `rule_summary`. Never add a new rule or number.
- Mark each one "Draf, belum dicek Lead". Do the SNAP controls (S and T) first, and stop there for review.

Also provide:
- **Lanjutkan:** one button on the home page that opens the next useful control.
- **Minta bantuan:** hands one control to a junior or asks the Lead a question.
- **Tandai nanti:** skip without losing the place.
- A list view with filters (sesi, status, label) for people who want it.

## 6. Make it feel like a game, for adults at work

- **Map:** the five stages as a Stepper. The four sessions are four cards inside stage 3.
- **Progress:** one bar per session and one gauge for the whole audit. Show "12 dari 65", not only a percentage.
- **XP** for good work only: evidence checked, facts complete, a sample documented, a returned control fixed, a finding with a clear cause.
- **Badges** tied to quality, such as "Bukti Lengkap", "Nol Dikembalikan" or "Sesi Selesai".
- **Daily goal** the user chooses. No streak that punishes days off.
- **Celebration:** short, when a session or stage is finished. Respect `prefers-reduced-motion`.
- **Capi** the robot gives tips and guidance. **Scout** the detective appears for testing and findings. Use the PNG files in `public/mascots`. If they are missing, use a neutral placeholder. Never draw your own version.
- XP is private to the user and the Lead, does not affect bonuses, and never appears in the client portal or in any report.

Tone: a friendly senior colleague. Short sentences. Never childish, never sarcastic about mistakes.

## 7. Client portal

The client must understand it in ten seconds:
- "Anda perlu menyiapkan 8 dokumen lagi", with a progress bar.
- One card per document: what it is, why it is needed in plain words, what a good file looks like, due date, and one field for the link.
- Statuses: Belum dikirim, Sedang dicek, Perlu diperbaiki (with the reason), Diterima.
- "Dokumen ini tidak ada" asks for a short explanation and a signed letter link. The consultant then confirms it.
- Findings appear only after the Lead releases them. The client adds a response, PIC and target date.

Do not show verdicts, facts, XP or internal notes.

## 8. Audit logic

Put this in one pure, tested module with no UI code: `src/audit-engine`.

**Active controls.** Evaluate `applies_when` with three results: yes, no, unknown. `all`, `any` and `{field, in}` can be nested. An empty field is unknown. Unknown means "Lengkapi Profil", never "tidak berlaku".

For `peran = Non-PJP Pengguna Layanan`, apply `override_for_non_pjp` where it exists.

A Lead can force a control in or out of scope, but must write a reason.

**Profile stops:**
- `bangun = Ya`: stop, the scope must change.
- `terima = Tolak`: stop, the engagement is rejected.
- `scope` must be Ya.
- `tahap = Pra-operasional` requires `tingkat = Uji desain saja`.
- `SI = Tidak` is only valid for Paket 3.
- The end date cannot be before the start date.
- QA cannot equal the Lead or any auditor.

**Evidence is valid ("Sah")** when its status is Valid or "Tidak ada (dikonfirmasi klien)", and it has a link, and it has a checker with a date.

**Control status.** Return the first one that applies:
1. Profile answers missing: "Lengkapi Profil"
2. Lead scope change without a reason: "Lead: tulis alasan lingkup"
3. Not active: "Di luar lingkup"
4. Verdict is Tidak berlaku: needs a reason, then go to step 16
5. No design result
6. No operation result
7. `tingkat = Uji desain saja` but operation is not "Tidak diuji"
8. No facts
9. No evidence linked, unless the verdict is Bukti belum cukup
10. Linked evidence is not Sah
11. No verdict
12. Full testing level, operation "Tidak diuji", and the verdict is not Bukti belum cukup
13. Verdict conflicts with the results. Memenuhi needs design "Sesuai" and no exception or failure in operation. Memenuhi sebagian and Tidak memenuhi need at least one problem in design or operation
14. Bukti belum cukup without a limitation, or a failed verdict without a finding
15. `sample_frequency` exists and operation was tested: the sample must be "Cukup". If operation is "Berjalan", failed samples must be 0
16. Lead steps: article read, article validated, then the control approved. "Kembalikan" shows the Lead's note
17. "Lengkap"

**Samples.** Minimum = the smaller of the population and the value in `sampling.table`. "Cukup" needs: population size, confirmation that the population is complete, selection method, item IDs, tested count at or above the minimum, failed count, and evidence. The consultant picks the sample, never the client.

**Findings** need: condition, cause (or "Belum diketahui"), impact, recommendation, evidence, both scores, score reason, client response (or "Belum ada per tanggal"), PIC, target and status. "Closed terverifikasi" also needs repair evidence and a verifier. Finding type: Praktik baik = "Saran perbaikan", Bersyarat = "Ketidaksesuaian bersyarat", others = "Ketidaksesuaian". Use `finding_score`.

**Three separate decisions**, each always shown with its reason:
- *Siap untuk QA:* profile, all active controls and all findings are complete.
- *Laporan boleh terbit:* ready for QA, all QA checks are Lulus or Tidak berlaku with a reason, and the Lead, QA and signatory have approved with dates.
- *Kesimpulan positif:*
  - "Belum bisa dinilai" until ready for QA.
  - "Tidak" if any Wajib control is Tidak memenuhi or Bukti belum cukup, or if this is a BI PJP perubahan sistem audit with an open finding.
  - "Putusan Lead" if any other control is Tidak memenuhi or Bukti belum cukup, or any Wajib control is Memenuhi sebagian.
  - "Ya" otherwise. Add "Terbatas pada desain" for design-only audits.

**Deadlines.** Use `incident_limits` and `calendar`. Admin enters the official holidays; do not guess them. For BI PJP audits, the report is due 10 working days after it is finished. Use the Asia/Jakarta time zone.

**Library versions.** An audit keeps the library version it started with. Changing any answer after Lead approval resets that approval and is logged.

## 9. Look and feel: Capio Blue

Follow `docs/capio-blue.md`. If a Capio Blue skill or its files (`tokens.json`, `components/bundle.css`, `assets/capio-logo.png`) are available, use those files instead of rebuilding them. Otherwise build the components from the token values in the document.

That document was written for the Capio CMS. **Use its tokens and component styles. Do not copy CMS features** such as incentives, daily schedule, kickoff, project registration, CMS roles or CMS menus.

**Main points**
- Primary is Blue 600 `#2454E0`, on canvas `#F2F3F6` with white 20px cards. Light theme only.
- Plus Jakarta Sans everywhere, including codes such as BKT-014.
- One primary button per view. On the control card it is always the next step.
- Navy and red from the logo are not interface colours.
- No dark mode. No padlock or hacker artwork, except the small lock icon on a locked Stepper step.

**Which component to use**

| In this app | Capio Blue component |
|---|---|
| Five stages (the map) | Stepper, with done, current and locked steps. Locked steps say when they open |
| Four sessions in Uji | Four Cards, each with an icon, name, "12 dari 22" and a progress bar |
| Overall progress | ProgressGauge, once on the home page |
| Next task | Reminder card with the "Lanjutkan" button |
| Control list and evidence list | Table with filters and paging |
| Client document cards | FileReview card layout, with a link field in place of the upload |
| Deadline and page-wide warnings | Alert |
| Field errors | Inline under the field, never a banner |
| Short explanations | Tooltip. Never the only place for something the user must act on |

**Status colours.** Always a word with the colour.

| Item | success | info | warning | danger | neutral |
|---|---|---|---|---|---|
| Control | Lengkap | Sedang dikerjakan | Menunggu Lead | Dikembalikan | Belum mulai, Di luar lingkup |
| Verdict | Memenuhi | | Memenuhi sebagian, Bukti belum cukup | Tidak memenuhi | Tidak berlaku |
| Evidence | Diterima | | Sedang dicek | Perlu diperbaiki | Belum dikirim |
| Finding status | Closed terverifikasi | In Progress | | Open | |
| Finding level | | Low | Medium | High, Critical | |

Control labels are not statuses. Use category badges without a dot: Wajib violet, Bersyarat orange, Praktik baik teal. "Pasal belum dicek" is a warning badge.

**Where this app differs from the CMS**
- The interface is in simple Bahasa Indonesia. Keep Title Case on buttons ("Simpan Jawaban", "Minta Bantuan"). Dates read "26 Nov 2026", times "14:00". Code and docs are in English.
- The fixed CMS status words do not apply. Use the words in the table above.
- The control card has no table. It shows one question at a time, with large answer buttons in the style of the client survey.
- Mascots may appear only in the help panel, empty states and celebrations. Never on tables, findings, reports or beside a failed verdict.
- XP and badges use blue and neutral only. Success green stays reserved for finished work.

**Access.** Laptop first, and fully usable on a phone for the client portal. Meet WCAG 2.2 AA: keyboard use, visible focus, labels, and reduced motion.

## 10. Technology

- Next.js with TypeScript in strict mode. Tailwind is fine if its theme reads the Capio Blue tokens. No colour, radius or font value outside the token file.
- Validate the JSON with a schema at build time. The build fails if it does not match, or if the counts differ from `meta.integrity`.
- In phase 1, keep data in the browser behind a small storage interface, so a database can replace it without changing screens.
- Vitest for the engine, Playwright for the main journeys.
- Keep it deployable as a container, so the hosting location stays open.
- Few dependencies. Explain any large one.

## 11. Phases

Stop after each phase, show me what works, and wait for my approval.

**Phase 1: prototype, fictional data only**
- The audit engine with all tests
- Profil, Bukti and Uji for every audit type
- Samples for the SNAP controls, for review
- Map, progress and Capi's help panel
- A role switcher for the demo

**Phase 2: complete the flow**
- Temuan, Lead review, QA and rilis, calendar and incident calculator
- Client portal screens
- Export of the full working paper to Excel

**Phase 3: real use. Do not start without my written approval of hosting and security.**
- PostgreSQL, sign-in with multi-factor authentication, server-side permissions per audit
- An audit log that nobody can edit, encryption, backups with a restore test
- Data location, retention and client contract terms confirmed first
- A security test before the first real client

**Later:** a Word report from Capio's templates, and a connection to the Capio CMS. Prepare for the CMS with stable IDs, but do not build it now.

For the phase 1 demo, a Lead can validate articles with one fictional "Validasi semua untuk demo" action, clearly labelled as demo and removed before phase 3.

## 12. Definition of done for phase 1

- A completeness test confirms every control and evidence type in the JSON can be reached in the app: 274 controls and 120 evidence types, with the counts in `meta.integrity`.
- For every case in `golden_tests`, the engine returns exactly the same `active_controls` and the same `requested_evidence_count`. These profiles hold only the choice answers that decide the scope, so names and dates are missing on purpose.
- Tests cover every status in section 8, including the blocked ones: missing name, QA equal to the Lead, Capio built the control, invalid evidence, verdict conflict, too few samples, unvalidated article.
- A Playwright test completes one control from start to finish, reloads the page, and finds everything saved.
- A test proves that Memenuhi and Tidak memenuhi give the same XP.
- No console errors. Type check, lint and tests pass.
- `README.md` explains how to run it and how to update the library.

## 13. How to start

1. Read this file, the JSON and Capio Blue. Report the number of controls and evidence types you found (expected: 274 and 120), and the count per group. Stop if they do not match.
2. Create a short `CLAUDE.md` with the rules from section 2, so every later session keeps to them.
3. Show me a short plan and simple wireframes for three screens: the home map, the control card and the client portal.
4. Ask me at most three questions, only if the answer changes the design.
5. After I approve, build the engine and its tests first, then the screens.

If anything here conflicts with the JSON, stop and ask me.
