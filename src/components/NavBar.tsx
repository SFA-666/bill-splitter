"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";
import ThemeToggle from "./ThemeToggle";

export default function NavBar() {
  const { user, loading } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  async function logOut() {
    await supabase?.auth.signOut();
    router.push("/");
  }

  const linkClass = (href: string) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      pathname === href
        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
        : "hover:bg-gray-100 dark:hover:bg-gray-800"
    }`;

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur">
      <nav className="mx-auto max-w-3xl px-4 h-14 flex items-center gap-2">
        <Link href="/" className="font-semibold text-lg mr-auto">
          Bill Splitter
        </Link>
        <Link href="/" className={linkClass("/")}>
          Split
        </Link>
        <Link href="/history" className={linkClass("/history")}>
          History
        </Link>
        {!loading &&
          (user ? (
            <button
              type="button"
              onClick={logOut}
              aria-label="Log out"
              title={user.email ? `Logged in as ${user.email}` : undefined}
              className="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Log out
            </button>
          ) : (
            <Link href="/login" className={linkClass("/login")}>
              Log in
            </Link>
          ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
