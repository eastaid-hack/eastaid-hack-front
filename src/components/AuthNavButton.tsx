"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAccessToken, clearAccessToken, clearUserId } from "@/lib/api";

export function AuthNavButton() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    setIsLoggedIn(!!getAccessToken());
  }, []);

  function handleLogout() {
    clearAccessToken();
    clearUserId();
    setIsLoggedIn(false);
    router.refresh();
  }

  if (isLoggedIn === null) {
    return (
      <div className="h-11 w-[100px] animate-pulse rounded-full bg-white/10" />
    );
  }

  if (isLoggedIn) {
    return (
      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-black/30 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-black/40 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
      >
        로그아웃
      </button>
    );
  }

  return (
    <Link
      href="/auth/signup"
      className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
    >
      시작하기
    </Link>
  );
}
