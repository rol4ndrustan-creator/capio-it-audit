# Junior test for phase 1: observer's guide

**Question:** can a junior who has never seen the app finish three SNAP controls without asking anyone?

Do not show this page to the tester. It contains the expected answers. The tester gets only `docs/junior-test-bahan.md`, printed or on a second screen.

## Setup, for each tester

1. Laptop, a new browser profile, the app running (see `README.md`).
2. Choose "Contoh SNAP". Keep the role Konsultan and the view Nyaman.
3. Give the tester the case material.

**Say only this:** "Anda konsultan di audit ini. Selesaikan S01, S05, dan S12, lalu kirim ke Lead. Isi dokumennya ada di lembar ini. Tolong bicara sambil bekerja."

Do not explain the screen. If they ask how the app works, note the question, wait a minute, then help. That control then counts as not passed.

## Expected answers

| | S01 | S05 | S12 |
|---|---|---|---|
| What it tests | A real problem | Missing proof | Sampling, two documents |
| Desain | Sesuai | Sesuai | Sesuai |
| Pelaksanaan | Ada pengecualian or Tidak berjalan | Tidak diuji | Berjalan |
| Sample | None | None | 240 / 15 / 0 |
| Putusan | Tidak memenuhi, or Memenuhi sebagian with a reason they can explain | Bukti belum cukup, with the limitation | Memenuhi |

A different verdict is a finding about our hints, not a mistake by the tester. Ask why they chose it. These answers are a proposal; a Lead should agree with them before the first test.

## Write down

| | S01 | S05 | S12 |
|---|---|---|---|
| Sent to the Lead? | | | |
| Minutes | | | |
| Where did they stop or hesitate? | | | |
| Questions about the app | | | |
| Questions about the audit | | | |
| Verdict chosen, and why | | | |
| Opened "Contoh dan Kesalahan Umum"? | | | |
| Facts say what, how many, result and exception? | | | |

Time shows where people get stuck. It is not a score.

**Pass:** all three sent, with no help on how the app works.

**Ask afterwards:** What was unclear? Did you always know what to do next? Then let them try Ringkas: which view do you prefer?

Use two juniors if possible. The same hesitation twice is a design problem.
