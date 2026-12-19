"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/components/ThemeProvider";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  Bell,
  BookOpen,
  Bot,
  ChevronDown,
  Compass,
  CreditCard,
  Flame,
  GraduationCap,
  Keyboard,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Settings,
  Shield,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MOTION_TIMING } from "@/lib/motion";
import { PageContainer } from "@/components/ui/PageContainer";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Sheet } from "@/components/ui/Sheet";
import { CommandPalette } from "@/components/CommandPalette";
import { KeyboardShortcutsModal } from "@/components/KeyboardShortcutsModal";

interface NotificationItem {
  id: string;
  text: string;
  link?: string;
  read: boolean;
}

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Courses", href: "/courses" },
  { label: "DSA Practice", href: "/dsa-practice" },
  { label: "AI Tutor", href: "/tutor" },
];

const MORE_NAV = [
  { label: "Roadmaps", href: "/roadmap", icon: MapIcon },
  { label: "Study Hub", href: "/study", icon: PlayCircle },
  { label: "Classrooms", href: "/classrooms", icon: GraduationCap },
  { label: "Certificates", href: "/certificates", icon: Award },
  { label: "Recommendations", href: "/recommendations", icon: Compass },
  { label: "Pricing", href: "/pricing", icon: CreditCard },
];

const MOBILE_TABS = [
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Study", href: "/study", icon: PlayCircle },
  { label: "Tutor", href: "/tutor", icon: Bot },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", href: "/profile", icon: UserIcon },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const prefersReduced = useReducedMotion();

  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [notifs, setNotifs] = React.useState<NotificationItem[]>([]);
  const [unread, setUnread] = React.useState(0);
  const [showNotifs, setShowNotifs] = React.useState(false);
  const [streak, setStreak] = React.useState<number>(0);

  // Hide on scroll down, show on scroll up + blur intensification
  const [hidden, setHidden] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const lastScrollY = React.useRef(0);
  const notifRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      if (y > 90 && y > lastScrollY.current + 6) {
        setHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 40) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close notifications popover on outside click
  React.useEffect(() => {
    if (!showNotifs) return;
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [showNotifs]);

  // Fetch notifications & streak when authenticated
  React.useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setNotifs(data.notifications ?? []);
        setUnread(data.unreadCount ?? 0);
      })
      .catch(() => {});

    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user?.currentStreak !== undefined) {
          setStreak(data.user.currentStreak);
        }
      })
      .catch(() => {});
  }, [status]);

  async function toggleNotifs() {
    const next = !showNotifs;
    setShowNotifs(next);
    if (next && unread > 0) {
      await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
      setUnread(0);
      setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !prefersReduced ? "-100%" : "0%" }}
        transition={{ duration: MOTION_TIMING.micro, ease: MOTION_TIMING.easeOut }}
        className={cn(
          "sticky top-0 z-40 w-full border-b transition-colors duration-200",
          scrolled
            ? "border-border-strong bg-[var(--bg-glass)] backdrop-blur-xl shadow-sm"
            : "border-border-subtle bg-[var(--bg-glass)] backdrop-blur-md"
        )}
      >
        <PageContainer className="flex h-16 items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient font-mono text-sm font-bold text-white shadow-sm transition-transform group-hover:scale-105">
                {"</>"}
              </span>
              <span className="font-semibold tracking-tight text-base text-foreground">
                CodeMentor AI
              </span>
            </Link>

            {/* Centre: 4 primary links + More dropdown (5 items max) */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1"
            >
              {PRIMARY_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative px-2.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0",
                      active
                        ? "text-foreground"
                        : "text-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="navbar-active-tab"
                        transition={MOTION_TIMING.snappySpring}
                        className="absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-brand-gradient"
                      />
                    )}
                  </Link>
                );
              })}

              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-muted hover:text-foreground rounded-lg transition-colors">
                  More
                  <ChevronDown className="h-3.5 w-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="left">
                  {MORE_NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href}>
                        <DropdownMenuItem>
                          <Icon className="h-4 w-4 text-muted" />
                          {item.label}
                        </DropdownMenuItem>
                      </Link>
                    );
                  })}
                  {session?.user?.role === "ADMIN" && (
                    <>
                      <DropdownMenuSeparator />
                      <Link href="/admin">
                        <DropdownMenuItem className="text-amber-500">
                          <Shield className="h-4 w-4" />
                          Admin Console
                        </DropdownMenuItem>
                      </Link>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          {/* Right: Command Palette, Streak, Theme, Notifications, User Menu */}
          <div className="flex items-center gap-2">
            {/* Compact Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open search and command palette"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-border-subtle bg-surface/80 text-xs text-muted hover:text-foreground hover:border-border-strong transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Search...</span>
              <kbd className="hidden sm:inline-flex items-center rounded border border-border-subtle bg-subtle px-1.5 py-0.5 text-[10px] font-mono text-muted">
                ⌘K
              </kbd>
            </button>

            {/* Streak Chip (when authenticated) */}
            {status === "authenticated" && (
              <Link
                href="/dashboard"
                title="Current learning streak"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 text-xs font-medium text-amber-600 dark:text-amber-300 hover:bg-amber-500/15 transition-colors"
              >
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-mono">{streak}d</span>
              </Link>
            )}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle color theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface/80 text-muted hover:text-foreground hover:border-border-strong transition-colors cursor-pointer"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {status === "authenticated" && session?.user ? (
              <>
                {/* Notification Bell */}
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={toggleNotifs}
                    aria-label="Notifications"
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface/80 text-muted hover:text-foreground hover:border-border-strong transition-colors cursor-pointer"
                  >
                    <Bell className="h-4 w-4" />
                    {unread > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                        {unread}
                      </span>
                    )}
                  </button>

                  {showNotifs && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border-subtle bg-elevated p-3 shadow-[var(--shadow-elevated)] z-50 space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <p className="text-xs font-semibold text-foreground">
                          Notifications
                        </p>
                        <span className="text-[11px] text-muted">Recent</span>
                      </div>
                      {notifs.length === 0 ? (
                        <p className="py-4 text-center text-xs text-muted">
                          You&apos;re all caught up!
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-64 overflow-y-auto">
                          {notifs.slice(0, 5).map((n) => (
                            <Link
                              key={n.id}
                              href={n.link || "/dashboard"}
                              onClick={() => setShowNotifs(false)}
                              className="block rounded-xl border border-border-subtle bg-surface p-2.5 text-xs text-secondary hover:border-indigo-500/40 hover:text-foreground transition-colors"
                            >
                              {n.text}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* User Menu Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="User menu"
                    className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface/80 p-1 pr-2.5 hover:border-border-strong transition-colors"
                  >
                    <Avatar name={session.user.name} size="sm" />
                    <span className="hidden lg:inline text-xs font-medium text-foreground max-w-[100px] truncate">
                      {session.user.name}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="right" className="w-60">
                    <DropdownMenuLabel className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {session.user.name}
                        </p>
                        <p className="truncate text-xs font-normal text-muted">
                          {session.user.email}
                        </p>
                      </div>
                      <Badge variant="primary" className="shrink-0 text-[10px]">
                        {session.user.plan || "FREE"}
                      </Badge>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href="/profile">
                      <DropdownMenuItem>
                        <UserIcon className="h-4 w-4 text-muted" />
                        Profile
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/profile">
                      <DropdownMenuItem>
                        <Settings className="h-4 w-4 text-muted" />
                        Settings
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/pricing">
                      <DropdownMenuItem>
                        <CreditCard className="h-4 w-4 text-muted" />
                        Billing &amp; Plan
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem onClick={() => setShortcutsOpen(true)}>
                      <Keyboard className="h-4 w-4 text-muted" />
                      Keyboard Shortcuts
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      destructive
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface/80 text-muted hover:text-foreground cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </PageContainer>
      </motion.header>

      {/* Mobile Slide-in Navigation Sheet */}
      <Sheet
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        title="CodeMentor AI"
      >
        <div className="flex flex-col gap-1">
          {[...PRIMARY_NAV, ...MORE_NAV].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-indigo-500/15 text-indigo-400"
                  : "text-secondary hover:bg-subtle hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-amber-500 hover:bg-subtle"
            >
              Admin Console
            </Link>
          )}
          {status !== "authenticated" && (
            <div className="mt-4 flex flex-col gap-2 border-t border-border-subtle pt-4">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </Sheet>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 flex md:hidden items-center justify-around border-t border-border-subtle bg-[var(--bg-glass)] backdrop-blur-xl py-2 px-2"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors",
                active ? "text-indigo-400" : "text-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
      />
    </>
  );
}
