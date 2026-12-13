"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/components/auth-provider";
import { PageHeader, EmptyState } from "@/components/dashboard-ui";

type Role = "admin" | "author" | "reader";

type Row = {
  uid: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: number;
};

const roles: { value: Role; label: string }[] = [
  { value: "reader", label: "Reader" },
  { value: "author", label: "Author" },
  { value: "admin", label: "Administrator" },
];

function asRole(value: unknown): Role {
  return value === "admin" || value === "author" ? value : "reader";
}

async function post(url: string, body: object): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error ?? "Something went wrong. Try again.";
  } catch {
    return "Network problem. Check your connection and try again.";
  }
}

export default function UsersPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<Record<string, Role>>({});
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmUid, setConfirmUid] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getDocs(query(collection(db, "users"), limit(200)))
      .then((snap) => {
        const items: Row[] = snap.docs.map((d) => ({
          uid: d.id,
          name: (d.get("displayName") as string) || "Unnamed",
          email: (d.get("email") as string) || "",
          role: asRole(d.get("role")),
          active: d.get("status") !== "deactivated",
          createdAt: d.get("createdAt")?.toMillis?.() ?? 0,
        }));
        setRows(items.sort((a, b) => b.createdAt - a.createdAt));
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load users. Refresh the page to try again.");
      });
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!rows) return [];
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
    );
  }, [rows, search]);

  function clearPending(uid: string) {
    setPending(({ [uid]: _removed, ...rest }) => rest);
  }

  async function saveRole(row: Row) {
    const role = pending[row.uid];
    if (!role || role === row.role) return;

    setBusyUid(row.uid);
    setError("");
    setNotice("");
    const problem = await post("/api/admin/users", { uid: row.uid, role });
    if (problem) {
      setError(problem);
    } else {
      setRows((prev) => prev?.map((r) => (r.uid === row.uid ? { ...r, role } : r)) ?? prev);
      setNotice(`${row.name} is now ${role}. They need to log in again.`);
      clearPending(row.uid);
    }
    setBusyUid(null);
  }

  async function setActive(row: Row, active: boolean) {
    setBusyUid(row.uid);
    setError("");
    setNotice("");
    const problem = await post("/api/admin/users/status", { uid: row.uid, active });
    if (problem) {
      setError(problem);
    } else {
      setRows((prev) => prev?.map((r) => (r.uid === row.uid ? { ...r, active } : r)) ?? prev);
      setNotice(
        active
          ? `${row.name} can log in again.`
          : `${row.name} has been deactivated and signed out.`
      );
    }
    setConfirmUid(null);
    setBusyUid(null);
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Everyone with an InkSpace account. Change a role, or deactivate an account to block it."
      />

      <div className="mt-8">
        <label htmlFor="user-search" className="sr-only">
          Search users
        </label>
        <input
          id="user-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className="h-10 w-full max-w-sm rounded-md border border-rule-strong bg-white px-3 text-[15px] outline-none placeholder:text-ink-muted/60 focus:border-rust focus:ring-2 focus:ring-rust/25"
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-alert">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm text-ink-soft">
          {notice}
        </p>
      )}

      <div className="mt-6">
        {rows === null && !error ? (
          <p className="text-sm text-ink-muted">Loading</p>
        ) : rows && visible.length === 0 ? (
          <EmptyState
            title={search ? "No matching users" : "No users yet"}
            text={
              search
                ? "Try a different name or email."
                : "Accounts appear here as people register."
            }
          />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {visible.map((row) => {
              const isMe = row.uid === user?.uid;
              const selected = pending[row.uid] ?? row.role;
              const changed = selected !== row.role;
              const busy = busyUid === row.uid;
              return (
                <li
                  key={row.uid}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {row.name}
                      {isMe && (
                        <span className="ml-2 text-sm font-normal text-ink-muted">
                          (you)
                        </span>
                      )}
                      {!row.active && (
                        <span className="ml-2 rounded border border-alert/30 px-1.5 py-0.5 text-xs font-medium text-alert">
                          Deactivated
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-ink-muted">
                      {row.email}
                      {row.createdAt
                        ? `, joined ${new Date(row.createdAt).toLocaleDateString("en", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}`
                        : ""}
                    </p>
                  </div>

                  {isMe ? (
                    <span className="rounded border border-rule-strong px-2 py-1 text-sm text-ink-soft">
                      Administrator
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role for ${row.name}`}
                        value={selected}
                        disabled={busy}
                        onChange={(e) =>
                          setPending((p) => ({
                            ...p,
                            [row.uid]: e.target.value as Role,
                          }))
                        }
                        className="h-9 rounded-md border border-rule-strong bg-white px-2.5 text-sm outline-none focus:border-rust focus:ring-2 focus:ring-rust/25 disabled:opacity-60"
                      >
                        {roles.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>

                      {changed && (
                        <>
                          <button
                            type="button"
                            onClick={() => saveRole(row)}
                            disabled={busy}
                            className="h-9 rounded-md bg-ink px-3 text-sm font-medium text-paper outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 disabled:opacity-60"
                          >
                            {busy ? "Saving" : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => clearPending(row.uid)}
                            disabled={busy}
                            className="h-9 px-2 text-sm font-medium text-ink-soft hover:text-ink"
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      {!changed &&
                        (row.active ? (
                          row.role !== "admin" &&
                          (confirmUid === row.uid ? (
                            <span className="flex items-center gap-3 text-sm">
                              <span className="text-ink-soft">Block this account?</span>
                              <button
                                type="button"
                                onClick={() => setActive(row, false)}
                                disabled={busy}
                                className="font-medium text-alert hover:underline disabled:opacity-60"
                              >
                                {busy ? "Working" : "Deactivate"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmUid(null)}
                                disabled={busy}
                                className="text-ink-soft hover:text-ink"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmUid(row.uid)}
                              className="h-9 px-2 text-sm text-ink-soft hover:text-alert"
                            >
                              Deactivate
                            </button>
                          ))
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActive(row, true)}
                            disabled={busy}
                            className="h-9 rounded-md border border-rule-strong px-3 text-sm font-medium outline-none hover:border-ink-muted focus-visible:ring-2 focus-visible:ring-rust/40 disabled:opacity-60"
                          >
                            {busy ? "Working" : "Reactivate"}
                          </button>
                        ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}