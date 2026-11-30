"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  preferredLanguage: string;
  currentStreak: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setUsers(data?.users ?? []));
  }, []);

  return (
    <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Users &amp; Roles</h1>
        <Link href="/admin" className="text-sm text-slate-400 hover:text-white">
          ← Admin Home
        </Link>
      </div>

      <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Role</th>
              <th className="py-2">Plan</th>
              <th className="py-2">Language</th>
              <th className="py-2">Streak</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-2.5 text-white">{u.name}</td>
                <td className="py-2.5 text-slate-400">{u.email}</td>
                <td className="py-2.5 text-amber-300">{u.role}</td>
                <td className="py-2.5 text-emerald-300">{u.plan}</td>
                <td className="py-2.5 text-slate-300">{u.preferredLanguage}</td>
                <td className="py-2.5 text-slate-300">{u.currentStreak}d</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
