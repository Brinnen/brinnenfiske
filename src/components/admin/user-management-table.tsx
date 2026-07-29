"use client";

import { useState, useTransition } from "react";
import { setUserRole, setUserStatus } from "@/app/admin-actions";

export type AdminUserRow = {
  id: string;
  email: string;
  display_name: string | null;
  role: "admin" | "member";
  status: "pending" | "approved" | "blocked";
  created_at: string;
};

const statusLabel: Record<AdminUserRow["status"], string> = {
  pending: "Väntar",
  approved: "Godkänd",
  blocked: "Blockerad",
};

export function UserManagementTable({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ error?: string } | { ok: true }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result && "error" in result && result.error) setError(result.error);
    });
  }

  const pendingUsers = users.filter((u) => u.status === "pending");
  const others = users.filter((u) => u.status !== "pending");

  return (
    <div className="space-y-8">
      {error && <p className="text-sm text-danger">{error}</p>}

      <section className="surface rounded-3xl p-6">
        <h2 className="font-display text-2xl text-brand-deep">Väntar på godkännande</h2>
        <p className="mt-2 text-sm text-muted">
          Nya konton syns här tills du godkänner dem. Innan dess kommer de inte in i appen.
        </p>
        {pendingUsers.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Inga väntande just nu.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {pendingUsers.map((user) => (
              <li
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background px-4 py-3"
              >
                <div>
                  <p className="font-medium">{user.display_name || user.email}</p>
                  <p className="text-sm text-muted">{user.email}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary py-2 text-sm"
                    disabled={pending}
                    onClick={() => run(() => setUserStatus(user.id, "approved"))}
                  >
                    Godkänn
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary py-2 text-sm"
                    disabled={pending}
                    onClick={() => run(() => setUserStatus(user.id, "blocked"))}
                  >
                    Blockera
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="surface rounded-3xl p-6">
        <h2 className="font-display text-2xl text-brand-deep">Alla användare</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="pb-3 font-medium">Namn</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Roll</th>
                <th className="pb-3 font-medium">Åtgärder</th>
              </tr>
            </thead>
            <tbody>
              {others.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id} className="border-b border-border/70 align-top">
                    <td className="py-3 pr-3">
                      <p className="font-medium">{user.display_name || "—"}</p>
                      <p className="text-muted">{user.email}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deep">
                        {statusLabel[user.status]}
                      </span>
                    </td>
                    <td className="py-3 pr-3">{user.role === "admin" ? "Admin" : "Medlem"}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        {user.status !== "approved" && (
                          <button
                            type="button"
                            className="btn btn-secondary py-1.5 text-xs"
                            disabled={pending}
                            onClick={() => run(() => setUserStatus(user.id, "approved"))}
                          >
                            Godkänn
                          </button>
                        )}
                        {user.status !== "blocked" && !isSelf && (
                          <button
                            type="button"
                            className="btn btn-ghost py-1.5 text-xs text-danger"
                            disabled={pending}
                            onClick={() => run(() => setUserStatus(user.id, "blocked"))}
                          >
                            Blockera
                          </button>
                        )}
                        {user.status === "blocked" && (
                          <button
                            type="button"
                            className="btn btn-secondary py-1.5 text-xs"
                            disabled={pending}
                            onClick={() => run(() => setUserStatus(user.id, "pending"))}
                          >
                            Till väntande
                          </button>
                        )}
                        {user.role !== "admin" && user.status === "approved" && (
                          <button
                            type="button"
                            className="btn btn-ghost py-1.5 text-xs"
                            disabled={pending}
                            onClick={() => run(() => setUserRole(user.id, "admin"))}
                          >
                            Gör till admin
                          </button>
                        )}
                        {user.role === "admin" && !isSelf && (
                          <button
                            type="button"
                            className="btn btn-ghost py-1.5 text-xs"
                            disabled={pending}
                            onClick={() => run(() => setUserRole(user.id, "member"))}
                          >
                            Ta bort admin
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
