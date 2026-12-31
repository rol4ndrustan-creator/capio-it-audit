# Handoff: Training Materials for Capio Audit

For the chat that will build the training. It has no access to the chat that built the app, and does not need it. Everything is in this repository.

## 1. What to build

Two materials, in Bahasa Indonesia, for people at Capio who run IT audits.

| | A. Proses Audit | B. Cara Memakai Aplikasi |
|---|---|---|
| Question it answers | What is an audit, and what must I prepare before I talk to the client? | How do I do my part in the app, and how do I fill in a control? |
| Used for | Training, and the internal kick-off of each audit | Training, and looking things up while working |
| Readers | Konsultan, Lead, Junior. Short parts for QA and Penandatangan | The same, with a track per role |
| Form | Slides that a person presents (PPTX or HTML) | Slides for the flow, plus an HTML guide to all 274 controls with search |

Why the guide is separate: 274 controls do not fit in slides. Slides teach the method with a few worked examples. The guide answers "how do I fill in E07?".

Look: Capio Blue (`docs/capio-blue.md`), with the logo and mascots in `public/mascots/`, so the training matches the app. The owner decided it does not need to match the company profile.

Do not change the app and do not push to `main`: that publishes the website. Save the training in `docs/training/` on your own branch, unless the owner wants it kept out of this public repository.

## 2. Ask the owner first

Ask these before building, one at a time, with your recommendation:

1. **Who may see it?** This repository and its website are public. Recommended: keep the finished training out of the public website until the owner decides.
2. **Which file format comes first?** Recommended: PPTX for material A, because people will present and edit it. HTML for material B, because the control guide needs search.
3. **Who is the Lead that checks the content?** Nothing here has been checked by a Lead yet.
4. **Does Capio have its own kick-off agenda, request letter or NDA steps?** They are not in this repository. See section 6.

Show an outline and get approval before making slides. Then show one sample slide before making the rest.

## 3. Files

| File | Use it for |
|---|---|
| `docs/training/training-data.json` | One record per control with everything needed to teach it. Also terms, profile questions, samples, QA checks, calendar, incident limits, sources and known gaps |
| `docs/training/preparation.md` | Per audit type: questions, documents per client meeting, and what is not covered |
| `docs/training/screens/` | 13 screenshots of the app, fictional data, 2880 × 1800 |
| `docs/training/build-data.mjs` | Rebuilds the first two files after the library changes |
| `docs/use-case-test.xlsx` | 72 practice cases with steps and expected results |
| `docs/junior-test-bahan.md` | Three case studies with document contents, for exercises |
| `docs/junior-test.md` | The answers to those three. For trainers only |
| `data/audit-library.json` | The source of truth for audit content |
| `public/mascots/` | Logo and mascots. Never redraw them |

App: https://rol4ndrustan-creator.github.io/capio-it-audit/ . Open "Data untuk Uji Coba" and press "Muat Data Uji" to get 16 practice audits.

### Fields of one control

| Field | Teach it as |
|---|---|
| `title`, `rule_summary`, `legal_basis` | What the rule asks |
| `label` | Wajib, Bersyarat, Praktik baik, or Pasal belum dicek |
| `article_status` | How well the article was checked. Show it |
| `session_name` | Which client meeting it belongs to |
| `evidence` | Documents: `name`, `why` (for the client), `contains` (what to look for), `example` |
| `test_design` | How to answer "Desain: apakah aturannya sudah benar?" |
| `test_operation` | How to answer "Pelaksanaan: apakah benar dijalankan?" |
| `sample_frequency`, `sample_minimum` | How many items to check, or null for no sample |
| `minimum_by_package` | Minimum numbers per BI package, where they exist |
| `pass_if`, `fail_if` | The criteria for the verdict |
| `common_mistake`, `example_note` | A warning and one fictional example |
| `draft_samples` | Example facts for three verdicts. Only the SNAP controls (S and T) have them |
| `override_for_non_pjp` | Different rule text when the client is Non-PJP Pengguna Layanan |
| `audit_types` | Audit types where it can apply. The profile answers decide |

## 4. Rules for the content

1. **Never invent or reword regulation.** Copy `legal_basis`, `rule_summary`, `pass_if` and `fail_if` exactly. Add no articles, deadlines or numbers. If something is missing, write "Tanya Lead".
2. **Say what is a draft.** `why`, `contains`, `example`, `draft_samples` and `terms` are marked "Draf, belum dicek Lead". Keep that mark until a Lead has checked them. Terms with `check: true` were not compared with the official text.
3. **Never say that an audit guarantees acceptance by a regulator.** Show `known_gaps` where an audit type is explained.
4. **The sample sizes are Capio's own proposal,** not a rule from a regulator. The library says so.
5. **Fictional data only.** Use PT Contoh Pay Indonesia. No client names, not even from old reports.
6. **"Memenuhi" is not the goal.** Never praise one verdict over another.
7. **The app has no login yet.** Trainees must not enter real client data.
8. Simple Bahasa Indonesia, short sentences, Title Case headings.

## 5. How the work flows

### Who does what

| Role | Does | Cannot |
|---|---|---|
| Konsultan | Profile, document requests, testing, findings, sends to the Lead | Approve |
| Junior | Checks documents, tests any control, writes findings, sends to the Lead. Works in parallel with the consultant. Tasks from the Lead or consultant come first | Fill in the profile, approve |
| Lead | Approves scope, reads and validates articles, answers questions, assigns tasks, approves or returns controls, releases and closes findings, signs first | Change answers |
| QA | 14 checks, signs second | Be the Lead or an auditor on the same audit |
| Penandatangan | Signs third | Change the audit |
| Klien | Sends document links, answers released findings | See verdicts, facts or internal notes |
| Admin | Enters official holidays | Change the audit |

The Lead may also be an auditor on the same audit. The owner chose this for a small team.

### From start to report

| Step | Who | In the app | Done when |
|---|---|---|---|
| 1. Profil Audit | Konsultan | 48 questions; only the relevant ones appear. The answers decide which controls apply | All answered, no warnings |
| 2. Persetujuan lingkup | Lead | Accepts the engagement, reads "Yang belum tercakup", ticks "Sudah saya periksa", approves scope, fills in two dates | Testing is unlocked |
| 3. Dokumen | Konsultan, Junior | Requests documents per session with a deadline ("Catat … Permintaan"). The app sends no email: use "Salin Daftar untuk Klien" | Each link was opened and accepted ("Terima") |
| 4. Kontrol | Konsultan, Junior | One form per control, then "Kirim ke Lead" | Lead pressed "Setujui" |
| 5. Temuan | Konsultan, Lead, Klien | A failed control creates a draft finding. Consultant completes it, Lead releases it, client answers | Released, with answer, PIC and target date |
| 6. QA dan Rilis | QA, Lead, Penandatangan | 14 checks, then approval by Lead, QA and Penandatangan | Lead presses "Tandai Laporan Terbit" |
| 7. Laporan | Konsultan | "Unduh", "Bahan Laporan" gives one file for an approved AI and the Capio report template. "Ekspor Excel" gives the working paper | A person has read and checked the report |

Changing the profile, a document or an answer after approval cancels that approval. This is on purpose.

### The four client meetings

1. Direksi dan Kepatuhan
2. Operasional TI
3. Keamanan
4. Produk, Vendor, dan Hukum

Controls are grouped by meeting, so one conversation covers many controls. `preparation.md` lists the documents for each. "Sembunyikan Putusan" in the Filter menu hides verdicts when the client can see the screen.

### Filling in one control

1. **Dokumen klien.** Open the file, check it, press "Terima" or "Minta Perbaikan" with a reason. A document is a link to Drive or SharePoint, never an upload.
2. **Desain.** Is the written rule right? Sesuai, Tidak sesuai, Tidak diuji.
3. **Pelaksanaan.** Is it really done? Berjalan, Ada pengecualian, Tidak berjalan, Tidak diuji.
4. **Sampel,** only for controls that need one. The auditor picks the items, never the client. Write the total, confirm the list is complete, how you chose, which item numbers, how many checked, how many failed.
5. **Fakta.** What was checked, how many, the result, the exception. Pattern: *Saya memeriksa [apa], [jumlah], hasilnya [hasil], pengecualian [apa atau tidak ada].*
6. **Putusan.** Compare the facts with "Memenuhi jika" and "Tidak memenuhi jika".

### Every scenario for the verdict

The app enforces these.

| Situation | Desain | Pelaksanaan | Verdict that fits | Also needed |
|---|---|---|---|---|
| All good | Sesuai | Berjalan | Memenuhi | Failed samples must be 0 |
| Rule is good, not always followed | Sesuai | Ada pengecualian | Memenuhi sebagian or Tidak memenuhi | Finding |
| Rule is good, not followed | Sesuai | Tidak berjalan | Memenuhi sebagian or Tidak memenuhi | Finding |
| The rule itself is wrong or missing | Tidak sesuai | Any tested result | Memenuhi sebagian or Tidak memenuhi | Finding |
| Could not be tested, in an audit that tests practice | Any | Tidak diuji | Bukti belum cukup | Write the limitation |
| A document has not arrived | Any | Any | Bukti belum cukup. Otherwise wait for the document | Write the limitation |
| Design-only audit (Pra-operasional) | Sesuai | Tidak diuji | Memenuhi | The report says "Terbatas pada desain" |
| Design-only audit, rule is wrong | Tidak sesuai | Tidak diuji | Memenuhi sebagian or Tidak memenuhi | Finding |
| Client says the document does not exist | Any | Any | Depends on the result | Signed letter, confirmed by the consultant |
| Does not apply to this client | Not needed | Not needed | Tidak berlaku | Reason. The Lead still reviews it |
| Lead returned the control | Correct it | Correct it | Decide again | Read the note, send again |
| Not sure about the rule | | | | "Minta Bantuan" asks the Lead |

**Not defined anywhere:** when a failure is "Memenuhi sebagian" and when it is "Tidak memenuhi". Ask the Lead for a rule before teaching it.

"Bukti belum cukup" is not a soft fail. For a Wajib control it blocks a positive conclusion.

### Sample minimums (Capio's proposal)

| How often it happens | Normal | High risk |
|---|---|---|
| Tahunan | 1 | 1 |
| Triwulanan | 2 | 2 |
| Bulanan | 2 | 3 |
| Mingguan | 5 | 8 |
| Harian | 15 | 25 |
| Berkali-kali sehari | 25 | 40 |

If the total is smaller than the minimum, check all of them. Only the Lead marks a control as high risk, with a reason.

### Findings

Needed before sending: condition, cause (or "Belum diketahui"), impact, recommendation, evidence, both scores and the reason for them. Score = likelihood × impact, each 1 to 4: 12 or more is Kritis, 8 or more Tinggi, 4 or more Sedang, below that Rendah. The Lead can release a finding only after approving its control. Later: client answer, PIC, target date, repair evidence, and the Lead closes it.

### Conclusion of the audit

- **Tidak:** a Wajib control is Tidak memenuhi or Bukti belum cukup, or a BI PJP perubahan sistem audit still has an open finding.
- **Putusan Lead:** another control is Tidak memenuhi or Bukti belum cukup, or a Wajib control is Memenuhi sebagian. The Lead decides and writes why.
- **Ya:** none of the above.
- **Belum bisa dinilai:** the audit is not complete.

## 6. Before the first client meeting

**From the app and library.** Safe to teach as it is:

Konsultan:
- [ ] Read the licence letter from the regulator, not the client's website
- [ ] Choose the audit type and package from that letter
- [ ] Write which systems are in scope, and what is out of scope with the reason
- [ ] Fill in the audit period, the last day for evidence, and the test level. No real transactions yet means Pra-operasional and design only
- [ ] For SNAP, decide the client's role. Two roles means two audits, with shared documents
- [ ] Fill in the team. QA must not work on this audit
- [ ] Disclose other Capio services in the last 24 months. If Capio built the control being audited, stop: change the scope or reject the work
- [ ] Copy the document list for the first meeting

Lead:
- [ ] Check the letter, package, role and systems
- [ ] Read what the library does not cover for this audit type, and decide what to do about it
- [ ] Check on the official website that the regulations have not changed
- [ ] Accept the engagement and approve the scope
- [ ] Mark high-risk controls and give tasks to juniors, if needed

Junior:
- [ ] Read the controls for the meeting: rule, documents, common mistake
- [ ] Look up unknown terms in "Arti Istilah"
- [ ] Practise with "Contoh SNAP"

**Proposal, not Capio policy.** Mark it "Usulan" until the owner confirms it: kick-off agenda, who attends each meeting, one contact person at the client, folder and access rules for the shared drive, how to react to a late document, a closing meeting, and any timeline in days. The repository has no approved version of these.

## 7. Suggested outlines

**A. Proses Audit,** about 20 slides: why the audit exists and who reads the report; eight audit types and how to choose; roles; the seven steps; checklist per role before the first meeting; the four meetings and their documents; what good evidence looks like; design versus operation; sampling; writing facts; choosing a verdict; findings and scores; QA and release; what the audit does not cover; kick-off page to fill in for each client.

**B1. Cara Memakai Aplikasi,** about 20 slides: open the practice data; table and board; then a track per role with screenshots; one control filled in from start to finish; the scenarios from section 5; common mistakes; exercises.

**B2. Panduan Kontrol,** one HTML page made from `training-data.json`: search by code, word or document; filter by audit type and meeting; one control at a time with rule, documents, how to test, sample, criteria, mistake and example. It must work offline.

**Exercises** (test data code, then what it teaches):

| Role | Exercise |
|---|---|
| Junior | Contoh SNAP S01, S05, S12 with `junior-test-bahan.md`: a real problem, missing proof, sampling |
| Konsultan | U06 fix a wrong profile; U02 D03 sample too small, D04 failed sample; U13 write a finding |
| Lead | U04 approve scope; U01 validate, approve and return; U13 release and close findings |
| QA | U14 the 14 checks |
| All | U10 and U13 as Klien, to see what the client sees |

The steps and expected results are in `docs/use-case-test.xlsx`.

## 8. Known limits

- The library is a draft (version 0.6). A Lead must validate each article before an official report.
- Fully written example facts exist for 35 entries, SNAP only. Other controls have one `example_note` whose verdict is not stated: do not label it. Draft more only from that control's `pass_if`, `fail_if` and `rule_summary`, marked as drafts.
- No real junior has tested the app yet, so expect wording and screens to change. Retake screenshots before the final version.

## 9. Check before delivery

- [ ] Every rule text matches `training-data.json` exactly. Compare by script, not by eye
- [ ] All 274 controls are in the guide
- [ ] Drafts and proposals are marked
- [ ] No client names or real data
- [ ] Slides opened and looked at one by one; no text cut off
- [ ] HTML checked at 1440, 768, 390 and 375 px, with the keyboard, and without internet
- [ ] One person who has never seen it can explain step 4 and fill in one control afterwards

## 10. First message for the new chat

```text
Read docs/training/HANDOFF.md in rol4ndrustan-creator/capio-it-audit, branch claude/zen-bardeen-uaucl1, and follow it.
Build the two training materials for my consultants, leads and juniors: the audit process, and how to use the app with a guide to every control.
Ask me the questions in section 2 first, then show me the outline. Do not make slides until I approve it.
Do not change the app or push to main. Ask me before publishing anything.
```
