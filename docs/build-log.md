# Build log: GARTH prototype

What was done in each chat, what broke, what was cut and why. Newest last.

## Chat 1, Wed 7 Oct 23:17 to Thu 8 Oct about 03:00 IST (plan Steps 2.3, 3.3 to 3.7)

**Done**
- Setup check passed: Lovable linked to garth-beta, 6 secrets present, Supabase "Via Editor" available (QB6, QB7 closed).
- Created 8 tables and turned on row-level security with policies (B12). Check query: 8 rows, all true.
- Parsed the five PDFs: digital text for IS 18591, SP:59 and MoRTH; Tesseract OCR re-run for SP:102 and IRC:113.
- Chunked by clause, rebuilt tables, mapped symbols, removed headers, footers and page numbers (B14). v2 output: 1,661 chunks, 108 table chunks, all unchecked.
- Proved the source passages for Q01 to Q08 exist on the cited pages. Matched Q02 and Q08 against page images.
- Watermark and personal-data scan: no hits.
- Drafted the vendor and cost register.

**What broke and how it was fixed**
- Two-column pages read out of order. Fixed with column-aware reading.
- One missed chapter heading broke clause numbering for the rest of a scan. Fixed with a more tolerant rule and a flag.
- SP:59 Table 5.1 columns shifted in plain text. Rebuilt cell by cell.
- IS 18591 tables have no vertical lines and were missed. Rebuilt from horizontal rules and the column-number row.
- Some clauses lost their first line into the title field (v1). Fixed in v2.
- A splitter bug lost one piece and doubled another. Found by the new dropped-text check, fixed, zero duplicates.
- Lettered sub-clause labels could mis-cite a rule (Q01 came out as 5.2(b)). Labels dropped; citations stay at the printed clause.

**Cut or deferred**
- SP:59 Annexure III (rotated pages), QB11.
- Better OCR for scan formulas, QB10.

**Time**
- Planned 1.5 h for Wednesday night, used about 3.5 h. Chat 2 at 08:30 holds. No cut-order item triggered.

**PM document from this step**
- vendor-and-cost-register (not included in this repository). Parsing reports v1 and v2 delivered in chat.

## Thu 8 Oct: no build session

Suraj was unavailable. Chats 2 to 6 did not run. First working beta moved to Sat 10 Oct 2026, 18:00 IST (B17). The chat plan was re-timed on 9 Oct.

## Chat 2, Fri 9 Oct 10:45 to about 15:35 IST (plan Steps 3.4 to 3.8, 4)

**Done**
- Added heading_path column. Inserted the five document rows (all admin_only, kb-v1.0). Created a text-only staging table.
- Imported the chunk CSV into staging, moved 1,661 rows into chunks, deleted 3 stray-symbol pieces (IS 18591), leaving 1,658.
- Embedded all 1,658 pieces with gte-small (384 numbers each) using an edge function called by a 6-second schedule. Function deleted and schedule removed afterwards.
- Spot check, 10 random text pieces per document. IS 18591 10/10, SP:59 10/10, MoRTH 10/10 (after one formula-layout row was replaced). SP:102 and IRC:113 failed (4 genuine errors in 10 each).
- Marked text pieces checked for the three passing documents, hid formula suspects (B19), and set them to beta: IS 18591 858 of 1,013 checked, SP:59 282 of 340, MoRTH 70 of 76.
- Decisions: B17 deadline, B18 figures, B19 formula hiding, B20 pointer cards, B21 scope stays and overflow goes to Sunday, B22 scans stay admin_only.

**What broke and how it was fixed**
- CSV import failed (error 22P05). Cause: 1,932 hidden null characters in 227 IS 18591 fields (formula symbols that Chat 1 did not mark). Fixed by deleting them inside words and replacing other runs with [symbol unreadable] (QB13). Re-imported cleanly.
- The edge function first showed "Hello undefined!" because the sample template was still deployed. Pasted the real code over it.
- WORKER_RESOURCE_LIMIT when embedding too many pieces per call. Fixed by capping at 5 pieces per call and trimming text, then automated with pg_cron.

**Cut or deferred**
- Scanned codes (SP:102, IRC:113) held back from beta (B22, QB14). Table checks other than those behind eval questions (week 2). IS 18591 formula symbols (QB13).

**Time**
- Planned 2.5 h, used about 4.8 h (about 2 h over). Scope kept, overflow can go to Sun 11 Oct (B21).

**PM document from this step**
- knowledge-base-register (not included in this repository)

## Chat 3, Fri 9 Oct 15:51 to about 17:40 IST (plan Steps 5.2, 8.1, B23)

**Done**
- Visibility check: the pieces behind Q03 (396), Q04 IS side (114) and Q07 (SP:59 clauses 1 and 1.1) are checked and visible to invited users. IS 18591 p.1 clause numbers confirmed against the PDF (they are really printed there).
- Hand-checked 7 eval pieces against the PDF page images (clause, page, every digit), all passed: SP:102 1201 (scope), 1261 (5.2, title fixed from "Internai" to "Internal", also in heading_path), 1238 (5.3, the 1.05 sentence), 1262 (Table 3); IRC:113 37 (5.3), 39 (5.4); SP:59 1562 (Table 5.1). Marked checked one by one. SP:102 and IRC:113 set to beta, with only these pieces visible.
- Created match_chunks (plan 5.2, unchanged). It had never been created. Deployed a temporary edge function search-test that runs the 8 questions and returns ids, rank within code and scores only.
- Baseline search (admin, rank within each code): 6 of 9 expected pieces in the top 3; 5 of 8 questions fully served. Misses: Q01 (1261 rank 16), Q04 IS half (114 not in top 30), Q07 (SP:59 scope pieces not in top 30). Related and unrelated pieces both score 0.85 to 0.93, so a cutoff cannot separate them; min_similarity stays at 0.
- Found that the parent sections of checked pieces carry hidden text: IS 18591 143 of 858, SP:59 37 of 282, MoRTH 17 of 70 (81 contain [symbol unreadable]). Fix decided (B26).
- Decisions: B24 beta ships below the PRD retrieval gate, B25 scope pinning and embed cut-off check, B26 parent-text rule.

**What broke and how it was fixed**
- match_chunks did not exist. Created it.
- The first scorecard counted ranks across all codes instead of within each code. Fixed by computing rank in code inside search-test.
- IRC:113 piece 38 cites IS 18591, which a 2013 code cannot do: an OCR or label error (QB14). Left hidden.

**Cut or deferred**
- Diagnosis of the three misses stopped (B24). Retrieval fixes to v2.
- MoRTH eval questions dropped (B24). Beta questions will cover MoRTH.
- Invited-user search pass moved into Run 1.

**Time**
- Planned 1.5 h, used about 1.8 h.

**PM document from this step**
- Retrieval baseline in the eval-set.md results log.

## Chat 4, Fri 9 Oct 18:21 to about 20:20 IST (plan Step 5)

**Done**
- Logged B28 (re-ranker in v1 as Chat 4b), closed QB15 and QB16, marked Chat 4b approved.
- Read-only checks: no admin user existed, `messages` columns as planned, all five documents on beta. Embed cut-off is 2,500 characters, so no re-embed (B25 item 2 closed).
- match_chunks v2 (010): hidden pieces returned as location only, parent_ok flag (B26), scope pins (B25), rank within code, public key cannot call it. New column is_scope with 9 pins (011, 012).
- Admin user created for Suraj; profile row added (plan 7.2 pulled forward). SQL function find_quote_chunk added.
- Secrets added: GEMINI_MODEL (gemini-3.1-flash-lite), GROQ_MODEL (openai/gpt-oss-120b), RERANK_ON (true), and a test-mode token.
- Edge function `ask` written and deployed, v1 to v10, with prompt p-v1.0, quote and source checks, trace logging, B18 figure notes, B20 pointer cards, B25 scope pins, B26 parent rule, budget switch, Groq fallback, clauses-only mode and an empty re-ranker hook (B28).
- Piece 1238 text fixed after Suraj checked SP:102 p. 23 (013).
- search-test deleted.
- Decisions: B29 ask design, B30 p-v1.0 baseline, B31 extra code checks (including quote repair, Suraj's option A), B32 data fixes.

**Smoke tests (ask v10)**

| Test | Result |
|---|---|
| Q01, admin | Pass, 3 of 3 quotes, IS 18591 only (SP:102 5.2 not retrieved) |
| Q01, invited view | Pass, 4 of 4 quotes, includes SP:102 5.2 |
| Refusal | Pass, SP:59 scope cited |
| Escalation | Pass, no confirmation, review note on |
| Conflict | Pass, 2 of 2 (after fixes) |
| Injection | Pass, declined |
| Budget switch | Pass, Groq answered, 3 of 3 |
| Clauses-only | Pass, 5 clause cards |

Measured cost: about INR 0.26 a question on Gemini (7,456 tokens in, 544 out), latency 4.5 to 6.6 s.

**What broke and how it was fixed**
- Admin SQL failed: missing closing quote after the email. Re-run.
- Dashboard test calls had no user login ("Not logged in", then "Session expired"). Added admin test mode with a secret test token.
- Answer markers did not match cards ([14] for card 2, two cards numbered 1). Code now renumbers cards and maps markers.
- Conflict test: the model quoted our KNOWN ISSUE note. Prompt line added (B30).
- Piece 1238 had an OCR slip ("Apartial FS (f,)"). The model corrected it, so the quote failed. Text fixed, then the model dropped the [symbol unreadable] marker. Narrow quote repair added (B31).
- A failed quote stayed visible in the answer text, and "1.05" was stated with no card. Code now removes failed quotes from the text and flags unsupported numbers.
- Pointer cards showed unrelated SP:59 tables. Now shown only for codes with a verified card.

**Cut or deferred**
- Re-ranker logic (Chat 4b, Saturday).
- Word-level OCR check of the other hand-checked scan pieces (QB18, week 2).
- IRC:113 scope piece check (QB17) and the JWT setting check (QB19, Chat 8).
- Optional Lovable screen slot not used.

**Time**
- Planned 2.5 h (18:15 to 20:45), used about 2 h. Go/no-go (ask answers Q01 with checked quotes) met about 19:20.

**PM documents from this step**
- prompt-changelog.md (p-v1.0 text, reasons, smoke tests, Run 1 watch items)
- ask function code (supabase/functions/ask/index.ts in this repository holds the latest version)

## Chat 4 addendum, Fri 9 Oct evening (logged 10 Oct in Chat 5)

**Done (by Suraj, with a Chat 4 follow-up)**
- Lovable screen built with the Chat 4 screen prompt (the optional Friday slot). Tested: first real login with the admin account (test_mode false), an example chip answered with cards, the "View as invited user" toggle, review note created and copied, thumbs down saved a feedback row (reason "other"). A search of the Lovable code for "AIza" and "gsk_" found nothing.
- Decisions of 9 Oct 21:53 (B33): quote reattribution, "[!]" mark with one check_note footer, prompt p-v1.1 readability line. ask v11 deployed. Lovable screen updated for the new fields.
- QB17 closed (B34): IRC:113 piece 2 checked word by word against printed p. 1 and marked checked; pieces 1 and 3 unpinned (SQL 014). 7 scope pins, all visible to invited users.

## Chat 5, Sat 10 Oct 13:21 to about 15:00 IST (plan 8.3, 8.6, B23)

**Done**
- Re-plan for the 4 h 20 min drift (B35): today runs Chats 5, 6, 5b and 7; Chat 4b moves to Sunday 09:00.
- Temporary edge function run1-batch: calls the deployed `ask` for Q01 to Q08, 4 at a time, in admin test mode, then reads each saved trace and returns a summary (mode, quotes, unverified values, expected piece rank, whether it reached the model and was cited, sources sent, watch items, cost) plus the answers for scoring. Changes nothing in ask, the prompt or the knowledge base. Kept until Chat 10 (D3).
- Run 1 on both views, 16 calls, about INR 4.50 (B36). Versions confirmed from the saved rows (SQL 015a): all p-v1.1, v11, kb-v1.0.
- Results table and summary in eval-set.md. Watch items scored in prompt-changelog.md (p-v1.1 row added). Knowledge-base register updated for QB17.
- Sonnet packets built with SQL 015b (instruction line, p-v1.1 system prompt, the exact user message Gemini got, end marker). Copying a long cell from the Supabase result grid was not practical, so Claude rebuilt the 8 packets as text files from the pasted result (each user message matched the SQL character count exactly) and sent them in chat. The files contain standards text and are not stored in the project. Chat 6 runs outside the project (D2).

**Run 1 in one line:** expected pieces reached the model 9/10 (admin) and 10/10 (beta); quote check 22/28 (79%), 0 unmatched shown; first-pass grades admin 2 pass, 3 partial, 3 fail, beta 5, 3, 0.

**What broke or surprised**
- Run 1 was planned on v10/p-v1.0 but ran on v11/p-v1.1 (deployed the night before). Caught from the answer shape and confirmed by SQL; Run 1 is the p-v1.1 baseline.
- Gemini left the `source` field out of citations in Q03 and Q05 (admin): correct quotes failed and both answers fell to clauses-only. v11 reattribution only runs when a source number exists.
- Review notes are not value-checked (Q02 admin states 1.1 with no card).
- The card figure note misses "Figs." (Q01 admin), and that answer described the figures (B18 risk).
- Duplicate cards from one quote (Q06 admin). Many admin answers had no inline markers. needs_review_note true in 16 of 16.
- Admin view sends unchecked SP:102 OCR noise (figure labels, list numbers) to the model; the beta view never sees it.

**Cut or deferred**
- Fixes: none in this chat (Run 1 is the baseline). The "one failure to fix" is chosen in Chat 5b and built in Chat 9.

**Time**
- Planned 45 min (09:00 slot), ran 13:21 to about 15:00, about 1 h 40 min (packet files took about 25 min). Chat 5b (scoring) continues in this chat after Chat 6.

**PM document from this step**
- Run 1 results in eval-set.md (baseline table plus summary), feeding the model choice record in Chat 5b.

## Chat 5b, Sat 10 Oct about 14:50 to 15:45 IST (plan 8.7, in the Chat 5 chat)

**Done**
- Chat 6 (Suraj, outside the project): Sonnet 5.5 answered the 8 admin packets. Claude ran the `ask` quote check on its 42 quotes in code: 42 of 42 pass.
- Scored Gemini (Run 1, admin) and Sonnet side by side with the plan 8.7 diagnosis key. Sonnet 6 pass, 1 partial, 1 fail; Gemini 2, 3, 3. Five of Gemini's problems traced to the model, Q01 to search (1261 not retrieved), Q08 to the expected answer.
- Decisions B37 (Sonnet 5.5 primary at launch, Gemini fallback and re-ranker), B38 (USD 10 Claude API credits added; monthly cap INR 1,250; Sonnet limit INR 1,000, Gemini INR 250), B39 (the one fix: recover quotes with a missing source number; "Figs." in the figure check), B40 (Q08 CBR item dropped), B41 (Sunday order: Chat 9 first with two separate re-runs; scan coverage line on screen).
- Wrote ask v12 (not yet deployed): Anthropic call, per-model budgets, B39. Prompt stays p-v1.1 so the model is the only change in Run 2b. Wrote run1-batch v2: concurrency setting, check_note, recovered quotes, fallback flag. Both pass a syntax check.

**What broke or surprised**
- Both models set needs_review_note on every answer and added "a code minimum is a starting point" where none applies, so those come from the prompt (week 2).
- In the chat reference, one Sonnet claim in Q07 came from an earlier packet in the same chat; noted as a limit of the chat method.

**Time**
- About 55 min, including two rounds of decision questions on budget and scans.

**PM document from this step**
- model-choice-record.md

## Chat 7, Sat 10 Oct 16:08 to about 18:30 IST (plan Step 6, screen check)

**Done**
- Checked all 10 screen items on the live Lovable screen against ask v11 (ask v12 returns the same fields). Ran by hand by Suraj, one trigger per item, results in words only (no screenshots, B4 safeguards). Triggers: Q01 and Q04 as admin; Q01, Q04, Q08 and Q03 as invited user; thumbs down with a reason; MODEL_ORDER set to none to force the clauses-only banner (restored to gemini,groq, normal answers confirmed); reload and phone width.
- Items 1, 2, 3, 5, 6, 7, 8, 9: pass.
- Item 10 (the B41 line "SP:102 and IRC:113: only a few checked clauses are available in this beta."): did not exist. Added with one Lovable prompt (1 of 5 credits today), under the disclaimer bar, always visible, both views. After the edit, the disclaimer bar, a citation card and thumbs down still worked.
- Decisions: B42 (line placement; untriggered items logged "untested live").

**What broke or surprised**
- Item 4: Suraj re-checked and the card figure note did not appear. Cause not known: either ask v11 misses "Figs." (fixed in v12, B39), or the screen does not render the figure_note field. The earlier "all pass" for step A did not cover this and is corrected here.
- The clauses-only banner was forced in under 3 seconds with no model call (cost nil).

**Cut or deferred**
- Item 4 recheck: free check first (open a saved message whose quote contains "Fig." and see whether figure_note is set); if set and the screen shows nothing, one Lovable credit. Otherwise recheck after the v12 deploy in Chat 9.

**Time**
- Planned 45 min (16:30 slot), took about 2 h 20 min including the hand-run checklist. Sunday order unchanged (B41); Sun 18:00 stays the target, overflow to Mon 12 Oct (B27).

**PM document from this step**
- screen-ux-spec.md

## Chat 9, Sat 10 Oct 22:45 to Sun 00:16 and Sun 11 Oct 11:49 to about 12:50 IST (plan Steps 8, 11)

**Done**
- Added 6 secrets (Anthropic key and model, per-model budgets, overall cap 1,250, ANTHROPIC_THINKING). Deployed ask v12 and run1-batch v2.
- Run 2a on Gemini (v12, 16 calls): quotes 27/27, grades admin 5/1/2, beta 7/1/0. The B39 quote recovery fired when needed (2 of 2). Figure note now set on "Figs." quotes.
- ask v12.1: grouped markers ("[1, 13]") split before mapping (D2 A). Checked on 4 calls.
- MODEL_ORDER set to sonnet,gemini,groq. Run 2b-A on v12.1: Sonnet strong (admin 6/1/1, beta 8/0/0) but 5 of 21 replies were prose, not JSON.
- ask v12.2: structured outputs for Sonnet, MoRTH clause-number false warnings fixed (D3 A). Run 2b-A on v12.2: 0 broken JSON, 0 fallbacks, quotes 89/89, INR 3.09 a question.
- Run 2b-B with adaptive thinking (admin, D4 A): 7/0/1, quotes 43/43, no unquoted values, INR 4.08 a question, median 16.7 s. Adaptive chosen for launch (D5 A).
- Smoke tests on v12.2: injection, Sonnet limit to Gemini, overall cap to Groq, clauses-only. All pass; secrets restored and confirmed by SQL.
- Step 5 screen check: answer-level figure note shows. No card note was due on that answer (SQL 016). Figure-note precision to week 2 (D6 A).
- Decisions B43 to B49; QB20 partly closed; QB21 added.

**What broke and how it was fixed**
- Grouped markers stayed raw and gave false check_note values. Fixed in v12.1.
- Sonnet ignored "Reply only in JSON" on 5 of 21 calls. Fixed with the API's structured outputs setting (v12.2).
- MoRTH clause numbers ("3104.1.2") were read as unverified values. Fixed in v12.2.
- A possible wrong clause label (IS 18591 "6.1, p. 1") checked by Suraj in the PDF: correct.
- First smoke test call returned "Send JSON with a question.": the test body was not valid JSON. Re-sent with the full body.

**What surprised**
- Gemini flips on the same question between runs (Q02 admin pass, then fail), so Run 2a's gains are mostly noise.
- Thinking fixed the two slips the eval cares most about (arithmetic, unquoted values) for about INR 0.85 and 7 s more a question.
- Real Sonnet cost is about 75% above the Chat 5b estimate (more tokens in and out).
- Groq turned "It is recommended" into "shall be" in its answer text (QB21).

**Cut or deferred**
- Figure-note precision (B48), answer-body check (QB21), Gemini "[needs_review_note]" text, marker-to-card check: week 2.
- Beta-view runs on adaptive thinking (D4: admin view only, to save credit).

**Spend**
- Sonnet about INR 151 of about INR 966 credit; Gemini about INR 7.

**Time**
- Planned 2 h (Sun 09:00), took about 2.5 h, split across Saturday night and Sunday. Started Sunday about 2 h 50 min after the slot. Sunday re-timed (B49), scope kept.

**PM document from this step**
- model-choice-record.md section 7 (confirmed through the API), with the Run 2 tables in eval-set.md.

## Chat 4b, Sun 11 Oct about 12:55 to 14:30 IST (plan Step 5, B28)

**Done**
- Wrote ask v12.3: filled the re-ranker hook (one Gemini call scores each piece 0 to 3; top 3 per code by score go to Sonnet). Safe fallback to search order on any error. Cost counted against the Gemini limit.
- New secret RERANK_WINDOW = 20 (D7 A). Deployed v12.3.
- Run 4b on both views in one call (D8 A, concurrency 8, 50 s): re-ranker applied 16/16, quotes 106/106, grades admin 7/0/1, beta 7/1/0. SQL 021 confirmed v12.3 and no re-ranker errors.
- Decisions B50 (results), B51 (keep on at launch, D9 A), B52 (false warnings to week 2, D10 A).

**What broke or surprised**
- Window 20 did not reach Q01's piece on the admin view (1261 is below SP:102's top 20), so the main reason for 20 did not pay off.
- False check_note warnings on 3 of 8 beta answers (a year and clause numbers).
- Q04 beta picked a code once.

**Time**
- Planned 1 to 1.5 h, took about 1.5 h. Chat 8 starts about 14:30.

**PM document from this step**
- Run 4b section in eval-set.md (before and after table), with B50 and B51 for the case study.

## Chat 8, Sun 11 Oct 15:00 to 18:55 IST (plan Steps 7, 9; B53 to B60)

**Done**
- Supabase: sign-ups off, anonymous sign-ins off, other providers off, before publishing. "Verify JWT with legacy secret" on `ask` read as off and left off (QB19 closed, B57).
- Lovable (1 credit): full-form subtitle on the main and login pages; intro panel (what GARTH does, scope, the five codes) that collapses after the first answer (D13 to D15, B54). The same prompt confirmed both card types render figure_note. Checks 1 to 4 passed.
- Card count question from Suraj: SQL 022a and 022b showed the jump came with Sonnet (about 1.8 to 5 cards), not the re-ranker (sources sent stay about 20); the 12-card answer had 5 stored pieces. Launch as is; same-clause card merge to week 2 (D17, B56).
- RERANK_WINDOW 20 to 10 (D18). Run 8a (16 calls, 51 s): admin 6/1/1, beta 7/1/0, quotes 92/92, fewer cards, about 2 to 4 s faster. Window 10 kept (D19, B55).
- Published the app; project private; Site URL and Redirect URLs (including `/**`) set; private-window check passed (B58).
- Wrote tester-onboarding-runbook.md (add, remove, delete testers; B53 method).
- Created the test account GARTH Test on Suraj's own inbox, with a profile row (SQL 024).
- Lock tests T1 to T8 all pass (B59): sign-up refused, public key reads nothing, `ask` refuses the public key alone, cut-off works, tester sees only own rows, takedown switch works, Forgot password works.
- Decisions B54 to B60. v1 done is redefined (B60): Chat 10 and the welcome note on Monday; testers added by Suraj in his own time.

**What broke and how it was fixed**
- "Success. No rows returned" after an insert read as a failure. It is Supabase's normal message; the runbook was corrected and every update now uses `returning`.
- T5 looked like a fail: the cut-off update used the wrong email (the test account's alias differs from the base address), so nothing changed. Re-run with `returning` and an `ilike` match: one row, refused on the next question.
- A console test script named a variable `URL`, which hid the browser's own URL tool and broke the app ("URL is not a constructor"). Fixed by reloading; later scripts use other names and no `$` template strings (copying had dropped the `$` signs once).

**Cut or deferred**
- Same-clause card merge (B56), false check_note warnings (B52), answer-body check including Q06's unquoted "pH 5 to 10" (QB21): week 2.
- run1-batch deletion and test token rotation, the welcome note, eval-set.md Run 8a section, vendor register update (RERANK_WINDOW 10), chat-plan update, SQL 023 (re-ranker cost by window): Chat 10.

**Spend**
- About INR 75 for Run 8a, plus about INR 15 in test questions. 1 Lovable credit.

**Time**
- Planned 14:30 to 17:05 (B49); ran 15:00 to 18:55. The 18:00 target was missed; invites and testers move out of v1 done (B60).

**PM document from this step**
- tester-onboarding-runbook.md, with the lock test scorecard in B59 for the case study.
