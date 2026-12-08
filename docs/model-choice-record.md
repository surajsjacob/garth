# Model choice record: GARTH answer model

Created 10 Oct 2026 (Chat 5b, plan 8.7). PM document for the case study. Contains no standards text. Owner: Suraj. Decision: B37.

## 1. Question

Which model should write GARTH's answers for the closed beta: Gemini 3.1 Flash-Lite (the Plan A choice, B1) or Claude Sonnet 5.5 (the PRD's own model, set aside on cost)?

## 2. Method

- **Run 1 (Gemini):** the 8 PRD questions through the deployed `ask` (v11, prompt p-v1.1, kb-v1.0), as admin (full library) and as an invited user (B23). 16 calls on 10 Oct.
- **Reference run (Sonnet):** the exact same system prompt and the exact same sources Gemini got on the admin view, pasted one packet per message into a Claude chat with Sonnet 5.5 (plan 8.7, option A). Free, no API.
- **Scoring:** the same quote check `ask` uses (word for word against the cited source, 60-word cap) run in code on both; answers graded by Claude against each question's must-include and must-not lists [Inference, first pass]; Suraj reviews every fail and partial.
- **Diagnosis key (plan 8.7):** Sonnet right and Gemini wrong means a model or prompt problem; both wrong means a search, source or expected-answer problem.

## 3. Results (admin view, same 8 packets)

| Metric | Sonnet 5.5 (chat) | Gemini 3.1 Flash-Lite (API) | PRD target |
|---|---|---|---|
| Quote check | 42 of 42 (100%) | 9 of 14 (64%) | 95%, zero unmatched shown |
| Faithfulness (first pass) | about 88% | about 75% (6 AI answers) | 95% |
| Completeness (20 must-include items) | 16 of 20 (80%) | 9.5 of 20 (48%) | 85% |
| Grades: pass / partial / fail | 6 / 1 / 1 | 2 / 3 / 3 | |
| Price per 1M tokens, in / out | USD 2 / 10 | USD 0.25 / 1.50 | |
| Cost per question | about INR 2.30 [Inference] | about INR 0.28 (measured) | |

Gemini on the invited-user view (fewer, cleaner sources): 5 pass, 3 partial, 0 fail; quotes 13 of 14.

## 4. Diagnosis by question

| Q | Sonnet | Gemini | Cause | Action |
|---|---|---|---|---|
| Q01 | Fail, but says honestly the passages provided do not state it | Fail, claims SP:102 does not state it, describes figures | Search: piece 1261 never reached the model | Re-ranker or search fix (Chat 4b, v2) |
| Q02 | Pass, both values and both places | Fail, shortened quote, no values | Model | Sonnet primary |
| Q03 | Pass, no confirmation, no arithmetic | Fail, missing source number, clauses-only | Model (format) | Sonnet primary; code fix for the fallback (B39) |
| Q04 | Pass, both positions, flags the conflict | Partial, opens "Yes, you can" | Model | Sonnet primary |
| Q05 | Pass | Fail, missing source number | Model (format) | As Q03 |
| Q06 | Pass, splits by polymer, asks fill vs site soil | Partial, wrong for PP and HDPE | Model | Sonnet primary |
| Q07 | Pass, one claim from an earlier packet | Pass | Pipeline fine | None |
| Q08 | Partial | Partial | Expected answer: the CBR definition is in no source | Must-include dropped (B40) |

Behaviour shared by both models, so caused by the prompt: needs_review_note set on every answer; "a code minimum is a starting point" added to questions with no minimum. A prompt fix is a later, separate change.

## 5. Limits of this evidence

- 8 questions, written by the builder; directional only (B24).
- The Sonnet run was in a chat, not the API, and all 8 packets were in one chat: one claim in Q07 came from an earlier packet. Run 2 on the API (Chat 9) is the real measure.
- Grades are a first pass by Claude, to be reviewed by Suraj.

## 6. Decision (B37, 10 Oct 2026)

- **Sonnet 5.5 becomes the primary answer model at launch**, with Gemini 3.1 Flash-Lite as fallback and as the re-ranker, then Groq (free), then clauses-only.
- Budget: monthly cap INR 1,250; Sonnet while its own monthly spend is under INR 1,000, Gemini while its own spend is under INR 250 (B38). Planned usage about half the PRD figure.
- Why: the reference run shows most of Gemini's failures are the model, not the sources, and Sonnet met the quote-check target on the same sources. Testers will eventually see all five codes, including the noisier scans, so the admin view is the fairer test.
- Trade-off accepted: about 8 times the cost per question; setup cap and monthly cap raised.
- Not chosen: Haiku 5.5 (cheaper than Gemini on price, untested; a week-2 option), a three-model API bake-off before launch (would delay launch).

## 7. Confirmed through the API (Chat 9, 10 to 11 Oct)

| Metric | Sonnet chat reference (Chat 6) | Sonnet API, no up-front thinking (2b-A, v12.2) | **Sonnet API, adaptive thinking (2b-B, launch setting)** | Gemini API (Run 2a, v12) |
|---|---|---|---|---|
| Grades admin (pass / partial / fail) | 6/1/1 | 5/2/1 | **7/0/1** | 5/1/2 |
| Quotes | 42/42 | 46/46 (admin) | 43/43 | 27/27 (both views) |
| Unquoted values flagged | n/a | 6 | 0 | |
| Cost a question | about INR 2.30 (estimate) | INR 3.23 | **INR 4.08** | INR 0.30 |
| Latency, median | n/a | 9.9 s | 16.7 s | 5.0 s |

- **The chat result held on the API.** Sonnet's only fail is Q01, a search miss (piece 1261 never reaches the model), and it says so honestly.
- **Format needed a code fix.** On v12.1, 5 of 21 Sonnet replies were prose with no JSON. The structured outputs setting (v12.2) brought that to 0 of 32 (B44).
- **Thinking matters for the "must not do" items.** Without up-front thinking, Sonnet did arithmetic once (Q03) and stated table values with no quote (Q08). Adaptive thinking removed both (B45).
- **Cost is higher than estimated.** About 11,000 tokens in (not 7,500) and 1,100 to 2,900 out (not 900): INR 4.08 a question on adaptive, so 400 questions a month is about INR 1,630, above the INR 1,000 Sonnet limit. Gemini takes over by design when the limit or the credit runs out (B38). Review after week 1 with usage_log; Haiku 5.5 and between_tools are the cheaper options to test.
- **Fallbacks work but are weaker.** Smoke tests: Gemini printed "[needs_review_note]"; Groq turned "It is recommended" into "shall be" (B46, QB21).
- Still unproven: real tester questions, cost at real volume, and answers on the beta view with adaptive thinking.
