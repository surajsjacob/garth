# GARTH: Guidelines Assistant for Roads, Transport and Highways

GARTH answers highway engineers' questions about design codes, citing the exact clause to check.

It is a retrieval-augmented (RAG) chatbot prototype for junior engineers in India who design reinforced soil walls. Every rule in an answer comes with a verified word-for-word quote, the code, edition, clause and printed page. If a quote cannot be matched to the source, it is removed instead of shown.

This repository is the case study behind the prototype: the product requirements, the decisions, the evals and the server code. It is a personal learning project, built as an invite-only beta for a small group of engineers.

**Status:** v1 prototype, closed beta. Not a product. Not a design tool: GARTH does not calculate, convert units or approve designs. Every answer ends with "Not a full design check."

## What is in this repo

| Path | What it is |
|---|---|
| `docs/prd.md` | The product requirements document (problem, scope, architecture, failure modes, evals, UX, build brief) |
| `docs/prd-decision-log.md` | PRD-phase decisions D1 to D38, assumptions and open questions |
| `docs/build-decision-log.md` | Build-phase decisions B1 to B60, open questions, change log |
| `docs/build-log.md` | What was done in each build session, what broke, what was cut |
| `docs/eval-set.md` | The 8 eval questions with expected answers, and the results of every run |
| `docs/model-choice-record.md` | Why Claude Sonnet 5.5 was chosen over Gemini 3.1 Flash-Lite as the answer model |
| `docs/prompt-changelog.md` | Prompt versions, reasons, smoke tests, watch items |
| `docs/screen-ux-spec.md` | What each screen element shows and why |
| `docs/tester-onboarding-runbook.md` | How the admin adds, removes and deletes beta testers |
| `supabase/functions/ask/index.ts` | The `ask` edge function (v12.3): search, re-rank, answer, quote check |
| `supabase/schema.sql` | Database structure: tables, row-level security policies, the `match_chunks` and `find_quote_chunk` functions. No data |
| `frontend/` | The screens built in Lovable (login, main question screen, password reset) and their tests. See `frontend/README.md` |

Some documents refer to files such as `claude/...`, `knowledge-base-register.md` or `garth-build-plan.md`. Those belong to the private working project and are not published here. The files above are the same documents, moved under `docs/`.

## How it works, in short

1. A question is embedded and searched, by meaning and by keywords, across five documents (top results per code, so a long code cannot crowd out a short one).
2. A re-ranker (Gemini 3.1 Flash-Lite) reorders the candidates by how directly they answer the question.
3. The answer model (Claude Sonnet 5.5, with Gemini and Groq as fallbacks, then a no-AI "clauses only" mode) writes a JSON answer using only the supplied sources.
4. Code, not the model, checks every quote word for word against the stored text, builds each citation from stored labels, and removes anything it cannot verify.
5. Every question is logged with a trace, token counts and cost, under a monthly budget with automatic fallback.

## Tech stack

| Layer | Technology | Used for |
|---|---|---|
| Answer model | Claude Sonnet 5.5 (Claude API) | Writes the cited answer as structured JSON (JSON schema output, adaptive thinking) |
| Re-ranker and fallback | Gemini 3.1 Flash-Lite (Gemini API) | Reorders retrieved clauses; first fallback if Claude fails |
| Second fallback | Groq (free tier) | Keeps answers flowing; after it, a no-AI "clauses only" mode |
| Embeddings | gte-small (384 dimensions), run inside Supabase | Turns questions and clauses into vectors |
| Retrieval | Postgres with pgvector (HNSW index) and full-text search | Hybrid search: meaning plus keywords, top results per code |
| Backend | Supabase Edge Functions (TypeScript on Deno) | The `ask` pipeline: search, re-rank, answer, quote check, budget caps, logging |
| Database and security | Supabase Postgres, row-level security, Supabase Auth | Invite-only access, per-user history, feedback, usage and cost log |
| Front end | Lovable, TanStack Router, React, Tailwind, shadcn/ui, Vite | Login, question screen, citation cards, feedback |
| Tests | Vitest (front end), a fixed 8-question eval set (answers) | Parser tests; eval re-run on any prompt, model or library change |

## What is not in this repo

- **No standards text.** The codes the prototype searches are copyrighted by BIS, IRC and MoRTH. No PDFs, no chunk files and no passages from them are published here. The eval set and logs refer to clause numbers and quote only a few words at a time.
- **No keys or secrets.** Keys live in Supabase secrets. The code reads them from environment variables.
- **No database contents** and no tester details.

## A note on permission

The beta was private, invite-only, educational and non-earning. This repository does not redistribute the codes: it holds no standards text, PDFs or chunk data, only the product docs, evaluation notes and code. The logs record the permission position openly. If you hold rights in any of these documents and want something changed here, please open an issue.

## Licence

- Code (`supabase/`, `frontend/`): MIT, see `LICENSE`.
- Documents (`docs/`, this README): CC BY 4.0, see `docs/LICENSE.md`.

The names BIS, IRC, MoRTH and the standards' titles belong to their owners.
