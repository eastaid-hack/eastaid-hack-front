"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAccessToken } from "@/lib/api";

export function VideoInputNavLink() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  function updateAuth() {
    setIsLoggedIn(!!getAccessToken());
  }

  useEffect(() => {
    updateAuth();
    window.addEventListener("auth-change", updateAuth);
    return () => window.removeEventListener("auth-change", updateAuth);
  }, []);

  if (isLoggedIn) {
    return (
      <Link href="/video/input" className="hover:text-white">
        영상 제작
      </Link>
    );
  }

  return (
    <span
      className="cursor-not-allowed text-zinc-500"
      title="로그인이 필요합니다"
    >
      영상 제작
    </span>
  );
}
