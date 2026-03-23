"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getStoredScenario,
  generateMovie,
  completeScenario,
  getImageUrl,
} from "@/lib/api";

export default function MoviePage() {
  const router = useRouter();
  const [scenario, setScenario] = useState<{ id: number; title: string } | null>(null);
  const [movieUrl, setMovieUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const stored = getStoredScenario();
    if (!stored?.id) {
      router.replace("/video/input");
      return;
    }
    const scenarioId = stored.id;
    setScenario({ id: scenarioId, title: stored.title });

    let cancelled = false;
    async function run() {
      try {
        const res = await generateMovie(scenarioId);
        if (!cancelled) {
          setMovieUrl(res.generated_movie_url);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "영상 합치기에 실패했습니다.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleShare() {
    if (!scenario?.id) return;
    setIsSharing(true);
    try {
      await completeScenario(scenario.id);
      setShared(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "공유에 실패했습니다.");
    } finally {
      setIsSharing(false);
    }
  }

  if (!scenario) {
    return null;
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
            href="/video/scenario"
            className="text-sm font-medium text-zinc-400 transition hover:text-white"
          >
            ← 시나리오로
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-16">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            최종 영상
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            &quot;{scenario.title}&quot; 시나리오의 모든 씬이 합쳐진 영상입니다.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/80 shadow-2xl">
          {isLoading ? (
            <div className="flex aspect-video flex-col items-center justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              <p className="mt-6 text-sm text-zinc-400">
                영상을 합치는 중...
              </p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
              <Link
                href="/video/scenario"
                className="mt-6 inline-block text-sm font-medium text-cyan-400 hover:text-cyan-300"
              >
                시나리오로 돌아가기
              </Link>
            </div>
          ) : movieUrl ? (
            <div className="aspect-video">
              <video
                src={getImageUrl(movieUrl)}
                controls
                className="h-full w-full"
                playsInline
              />
            </div>
          ) : null}
        </div>

        {movieUrl && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              disabled={isSharing || shared}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSharing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  공유 중...
                </>
              ) : shared ? (
                <>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  공유 완료
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  공유하기
                </>
              )}
            </button>
            <Link
              href="/video/scenario"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              시나리오로 돌아가기
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
