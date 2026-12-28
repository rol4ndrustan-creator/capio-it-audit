# Capio Audit Quest

Guided IT audit workspace for PT Capio Teknologi Indonesia. Read `PROMPT.md` first; it is the brief.

## Sources of truth

- `data/audit-library.json` wins on audit content.
- `PROMPT.md` wins on behaviour.
- `docs/capio-blue.md` wins on looks, except where section 9 of `PROMPT.md` says otherwise.
- If anything conflicts with the JSON, stop and ask.

## Rules you may not break

1. **Never invent or reword regulation.** Show `legal_basis`, `rule_summary`, `pass_if` and `fail_if` exactly as in the JSON. Add no controls, articles, deadlines or numbers. If something is missing, show "Tanya Lead".
2. **Block unvalidated articles.** A control cannot reach "Lengkap" until a Lead has validated its article. Validation is once per control and library version, not per client.
3. **Never reward a verdict.** "Memenuhi" and "Tidak memenuhi" earn the same XP. No XP for speed.
4. **QA is independent.** QA cannot be the Lead or an auditor on the same audit.
5. **Clients never see draft work.** They see only their evidence requests and their answers to released findings.
6. **No real client data in this phase.** Use "PT Contoh Pay Indonesia". Never commit secrets, real client names or evidence.
7. **Be honest about coverage.** Show `known_gaps` to the Lead at scope approval, filtered by audit type. The Lead must tick "Sudah saya periksa". Never say an audit guarantees regulator acceptance.
8. **Evidence is a link, not an uploaded file**, until hosting and security are approved.

## Working rules

- Work in the phases of `PROMPT.md` section 11. Stop after each phase and wait for approval. Phase 3 needs written approval of hosting and security.
- Interface in simple Bahasa Indonesia; code and docs in English.
- Audit logic lives only in `src/audit-engine`: pure, tested, no UI code.
- When two goals conflict: correct and traceable first, simple second, fun third.
