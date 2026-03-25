"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getRanking, getImageUrl, type RankingResponse, type RankingEntry } from "@/lib/api";
import { io, type Socket } from "socket.io-client";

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

type MovementMap = Record<number, number>;
type PosMap = Record<number, DOMRect>;

function top5ByRank(entries: RankingEntry[]): RankingEntry[] {
  return [...entries].sort((a, b) => a.rank - b.rank).slice(0, 5);
}

/** TOP5 구독이 바뀌었는지(순위 숫자·멤버 모두) 한 문자열로 비교 */
function top5Signature(entries: RankingEntry[]): string {
  return top5ByRank(entries ?? [])
    .map((e) => `${e.user_id}:${e.rank}`)
    .join("|");
}

function ConfettiBurst({ burstKey }: { burstKey: number }) {
  const pieces = useMemo(() => {
    const colors = ["#22d3ee", "#a78bfa", "#fb7185", "#34d399", "#fbbf24", "#60a5fa"];
    return Array.from({ length: 28 }).map((_, i) => {
      const left = Math.random() * 100;
      const size = 6 + Math.random() * 6;
      const dx = (Math.random() - 0.5) * 220;
      const dy = 200 + Math.random() * 180;
      const delay = Math.random() * 120;
      const duration = 900 + Math.random() * 450;
      const color = colors[i % colors.length];
      return { left, size, dx, dy, delay, duration, color };
    });
  }, [burstKey]);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0">
      {pieces.map((p, idx) => (
        <span
          key={idx}
          className="absolute top-0 rounded-sm"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${Math.max(6, p.size * 0.6)}px`,
            backgroundColor: p.color,
            ["--confetti-x" as unknown as string]: `${p.dx}px`,
            ["--confetti-y" as unknown as string]: `${p.dy}px`,
            animation: `confetti-fall ${p.duration}ms ease-out ${p.delay}ms both`,
            boxShadow: "0 0 0 1px rgba(255,255,255,0.06) inset",
          }}
        />
      ))}
    </div>
  );
}

function RankCard({
  title,
  entries,
  movements,
  registerRow,
}: {
  title: string;
  entries: RankingEntry[];
  movements: MovementMap;
  registerRow: (userId: number, el: HTMLDivElement | null) => void;
}) {
  const items = top5ByRank(entries ?? []);
  return (
    <div className="rounded-2xl border border-white/12 bg-black/25 p-5 backdrop-blur">
      <h3 className="mb-4 text-center text-sm font-semibold text-white">
        {title}
      </h3>
      <ul className="space-y-0">
        {items.map((entry, index) => (
          <li key={`${entry.user_id}-${entry.rank}`} className={index > 0 ? "mt-3" : undefined}>
            <div
              ref={(el) => registerRow(entry.user_id, el)}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3 will-change-transform"
              style={
                movements[entry.user_id] > 0
                  ? { animation: "rank-flash-up 900ms ease-out both" }
                  : movements[entry.user_id] < 0
                    ? { animation: "rank-flash-down 900ms ease-out both" }
                    : undefined
              }
            >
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
  const prevDataRef = useRef<RankingResponse | null>(null);
  const [movements, setMovements] = useState<{
    impact: MovementMap;
    completeness: MovementMap;
    fun: MovementMap;
  }>({ impact: {}, completeness: {}, fun: {} });
  const impactRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const completenessRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const funRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const prevRectsRef = useRef<{
    impact: PosMap;
    completeness: PosMap;
    fun: PosMap;
  }>({ impact: {}, completeness: {}, fun: {} });
  const [confettiKey, setConfettiKey] = useState(0);

  const socketBaseUrl = process.env.NEXT_PUBLIC_API_URL || undefined;

  function computeMovements(prev: RankingEntry[], next: RankingEntry[]): MovementMap {
    const prevRankByUser = new Map<number, number>();
    prev.forEach((e) => prevRankByUser.set(e.user_id, e.rank));
    const map: MovementMap = {};
    next.forEach((e) => {
      const prevRank = prevRankByUser.get(e.user_id);
      map[e.user_id] = prevRank != null ? prevRank - e.rank : 0;
    });
    return map;
  }

  useEffect(() => {
    getRanking()
      .then((d) => {
        setData(d);
        prevDataRef.current = d;
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "랭킹을 불러오지 못했습니다.")
      )
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const socket: Socket = io(socketBaseUrl, {
      transports: ["websocket", "polling"],
      path: "/socket.io/",
    });

    socket.on("weekly_rankings_updated", (payload: RankingResponse) => {
      const prev = prevDataRef.current;
      if (prev) {
        // Capture pre-update positions (FLIP "First")
        const capture = (refs: Record<number, HTMLDivElement | null>): PosMap => {
          const map: PosMap = {};
          for (const [k, el] of Object.entries(refs)) {
            if (!el) continue;
            map[Number(k)] = el.getBoundingClientRect();
          }
          return map;
        };
        prevRectsRef.current = {
          impact: capture(impactRefs.current),
          completeness: capture(completenessRefs.current),
          fun: capture(funRefs.current),
        };

        setMovements({
          impact: computeMovements(top5ByRank(prev.impact ?? []), top5ByRank(payload.impact ?? [])),
          completeness: computeMovements(
            top5ByRank(prev.completeness ?? []),
            top5ByRank(payload.completeness ?? [])
          ),
          fun: computeMovements(top5ByRank(prev.fun ?? []), top5ByRank(payload.fun ?? [])),
        });

        const changed =
          top5Signature(prev.impact ?? []) !== top5Signature(payload.impact ?? []) ||
          top5Signature(prev.completeness ?? []) !== top5Signature(payload.completeness ?? []) ||
          top5Signature(prev.fun ?? []) !== top5Signature(payload.fun ?? []);
        if (changed) setConfettiKey((k) => k + 1);

        window.setTimeout(() => {
          setMovements({ impact: {}, completeness: {}, fun: {} });
        }, 1100);
      }
      setData(payload);
      prevDataRef.current = payload;
    });

    socket.on("connect_error", () => {
      // ignore: rankings still work via initial fetch
    });

    return () => {
      socket.disconnect();
    };
  }, [socketBaseUrl]);

  // FLIP "Invert + Play" after DOM updates
  useEffect(() => {
    const play = (refs: Record<number, HTMLDivElement | null>, prevRects: PosMap) => {
      for (const [k, el] of Object.entries(refs)) {
        if (!el) continue;
        const userId = Number(k);
        const prevRect = prevRects[userId];
        if (!prevRect) continue;
        const nextRect = el.getBoundingClientRect();
        const dy = prevRect.top - nextRect.top;
        if (Math.abs(dy) < 1) continue;

        el.animate(
          [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0px)" }],
          { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      }
    };

    play(impactRefs.current, prevRectsRef.current.impact);
    play(completenessRefs.current, prevRectsRef.current.completeness);
    play(funRefs.current, prevRectsRef.current.fun);
  }, [data]);

  const safeMovements = useMemo(() => {
    return {
      impact: movements.impact ?? {},
      completeness: movements.completeness ?? {},
      fun: movements.fun ?? {},
    };
  }, [movements]);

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
            <div className="relative">
              {confettiKey > 0 ? (
                <ConfettiBurst key={confettiKey} burstKey={confettiKey} />
              ) : null}
              <div className="grid gap-6 lg:grid-cols-3">
              <RankCard
                title="임팩트 TOP 5"
                entries={data.impact}
                movements={safeMovements.impact}
                registerRow={(userId, el) => {
                  impactRefs.current[userId] = el;
                }}
              />
              <RankCard
                title="완성도 TOP 5"
                entries={data.completeness}
                movements={safeMovements.completeness}
                registerRow={(userId, el) => {
                  completenessRefs.current[userId] = el;
                }}
              />
              <RankCard
                title="재미 TOP 5"
                entries={data.fun}
                movements={safeMovements.fun}
                registerRow={(userId, el) => {
                  funRefs.current[userId] = el;
                }}
              />
              </div>
            </div>
          ) : null}
        </Container>
      </main>
    </div>
  );
}
