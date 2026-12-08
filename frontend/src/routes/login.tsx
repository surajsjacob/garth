import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · GARTH" },
      { name: "description", content: "Sign in to GARTH, the code-lookup assistant for RS wall design." },
      { property: "og:title", content: "Sign in · GARTH" },
      { property: "og:description", content: "Sign in to GARTH, the code-lookup assistant for RS wall design." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { setMsg(error.message); return; }
      navigate({ to: "/" });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      setMsg(error ? error.message : "If that email has an account, a reset link is on its way.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">GARTH</h1>
          <p className="text-xs text-muted-foreground">Guidelines Assistant for Roads, Transport and Highways</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login" ? "Sign in with your invited account." : "We'll email you a reset link."}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode === "login" && (
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        {msg && <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">{msg}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Send reset link"}
        </Button>
        <button
          type="button"
          className="w-full text-sm text-primary hover:underline"
          onClick={() => { setMode(mode === "login" ? "forgot" : "login"); setMsg(null); }}
        >
          {mode === "login" ? "Forgot password" : "Back to sign in"}
        </button>
      </form>
    </div>
  );
}
