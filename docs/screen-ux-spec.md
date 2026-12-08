# GARTH screen: UX spec note (Chat 7, 10 Oct 2026)

Rule: the screen shows only what the code has verified, and says plainly what it could not show.

## What each element shows and why

1. Citation card: code, edition, clause, printed page and a short quote. The quote passed the word-for-word check. Labels come from the stored piece, never from the model.
2. [n] markers in the answer always match a card. A card the text does not point to gets a "See also [n]" line on its own line.
3. A removed quote shows as a small "[!]". One footer note (check_note) explains it. A number with no verified quote is named in the same footer.
4. "Also see, not shown here" cards give only code, edition, clause and page, for formulas and tables the beta cannot show yet. They never show the text. Only for IS 18591, SP:59 and MoRTH, and only when that code already has a verified card in the answer.
5. Figures (B18): a card whose quote refers to a figure carries a fixed note, and an answer that mentions a figure carries the same note. The screen never describes a figure.
6. Clauses-only banner: when AI answers are paused or no quote verifies, the screen shows the 5 most relevant clauses with snippets, no AI text and no review note.
7. Review note and copy button, so a junior engineer can send a question to a senior.
8. Thumbs down with reasons, saved to the feedback table.
9. Disclaimer bar always visible. Under it, the coverage line (B41): "SP:102 and IRC:113: only a few checked clauses are available in this beta." Shown in every state, in both views.

## Test method
Ten checks by hand on the live screen against ask v11 (ask v12 returns the same fields). One trigger question or setting change per item, from the Run 1 questions. Items that depend on model behaviour were retried up to 3 times. Results reported in words only, no screenshots, so no standards text leaves the app (B4 safeguards). The clauses-only banner was forced by setting MODEL_ORDER to none, then restored to gemini,groq. A missing element was traced with a read-only SQL query that returns only ids and yes/no flags, never standards text.

## Result, 10 Oct 2026
- Items 1, 2, 3, 5, 6, 7, 8, 9: pass.
- Item 10 (coverage line): did not exist; added with one Lovable prompt (1 credit). After the edit, the disclaimer bar, a citation card and thumbs down still worked.
- Item 4 (figure notes): not seen on the live screen. **Cause found: the server, not the screen.** In all saved answers, only one card quote mentions a figure (Run 1, Q01 admin, ask v11). It says "Figs.", which the v11 figure check does not match, so neither the card note nor the answer note was set. The screen was never given a note to show. ask v12 matches "Fig.", "Figs.", "Figure" and "Figures" for both notes (B39). No Lovable credit spent.
- Still open: no saved answer has ever carried a figure note, so the screen's display of it is unproven. Recheck in Chat 9 after the v12 deploy: ask Q01 as admin and confirm the note appears on screen.

## Lesson for the case study
"Not on screen" had two possible owners, the screen or the server. A 1-minute read-only query on the saved answers found the owner before any credit was spent. Logging the data the screen receives, not just what it shows, is what made that possible.

## Why this matters for the case study
The screen is where the trust rules become visible to the engineer. Each element maps to one rule in the code (quote check, marker mapping, B18, B20), so the product's honesty does not depend on the model following the prompt.
