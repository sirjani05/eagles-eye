import { FormEvent, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Provider sign in — Eagle’s Eye" },
      {
        name: "description",
        content: "Sign in to create your provider profile and publish course listings.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const supabase = getSupabaseClient();
      const result =
        mode === "signin"
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: { data: { role: "provider" } },
            });

      if (result.error) {
        setError(result.error.message);
      } else if (mode === "signup" && !result.data.session) {
        setNotice("Account created. Check your email to confirm it, then sign in.");
      } else {
        await navigate({ to: "/dashboard" });
      }
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Unable to complete sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto grid min-h-[calc(100vh-9rem)] w-full max-w-7xl items-center gap-10 px-5 py-12 lg:grid-cols-2 lg:px-8">
      <div className="max-w-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
          Provider portal
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Welcome back
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          Create your reusable profile and publish clear course listings for learners to discover.
        </p>
      </div>

      <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-8">
        <h2 className="text-xl font-semibold">
          {mode === "signin" ? "Sign in to your account" : "Create a provider account"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Use email and password to manage your profile and courses.
        </p>
        <form className="mt-6 space-y-4" onSubmit={(event) => void submit(event)}>
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 pr-12 outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>

          {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-accent/15 p-3 text-sm text-foreground">{notice}</p>}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode((current) => current === "signin" ? "signup" : "signin");
              setError("");
              setNotice("");
            }}
            className="font-semibold text-primary hover:underline"
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </section>
  );
}
