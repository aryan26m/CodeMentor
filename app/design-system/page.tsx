"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Award,
  Bell,
  Code2,
  Flame,
  Layers,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Input,
  MotionPage,
  PageContainer,
  ProgressBar,
  RingProgress,
  SectionHeader,
  Select,
  Sheet,
  Skeleton,
  StatCard,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  difficultyToBadgeVariant,
} from "@/components/ui";

export default function DesignSystemPage() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [btnLoading, setBtnLoading] = React.useState(false);
  const [btnSuccess, setBtnSuccess] = React.useState(false);

  function handleAsyncDemo() {
    setBtnLoading(true);
    setBtnSuccess(false);
    setTimeout(() => {
      setBtnLoading(false);
      setBtnSuccess(true);
      toast.success("Action completed!", {
        description: "Micro-interaction morphs spinner into checkmark.",
      });
      setTimeout(() => setBtnSuccess(false), 2000);
    }, 900);
  }

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-12">
        <SectionHeader
          title="CodeMentor AI Design System"
          subtitle="Unified tokens, 8-pt spacing scale, surface hierarchy, and reusable primitives used across every page."
          badge={<Badge variant="primary">v2.0</Badge>}
          action={
            <Button
              variant="primary"
              onClick={() =>
                toast("Design tokens active", {
                  description: "Switch Dark/Light in the navbar to preview both themes.",
                })
              }
            >
              <Sparkles className="h-4 w-4" />
              Trigger Toast
            </Button>
          }
        />

        {/* 1. Surface & Color Tokens */}
        <section className="space-y-4">
          <SectionHeader
            as="h2"
            title="Surfaces & Palette"
            subtitle="3-level surface hierarchy with 1px translucent borders and WCAG AA contrast."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
            <Card className="bg-base">
              <CardHeader>
                <CardTitle>Base Canvas</CardTitle>
                <CardDescription>var(--bg-base)</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted">
                Deep navy/ink in dark mode; crisp slate-50 in light mode.
              </CardContent>
            </Card>
            <Card elevation="surface">
              <CardHeader>
                <CardTitle>Surface Card</CardTitle>
                <CardDescription>var(--bg-surface)</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted">
                Default card container with subtle inner highlight.
              </CardContent>
            </Card>
            <Card elevation="elevated">
              <CardHeader>
                <CardTitle>Elevated Overlay</CardTitle>
                <CardDescription>var(--bg-elevated)</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted">
                Used for popovers, dropdowns, and slide-over sheets.
              </CardContent>
            </Card>
            <Card elevation="glass" interactive>
              <CardHeader>
                <CardTitle className="text-brand-gradient">
                  Interactive Glass
                </CardTitle>
                <CardDescription>Hover to lift (-4px)</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted">
                Glassmorphism reserved for navbar, modals, and command palette.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 2. Buttons & Badges */}
        <section className="space-y-4">
          <SectionHeader as="h2" title="Buttons & Badges" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Button Variants &amp; States</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button
                  variant="primary"
                  loading={btnLoading}
                  success={btnSuccess}
                  onClick={handleAsyncDemo}
                >
                  {btnLoading
                    ? "Running..."
                    : btnSuccess
                    ? "Passed!"
                    : "Async Morph"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Semantic &amp; Difficulty Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2.5">
                <Badge variant="default">Default</Badge>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant={difficultyToBadgeVariant("BEGINNER")}>
                  Beginner
                </Badge>
                <Badge variant={difficultyToBadgeVariant("INTERMEDIATE")}>
                  Intermediate
                </Badge>
                <Badge variant={difficultyToBadgeVariant("ADVANCED")}>
                  Advanced
                </Badge>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 3. Form Controls & Tabs */}
        <section className="space-y-4">
          <SectionHeader as="h2" title="Inputs, Select & Animated Tabs" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Form Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Search courses or exercises..."
                  leftIcon={<Search className="h-4 w-4" />}
                />
                <Input
                  placeholder="Invalid input state"
                  error="Please enter a valid course slug."
                />
                <Select aria-label="Demo difficulty select" defaultValue="BEGINNER">
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Shared-Layout Tabs</CardTitle>
                <CardDescription>
                  Smooth Framer Motion pill transition between tabs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="code">Code</TabsTrigger>
                    <TabsTrigger value="tutor">AI Tutor</TabsTrigger>
                  </TabsList>
                  <TabsContent value="overview">
                    <p className="text-sm text-secondary">
                      Overview panel with consistent spacing and surface tokens.
                    </p>
                  </TabsContent>
                  <TabsContent value="code">
                    <pre className="rounded-xl border border-border-subtle bg-subtle p-3 font-mono text-xs text-foreground">
                      {`def solve(nums: list[int]) -> int:\n    return sum(nums)`}
                    </pre>
                  </TabsContent>
                  <TabsContent value="tutor">
                    <p className="text-sm text-secondary">
                      Socratic hints guide learners without leaking solutions.
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 4. Data Display, Progress & StatCards */}
        <section className="space-y-4">
          <SectionHeader as="h2" title="Stats, Progress & Avatars" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
            <StatCard
              label="Current Streak"
              value="14 days"
              delta="+3 days vs last week"
              deltaTone="positive"
              icon={<Flame className="h-5 w-5" />}
            />
            <StatCard
              label="Exercises Solved"
              value={42}
              delta="86% first-try pass"
              deltaTone="positive"
              icon={<Code2 className="h-5 w-5" />}
            />
            <StatCard
              label="Mastery Score"
              value="78%"
              delta="Algorithms & Data Structures"
              icon={<Award className="h-5 w-5" />}
            />
            <Card className="h-full">
              <CardContent className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">
                    Daily Goal
                  </p>
                  <ProgressBar value={72} showValue />
                  <div className="flex items-center gap-2 pt-1">
                    <Avatar name="Shivam Sharma" size="sm" />
                    <Avatar name="Ada Lovelace" size="sm" />
                    <span className="text-xs text-muted">Active learners</span>
                  </div>
                </div>
                <RingProgress value={72} />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Overlays, Skeletons & EmptyState */}
        <section className="space-y-4">
          <SectionHeader as="h2" title="Overlays, Skeletons & Empty States" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Interactive Overlays</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                  Open Dialog
                </Button>
                <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                  Open Sheet
                </Button>
                <Tooltip content="Accessible hover tooltip">
                  <Button variant="outline">Hover Tooltip</Button>
                </Tooltip>
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-subtle px-4 text-sm font-medium text-foreground">
                    <Layers className="h-4 w-4" />
                    Dropdown
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="left">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => toast.info("Clicked Item 1")}>
                      <Terminal className="h-4 w-4" />
                      Run Sandbox
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast.info("Clicked Item 2")}>
                      <Bell className="h-4 w-4" />
                      Notifications
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skeleton Loaders</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>

            <EmptyState
              icon={<Code2 className="h-5 w-5" />}
              title="No matching exercises"
              description="Clear your active filters or pick another difficulty level."
              action={
                <Button variant="secondary" size="sm">
                  Clear Filters
                </Button>
              }
            />
          </div>
        </section>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogHeader>
            <DialogTitle>Glassmorphic Dialog</DialogTitle>
            <DialogDescription>
              Press ESC or click outside to close. Supports Framer Motion spring animations.
            </DialogDescription>
          </DialogHeader>
          <CardFooter className="p-0 pt-2">
            <DialogFooter className="mt-0 w-full">
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Confirm
              </Button>
            </DialogFooter>
          </CardFooter>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title="Slide-over Sheet"
        >
          <p className="text-sm text-secondary leading-relaxed">
            Used for mobile navigation, AI Tutor drawers, and contextual inspectors.
          </p>
        </Sheet>
      </PageContainer>
    </MotionPage>
  );
}
