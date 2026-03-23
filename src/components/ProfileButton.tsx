"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAccessToken } from "@/lib/api";

export function ProfileButton() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  function updateAuth() {
    setIsLoggedIn(!!getAccessToken());
  }

  useEffect(() => {
    updateAuth();
    window.addEventListener("auth-change", updateAuth);
    return () => window.removeEventListener("auth-change", updateAuth);
  }, []);

  if (isLoggedIn !== true) return null;

  return (
    <Link
      href="/profile"
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/30 text-zinc-300 backdrop-blur transition hover:bg-black/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
      title="프로필"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </Link>
  );
}
