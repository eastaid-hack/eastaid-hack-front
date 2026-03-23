"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getCompletedScenarios,
  getEvaluations,
  createEvaluation,
  getImageUrl,
  getUserId,
  type CompletedScenario,
} from "@/lib/api";
import { RadarChart } from "@/components/RadarChart";

const LABELS = [
  { key: "impact" as const, label: "임팩트" },
  { key: "fun" as const, label: "재미" },
  { key: "completeness" as const, label: "완성도" },
];

export default function BrowsePage() {
  const [items, setItems] = useState<CompletedScenario[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modalItem, setModalItem] = useState<CompletedScenario | null>(null);
  const [avgEval, setAvgEval] = useState({
    impact: 0,
    fun: 0,
    completeness: 0,
    count: 0,
  });
  const [isLoadingEvals, setIsLoadingEvals] = useState(false);
  const [evalImpact, setEvalImpact] = useState(3);
  const [evalFun, setEvalFun] = useState(3);
  const [evalCompleteness, setEvalCompleteness] = useState(3);
  const [isSubmittingEval, setIsSubmittingEval] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await getCompletedScenarios();
        setItems(res.items ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "목록을 불러오지 못했습니다.");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!modalItem) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setModalItem(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalItem]);

  useEffect(() => {
    if (!modalItem) return;
    setEvalError(null);
    setIsLoadingEvals(true);
    getEvaluations(modalItem.id)
      .then((res) =>
        setAvgEval({
          impact: res.avg_impact ?? 0,
          fun: res.avg_fun ?? 0,
          completeness: res.avg_completeness ?? 0,
          count: res.count ?? 0,
        })
      )
      .catch(() =>
        setAvgEval({ impact: 0, fun: 0, completeness: 0, count: 0 })
      )
      .finally(() => setIsLoadingEvals(false));
  }, [modalItem?.id]);

  async function handleSubmitEval() {
    if (!modalItem) return;
    const myUserId = getUserId();
    if (myUserId != null && modalItem.user_id === myUserId) {
      setEvalError("본인 영상은 평가할 수 없습니다");
      return;
    }
    setIsSubmittingEval(true);
    setEvalError(null);
    try {
      await createEvaluation(modalItem.id, {
        impact: Math.round(evalImpact),
        completeness: Math.round(evalCompleteness),
        fun: Math.round(evalFun),
      });
      const res = await getEvaluations(modalItem.id);
      setAvgEval({
        impact: res.avg_impact ?? 0,
        fun: res.avg_fun ?? 0,
        completeness: res.avg_completeness ?? 0,
        count: res.count ?? 0,
      });
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "평가에 실패했습니다.");
    } finally {
      setIsSubmittingEval(false);
    }
  }

  return (
    <div className="min-h-screen text-white">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#08090e]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-sm font-semibold text-[#08090e]">
              E
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">
              EASTAID
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-zinc-400 transition hover:text-white"
          >
            ← 홈으로
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            완료된 영상
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            지금까지 완성된 영상을 둘러보세요.
          </p>
          <div className="mt-5 rounded-xl border border-white/10 bg-black/20 px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              안내
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              다른 사용자가 완성한 영상을 감상하고 마음에 드는 포인트를 직접 평가해보세요.
              임팩트, 완성도, 재미 3가지 평가가 모여 창작자의 점수와 랭킹에 반영됩니다.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
            <p className="mt-4 text-sm text-zinc-400">목록 불러오는 중...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/80 p-8 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/80 p-12 text-center">
            <p className="text-zinc-400">완료된 영상이 없습니다.</p>
            <Link
              href="/video/input"
              className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
            >
              영상 제작하기
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setModalItem(item)}
                onKeyDown={(e) =>
                  e.key === "Enter" && setModalItem(item)
                }
                className="cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/80 shadow-xl backdrop-blur-xl transition hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              >
                <div className="aspect-video overflow-hidden bg-black">
                  {item.generated_movie_url ? (
                    <video
                      src={getImageUrl(item.generated_movie_url)}
                      className="h-full w-full object-cover"
                      controls
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-zinc-500">
                      <svg
                        className="h-16 w-16"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="text-lg font-semibold text-white line-clamp-1">
                    {item.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-300">
                    {item.synopsis}
                  </p>
                  {item.main_characters && item.main_characters.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.main_characters.map((name) => {
                        const ref = item.character_image_refs?.[name];
                        return (
                          <span
                            key={name}
                            className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-zinc-400"
                          >
                            {ref
                              ? `${name} (${ref.image_name} · ${ref.image_author})`
                              : name}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <p className="mt-3 text-xs text-zinc-500">
                    {item.completed_at
                      ? new Date(item.completed_at).toLocaleDateString("ko-KR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : null}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {modalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalItem(null)}
          role="dialog"
          aria-modal
          aria-labelledby="eval-modal-title"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between border-b border-white/10 bg-zinc-900 px-6 py-4">
              <h2
                id="eval-modal-title"
                className="text-lg font-semibold text-white"
              >
                {modalItem.title}
              </h2>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                aria-label="닫기"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              {modalItem.synopsis && (
                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    시나리오
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {modalItem.synopsis}
                  </p>
                </div>
              )}
              <div>
                <h3 className="mb-4 text-sm font-medium text-zinc-300">
                  평가
                </h3>
                {isLoadingEvals ? (
                  <div className="flex justify-center py-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                  </div>
                ) : (
                  <>
                    <RadarChart
                      impact={avgEval.impact}
                      fun={avgEval.fun}
                      completeness={avgEval.completeness}
                      size={220}
                    />
                    <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-zinc-400">
                      <span>
                        임팩트{" "}
                        <span className="font-semibold text-cyan-400">
                          {avgEval.impact.toFixed(1)}점
                        </span>
                      </span>
                      <span>
                        재미{" "}
                        <span className="font-semibold text-cyan-400">
                          {avgEval.fun.toFixed(1)}점
                        </span>
                      </span>
                      <span>
                        완성도{" "}
                        <span className="font-semibold text-cyan-400">
                          {avgEval.completeness.toFixed(1)}점
                        </span>
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 space-y-4 rounded-xl border border-white/10 bg-black/30 p-5">
                {modalItem && getUserId() == null ? (
                  <p className="text-sm text-amber-400">로그인이 필요합니다</p>
                ) : modalItem && getUserId() != null && modalItem.user_id === getUserId() ? (
                  <p className="text-sm text-amber-400">본인 영상은 평가할 수 없습니다</p>
                ) : (
                  evalError && <p className="text-sm text-red-400">{evalError}</p>
                )}
                {LABELS.map(({ key, label }) => {
                  const value =
                    key === "impact"
                      ? evalImpact
                      : key === "fun"
                        ? evalFun
                        : evalCompleteness;
                  return (
                    <div key={key}>
                      <label className="mb-2 flex justify-between text-sm text-zinc-400">
                        <span>{label}</span>
                        <span>{Math.round(value)} / 5점</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={5}
                        step={1}
                        value={value}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (key === "impact") setEvalImpact(v);
                          else if (key === "fun") setEvalFun(v);
                          else setEvalCompleteness(v);
                        }}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  );
                })}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSubmitEval}
                    disabled={
                      isSubmittingEval ||
                      getUserId() == null ||
                      (modalItem != null &&
                        getUserId() != null &&
                        modalItem.user_id === getUserId())
                    }
                    className="w-full rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmittingEval ? "제출 중..." : "평가"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
