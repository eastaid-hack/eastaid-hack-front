"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMe, getBadges, getAccessToken, getImageUrl } from "@/lib/api";
import type { MeResponse, BadgeItem } from "@/lib/api";
import { RadarChart } from "@/components/RadarChart";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-5">{children}</div>;
}

export default function ProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/auth/login");
      return;
    }

    Promise.all([getMe(), getBadges()])
      .then(([meData, badgesData]) => {
        setMe(meData);
        setBadges(badgesData.badges ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "프로필을 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen text-white">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#08090e]/80 backdrop-blur-xl">
        <Container>
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-sm font-semibold text-[#08090e]">
                E
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                EASTAID
              </span>
            </Link>

            <nav className="flex items-center gap-4 text-sm text-zinc-400">
              <Link href="/video/input" className="hover:text-white">
                영상 제작
              </Link>
              <Link href="/video/browse" className="hover:text-white">
                둘러보기
              </Link>
              <Link href="/" className="hover:text-white">
                ← 홈으로
              </Link>
            </nav>
          </div>
        </Container>
      </header>

      <main className="py-16">
        <Container>
          <div className="mx-auto max-w-xl">
            <h1 className="mb-8 text-2xl font-semibold text-white">
              프로필
            </h1>

            {isLoading ? (
              <div className="flex justify-center py-16">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
                {error}
              </div>
            ) : me ? (
              <div className="space-y-8">
                <div className="flex flex-col items-center gap-6 rounded-2xl border border-white/12 bg-black/25 p-6 backdrop-blur sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-6">
                    {me.badge?.image_url ? (
                      <img
                        src={getImageUrl(me.badge.image_url)}
                        alt={me.badge.name}
                        className="h-20 w-20 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-white/20 bg-black/30 text-2xl">
                        🏆
                      </div>
                    )}
                    <div className="text-center sm:text-left">
                      <div className="text-3xl font-bold text-cyan-400">
                        {me.total_points.toLocaleString()}점
                      </div>
                      {me.badge?.name && (
                        <div className="mt-1 text-sm font-medium text-zinc-300">
                          {me.badge.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 border-t border-white/10 pt-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                    <div>
                      <div className="text-xs font-medium text-zinc-400">닉네임</div>
                      <div className="mt-1 text-sm font-medium text-white">
                        {me.nickname}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-zinc-400">이메일</div>
                      <div className="mt-1 text-sm font-medium text-white">
                        {me.email}
                      </div>
                    </div>
                  </div>
                </div>

                {badges.length > 0 && (
                  <div className="rounded-2xl border border-white/12 bg-black/25 p-6 backdrop-blur">
                    <h3 className="mb-4 text-sm font-medium text-zinc-300">
                      뱃지 목록
                    </h3>
                    <div className="flex flex-wrap gap-4">
                      {badges.map((badge) => {
                        const isCurrent =
                          me.badge?.name === badge.name ||
                          (me.total_points >= badge.min_points &&
                            me.total_points <= badge.max_points);
                        return (
                          <div
                            key={badge.id}
                            className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
                              isCurrent
                                ? "border-cyan-500/50 bg-cyan-500/10"
                                : "border-white/10 bg-black/20"
                            }`}
                          >
                            <img
                              src={getImageUrl(badge.image_url)}
                              alt={badge.name}
                              className="h-14 w-14 rounded-lg object-contain"
                            />
                            <span className="text-sm font-medium text-white">
                              {badge.name}
                            </span>
                            <span className="text-xs text-zinc-400">
                              {badge.min_points.toLocaleString()} ~{" "}
                              {badge.max_points.toLocaleString()}점
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {me.creator_evaluation_averages && (
                  <div className="rounded-2xl border border-white/12 bg-black/25 p-6 backdrop-blur">
                    <h3 className="mb-4 text-sm font-medium text-zinc-300">
                      크리에이터 평가 (영역별 평균)
                    </h3>
                    <RadarChart
                      impact={me.creator_evaluation_averages.avg_impact}
                      fun={me.creator_evaluation_averages.avg_fun}
                      completeness={me.creator_evaluation_averages.avg_completeness}
                      size={220}
                    />
                    <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-zinc-400">
                      <span>
                        임팩트{" "}
                        <span className="font-semibold text-cyan-400">
                          {me.creator_evaluation_averages.avg_impact.toFixed(1)}점
                        </span>
                      </span>
                      <span>
                        재미{" "}
                        <span className="font-semibold text-cyan-400">
                          {me.creator_evaluation_averages.avg_fun.toFixed(1)}점
                        </span>
                      </span>
                      <span>
                        완성도{" "}
                        <span className="font-semibold text-cyan-400">
                          {me.creator_evaluation_averages.avg_completeness.toFixed(1)}점
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </Container>
      </main>
    </div>
  );
}
