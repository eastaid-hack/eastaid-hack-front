"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  createScenario,
  setStoredScenario,
  getLatestScenario,
  type LatestScenario,
} from "@/lib/api";

export default function InputPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [latestScenario, setLatestScenario] = useState<LatestScenario | null>(null);
  const [isCheckingLatest, setIsCheckingLatest] = useState(true);

  useEffect(() => {
    async function check() {
      setIsCheckingLatest(true);
      try {
        const latest = await getLatestScenario();
        if (latest && !latest.is_completed) {
          setLatestScenario(latest);
        }
      } catch {
        // ignore - user may not be logged in or API error
      } finally {
        setIsCheckingLatest(false);
      }
    }
    check();
  }, []);

  function handleContinueScenario() {
    if (!latestScenario) return;
    setStoredScenario({
      id: latestScenario.id,
      title: latestScenario.title,
      synopsis: latestScenario.synopsis,
      main_characters: latestScenario.main_characters,
      scenes: latestScenario.scenes,
    });
    setLatestScenario(null);
    router.push("/video/scenario");
  }

  function handleCreateNew() {
    setLatestScenario(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setError(null);
    setIsLoading(true);
    try {
      const scenario = await createScenario(prompt.trim());
      setStoredScenario(scenario);
      router.push("/video/scenario");
    } catch (err) {
      setError(err instanceof Error ? err.message : "시나리오 생성에 실패했습니다.");
    } finally {
      setIsLoading(false);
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

      <main className="mx-auto max-w-3xl px-5 py-16">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            영상 제작
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            만들고 싶은 영상의 스토리나 아이디어를 입력하세요
          </p>
          <div className="mt-5 rounded-xl border border-white/10 bg-black/20 px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              안내
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              안전한 생성을 위해 일부 입력은 제한될 수 있어요.
              아동, 실존 유명인, 개인정보, 폭력적이거나 성적인 표현, 혐오·유해·저속한 내용은 필터링될 수 있습니다.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/[0.08] bg-zinc-900/80 shadow-2xl shadow-black/30 backdrop-blur-xl"
        >
          <div className="p-6">
            {error && (
              <div className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}
            <label
              htmlFor="prompt"
              className="mb-3 block text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              초안 작성해보기
            </label>
            <textarea
              id="prompt"
              name="prompt"
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="예: 1990년대 서울을 배경으로 한 로맨스 영화. 두 사람이 우연히 만나 사랑에 빠지지만, 과거의 비밀이 그들을 갈라놓는다..."
              className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className="mt-4 h-12 w-full rounded-xl bg-white text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "시나리오 생성 중..." : "제작 시작하기"}
            </button>
          </div>
        </form>
      </main>

      {!isCheckingLatest && latestScenario && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal
          aria-labelledby="latest-scenario-modal-title"
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="latest-scenario-modal-title"
              className="text-lg font-semibold text-white mb-2"
            >
              진행 중인 시나리오가 있습니다
            </h2>
            <p className="text-sm text-zinc-400 mb-6">
              &quot;{latestScenario.title}&quot; 시나리오가 완료되지 않았습니다.
              새로 만들거나 이어서 진행할 수 있습니다.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCreateNew}
                className="flex-1 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              >
                새 시나리오 만들기
              </button>
              <button
                type="button"
                onClick={handleContinueScenario}
                className="flex-1 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              >
                시나리오 마무리하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
