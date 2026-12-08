import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Info, Loader2, ThumbsDown, ThumbsUp, AlertTriangle, Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { type AskReply, citeRef, parseAnswer, tokenizeLine } from "@/lib/garth";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  head: () => ({
    meta: [
      { title: "GARTH · Code lookup for RS walls" },
      { name: "description", content: "Look up IRC and MoRTH clauses for reinforced soil wall design, with verified citations." },
      { property: "og:title", content: "GARTH · Code lookup for RS walls" },
      { property: "og:description", content: "Look up clauses for reinforced soil wall design, with verified citations." },
    ],
  }),
  component: Main,
});

const EXAMPLES = [
  "What is the minimum length of reinforcement for an RS wall?",
  "What safety factor does SP:102 use for ramifications of failure?",
  "Can I use the pavement geosynthetics guideline for my RS wall?",
  "What drainage checks apply to a geotextile used as reinforcement?",
];

async function readError(err: unknown): Promise<string> {
  const ctx = (err as { context?: Response })?.context;
  if (ctx && typeof ctx.json === "function") {
    try {
      const j = await ctx.clone().json();
      if (j?.error) return String(j.error);
    } catch { /* ignore */ }
  }
  return (err as Error)?.message || "Something went wrong. Please try again.";
}

function Main() {
  const { user } = Route.useRouteContext() as { user: User };
  const navigate = useNavigate();
  const isAdmin = (user.app_metadata as { role?: string })?.role === "admin";
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState<AskReply | null>(null);
  const [library, setLibrary] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [viewBeta, setViewBeta] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  async function ask(q: string) {
    const text = q.trim().slice(0, 1000);
    if (!text || loading) return;
    setQuestion(text);
    setLoading(true);
    setError(null);
    const body: Record<string, unknown> = { question: text, conversation_id: conversationId };
    if (isAdmin && viewBeta) body["view"] = "beta";
    const { data, error } = await supabase.functions.invoke("ask", { body });
    setLoading(false);
    if (error || data?.error) {
      setError(error ? await readError(error) : String(data.error));
      return;
    }
    const r = data as AskReply;
    setReply(r);
    setHasAnswered(true);
    setAsked(text);
    setActive(null);
    if (r.library) setLibrary(r.library);
    if (r.conversation_id) setConversationId(r.conversation_id);
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  }

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background pb-28 font-sans text-foreground">
        <header className="border-b bg-card">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-lg font-semibold tracking-wide text-primary">GARTH</span>
                <span className="text-xs text-muted-foreground">Guidelines Assistant for Roads, Transport and Highways</span>
              </div>
              {library.length > 0 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-default rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                      Library: {library.length} codes
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">{library.join(", ")}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="flex items-center gap-4">
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <Switch id="beta" checked={viewBeta} onCheckedChange={setViewBeta} />
                  <Label htmlFor="beta" className="text-xs text-muted-foreground">View as invited user</Label>
                </div>
              )}
              <Button variant="ghost" size="sm" onClick={logout}>Log out</Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
          <IntroPanel collapsed={hasAnswered} />
          <form onSubmit={(e) => { e.preventDefault(); ask(question); }} className="space-y-3">
            <Textarea
              value={question}
              maxLength={1000}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(question); } }}
              placeholder="Ask about a clause, a requirement or which code applies…"
              className="min-h-24 resize-y bg-card text-base"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{question.length} / 1,000</span>
              <Button type="submit" disabled={loading || !question.trim()}>
                {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Looking up codes…</>) : "Ask"}
              </Button>
            </div>
          </form>

          {error && <div className="mt-6 rounded-md border bg-muted p-4 text-sm text-muted-foreground">{error}</div>}

          {loading && (
            <p className="mt-8 text-sm text-muted-foreground">Searching the library and checking quotes. This usually takes 5 to 10 seconds.</p>
          )}

          {!reply && !loading && (
            <div className="mt-10">
              <p className="mb-3 text-sm text-muted-foreground">Try one of these:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((q) => (
                  <button key={q} onClick={() => ask(q)}
                    className="rounded-full border bg-card px-4 py-2 text-left text-sm transition-colors hover:border-primary hover:text-primary">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {reply && !loading && (
            <ReplyView reply={reply} question={asked} userId={user.id} active={active} setActive={setActive} />
          )}
        </main>

        <footer className="fixed inset-x-0 bottom-0 border-t bg-muted px-6 py-2 text-center text-xs text-muted-foreground">
          <p>Beta. GARTH can be wrong. Check every clause against your own copy of the code. No design calculations. Do not enter client or project names.</p>
          <p className="mt-1">IRC:SP:102 and IRC:113: only a few checked clauses are available in this beta.</p>
        </footer>
      </div>
    </TooltipProvider>
  );
}

function IntroPanel({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (collapsed) setOpen(false); }, [collapsed]);
  if (collapsed && !open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="mb-4 text-sm text-primary hover:underline">
        About GARTH and the codes covered
      </button>
    );
  }
  return (
    <section className="mb-6 rounded-lg border bg-card p-5 text-sm leading-relaxed">
      <h2 className="font-semibold text-foreground">What GARTH does</h2>
      <p className="mt-1 text-muted-foreground">GARTH helps you find the rule you need in Indian highway codes. Ask a question in plain English. GARTH answers only from the codes listed below, quotes the exact words, and shows the code, clause and page so you can check it in your own copy.</p>
      <h2 className="mt-4 font-semibold text-foreground">What it covers</h2>
      <p className="mt-1 text-muted-foreground">This version covers reinforced soil walls only. It does not do design calculations, convert units, or approve designs.</p>
      <h2 className="mt-4 font-semibold text-foreground">Codes in this version</h2>
      <p className="mt-1 text-foreground">Main codes:</p>
      <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
        <li>IS 18591:2024, Geosynthetic Reinforced Soil Structures, Code of Practice</li>
        <li>IRC:SP:102-2014, Guidelines for Design and Construction of Reinforced Soil Walls (a few checked clauses only)</li>
      </ul>
      <p className="mt-2 text-foreground">Supporting documents:</p>
      <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
        <li>IRC:113-2013, Guidelines for the Design and Construction of Geosynthetic Reinforced Embankments on Soft Subsoils (a few checked clauses only)</li>
        <li>IRC:SP:59-2019, Guidelines for Use of Geosynthetics in Road Pavements and Associated Works (First Revision)</li>
        <li>MoRTH Section 3100, Reinforced soil specifications (5th Revision, 2013)</li>
      </ul>
      {collapsed && (
        <button type="button" onClick={() => setOpen(false)} className="mt-4 text-sm text-primary hover:underline">Hide</button>
      )}
    </section>
  );
}

function renderInline(line: string, validNs: Set<number>, jump: (n: number) => void) {
  return tokenizeLine(line, validNs).map((t, j) =>
    t.kind === "text" ? <span key={j}>{t.text}</span>
    : t.kind === "unmatched" ? (
      <Tooltip key={j}>
        <TooltipTrigger asChild>
          <span aria-label="Unverified statement"
            className="mx-0.5 inline-flex h-5 w-5 cursor-default items-center justify-center rounded-full bg-warning align-text-top text-xs font-semibold text-warning-foreground">
            !
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          This statement could not be matched to the code text. Check it in your copy of the code.
        </TooltipContent>
      </Tooltip>
    )
    : <button key={j} onClick={() => jump(t.n)}
        className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded bg-primary/10 px-1 align-text-top text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground">
        {t.n}
      </button>
  );
}

function AnswerBody({ answer, validNs, jump }: { answer: string; validNs: Set<number>; jump: (n: number) => void }) {
  const blocks = parseAnswer(answer ?? "");
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === "bullets") return (
          <ul key={i} className="list-disc space-y-2 pl-5">
            {b.items.map((item, j) => (
              <li key={j} className="pl-1 leading-[1.7]">{renderInline(item, validNs, jump)}</li>
            ))}
          </ul>
        );
        if (b.kind === "see_also") return (
          <p key={i} className="text-xs text-muted-foreground">{renderInline(b.text, validNs, jump)}</p>
        );
        if (b.kind === "note") return (
          <p key={i} className="text-xs italic text-muted-foreground">{b.text}</p>
        );
        if (b.kind === "lead") return (
          <p key={i} className="text-[15px] font-medium leading-[1.7]">{renderInline(b.text, validNs, jump)}</p>
        );
        return <p key={i} className="leading-[1.7]">{renderInline(b.text, validNs, jump)}</p>;
      })}
    </>
  );
}

function ReplyView({ reply, question, userId, active, setActive }: {
  reply: AskReply; question: string; userId: string; active: number | null; setActive: (n: number | null) => void;
}) {
  const clausesOnly = reply.answer_mode === "clauses_only";
  const cards = clausesOnly ? reply.clause_cards ?? [] : reply.citations ?? [];
  const validNs = useMemo(() => new Set(cards.map((c) => c.n)), [cards]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  function jump(n: number) {
    document.getElementById(`card-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setActive(n);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), 2500);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyCard(c: { code: string; clause: string; page: string | number | null }) {
    await navigator.clipboard.writeText(citeRef(c));
    toast.success(`Copied: ${citeRef(c)}`);
  }

  const reviewText = [
    `Question: ${question}`,
    reply.review_note ? `\nReview note: ${reply.review_note}` : "",
    "\nCitations:",
    ...(reply.citations ?? []).map((c) => `${citeRef(c)}: "${c.quote}"`),
  ].join("\n");

  return (
    <div className="mt-8 space-y-6">
      {clausesOnly && (
        <div className="rounded-md border border-warning-foreground/30 bg-warning px-4 py-3 text-sm text-warning-foreground">
          AI summaries are paused. Showing the most relevant clauses.
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Answer</h2>
          <div className="space-y-3 rounded-lg border bg-card p-6 leading-relaxed">
            <AnswerBody answer={reply.answer} validNs={validNs} jump={jump} />
            {reply.check_note && (
              <div className="flex gap-2 rounded-md bg-warning px-3 py-2 text-sm text-warning-foreground">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{reply.check_note}</span>
              </div>
            )}
          </div>
          {reply.answer_figure_note && (
            <div className="mt-3 flex gap-2 rounded-md bg-info px-4 py-3 text-sm text-info-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /><span>{reply.answer_figure_note}</span>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button variant={reply.needs_review_note ? "default" : "outline"} size="sm" onClick={() => setReviewOpen(true)}>
              Create review note
            </Button>
            <Feedback key={reply.message_id} messageId={reply.message_id} userId={userId} />
          </div>
        </section>

        <aside className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {clausesOnly ? "Relevant clauses" : "Citations"}
          </h2>
          {reply.sources_differ && (
            <h3 className="rounded-md bg-warning px-3 py-2 text-sm font-medium text-warning-foreground">
              Sources differ: the choice is for the engineer and the project contract
            </h3>
          )}
          {cards.length === 0 && <p className="text-sm text-muted-foreground">No clauses to show.</p>}
          {cards.map((c) => {
            const text = "quote" in c ? c.quote : c.snippet;
            const newer = "newer_edition_note" in c ? c.newer_edition_note : null;
            return (
              <button id={`card-${c.n}`} key={c.n} onClick={() => copyCard(c)} title="Click to copy reference"
                className={cn("block w-full rounded-lg border bg-card p-4 text-left transition-all hover:border-primary/50",
                  active === c.n && "border-primary ring-2 ring-primary/30")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm">
                    <span className="mr-2 inline-flex h-5 min-w-5 items-center justify-center rounded bg-primary/10 px-1 text-xs font-medium text-primary">{c.n}</span>
                    <span className="font-medium">{c.code}</span>
                    <span className="text-muted-foreground"> · {c.edition}</span>
                  </div>
                  <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Clause {c.clause}{c.clause_title ? ` — ${c.clause_title}` : ""} · p. {c.page ?? "?"}
                </div>
                <p className="mt-3 border-l-2 border-primary/30 pl-3 text-[15px] leading-relaxed">
                  {"quote" in c ? `“${text}”` : text}
                </p>
                {c.figure_note && (
                  <p className="mt-2 flex gap-1.5 text-xs text-info-foreground"><Info className="h-3.5 w-3.5 shrink-0" />{c.figure_note}</p>
                )}
                {newer && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="mt-2 inline-block rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">newer edition may exist</span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">{newer}</TooltipContent>
                  </Tooltip>
                )}
              </button>
            );
          })}
          {reply.pointer_cards?.length > 0 && (
            <div className="pt-4">
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Also see, not shown here</h3>
              <div className="space-y-2">
                {reply.pointer_cards.map((p, i) => (
                  <div key={i} className="rounded-md border border-dashed bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                    <div>{p.label}</div>
                    <div className="text-xs">{p.code} {p.edition} · {p.clause} · p. {p.page ?? "?"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Review note</DialogTitle></DialogHeader>
          <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-md bg-muted p-4 font-sans text-sm">{reviewText}</pre>
          <Button onClick={async () => { await navigator.clipboard.writeText(reviewText); toast.success("Review note copied"); }}>
            <Copy className="mr-2 h-4 w-4" />Copy
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const REASONS = [
  { v: "wrong_citation", l: "Wrong citation" },
  { v: "missing_rule", l: "Missing rule" },
  { v: "outdated_edition", l: "Outdated edition" },
  { v: "other", l: "Other" },
];

function Feedback({ messageId, userId }: { messageId: string; userId: string }) {
  const [done, setDone] = useState(false);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("wrong_citation");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(rating: 1 | -1) {
    setBusy(true);
    const { error } = await supabase.from("feedback" as never).insert({
      message_id: messageId, user_id: userId, rating,
      reason: rating === -1 ? reason : null,
      comment: rating === -1 && comment.trim() ? comment.trim() : null,
    } as never);
    setBusy(false);
    if (error) { toast.error("Could not save feedback. Please try again."); return; }
    setOpen(false);
    setDone(true);
  }

  if (done) return <span className="text-sm text-muted-foreground">Thanks</span>;
  return (
    <>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Helpful" disabled={busy} onClick={() => save(1)}><ThumbsUp className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" aria-label="Not helpful" onClick={() => setOpen(true)}><ThumbsDown className="h-4 w-4" /></Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>What was wrong?</DialogTitle></DialogHeader>
          <RadioGroup value={reason} onValueChange={setReason} className="space-y-2">
            {REASONS.map((r) => (
              <div key={r.v} className="flex items-center gap-2">
                <RadioGroupItem value={r.v} id={r.v} /><Label htmlFor={r.v}>{r.l}</Label>
              </div>
            ))}
          </RadioGroup>
          <Textarea placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <Button disabled={busy} onClick={() => save(-1)}>Send</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
