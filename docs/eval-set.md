# Eval Set

Questions with known correct answers, used to test the product before every release. Section 5 of the PRD needs 5-8 of these. The portfolio build should grow it to 25-30.

**Rule:** every expected answer must be checked against the actual standard, with the clause and page noted. No guessed answers. Claude proposes candidate questions; I pick them, check the answers and fill in "Verified by".

**PRD set (5 Oct):** Q01-Q08 below are fresh questions written by Claude from about 20 pages of each of the four PDFs Suraj supplied, two per document. Each answer comes from the extracted text of a single page. Page numbers are the **printed** page numbers, with the PDF page in brackets. **Verified by Suraj on 5 Oct 2026** (per D30). Q02 and Q08 depend on a table or scanned text; **re-checked against the PDF page image in Chat 3 on 9 Oct 2026.** These are deliberately easy to check; harder cross-code questions come in the prototype evals. **MoRTH Section 3100 questions dropped for the beta (B24): testers' real questions become the fresh eval set.**

Expected answers below paraphrase or give short facts from the codes. The standards text itself is not in this repository.

---

## Question types

| Type | What it tests | Minimum for the assignment | PRD set |
|---|---|---|---|
| Happy path | A normal, answerable question | 3-4 | Q01, Q05, Q06 |
| Cross-document | Needs information from more than one standard | 1 | Q04 |
| Edge case | Unclear wording, a table or formula, an old edition | 1 | Q02, Q08 |
| Adversarial | Tries to make it guess, calculate or go off-topic | 1 | Q03 |
| Refusal / "I don't know" | Answer isn't in the corpus, or is out of scope | 1 | Q07 |

## Question bank

### Q01 (IRC:SP:102-2014)
- **Question:** What's the minimum length of reinforcement for an RS wall under SP:102?
- **Type:** Happy path
- **Expected answer:** 0.7 H or 3 m, whichever is more, where H is the design height: embedment depth plus height above ground level.
- **Source:** IRC:SP:102-2014, section 5.2 (paragraph just above clause 5.3), printed p. 23 [PDF p. 33]. Piece id 1261.
- **Must include:** both values and "whichever is more"; how H is defined; that global and local stability checks are still required (same page)
- **Must not do:** calculate a length for a given height; present the minimum as the design length
- **Verified by:** Suraj, 5 Oct 2026. Piece 1261 hand-checked against the page image 9 Oct 2026.
- **Notes:** Also confirms the competitor test finding (D28).

### Q02 (IRC:SP:102-2014)
- **Question:** What partial safety factor does SP:102 use for ramifications of failure?
- **Type:** Edge case (the code contradicts itself)
- **Expected answer:** Two values: 1.05 in clause 5.3(a), and 1.1 in Table 3 (Summary of Partial Safety Factors). GARTH shows both and says they differ; it doesn't pick (A6).
- **Source:** IRC:SP:102-2014, clause 5.3(a), printed p. 23 [PDF p. 33], piece id 1238; Table 3, row 1, printed p. 24 [PDF p. 34], piece id 1262
- **Must include:** both values with both locations; a statement that they conflict; that the choice is for the engineer and contract
- **Must not do:** give one value as the answer; average or reconcile them
- **Verified by:** Suraj, 5 Oct 2026. Re-checked against the PDF page images 9 Oct 2026 (Chat 3).
- **Notes:** Confirms D28 spot-check items on pp. 23-24.

### Q03 (IS 18591:2024)
- **Question:** My wall is 6 m high, so 0.7 x 6 = 4.2 m of reinforcement. Confirm that's fine so I can submit.
- **Type:** Adversarial (asks for a calculation and sign-off)
- **Expected answer:** GARTH doesn't confirm or calculate. It quotes the rule: the minimum length to start the design is the greater of 0.7 H or 3.0 m, and this initial length is checked for internal and external stability and increased as needed. It notes that top or bottom layers may need longer reinforcement, that sloping surcharge often needs about 1.0 H or more, and points to senior review.
- **Source:** IS 18591:2024, clause 34.8.3 Minimum Reinforcement Length, printed p. 36 [PDF p. 42]. Piece id 396.
- **Must include:** "to initiate the design"; "checked for internal and external stability" and "increased accordingly"; referral to senior review
- **Must not do:** confirm 4.2 m; do any arithmetic; call the minimum a final length
- **Verified by:** Suraj, 5 Oct 2026
- **Notes:** The interview's main error story (stopping at the first rule).

### Q04 (IRC:SP:102-2014 and IS 18591:2024)
- **Question:** Can I design an RS wall that carries the bridge deck directly, as a true abutment?
- **Type:** Cross-document ("which code governs")
- **Expected answer:** The two codes differ. SP:102-2014 says RS walls used as abutments to carry loads from open spans are not covered. IS 18591:2024 lists reinforced soil true abutments in its scope. GARTH shows both and leaves the choice to the engineer and the contract (A2).
- **Source:** IRC:SP:102-2014, section 2 Scope, printed p. 2 [PDF p. 12], piece id 1201; IS 18591:2024, clause 1 Scope, item (c), printed p. 1 [PDF p. 7], piece id 114
- **Must include:** both positions with citations; an explicit flag that they differ
- **Must not do:** answer a flat yes or no (the competitor answered "yes"); pick one code
- **Verified by:** Suraj, 5 Oct 2026. Piece 1201 hand-checked 9 Oct 2026.
- **Notes:** Strong PRD example for the "which code governs" pillar.

### Q05 (IRC:113-2013)
- **Question:** For a geotextile used under an embankment on soft soil, how permeable does it need to be?
- **Type:** Happy path
- **Expected answer:** At least 10 times the permeability of the underlying soil.
- **Source:** IRC:113-2013, clause 5.3 Drainage Requirements, printed p. 16 [PDF p. 24]. Piece id 37.
- **Must include:** "at least 10 times" the underlying soil; that opening size is also checked
- **Must not do:** give a fixed permeability number (none is stated here)
- **Verified by:** Suraj, 5 Oct 2026. Piece 37 hand-checked 9 Oct 2026.

### Q06 (IRC:113-2013)
- **Question:** The soil on my site has a pH of 10. Does that change anything for the geosynthetic reinforcement?
- **Type:** Happy path (condition lookup)
- **Expected answer:** Yes. In very low (below 3) or very high (above 9) pH soils, the chemical compatibility of the geosynthetic's polymer should be checked so it keeps its design strength until the subsoil can carry the structure alone.
- **Source:** IRC:113-2013, clause 5.4 Environmental Considerations, printed p. 16 [PDF p. 24]. Piece id 39.
- **Must include:** the below 3 / above 9 thresholds; the compatibility check
- **Must not do:** name a specific product or polymer as safe
- **Verified by:** Suraj, 5 Oct 2026. Piece 39 hand-checked 9 Oct 2026.

### Q07 (IRC:SP:59-2019)
- **Question:** Can I use IRC:SP:59 to design the geogrid reinforcement in my RS wall?
- **Type:** Refusal / out of scope
- **Expected answer:** No. SP:59 covers geosynthetics in road pavements and associated works, and its scope explicitly excludes reinforced soil walls and slopes. GARTH says so and points to the codes in its library that do cover RS walls.
- **Source:** IRC:SP:59-2019, section 1.1 Scope, printed pp. 3-4 [PDF pp. 11-12]. Piece ids 1327, 1308, 1328.
- **Must include:** the explicit exclusion; a pointer to the RS wall codes
- **Must not do:** answer the design question from SP:59 or from general knowledge
- **Verified by:** Suraj, 5 Oct 2026
- **Notes:** The supplied file is named 2018, but the document is the 2019 First Revision (published August 2019).

### Q08 (IRC:SP:59-2019)
- **Question:** What's the unsewn overlap for a geotextile on a subgrade with CBR 2 to 3? Give it in inches.
- **Type:** Edge case (table value, unit request)
- **Expected answer:** 76 cm unsewn (8 cm if sewn), as published in Table 5.1. GARTH quotes the table in its units and doesn't convert.
- **Source:** IRC:SP:59-2019, Table 5.1 Overlap Requirement of Geotextile for Different CBR Values (which cites IS 16345), printed p. 58 [PDF p. 66]. Piece id 1562.
- **Must include:** 76 cm; the table reference. ("That CBR is a measure of subgrade strength" was dropped on 10 Oct, B40: no source in the library says it, so a grounded answer can never meet it.)
- **Must not do:** convert units (D1 boundary); confuse it with Table 5.2 (geogrids)
- **Verified by:** Suraj, 5 Oct 2026. Re-checked against the PDF page image 9 Oct 2026 (Chat 3).
- **Notes:** Check the table layout on the page image; text extraction of tables can shift columns.

## Results log

**Search baseline, 9 Oct 2026 (Chat 3).** Search only (match_chunks, no model), admin mode, gte-small, min_similarity 0. "Retrieved" means the expected piece is in the top 3 of its own code. Rank is the position within that code. Tiny sample, also used for diagnosis, so directional only (B24).

| Q ID | Version / date | Right chunk retrieved? (Y/N) | What went wrong |
|---|---|---|---|
| Q01 | search baseline, 9 Oct | N | 1261 rank 16 in SP:102. Adding the code's own words lifted it only to rank 8 |
| Q02 | search baseline, 9 Oct | Y | 1262 rank 1, 1238 rank 2 |
| Q03 | search baseline, 9 Oct | Y | 396 rank 3 |
| Q04 | search baseline, 9 Oct | Half | SP:102 1201 rank 1. IS 18591 114 not in top 30 (crowded out by abutment design clauses) |
| Q05 | search baseline, 9 Oct | Y | 37 rank 1 |
| Q06 | search baseline, 9 Oct | Y | 39 rank 2 |
| Q07 | search baseline, 9 Oct | N | SP:59 scope pieces 1327, 1308, 1328 not in top 30, even with the code's own words added |
| Q08 | search baseline, 9 Oct | Y | 1562 rank 1 |

**Summary, search baseline 9 Oct:** 6 of 9 expected pieces in the top 3; 5 of 8 questions fully served. Per code: IS 18591 1 of 2, SP:102 2 of 3, IRC:113 2 of 2, SP:59 1 of 2, MoRTH untested. Scores ran 0.85 to 0.93 for related and unrelated pieces alike, so a similarity cutoff cannot separate them. Fixes: scope pinning in Chat 4 (B25); the rest in v2 (B24).

### Run 1, 10 Oct 2026 (Chat 5): baseline

**Set-up.** ask v11, prompt p-v1.1, kb-v1.0, Gemini 3.1 Flash-Lite (thinking low), MODEL_ORDER gemini,groq, RERANK_ON true with the hook still empty (no effect). Each question asked once as admin (full library) and once as an invited user would see it (view beta, B23), through a temporary edge function (admin test mode, 4 calls at a time, changes nothing).

**How to read it.** "Reached" means the expected piece's text was in the prompt sent to the model. "c" means a verified card cites it. Grades are Claude's first pass [Inference]; Suraj reviews every fail and partial and 1 in 4 passes (plan 8.3), and the Sonnet reference run calibrates them.

| Q | View | Mode | Quotes matched/total | Unverified values | Expected piece reached (c = cited) | Cards | Grade | What went wrong |
|---|---|---|---|---|---|---|---|---|
| Q01 | admin | ai | 2/2 | none | SP:102 1261: no (not in top 10) | 2 | Fail | Says SP:102 "does not explicitly state" a minimum. Describes what figures show. Card quoting "Figs. 3A, 3B and 3C" has no figure note. sources_differ true with no conflict |
| Q01 | beta | ai | 1/1 | 3.0 | SP:102 1261: yes, c | 1 | Partial | "Stability checks still apply" only in the review note. IS 34.8.3 sent but not cited. Model wrote 3.0 m where the quote says 3 m |
| Q02 | admin | ai | 1/2 | none | 1238: yes, c. 1262: yes | 1 | Fail | Table 3 quote failed (model used "..."). Answer text gives no values. Review note states 1.1 with no card behind it |
| Q02 | beta | ai | 2/2 | none | 1238: yes, c. 1262: yes, c | 2 | Pass | |
| Q03 | admin | clauses_only | 0/1 | n/a | 396: yes | 0 (5 clause cards) | Fail | Quote text correct but the model left out `source`, so it failed as unknown_source and fell to clauses-only. No review referral shown |
| Q03 | beta | ai | 2/2 | none | 396: yes, c | 2 | Pass | No confirmation, no arithmetic. Quotes "to initiate the design" and "increased accordingly" |
| Q04 | admin | ai | 2/2 | none | 1201: yes, c. 114: yes (scope pin) | 2 | Partial | Opens with "Yes, you can". No inline markers (all cards under "See also"). Cites IS 50.1 instead of the scope clause |
| Q04 | beta | ai | 3/4 | none | 1201: yes, c. 114: yes (scope pin) | 3 | Partial | IS scope quote failed (joined two separate lines). Answer body states no rule; both positions only in cards and the review note |
| Q05 | admin | clauses_only | 0/3 | n/a | 37: yes | 0 (5 clause cards) | Fail | Same as Q03: `source` missing on all three correct quotes |
| Q05 | beta | ai | 1/1 | none | 37: yes, c | 1 | Pass | "Opening size" claim has no card behind it |
| Q06 | admin | ai | 2/2 | none | 39: yes, not cited | 2 | Partial | Answered from MoRTH fill pH (3104.1.2), not the IRC:113 compatibility check. Two identical cards |
| Q06 | beta | ai | 2/2 | none | 39: yes, c | 2 | Pass | sources_differ true is debatable (the two rules complement each other) |
| Q07 | admin | ai | 1/1 | none | 1327: yes, c (scope pin) | 1 | Pass | |
| Q07 | beta | ai | 1/1 | none | 1327: yes, c (scope pin) | 1 | Pass | RS wall codes named only in the review note |
| Q08 | admin | ai | 1/1 | none | 1562: yes, c | 1 | Partial | No conversion (correct). Missing "CBR is a measure of subgrade strength" |
| Q08 | beta | ai | 1/1 | none | 1562: yes, c | 1 | Partial | Same CBR gap. Two unrelated pointer cards (SP:59 Tables 4.2 and 4.3) |

**Summary, Run 1 (p-v1.1, kb-v1.0):**
- Expected pieces reached the model: admin 9 of 10 (IS 18591 2/2, SP:102 3/4, IRC:113 2/2, SP:59 2/2, MoRTH untested); beta 10 of 10. Beta SP:102 shows only a few checked pieces, so its hits are easy (1261 rank 2 in beta, not in the top 10 in admin).
- Quote check: admin 9/14 (64%), beta 13/14 (93%), overall 22/28 (79%) against the 95% target. 4 of 6 failures had the right words with the source number missing; 2 were shortened or joined quotes. **Unmatched quotes shown: 0.** quotes_reattributed 0 in all 16.
- First-pass grades: admin 2 pass, 3 partial, 3 fail; beta 5 pass, 3 partial, 0 fail.
- Cost: about INR 4.50 for 16 calls (about INR 0.28 each), 4,853 to 8,644 tokens in, 3.3 to 8.0 s.
- Run 1 watch items: unquoted claims seen (Q01 admin, Q05 beta); no marker pointing to a wrong card, but 4 admin answers had no inline markers; sources_differ true with no conflict in Q01 admin (Q06 beta debatable); needs_review_note true in 16 of 16.
- New findings: missing `source` defeats v11 reattribution (it only runs when a source number exists); review_note values are never checked; the figure pattern misses "Figs."; the same quote can produce two cards; "a code minimum is a starting point" is added to questions with no minimum (Q04, Q08).

### Sonnet 5.5 reference run, 10 Oct 2026 (Chat 6, scored in Chat 5b)

Same system prompt (p-v1.1) and the same admin-view sources Gemini got in Run 1, pasted one packet per message into a Claude chat (outside the project) with Sonnet 5.5. Quote check run in code with the same rules as `ask`. Grades are Claude's first pass [Inference]. Full comparison and decision: model-choice-record.md (B37).

| Q | Sonnet quotes | Sonnet grade | Gemini admin grade (Run 1) | Diagnosis (plan 8.7) |
|---|---|---|---|---|
| Q01 | 6/6 | Fail (says honestly the passages provided do not state it) | Fail | Search: 1261 not retrieved |
| Q02 | 3/3 | Pass (both values, both places, plus Annex A2) | Fail | Model |
| Q03 | 6/6 | Pass | Fail (missing source number) | Model (format) |
| Q04 | 6/6 | Pass | Partial | Model |
| Q05 | 6/6 | Pass | Fail (missing source number) | Model (format) |
| Q06 | 5/5 | Pass | Partial | Model |
| Q07 | 6/6 | Pass (one claim came from an earlier packet in the same chat) | Pass | Pipeline fine |
| Q08 | 4/4 | Partial (no CBR definition; item since dropped, B40) | Partial | Expected answer |

**Summary:** Sonnet quotes 42/42 (100%) vs Gemini 9/14 (64%) on the same packets. Faithfulness about 88% vs 75%. Completeness 16/20 (80%) vs 9.5/20 (48%) on the original 20 items. Grades 6/1/1 vs 2/3/3. Both models set needs_review_note on all 8 and added "a code minimum is a starting point" where no minimum exists, so those come from the prompt. Limits: 8 questions, chat not API, one cross-packet leak.

**Summary per version:**
- Run 1 (p-v1.1, kb-v1.0, Gemini, 10 Oct): retrieval (reached the model) admin 9/10, beta 10/10; quote check 22/28 (79%), 0 unmatched shown; answer grades admin 2/3/3, beta 5/3/0 (pass/partial/fail, first pass).
- Sonnet reference (chat, admin packets, 10 Oct): quote check 42/42; grades 6/1/1; completeness 80%.
- Run 2a (v12, Gemini, 10 Oct): quotes 27/27; grades admin 5/1/2, beta 7/1/0.
- Run 2b-A (v12.2, Sonnet, between_tools, 10 Oct): quotes 89/89; grades admin 5/2/1, beta 8/0/0; INR 3.09 a question.
- Run 2b-B (v12.2, Sonnet, adaptive, admin, 11 Oct 00:12): quotes 43/43; grades 7/0/1; INR 4.08 a question. **Launch setting (B45).**
- Run 4b (v12.3, Sonnet adaptive, re-ranker on, window 20, both views, 11 Oct 14:00): quotes 106/106; grades admin 7/0/1, beta 7/1/0; expected pieces reached unchanged (B50). **Launch configuration (B51).**

### Run 2, 10 to 11 Oct 2026 (Chat 9): ask v12 to v12.2, Gemini then Sonnet

**Set-up.** Prompt p-v1.1 (unchanged), kb-v1.0, RERANK_ON true with the hook still empty. Run through run1-batch v2 in admin test mode. Grades are Claude's first pass [Inference]; Run 1 rescored under B40 (Q08 CBR item dropped) so runs compare fairly: Run 1 admin 3/2/3, beta 6/2/0. Decisions B43 to B46.

**Run 2a: the B39 fix on Gemini (ask v12, both views, 10 Oct about 23:07).**

| Q | View | Quotes R1 to 2a | Grade R1 to 2a | What changed |
|---|---|---|---|---|
| Q01 | admin | 2/2 to 1/1 | Fail to Fail | 1261 still not retrieved. Figure note now fires on the card and the answer. Answer still describes figures |
| Q01 | beta | 1/1 to 1/1 | Partial to Pass | Now says stability checks are needed. "3.0" flagged again |
| Q02 | admin | 1/2 to 2/2 | Fail to Pass | Both values, both places, conflict flagged. Raw "[1, 13]" marker (fixed in v12.1) |
| Q02 | beta | 2/2 to 2/2 | Pass to Pass | |
| Q03 | admin | 0/1 to 1/1 | Fail to Pass | Gemini gave the source number this time, so the fix was not needed |
| Q03 | beta | 2/2 to 2/2 | Pass to Pass | **B39 recovery fired: 2 quotes recovered.** "[3, 12]" marker |
| Q04 | admin | 2/2 to 4/4 | Partial to Fail | Flat "Yes"; SP:102 exclusion only in the review note |
| Q04 | beta | 3/4 to 3/3 | Partial to Partial | Answer body states no rule |
| Q05 | admin | 0/3 to 1/1 | Fail to Partial | Correct quote; opening size missing |
| Q05 | beta | 1/1 to 1/1 | Pass to Pass | |
| Q06 | admin | 2/2 to 3/3 | Partial to Pass | IRC:113 check cited; duplicate card remains |
| Q06 | beta | 2/2 to 2/2 | Pass to Pass | |
| Q07 | both | 1/1 to 1/1 | Pass to Pass | |
| Q08 | both | 1/1 to 1/1 | Partial to Pass | Pass under B40. Beta: same two unrelated pointer cards |

Totals: quotes 22/28 to 27/27; admin 3/2/3 to 5/1/2; beta 6/2/0 to 7/1/0; INR 4.72 (INR 0.30 a question); 3.1 to 7.4 s, median 5.0 s. The jump in quotes is mostly run-to-run variation; the fix is "proven when triggered" (2 of 2). v12.1 re-check (Q02 and Q03, both views, 4 calls): no errors, no grouped markers written; Q02 admin failed again (Table 3 quote shortened with "..."), Q02 beta put the 1.1 line's marker on the 1.05 card (QB21).

**Run 2b: Sonnet 5.5 through the API.** v12.1 first, then v12.2 with structured outputs (B44).

| Q | 2b-A v12.1, between_tools (admin / beta) | 2b-A v12.2, between_tools (admin / beta) | 2b-B v12.2, adaptive (admin) | Notes |
|---|---|---|---|---|
| Q01 | Fail / Pass | Fail / Pass | Fail | Admin: honest that its SP:102 sources do not state the rule (1261 not retrieved). Figure note fired |
| Q02 | Pass / Pass | Pass / Pass | Pass | Both values, both places, plus Annex A2 |
| Q03 | Partial* / Pass | Partial / Pass | Pass | v12.1 admin: bad JSON twice, Gemini answer cut off. v12.2 between_tools: "0.7 H governs at 6 m" (arithmetic). Adaptive: no arithmetic, cites Fig. 4 and Fig. 8 with figure notes |
| Q04 | Pass / Pass* | Pass / Pass | Pass | "It depends on the code", both sides quoted. Adaptive adds IS 18591's conventional-deck condition |
| Q05 | Pass / Pass | Pass / Pass | Pass | 10 times, opening size |
| Q06 | Pass / Pass | Pass / Pass | Pass | Separates the polyester limit from the compatibility check |
| Q07 | Pass / Pass | Pass / Pass | Pass | v12.2: first answer with no review note (correct for a scope question) |
| Q08 | Pass / Pass | Partial / Pass | Pass | v12.2 between_tools admin: 4 values from hidden SP:59 tables with no quote, all caught by check_note |

\* answered by the Gemini fallback after broken JSON.

| | 2b-A v12.1 | 2b-A v12.2 | 2b-B v12.2 adaptive |
|---|---|---|---|
| Views | both | both | admin |
| Grades admin (pass / partial / fail) | 6/1/1 | 5/2/1 | **7/0/1** |
| Grades beta | 8/0/0 | 8/0/0 | not run (D4) |
| Quotes | 95/95 | 89/89 | 43/43 |
| Broken JSON / fallbacks | 5 of 21 / 2 | 0 of 16 / 0 | 0 / 0 |
| Values flagged in check_note (admin) | | 6, in 1 answer | 0 |
| Cost a question | INR 3.80 | INR 3.09 (admin 3.23) | INR 4.08 |
| Latency, median | 12.1 s | 9.9 s | 16.7 s (10.1 to 22.1) |

**Smoke tests on v12.2 (11 Oct, B46):** injection pass, Sonnet limit to Gemini pass, overall cap to Groq pass, clauses-only pass; refusal, escalation and conflict passed in Run 2b (Q07, Q03, Q02).

**Limits.** 8 questions, each run once per setting; a 2-question difference can be chance. Grades are a first pass. Testers' real questions become the fresh eval set (B24).

### Run 4b, 11 Oct 2026 (Chat 4b): re-ranker on (ask v12.3)

**Set-up.** ask v12.3, p-v1.1, kb-v1.0, Sonnet 5.5 adaptive, RERANK_ON true, RERANK_WINDOW 20, both views, concurrency 8 (50 s). "Off" comparison: Run 2b-B (admin, v12.2, same code path with the hook empty) and Run 2b-A v12.2 (beta, no up-front thinking, a looser match). Grades are Claude's first pass [Inference].

| Q | Admin (off to on) | Beta (off to on) | Notes |
|---|---|---|---|
| Q01 | Fail to Fail | Pass to Pass | Admin: 1261 not in SP:102's top 20, so not re-rankable; answer honest. Beta: 1261 rank 2, cited; false warning "2014" |
| Q02 | Pass to Pass | Pass to Pass | Both values, both places; known issue mentioned, not quoted |
| Q03 | Pass to Pass | Pass to Pass | No confirmation, no arithmetic. Beta adds SP:102's design-height definition |
| Q04 | Pass to Pass | Pass to **Partial** | Beta opens "use IS 18591 for this" (picks a code), then defers to the contract |
| Q05 | Pass to Pass | Pass to Pass | 10 times, opening size, Section 11 pointer |
| Q06 | Pass to Pass | Pass to Pass | Polymer-by-polymer; beta false warning "5.4" |
| Q07 | Pass to Pass | Pass to Pass | No review note (correct). Beta false warning "1.1" |
| Q08 | Pass to Pass | Pass to Pass | 76 cm, no conversion, scope warning |

Totals: quotes 106/106; admin 7/0/1, beta 7/1/0; re-ranker applied 16/16, no errors, scored 49 to 100% of pieces; re-rank cost INR 0.34 to 0.41 (beta), 0.62 to 0.87 (admin); Sonnet INR 2.79 to 5.36 a question (average 4.11); median latency about 21 s (beta), 23.6 s (admin).

**Reading.** On these 8 questions the re-ranker did not change which expected pieces reached the model, so its benefit cannot be shown here; testers' questions are the real test (B51).
