"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase, formatMoney } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";

const TIP_PRESETS = [0, 10, 15, 18, 20];

export default function Home() {
  const { user } = useUser();
  const [bill, setBill] = useState("");
  const [tipPercent, setTipPercent] = useState(15);
  const [people, setPeople] = useState(2);
  const [label, setLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const billCents = Math.round((parseFloat(bill) || 0) * 100);
  const tipCents = Math.round((billCents * tipPercent) / 100);
  const totalCents = billCents + tipCents;

  // Split in whole cents. When it doesn't divide evenly, the first few
  // people pay one extra cent so the shares add up to the exact total.
  const baseShare = people > 0 ? Math.floor(totalCents / people) : 0;
  const extraCents = people > 0 ? totalCents % people : 0;

  const billError =
    bill !== "" && (isNaN(parseFloat(bill)) || parseFloat(bill) < 0)
      ? "Enter a bill amount of 0 or more."
      : "";

  function changePeople(delta: number) {
    setPeople((p) => Math.min(50, Math.max(1, p + delta)));
  }

  function reset() {
    setBill("");
    setTipPercent(15);
    setPeople(2);
    setLabel("");
    setSaveMsg(null);
  }

  async function save() {
    if (!supabase || !user || billCents <= 0 || billError) return;
    setSaving(true);
    setSaveMsg(null);
    const { error } = await supabase.from("splits").insert({
      label: label.trim() || null,
      bill_cents: billCents,
      tip_percent: tipPercent,
      tip_cents: tipCents,
      total_cents: totalCents,
      people,
      per_person_cents: baseShare,
    });
    setSaving(false);
    setSaveMsg(
      error
        ? { ok: false, text: `Couldn't save: ${error.message}` }
        : { ok: true, text: "Saved to your history." }
    );
  }

  const inputClass =
    "rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
  const stepperClass =
    "h-10 w-10 rounded-lg border border-gray-300 dark:border-gray-600 text-xl hover:border-emerald-500 dark:hover:border-emerald-400 disabled:opacity-40";

  return (
    <main className="flex justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Split a bill</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Enter the bill, pick a tip, and choose how many people are paying.
        </p>

        <div className="mt-6 space-y-6">
          <div>
            <label htmlFor="bill" className="block text-sm font-medium">
              Bill amount
            </label>
            <div className="mt-2 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                $
              </span>
              <input
                id="bill"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={bill}
                onChange={(e) => setBill(e.target.value)}
                className={`w-full pl-7 pr-3 py-2.5 text-lg ${inputClass}`}
              />
            </div>
            {billError && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {billError}
              </p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium">Tip</span>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {TIP_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipPercent(t)}
                  className={`rounded-lg py-2 text-sm font-medium border transition ${
                    tipPercent === t
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-emerald-500 dark:hover:border-emerald-400"
                  }`}
                >
                  {t}%
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              Custom
              <input
                type="number"
                min="0"
                max="100"
                value={tipPercent}
                onChange={(e) =>
                  setTipPercent(
                    Math.min(100, Math.max(0, parseInt(e.target.value) || 0))
                  )
                }
                className={`w-20 px-2 py-1 text-foreground ${inputClass}`}
              />
              %
            </label>
          </div>

          <div>
            <span className="block text-sm font-medium">Number of people</span>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => changePeople(-1)}
                aria-label="Fewer people"
                className={stepperClass}
                disabled={people <= 1}
              >
                −
              </button>
              <span className="w-10 text-center text-lg font-semibold">
                {people}
              </span>
              <button
                type="button"
                onClick={() => changePeople(1)}
                aria-label="More people"
                className={stepperClass}
                disabled={people >= 50}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 p-5">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>Bill</span>
            <span>{formatMoney(billCents)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mt-1">
            <span>Tip ({tipPercent}%)</span>
            <span>{formatMoney(tipCents)}</span>
          </div>
          <div className="flex justify-between text-sm font-medium mt-1">
            <span>Total</span>
            <span>{formatMoney(totalCents)}</span>
          </div>
          <div className="border-t border-emerald-200 dark:border-emerald-900 my-4" />
          <div className="flex justify-between items-end">
            <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
              Each person pays
            </span>
            <span className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatMoney(baseShare)}
            </span>
          </div>
          {extraCents > 0 && (
            <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-300">
              It doesn&apos;t split evenly: {extraCents}{" "}
              {extraCents === 1 ? "person pays" : "people pay"}{" "}
              {formatMoney(baseShare + 1)} so the total adds up exactly.
            </p>
          )}
        </div>

        {user && (
          <label className="mt-6 block text-sm font-medium">
            Name this split{" "}
            <span className="font-normal text-gray-500 dark:text-gray-400">
              (optional)
            </span>
            <input
              type="text"
              maxLength={60}
              placeholder="e.g. Pizza night"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={`mt-2 w-full px-3 py-2 ${inputClass}`}
            />
          </label>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-300 dark:border-gray-600 py-2.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            Reset
          </button>
          {user ? (
            <button
              type="button"
              onClick={save}
              disabled={saving || billCents <= 0 || Boolean(billError)}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-sm font-medium text-center"
            >
              Log in to save
            </Link>
          )}
        </div>
        {saveMsg && (
          <p
            role="status"
            className={`mt-3 text-sm text-center ${
              saveMsg.ok
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {saveMsg.text}{" "}
            {saveMsg.ok && (
              <Link href="/history" className="underline font-medium">
                View history
              </Link>
            )}
          </p>
        )}
      </div>
    </main>
  );
}
