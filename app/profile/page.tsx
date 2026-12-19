"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "@/components/ThemeProvider";
import { toast } from "sonner";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  MotionPage,
  PageContainer,
  SectionHeader,
  Select,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const { resolvedTheme, setTheme } = useTheme();

  const [name, setName] = React.useState("");
  const [preferredLanguage, setPreferredLanguage] = React.useState("python");
  const [savingProfile, setSavingProfile] = React.useState(false);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [savingPw, setSavingPw] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          setName(data.user.name);
          setPreferredLanguage(data.user.preferredLanguage);
        }
      })
      .catch(() => {});
  }, []);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, preferredLanguage }),
    });
    const data = await res.json();
    setSavingProfile(false);
    if (!res.ok) {
      toast.error(data?.error?.message || "Failed to update profile");
      return;
    }

    await update({ name, preferredLanguage });
    toast.success("Profile updated");
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setSavingPw(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setSavingPw(false);
    if (!res.ok) {
      toast.error(data?.error?.message || "Failed to change password");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    toast.success("Password updated successfully");
  }

  return (
    <MotionPage>
      <PageContainer padding="md" className="max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={name || session?.user?.name} size="lg" />
          <div className="space-y-1">
            <SectionHeader
              title={name || session?.user?.name || "Profile Settings"}
              subtitle={session?.user?.email || ""}
              badge={
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{session?.user?.role || "LEARNER"}</Badge>
                  <Badge variant="success">{session?.user?.plan || "FREE"}</Badge>
                </div>
              }
            />
          </div>
        </div>

        <Tabs defaultValue="account">
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="account">
            <Card>
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>
                  Update your display name and default coding language.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-name"
                      className="text-sm font-medium text-secondary"
                    >
                      Name
                    </label>
                    <Input
                      id="profile-name"
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-lang"
                      className="text-sm font-medium text-secondary"
                    >
                      Default Programming Language
                    </label>
                    <Select
                      id="profile-lang"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full"
                    >
                      <option value="python">Python 3</option>
                      <option value="javascript">JavaScript (Node.js)</option>
                      <option value="cpp">C++ 17</option>
                      <option value="java">Java 21</option>
                    </Select>
                  </div>

                  <Button type="submit" variant="primary" loading={savingProfile}>
                    Save Changes
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle>Appearance &amp; Workspace</CardTitle>
                <CardDescription>
                  Customize your theme and coding workspace defaults.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Color Theme</p>
                    <p className="text-xs text-muted">
                      Switch between deep navy dark mode and crisp light mode.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={resolvedTheme === "dark" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setTheme("dark")}
                    >
                      Dark
                    </Button>
                    <Button
                      variant={resolvedTheme === "light" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setTheme("light")}
                    >
                      Light
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>
                  Keep your account secure with a strong password.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="current-password"
                      className="text-sm font-medium text-secondary"
                    >
                      Current Password
                    </label>
                    <Input
                      id="current-password"
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-password"
                      className="text-sm font-medium text-secondary"
                    >
                      New Password (min 8 chars)
                    </label>
                    <Input
                      id="new-password"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <Button type="submit" variant="primary" loading={savingPw}>
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </PageContainer>
    </MotionPage>
  );
}
