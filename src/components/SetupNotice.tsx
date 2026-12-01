export default function SetupNotice() {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 p-4 text-sm">
      <p className="font-semibold">Supabase isn&apos;t connected yet</p>
      <p className="mt-1">
        Add your Project URL and publishable key to <code>.env.local</code>,
        then restart the app. Login and history will work after that.
      </p>
    </div>
  );
}
