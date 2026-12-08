export type Citation = {
  n: number; code: string; edition: string; clause: string; clause_title?: string | null;
  page: string | number | null; quote: string; figure_note?: string | null; newer_edition_note?: string | null;
};
export type ClauseCard = {
  n: number; code: string; edition: string; clause: string; clause_title?: string | null;
  page: string | number | null; snippet: string; figure_note?: string | null;
};
export type PointerCard = { code: string; edition: string; clause: string; page: string | number | null; label: string };
export type AskReply = {
  answer_mode: "ai" | "clauses_only" | "not_covered";
  answer: string;
  citations: Citation[];
  clause_cards: ClauseCard[];
  pointer_cards: PointerCard[];
  answer_figure_note: string | null;
  unverified_values: unknown[];
  sources_differ: boolean;
  needs_review_note: boolean;
  review_note: string | null;
  check_note: string | null;
  quote_check: { total: number; matched: number; failed: number };
  library: string[];
  message_id: string;
  conversation_id?: string;
};

export type Token =
  | { kind: "text"; text: string }
  | { kind: "marker"; n: number }
  | { kind: "unmatched" };

/** Split one answer line into text, [n] markers (only those with a card), and unmatched-statement notes ([!] or the old removed-quote text). */
export function tokenizeLine(line: string, validNs: Set<number>): Token[] {
  const out: Token[] = [];
  const re = /\[removed: quote could not be verified\]|\[!\]|\[(\d+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ kind: "text", text: line.slice(last, m.index) });
    if (m[1] === undefined) out.push({ kind: "unmatched" });
    else if (validNs.has(Number(m[1]))) out.push({ kind: "marker", n: Number(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ kind: "text", text: line.slice(last) });
  return out;
}

export type AnswerBlock =
  | { kind: "lead"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "see_also"; text: string }
  | { kind: "note"; text: string }
  | { kind: "paragraph"; text: string };

/** Group answer lines into lead, bullets (lines starting with "- "), "See also" lines, the closing note, and paragraphs. Blank lines are paragraph breaks. */
export function parseAnswer(answer: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  let bullets: string[] | null = null;
  let leadDone = false;
  const flush = () => {
    if (bullets) { blocks.push({ kind: "bullets", items: bullets }); bullets = null; }
  };
  for (const raw of answer.split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("- ")) {
      leadDone = true;
      bullets = bullets ?? [];
      bullets.push(line.slice(2).trim());
      continue;
    }
    flush();
    if (!leadDone) { blocks.push({ kind: "lead", text: line }); leadDone = true; }
    else if (/^See also/i.test(line)) blocks.push({ kind: "see_also", text: line });
    else if (/^Not a full design check\.?$/i.test(line)) blocks.push({ kind: "note", text: line });
    else blocks.push({ kind: "paragraph", text: line });
  }
  flush();
  return blocks;
}

export function citeRef(c: { code: string; clause: string; page: string | number | null }) {
  return `${c.code}, ${c.clause}, p. ${c.page ?? "?"}`;
}
