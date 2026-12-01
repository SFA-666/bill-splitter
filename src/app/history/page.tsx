"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase, formatMoney, type Split } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";
import SetupNotice from "@/components/SetupNotice";

export default function HistoryPage() {
  const { user, loading: userLoading } = useUser();
  const [splits, setSplits] = useState<Split[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("splits")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setSplits(data as Split[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: number) {
    if (!supabase) return;
    if (!confirm("Delete this split from your history?")) return;
    const { error } = await supabase.from("splits").delete().eq("id", id);
    if (error) setError(error.message);
    else setSplits((s) => s.filter((x) => x.id !== id));
  }

  const card =
    "bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700";

  let body: React.ReactNode;
  if (!supabase) {
    body = <SetupNotice />;
  } else if (userLoading) {
    body = <p className="text-gray-500">Loading…</p>;
  } else if (!user) {
    body = (
      <div className={`${card} p-6 text-center`}>
        <p>Log in to see the splits you&apos;ve saved.</p>
        <Link
          href="/login"
          className="inline-block mt-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 font-medium"
        >
          Log in
        </Link>
      </div>
    );
  } else if (loading) {
    body = <p className="text-gray-500">Loading your splits…</p>;
  } else if (splits.length === 0) {
    body = (
      <div className={`${card} p-6 text-center`}>
        <p>No saved splits yet.</p>
        <Link
          href="/"
          className="inline-block mt-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 font-medium"
        >
          Split a bill
        </Link>
      </div>
    );
  } else {
    body = (
      <ul className="space-y-3">
        {splits.map((s) => (
          <li key={s.id} className={`${card} p-4 flex items-center gap-4`}>
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{s.label || "Bill split"}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {new Date(s.created_at).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {formatMoney(s.bill_cents)} + {s.tip_percent}% tip ={" "}
                {formatMoney(s.total_cents)} · {s.people}{" "}
                {s.people === 1 ? "person" : "people"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {formatMoney(s.per_person_cents)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">each</p>
            </div>
            <button
              type="button"
              onClick={() => remove(s.id)}
              aria-label="Delete this split"
              className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">History</h1>
      {error && (
        <p className="mb-4 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      {body}
    </main>
  );
}
