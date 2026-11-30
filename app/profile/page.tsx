"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSession } from "next-auth/react";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [name, setName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("python");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  useEffect(() => {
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

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, preferredLanguage }),
    });
    const data = await res.json();
    if (!res.ok) {
      setProfileErr(data?.error?.message || "Failed to update profile");
      return;
    }

    await update({ name, preferredLanguage });
    setProfileMsg("Profile updated.");
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwErr(data?.error?.message || "Failed to change password");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setPwMsg("Password updated successfully.");
  }

  return (
    <main className="max-w-2xl w-full mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          {session?.user?.email} · Role:{" "}
          <span className="text-indigo-300 font-medium">
            {session?.user?.role}
          </span>{" "}
          · Plan:{" "}
          <span className="text-emerald-300 font-medium">
            {session?.user?.plan}
          </span>
        </p>
      </div>

      <section className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
        <h2 className="text-lg font-semibold text-white mb-4">
          Account Details
        </h2>
        {profileMsg && (
          <p className="mb-3 text-sm text-emerald-400">{profileMsg}</p>
        )}
        {profileErr && (
          <p className="mb-3 text-sm text-rose-400">{profileErr}</p>
        )}
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm text-slate-300 mb-1"
            >
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label
              htmlFor="profile-lang"
              className="block text-sm text-slate-300 mb-1"
            >
              Preferred Language
            </label>
            <select
              id="profile-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            >
              <option value="python">Python 3</option>
              <option value="javascript">JavaScript (Node)</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </section>

      <section className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
        <h2 className="text-lg font-semibold text-white mb-4">
          Change Password
        </h2>
        {pwMsg && <p className="mb-3 text-sm text-emerald-400">{pwMsg}</p>}
        {pwErr && <p className="mb-3 text-sm text-rose-400">{pwErr}</p>}
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label
              htmlFor="current-pw"
              className="block text-sm text-slate-300 mb-1"
            >
              Current Password
            </label>
            <input
              id="current-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </div>
          <div>
            <label
              htmlFor="new-pw"
              className="block text-sm text-slate-300 mb-1"
            >
              New Password
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-sm font-medium cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </section>
    </main>
  );
}
