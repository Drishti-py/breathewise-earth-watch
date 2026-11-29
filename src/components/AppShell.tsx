import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Wind,
  MapPin,
  House,
  Sprout,
  Sparkles,
  MessageCircleHeart,
  UserCircle2,
  LogOut,
} from "lucide-react";
import type { ReactNode } from "react";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { AssistantCloudCharacter } from "./HabitIllustration";

const NAV_ITEMS = [
  { to: "/", label: "Home", shortLabel: "Home", icon: Home },
  { to: "/air-quality", label: "Air Quality", shortLabel: "Air", icon: Wind },
  { to: "/red-zone-map", label: "Red Zone Map", shortLabel: "Map", icon: MapPin },
  { to: "/my-home-air", label: "My Home Air", shortLabel: "Indoor", icon: House },
  { to: "/daily-habits", label: "Daily Habits", shortLabel: "Habits", icon: Sprout },
  { to: "/my-air-impact", label: "My Air Impact", shortLabel: "Impact", icon: Sparkles },
  { to: "/assistant", label: "AI Air Assistant", shortLabel: "AI", icon: MessageCircleHeart },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, profile, todayScorePct, signOut } = useBreatheWise();

  const isAuthPage = pathname === "/auth";
  if (isAuthPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-border bg-sidebar px-4 py-6 lg:flex">
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage/35 border border-border">
              <Sprout className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="font-display text-xl font-extrabold tracking-tight text-foreground">
                BreatheWise
              </div>
              <div className="text-[11px] font-medium text-muted-foreground">
                Heal Earth, one habit at a time
              </div>
            </div>
          </Link>

          <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="rounded-2xl bg-card p-3 border border-border">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Earth Healing Today</span>
              <span className="text-primary">{todayScorePct}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Earth healing progress today"
              aria-valuenow={todayScorePct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-sage transition-all duration-500"
                style={{ width: `${todayScorePct}%` }}
              />
            </div>
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-card px-3 py-2.5 border border-border">
              <Link to="/auth" aria-label="Edit family profile" className="min-w-0">
                <div className="truncate text-xs font-bold">{profile.display_name}</div>
                <div className="truncate text-[11px] text-muted-foreground">{profile.city}</div>
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                className="rounded-xl p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
            >
              <UserCircle2 className="h-4 w-4" />
              <span>Sign in to sync family data</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage/35 border border-border">
              <Sprout className="h-4 w-4 text-primary" />
            </div>
            <span className="font-display text-lg font-extrabold">BreatheWise</span>
          </Link>
          <Link
            to="/auth"
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold"
          >
            <UserCircle2 className="h-3.5 w-3.5" />
            <span>{user ? profile.display_name.split(" ")[0] : "Sign in"}</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-border bg-card/95 px-1 py-1.5 backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition-colors ${
                active ? "bg-secondary text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Floating AI Air Assistant Button */}
      {pathname !== "/assistant" && (
        <Link
          to="/assistant"
          aria-label="Open AI Air Assistant"
          className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full border border-border bg-card py-2 pl-2.5 pr-4 shadow-lg transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
        >
          <AssistantCloudCharacter className="h-9 w-9" />
          <span className="hidden text-xs font-bold text-foreground sm:inline">Ask Air Assistant</span>
        </Link>
      )}
    </div>
  );
}