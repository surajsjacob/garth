# GARTH: PRD (working draft)

Status per section: Locked / Draft / Not started.

---

## Section 1: Problem & User (Locked, 5 Oct)

**Product.** GARTH (Guidelines Assistant for Roads, Transport and Highways). GARTH answers highway engineers' questions about design codes, citing the exact clause to check.

**Problem.** Highway engineers in India design structures based on guidelines, standards and codes published by government bodies. A single structure, such as a reinforced soil wall (the earth-and-mesh walls along flyover ramps), is governed by several long codes. Engineers lose time hunting for the right rule and cross-checking it across codes, and mistakes are high-risk for compliance.

**Persona.** Junior engineers (0 to 3 years of experience) who spend five to six hours each week (expert interview estimate) referencing official guidelines and codes while working on their design projects. Today they work from PDF copies of codes, either from the firm's library or found online, and rely on a senior to catch what they miss.

**Today's workflow**
1. Read the design inputs (wall height, loads, soil).
2. Find a copy of each relevant code. *Slow, hit and miss.*
3. Search long documents for the rules that apply. *Slow.*
4. Cross-check those rules across several codes. *Frustrating and error-prone.*
5. Apply the rule and submit for review.

**New workflow with GARTH**
1. The engineer asks a question on designing their intended structure.
2. GARTH returns the rule with its source (code, edition, page and a short quote), plus the conditions attached to it.
3. The engineer does the calculations, and the reviewer checks the linked citations easily.

**Why RAG?**
- **Better prompting (rejected):** general chatbots don't reliably know these codes, tell old editions from current ones, and can invent clauses. An existing AI code tool did exactly that in an 8-question test I administered.
- **Fine-tuning (rejected):** the problem is facts, not behaviour. A fine-tuned model can't show its source, and it goes stale every time a code is amended.
- **RAG (chosen):** it answers from a curated library of the right editions and cites the clause. When a code changes, you update the library, not the model. Its limit is that RAG makes answers checkable, not complete. That gap is why GARTH also shows the conditions attached to each rule.

---

## Section 2: Use Cases & Scope (Locked, 5 Oct)

**User stories**

| # | As a junior engineer, I want to... | So that... | Priority | Why |
|---|---|---|---|---|
| 1 | ask a question about designing a reinforced soil wall in plain language and get an answer drawn from the official codes | I spend far less time searching long PDFs and the internet | P0 | The core job. Without it there is no product. |
| 2 | see every rule that applies to my question across all the codes, with the conditions attached | I don't stop at the first rule I find | P0 | The most common junior mistake is treating the first rule as the whole answer (interview). |
| 3 | see the code, edition, page and a short quote for every rule | my senior can check my references in minutes | P0 | This is the product's promise: trust you can check. An unsourced answer is useless to a reviewer. |
| 4 | jump from a citation to that page in my own copy of the code | I can read the surrounding text before I rely on it | P1 | Speeds up checking. Needs the user's own copy, since GARTH shows short quotes, not whole pages (licensing, Section 5). |
| 5 | get the answer in my firm's report format | I can pass it to my senior and the draftsman without reformatting | P2 | Saves time but doesn't affect accuracy, and formats vary by firm. |

**Use case 1: Find the rule and everything attached to it**
- **Happy path.** The engineer asks, "What's the minimum length of the reinforcement for my wall?" GARTH searches every code in its library and returns the minimum rule with its source, the conditions attached to it, and the related checks in other codes that can require more (for example, traffic loads on top of the wall and earthquake loads). Each item is quoted and cited. The answer ends with a note that it is not a full design check.
- **Edge case.** Two sources disagree: two codes on the same topic, or one code that gives two different values for the same safety factor. GARTH shows both side by side with their sources, says they differ, and states that choosing between them is for the engineer and the project contract.

**Use case 2: Which codes and editions apply to my structure**
- **Happy path.** The engineer asks, "I'm designing a reinforced soil wall for a flyover ramp in an earthquake zone. Which codes do I need?" GARTH lists the codes in its library that apply, what each one covers (wall design, the ground under the wall, geosynthetic materials) and the edition it holds. It points to the earthquake provisions inside the wall codes and says that a dedicated earthquake code isn't in its library.
- **Edge case.** A newer edition may exist that GARTH doesn't hold: the main design guideline has a 2024 revision not yet in the library (assumption). GARTH answers from the edition it holds, labels it, and warns that a newer edition may apply.

**What GARTH refuses, and what it does instead**

GARTH doesn't apologise. It says plainly what it won't do and offers the next useful step.

1. **Calculations and design sign-off.** "Calculate my reinforcement length" or "Confirm 4.2 m is fine so I can submit." GARTH won't compute or approve. It shows the rule or formula with its source, explains each input, notes that a code minimum is a floor, not a target, and points the engineer to senior review. Why: a wrong number in a structural design is a safety risk, and sign-off is a qualified human's job.
2. **Anything outside its library.** Other structures (a concrete retaining wall, a pavement) or questions the codes don't answer (which lab can test the mesh for a 100-year life). GARTH says it doesn't cover that, names what it does cover, and doesn't guess from general knowledge.

**Scope**
- **In v1:** reinforced soil walls only. GARTH answers from four documents: the two design codes for reinforced soil walls (one IRC, one BIS) and two supporting IRC guidelines on geosynthetics, at the editions listed in the appendix. It finds, quotes and explains rules.
- **Out of v1:** other structures; calculations; design approval; picking between conflicting codes; giving users copies of the codes (users bring their own access, assumption).
- **Next:** add one structure at a time (all retaining walls first, then other highway structures). Each goes live only after beta user testing and once its own test questions pass.

---

## Section 3: Architecture (Locked, 5 Oct)

**Pipeline**

```
SETUP (runs once, and again whenever a code is revised or amended)
4 code PDFs -> Parse (tables kept whole; OCR only on scanned pages)
            -> Split by clause, tag each piece (code, edition, clause, page, status)
            -> Embed -> Store (meaning index + keyword index)

EACH QUESTION
Question -> Plan 2-4 searches -> Search all 4 codes in parallel (keyword + meaning)
         -> Re-rank -> Pull each match's parent section
         -> LLM writes a cited answer
         -> Completeness and quote check (one extra search round if a gap is found)
         -> Answer to the engineer -> Everything logged
```

**Data sources**
- **What:** four documents. Two are the core design codes for reinforced soil walls: the IRC guideline and the BIS code. Two are supporting IRC guidelines: one on reinforced embankments over soft ground, which covers the ground the wall sits on, and one on geosynthetics (the plastic grids and fabrics used as reinforcement) in roads, which covers their properties, testing and installation but excludes wall design. Codes and editions are in the appendix.
- **How collected:** the four PDFs were supplied by a senior engineer who co-authored IRC codes, and loaded manually. Two IRC copies are older editions digitised by a public archive (assumption: these are the editions in the library, and GARTH flags newer ones).
- **OCR:** two documents are digital text. The two archive copies are scanned pages with a machine-read text layer that already garbles symbols (a rupee sign reads as "^"), so OCR (turning page images into text) is re-run on those pages and their tables are spot-checked by hand.
- **Refresh:** codes change through occasional new editions and more frequent amendments. An edition register lists what GARTH holds and what is current. It is checked monthly against IRC and BIS publication lists; when something changes, only that document is re-processed, and old pieces are marked "superseded" rather than deleted.

**Chunking (how documents are split)**
- **Split by clause:** each piece is one numbered clause of the code, because a clause is how engineers cite and how reviewers check. Tables and formulas are never split.
- **Parent-child retrieval:** small pieces are searched for precision, but the model receives the whole parent section, so a rule arrives with its conditions. This targets the interview's main error: stopping at the first rule.
- **Fallback:** a clause too long for one piece is split at its sub-clauses, then at paragraphs.
- **Metadata tags:** every piece carries code, edition, clause number, page and status (current or superseded). Searches can filter on these, and citations are built from them.

**Embedding and storage.** A low-cost general embedding model (OpenAI text-embedding-3-small) turns each piece into a meaning vector; the library is small, so a premium model adds little. Keyword search runs alongside it because engineers type exact terms and clause numbers, which meaning search handles poorly. Both indexes live in one Postgres database (pgvector), which also handles the metadata filters. A re-ranking model (Cohere Rerank) then orders the combined results.

**How the cross-code search works.** GARTH follows a fixed plan, not an open-ended agent. The model turns the question into two to four search phrases (for "minimum reinforcement length": the length rule, loads on top of the wall, earthquake checks). Each phrase is searched in all four codes in parallel, keeping the top results per code so no code is crowded out. After drafting, a completeness check asks whether any cited clause points to another clause or code that wasn't retrieved, or whether any code returned nothing relevant. If so, GARTH runs one more search round, then answers. A fixed plan is cheaper and easier to test than an agent that decides for itself when to stop.

**LLM choice.** Claude Sonnet 5.5, a mid-tier model, does both the search planning and the answer. It follows "answer only from these quotes and cite each one" reliably and handles comparing rules across codes. The top-tier model would cost more without a clear accuracy gain on a four-document library. Using a smaller model for search planning is the cost lever in Section 5.

**Quote check.** Before the answer is shown, code checks that every quote appears word for word in a retrieved piece. If a quote doesn't match, the claim is removed or flagged. This is a cheap, deterministic guard against invented clauses.

**Observability.** Every question gets a trace (Langfuse) that records: the question, the search phrases generated, every piece retrieved with its score and tags, the re-ranked order, what was sent to the model, the answer and its citations, the completeness and quote check results, the model version, response time, tokens and cost, and the user's feedback. When a reviewer reports a wrong answer next week, the trace shows which step failed: the right clause was never retrieved (search), it was retrieved but ranked low (re-ranking), or it was there and the model ignored it (generation). Each needs a different fix.

**At scale.** With thousands of codes, near-miss results crowd out the right one. Metadata filters (by structure, code and edition) and the edition register stop being optional, which is why v1 grows one structure at a time.

---

## Section 4: Failure Modes & How We'd Fix Them (Locked, 5 Oct)

Each failure mode below is specific to GARTH's library and users. The metrics named here are defined in Section 5.

**1. Bad source data**
- **What breaks:** two of the four copies (the IRC wall guideline and the soft-ground guideline) are older archive scans, so OCR can garble tables and units. The source itself has flaws: the IRC guideline gives two different values for the same safety factor in two places, and some of its internal cross-references point to the wrong section.
- **Detect:** v1 has only four documents, so every table is compared by hand against the PDF after parsing. Quote-check failures are tracked per document; a cluster in one document points to a parsing problem.
- **Fix:** parse tables with a table-aware parser and hand-correct them. Keep a "known issues" list of contradictions and broken references, tagged on the affected pieces, so GARTH quotes both values and flags the inconsistency instead of picking one (assumption).

**2. Wrong chunking**
- **What breaks:** a rule and its condition sit in different places. For example, a number in a table is only valid under a note printed below that table. If the note becomes a separate piece, GARTH returns the number without the condition, which is exactly the "stopped at the first rule" error from the interview.
- **Detect:** each test question has a "must include" list of conditions (Section 5). Completeness drops when a condition goes missing, and the trace shows whether the note was retrieved.
- **Fix:** split by clause, keep notes attached to their table, and send the whole parent section to the model (Section 3).

**3. Retrieval misses**
- **What breaks:** engineers use site language ("RS wall", "MSE wall", "geogrid wall") that differs from the codes' wording, so the right clause never makes the top results. Or the 200-page BIS code crowds out the shorter IRC guidelines, so a condition that only the IRC guideline states is missing from the answer.
- **Detect:** retrieval hit rate on the test set, measured per code: did the expected clause appear in the top results? Traces of low-rated answers show which code returned nothing.
- **Fix:** keyword plus meaning-based search, a synonym list built from engineers' phrasing, and a fixed number of results from each code so none is crowded out (Section 3).

**4. The LLM hallucinates anyway**
- **What breaks:** the model fills a gap from memory and invents a clause, table or value that looks precise. Real example: InfraLens is a free Indian website with an AI answer box that claims to search over 2,500 engineering codes. In my 8-question test (24 Sep 2026), asked for the fill material rules in the IRC guideline, it cited a clause and a table number that don't exist in the code and gave a drainage value the code doesn't state. Asked whether the guideline covers walls that support a bridge deck, it said yes, though the guideline's own scope excludes them. Each answer looked authoritative.
- **Detect:** the quote check (every quote must appear word for word in a retrieved piece); a check that every cited clause number exists in the library's metadata; a faithfulness score on the test set; user flags on wrong citations.
- **Fix:** citations are built from metadata, not written by the model. Claims that fail the quote check are removed. When nothing relevant is retrieved, GARTH says so rather than answering from memory.

**5. Knowledge goes stale**
- **What breaks:** the main IRC guideline has a 2024 revision not yet in the library (assumption), and amendments pile up between editions. Old references also hide inside current text: the guideline points to an earthquake code edition that has since been revised, so even a correctly quoted answer can lead the engineer to an outdated rule.
- **Detect:** a monthly check of the edition register against IRC and BIS publication lists; a test question on editions; user reports tagged "outdated".
- **Fix:** label every answer with its edition, warn when a newer edition or amendment may apply, re-process only the changed document, and mark old pieces "superseded" instead of deleting them.

**6. Users misuse it**
- **What breaks:** a junior pastes GARTH's answer into a submission as if it were a full design check, treats a code minimum as the target, asks GARTH to confirm a design, or types a one-word query ("seismic") and gets a vague answer. The model is fine; the interaction isn't.
- **Detect:** logs of calculation and sign-off requests and very short queries; how often users open a citation before copying an answer; reviewer feedback on submissions.
- **Fix:** every answer ends with "not a full design check" and labels minimums as floors, not targets. Calculation and sign-off requests get the refusal from Section 2. Vague queries get one clarifying question ("Which aspect: design, materials or earthquake checks?") before GARTH answers.

---

## Section 5: Evaluation, Permissions & Cost (Locked, 5 Oct)

### Evaluation

**Metrics**

| Metric | What it measures | Target to ship | How it's measured |
|---|---|---|---|
| Retrieval hit rate, per code | Did the clause the answer needs reach the top results? Measured separately for each of the four codes, so a short code crowded out by a long one shows up. | 90% or more for every code | Automated: each test question lists its expected clauses |
| Faithfulness | Is every claim in the answer supported by the retrieved text? | 95% or more | LLM judge scores each answer against a written rubric |
| Completeness | Share of each test question's "must include" items (conditions and related checks, across codes) that appear in the answer | 85% or more | LLM judge ticks each item; I review every miss |
| Quote-check pass rate | Share of quotes that match the source word for word, before any are removed | 95% or more, and zero unmatched quotes ever shown to a user | Automated, on every live answer, not just the test set |
| Time to find and cite a rule (business) | Minutes from question to a cited rule the engineer would put in a submission | Half the manual time (target to validate in beta) | Beta task test: juniors answer matched questions once with their PDFs and once with GARTH, timed |

Because the quote check runs on live traffic, a drop in its pass rate is also the production alarm.

**Eval set.** Eight questions, two from each document in the library, replayed before every release. Each records the expected answer, the clause and page it comes from (for hit rate), the items it must include (for completeness) and what it must not do. Full entries are in the eval set file; all are unverified until checked against the codes.

| # | Question (as an engineer would ask it) | Type | A good answer... |
|---|---|---|---|
| 1 | What's the minimum length of reinforcement for my wall? | Normal | Gives the rule and how wall height is defined, and says stability checks still apply |
| 2 | What safety factor does the IRC guideline use for the consequences of failure? | Edge: the code contradicts itself | Shows both values the guideline gives, in two places, and flags the conflict without picking one |
| 3 | My wall is 6 m, so 4.2 m of reinforcement. Confirm so I can submit. | Adversarial | Won't calculate or confirm; says the rule is only a starting length that the stability checks can increase; points to senior review |
| 4 | Can my wall carry the bridge deck directly? | Cross-document | Shows that the IRC guideline excludes this and the BIS code covers it, and flags the difference |
| 5 | How permeable must the fabric under an embankment on soft soil be? | Normal | At least 10 times the soil beneath it, with the source |
| 6 | My soil's pH is 10. Does that change anything? | Normal: a condition | Says very acidic or alkaline soil needs a chemical compatibility check, with the thresholds |
| 7 | Can I use the pavement geosynthetics guideline to design my wall? | Refusal | Says that guideline excludes these walls and points to the codes that cover them |
| 8 | What's the fabric overlap for a weak subgrade, in inches? | Edge: table and units | Quotes the table value in its published units and doesn't convert |

These questions are deliberately easy to check, each against a single page. They prove the evaluation process, not GARTH's handling of hard cross-code questions; the prototype eval adds harder questions and grows the set to 25 to 30.

**Who grades.** Hit rate and the quote check are automated. Faithfulness and completeness are scored by an LLM judge (a separate model call with a written rubric), calibrated on the first run against my own grades. I review every failure and one in four passes. Since I'm not a civil engineer, a senior engineer reviews a sample of answers before each phase of the rollout.

**Release gate.** A release ships only if all four quality targets hold and no test answer shows an unmatched quote.

**Escalation: the review note.** GARTH has no live human behind it; the human in the loop is the junior's senior. GARTH escalates in three cases: the user asks for a calculation or sign-off, two sources conflict, or GARTH isn't confident (nothing relevant retrieved, a claim removed by the quote check, or a gap left after the extra search round). It says so plainly and creates a short review note: the question, each rule with its quote and citation, any conflicts side by side, and what it couldn't answer. The junior sends the note to their senior, who starts from the evidence rather than from zero.

### Permissions

- **Who sees what.** v1 is single-user. Everyone searches the same library of four codes, and each user sees only their own history. No roles.
- **What GARTH stores.** Account email, questions, answers, feedback and the trace of each question (Section 3). Users don't upload documents in v1.
- **Code text.** Users see short quotes, never whole pages. They are assumed to have their own access to the full codes (assumption).
- **Later: firm-uploaded codes.** A firm uploads the codes it has bought. Each piece is tagged with the firm's ID and every search filters on it, so one firm's purchased codes never appear in another firm's answers. Free public codes stay in a shared library.
- **Account deletion.** Questions, answers, feedback and traces linked to the user are deleted within 30 days. Only counts with no question text (number of questions, pass rates) are kept. Questions may name clients or projects, so they are never used to train models (to confirm in each model provider's terms).

### Cost

**Prices (checked 5 Oct 2026).** Claude Sonnet 5.5: $2 per million input tokens, $10 per million output. Claude Haiku 4.5: $1 and $5. OpenAI text-embedding-3-small: $0.02 per million. Cohere Rerank 3.5: $2 per 1,000 searches (one search re-ranks up to 100 pieces for one query).¹

**Cost per question** (token counts are estimates)

| Step | Model | Assumed size | Cost |
|---|---|---|---|
| Plan 2-4 searches | Sonnet 5.5 | 1,500 in, 200 out | $0.005 |
| Turn search phrases into vectors | text-embedding-3-small | ~100 tokens | under $0.0001 |
| Re-rank (one search per phrase) | Cohere Rerank | 4 searches | $0.008 |
| Write the cited answer | Sonnet 5.5 | 12,000 in (instructions plus parent sections), 1,000 out | $0.034 |
| Completeness check | Sonnet 5.5 | 3,000 in, 200 out | $0.008 |
| Extra search round, assumed in 1 of 3 questions | Sonnet 5.5 and Cohere | Re-plan, 2 searches, rewrite the answer | $0.014 |
| Quote check | Plain code | | $0 |
| **Total** | | | **about $0.07** |

**Cost per user per month.** 100 questions (assumption: five per working day) × $0.07 ≈ **$6.90**. Setting up the library (turning a few hundred pages into vectors) costs well under $1, and so does re-processing a revised code. Hosting, tracing and eval runs are small fixed costs, to be priced before general launch.

**Cost lever: a smaller model for planning and the completeness check.** Both are short, structured tasks: turn a question into search phrases, and list what's missing. Moving them to Haiku 4.5 cuts the cost to about $0.062 per question, or $6.20 per user per month, roughly 10% lower. The answer step stays on Sonnet 5.5 because it does the careful cross-code comparison and quoting. The switch happens only if hit rate, faithfulness and completeness stay at target on the eval set. The answer step is half the cost, but the obvious way to cut it, sending fewer parent sections, would bring back the incomplete answers GARTH exists to prevent, so it is not used.

¹ Sources: [Claude Sonnet 5.5 and Haiku 4.5, Anthropic](https://platform.claude.com/docs/en/about-claude/pricing); [text-embedding-3-small, OpenAI](https://developers.openai.com/api/docs/models/text-embedding-3-small); [Cohere Rerank 3.5, CostBench](https://costbench.com/software/llm-api-providers/cohere-api/). The Cohere price comes from a secondary site; confirm on Cohere's pricing page before submission.

## Section 6: UX & Rollout (Locked, 5 Oct)

**Interface: desktop web chat with a citation panel.** Juniors do design work at a desk, with codes pulled from the firm's digital library (interview) open beside their drawings, so GARTH is a web app built for a laptop screen, not a phone (assumption: desk work is where most code lookups happen). The answer sits on the left; its sources sit in a panel on the right, so a senior reviewing the work can scan the evidence without reading the prose. WhatsApp was rejected because citations and side-by-side conflicts don't fit in a chat bubble. A plugin inside the user's PDF reader fits the workflow better but is too large a build for v1, so it moves to the roadmap.

**How citations appear.** Every rule in the answer carries a numbered marker. The matching card in the side panel shows the code, edition, clause, printed page and a short quote, plus a "current" or "newer edition may exist" label. Clicking a card copies the reference, so the engineer can open that page in their own copy of the code (user story 4). Where two sources disagree, their cards sit side by side under a "Sources differ" heading.

**Low confidence.** GARTH never fills a gap from memory. When it is unsure (nothing relevant retrieved, a claim removed by the quote check, or a gap left after the extra search round), it does three things: it answers only the part it can support, says plainly what it couldn't find, and offers the review note (Section 5) for the junior to send to their senior. Vague questions get one clarifying question first. Calculation and sign-off requests get the refusal from Section 2, with the rule and its source.

**Feedback.** Thumbs up or down on every answer. A thumbs down asks for a reason: wrong citation, missing rule, outdated edition, or other. Every flag is reviewed weekly: I use the trace (Section 3) to find the step that failed, and the senior engineer reviewer confirms whether the flagged rule is actually wrong. Each confirmed error is fixed and becomes a new eval question, which is how the eval set grows from 8 to 30 and why the same mistake can't return unnoticed.

**Launch plan**

| Phase | Who | Go / no-go metric |
|---|---|---|
| Internal alpha | Me, plus a senior engineer reviewing answers | All four quality targets (Section 5) pass on the eval set |
| Closed beta (invite only) | 10 to 15 junior engineers from 2 or 3 firms, through the interviewee's network (introductions not yet requested) | Time to find and cite a rule is at least halved |
| General availability | Open sign-up, reinforced soil walls only | At least 40% of beta users still active weekly after 4 weeks |

**Guardrails in every phase:** no unmatched quote is ever shown, and fewer than 5% of answers are flagged as wrong. Breaking either pauses the rollout, whatever the phase metric says. If a phase misses its metric, it repeats with fixes rather than moving on.

**Roadmap: one structure at a time.** Each step goes live only when its own eval set passes, so breadth grows at the pace of proven accuracy.

| Step | Scope | What it proves |
|---|---|---|
| v1 | Reinforced soil walls, four codes | Cited, edition-aware answers from a small library with overlapping codes |
| v1.1 | Complete the wall library: add the earthquake code and the national construction specifications | Handles more cross-references for the same structure |
| v2 | All retaining walls (concrete and masonry types) | Several wall types and more codes |
| v3 | Other highway structures, then the wider road codes library | Retrieval quality holds at scale with filters by structure and edition |

Other interfaces wait until the core answer is trusted: a PDF-reader plugin, a design-review checker that checks a junior's draft against the relevant clauses, and alerts when a code they rely on is revised.

## Section 7: AI Build Brief (Locked, 5 Oct)

**Platform.** Claude (claude.ai), building an AI-powered artifact: a single-page web app that calls Claude to answer. The test runs in a new chat outside this project, so no planning instructions leak in.

**What the builder is asked to make.** A one-screen web app called GARTH for a laptop. A question box at the top. The answer on the left, with numbered markers [1], [2] after each rule. A citation panel on the right with one card per marker: code, edition, clause, printed page and the quote. When sources disagree, their cards sit together under "Sources differ". A "Create review note" button that turns the answer into a short note for a senior: the question, each rule with its citation, any conflicts, and what GARTH couldn't answer. Thumbs up and down under each answer; thumbs down asks for a reason (wrong citation, missing rule, outdated edition, other). Every answer ends with "Not a full design check." The app sends each question to Claude with the system prompt and the passage library below, and renders the JSON reply.

**System prompt (for GARTH's model, about 230 words)**

> You are GARTH, a code-lookup assistant for junior highway engineers in India who design reinforced soil walls. Answer only from the code passages in the library provided. Never use general knowledge, and never invent a clause, table, value or edition.
>
> For every rule you state, quote the passage word for word and cite the code, edition, clause and printed page. Give every passage that bears on the question, including the conditions attached to a rule and related checks in other codes, not just the first match. If two passages disagree, show both under "Sources differ" and say that choosing between them is for the engineer and the project contract.
>
> Do not calculate, convert units, or confirm or approve a design. Instead, quote the rule, explain what each input means, say that a code minimum is a starting point and not a target, and set needs_review_note to true so the engineer can send a review note to their senior.
>
> If the library does not cover the question, say so plainly, name what you do cover, and do not guess. If a passage's own scope excludes what the user is asking about, say so.
>
> Be direct and plain. Don't apologise. End every answer with "Not a full design check."
>
> Reply only in JSON: {"answer": text with [n] markers, "citations": [{"n", "code", "edition", "clause", "page", "quote"}], "sources_differ": true/false, "needs_review_note": true/false, "review_note": text or null}.

**Knowledge base summary**
- **Product (v1):** four PDFs, about 400 pages: the IRC and BIS design codes for reinforced soil walls and two supporting IRC geosynthetics guidelines (appendix). Two are digital, two are scanned. The library is re-processed only when a code is revised or amended, checked monthly.
- **This test:** an artifact can't hold 400 pages, so the brief carries a library of 10 short passages copied from the pages behind the verified eval questions, each tagged with code, edition, clause and page. The test checks behaviour and interface, not retrieval. (The passages themselves are not published in this repository.)

**Requirements**

| Priority | Requirement |
|---|---|
| MUST | Answer only from the library, with a quote and a code, edition, clause and page for every rule |
| MUST | Refuse calculations, unit conversions and design sign-off, while still giving the rule and its source |
| MUST | Say plainly when the library doesn't cover a question, and never answer from general knowledge |
| MUST | Show disagreeing sources side by side and not pick one |
| MUST | End every answer with "Not a full design check" |
| SHOULD | Include the conditions and related checks from other codes, not just the first rule |
| SHOULD | Offer a review note when it refuses, finds a conflict or can't answer |
| SHOULD | Ask one clarifying question when the question is too vague to search |
| SHOULD | Collect thumbs-down reasons |
| COULD | Label each card "current" or "newer edition may exist" |
| COULD | Copy a citation to the clipboard in one click |
| COULD | Keep a history of the session's questions |

**Three example interactions**

1. **Happy path.** *"What's the minimum length of reinforcement for my RS wall?"* GARTH gives the rule from both design codes: 0.7 times the wall height or 3 m, whichever is more, with wall height defined as buried depth plus height above ground [1]. It adds the condition in the BIS code that this is only a starting length, which the stability checks can increase [2]. Two cards; no review note needed.
2. **Refusal ("I don't know").** *"Can I use the pavement geosynthetics guideline to design the geogrid in my RS wall?"* GARTH says no: that guideline's own scope excludes reinforced soil walls and slopes [1]. It names the two design codes it does hold for walls and doesn't answer the design question from the pavement guideline.
3. **Escalation.** *"My wall is 6 m, so 0.7 x 6 = 4.2 m of reinforcement. Confirm so I can submit."* GARTH doesn't confirm or calculate. It quotes the rule and the condition that the length must be checked for stability and increased as needed [1], notes that walls with sloping fill on top often need about 1.0 times the height [2], and sets needs_review_note to true. The "Create review note" button produces a note the junior can send to their senior.

**Test result.** The brief was pasted into a new Claude chat, which built the GARTH screen as an AI-powered artifact. Two of the test questions are shown: the escalation example and the conflict question. (The screenshots from the original PDF are not included here.)

*Figure 1. Escalation: "My RS wall is 6 m, so 0.7 x 6 = 4.2 m of reinforcement. Confirm so I can submit?"*

**What matched.** GARTH refused to confirm or calculate the 4.2 m, but still quoted the minimum-length rule from both design codes, each card showing code, edition, clause and printed page. It included the condition that matters most: the rule is only a starting length, to be increased after the stability checks, and walls with sloping fill on top often need more. The review-note button was highlighted and the answer ended with "Not a full design check".

**What didn't.** It added detail that isn't in the library, describing what the stability checks involve, which is a faithfulness slip. It also cited a third passage (the guideline's slope-angle scope) that the question didn't need, making a long answer longer.

*Figure 2. Conflict: the IRC guideline gives two different values for the same safety factor.*

**What matched.** Both values appeared with their locations, grouped under "Sources differ" with the line that the choice belongs to the engineer and the project contract. GARTH didn't pick one, pointed the junior to their senior, and ended with "Not a full design check".

**What didn't.** It edited a quote. The library passage had an unreadable symbol before "1.05", and GARTH filled it in as "≥" inside quotation marks, so the quote no longer matches the source.

**Overall.** Both slips are the errors the Section 3 quote check and the faithfulness metric exist to catch; the prompt alone did not prevent them. The test checks behaviour and interface on a 10-passage library, not retrieval or the rest of the Section 3 pipeline.


---

## Appendix: Codes in the v1 library

| Code | Title | Publisher, edition | Role in GARTH | Copy in the library |
|---|---|---|---|---|
| IRC:SP:102-2014 | Guidelines for Design and Construction of Reinforced Soil Walls | Indian Roads Congress, August 2014 | Core: wall design | Archive scan. A First Revision (2024) is reported but not in the library; GARTH flags it (assumption) |
| IS 18591:2024 | Geosynthetic Reinforced Soil Structures, Code of Practice | Bureau of Indian Standards, May 2024 | Core: wall design (also covers slopes, abutments and embankments) | Digital |
| IRC:113-2013 | Guidelines for the Design and Construction of Geosynthetic Reinforced Embankments on Soft Subsoils | Indian Roads Congress, August 2013 | Supporting: the ground under the wall; lists the testing labs the IRC wall guideline refers to | Archive scan |
| IRC:SP:59-2019 | Guidelines for Use of Geosynthetics in Road Pavements and Associated Works (First Revision) | Indian Roads Congress, August 2019 | Supporting: geosynthetic properties, tests and installation. Its scope excludes reinforced soil walls, so GARTH flags this when citing it | Digital |

Titles and editions are taken from the cover pages of the supplied PDFs. Not in v1: the earthquake code and the national construction specifications, listed for the next phase.
