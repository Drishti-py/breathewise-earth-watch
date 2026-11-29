import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Sprout } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { FamilyProfileForm } from "@/components/FamilyProfileForm";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In — BreatheWise" },
      { name: "description", content: "Sign in to sync your family's BreatheWise habits, indoor readings, and profile." },
      { property: "og:title", content: "Sign In — BreatheWise" },
      { property: "og:description", content: "Sign in to sync your family's BreatheWise data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, authLoading } = useBreatheWise();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        toast.success("Account created! Please check your email to confirm.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back to BreatheWise!");
        await navigate({ to: "/" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSocial = async (provider: "google" | "lovable") => {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    if (!result.redirected) {
      await navigate({ to: "/" });
    }
  };

  if (authLoading) return <div className="mx-auto mt-20 h-48 w-full max-w-md animate-pulse bg-muted" />;
  if (user) return <FamilyProfileForm />;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-border bg-card p-8 shadow-sm">
        <div className="text-center">
          <Link to="/" className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sage/35 border border-border">
            <Sprout className="h-6 w-6 text-primary" />
          </Link>
          <h1 className="mt-3 font-display text-2xl font-extrabold">
            {mode === "signin" ? "Welcome back to BreatheWise" : "Create your family account"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Sync daily habits, indoor readings, and Earth&apos;s recovery across devices.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => void handleSocial("google")}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSocial("lovable")}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background px-3 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <LovableMark className="h-[18px] w-[18px]" />
            <span>Continue with Lovable</span>
          </button>
        </div>

        <div className="relative text-center text-xs text-muted-foreground">
          <span className="bg-card px-2">or continue with email</span>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-3">
          <input
            type="email"
            aria-label="Email address"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            type="password"
            aria-label="Password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 6 characters)"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
          >
            {busy ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="text-center text-xs text-muted-foreground">
          {mode === "signin" ? (
            <>
              New to BreatheWise?{" "}
              <button type="button" onClick={() => setMode("signup")} className="font-bold text-primary underline">
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" onClick={() => setMode("signin")} className="font-bold text-primary underline">
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}