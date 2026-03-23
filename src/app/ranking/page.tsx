"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRanking, getImageUrl, type RankingResponse, type RankingEntry } from "@/lib/api";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-5">{children}</div>;
}

const RANK_COLORS: Record<number, string> = {
  1: "text-amber-400",
  2: "text-zinc-300",
  3: "text-amber-700",
  4: "text-zinc-400",
  5: "text-zinc-500",
};

function RankArrow() {
  return (
    <div
      className="mt-1.5 flex justify-center py-1"
      style={{ animation: "rank-arrow-shuttle 2s ease-in-out infinite" }}
    >
      <svg
        className="block h-5 w-5 text-cyan-400/80"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4v16" />
        <path d="M8 9l4-4 4 4" />
        <path d="M8 15l4 4 4-4" />
      </svg>
    </div>
  );
}

function RankCard({
  title,
  entries,
}: {
  title: string;
  entries: RankingEntry[];
}) {
  const items = entries.slice(0, 5);
  return (
    <div className="rounded-2xl border border-white/12 bg-black/25 p-5 backdrop-blur">
      <h3 className="mb-4 text-center text-sm font-semibold text-white">
        {title}
      </h3>
      <ul className="space-y-0">
        {items.map((entry, index) => (
          <li key={`${entry.user_id}-${entry.rank}`} className={index > 0 ? "mt-3" : undefined}>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${RANK_COLORS[entry.rank] ?? "text-zinc-400"}`}
              >
                {entry.rank}
              </span>
              {entry.badge?.image_url ? (
                <img
                  src={getImageUrl(entry.badge.image_url)}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/30 text-lg">
                  👤
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-white">
                  {entry.nickname}
                </div>
                <div className="text-xs text-zinc-400">
                  {entry.avg_score.toFixed(1)}점
                </div>
              </div>
            </div>
            {index < items.length - 1 && <RankArrow />}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatWeekRange(start: string, end: string): string {
  try {
    const s = new Date(start);
    const e = new Date(end);
    return `${s.getMonth() + 1}/${s.getDate()} ~ ${e.getMonth() + 1}/${e.getDate()}`;
  } catch {
    return `${start} ~ ${end}`;
  }
}

export default function RankingPage() {
  const [data, setData] = useState<RankingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getRanking()
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "랭킹을 불러오지 못했습니다.")
      )
      .finally(() => setIsLoading(false));
  }, []);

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
          <div className="mb-10">
            <h1 className="text-2xl font-semibold text-white sm:text-3xl">
              부문별 랭킹 대시보드
              {data && (
                <span className="ml-2 text-lg font-medium text-zinc-400 sm:ml-3">
                  {formatWeekRange(data.week_start, data.week_end)}
                </span>
              )}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              임팩트, 완성도, 재미 각 영역의 실시간 TOP 5를 확인해보세요.
            </p>
            <div className="mt-5 rounded-xl border border-white/10 bg-black/20 px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                보상 안내
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                주간 마감 시 각 부문 TOP 5에게 추가 점수가 지급됩니다.
                순위는 실시간으로 변동되며 최종 보상은 주간 종료 시점 기준으로 집계됩니다.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
              {error}
            </div>
          ) : data ? (
            <div className="grid gap-6 lg:grid-cols-3">
              <RankCard title="임팩트 TOP 5" entries={data.impact} />
              <RankCard title="완성도 TOP 5" entries={data.completeness} />
              <RankCard title="재미 TOP 5" entries={data.fun} />
            </div>
          ) : null}
        </Container>
      </main>
    </div>
  );
}
