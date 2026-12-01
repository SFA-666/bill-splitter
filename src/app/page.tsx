"use client";

import { useState } from "react";

const TIP_PRESETS = [0, 10, 15, 18, 20];

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export default function Home() {
  const [bill, setBill] = useState("");
  const [tipPercent, setTipPercent] = useState(15);
  const [people, setPeople] = useState(2);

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
  }

  return (
    <main className="min-h-screen flex items-start sm:items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Bill Splitter</h1>
        <p className="text-sm text-gray-500 mt-1">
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
                className="w-full rounded-lg border border-gray-300 pl-7 pr-3 py-2.5 text-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            {billError && (
              <p className="mt-1 text-sm text-red-600">{billError}</p>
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
                      : "bg-white border-gray-300 hover:border-emerald-500"
                  }`}
                >
                  {t}%
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-600">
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
                className="w-20 rounded-lg border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                className="h-10 w-10 rounded-lg border border-gray-300 text-xl hover:border-emerald-500 disabled:opacity-40"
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
                className="h-10 w-10 rounded-lg border border-gray-300 text-xl hover:border-emerald-500 disabled:opacity-40"
                disabled={people >= 50}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-emerald-50 border border-emerald-100 p-5">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Bill</span>
            <span>{formatMoney(billCents)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-1">
            <span>Tip ({tipPercent}%)</span>
            <span>{formatMoney(tipCents)}</span>
          </div>
          <div className="flex justify-between text-sm font-medium mt-1">
            <span>Total</span>
            <span>{formatMoney(totalCents)}</span>
          </div>
          <div className="border-t border-emerald-200 my-4" />
          <div className="flex justify-between items-end">
            <span className="text-sm font-medium text-emerald-800">
              Each person pays
            </span>
            <span className="text-3xl font-bold text-emerald-700">
              {formatMoney(baseShare)}
            </span>
          </div>
          {extraCents > 0 && (
            <p className="mt-2 text-xs text-emerald-800">
              It doesn&apos;t split evenly: {extraCents}{" "}
              {extraCents === 1 ? "person pays" : "people pay"}{" "}
              {formatMoney(baseShare + 1)} so the total adds up exactly.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={reset}
          className="mt-4 w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium hover:bg-gray-50"
        >
          Reset
        </button>
      </div>
    </main>
  );
}
