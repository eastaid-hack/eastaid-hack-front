import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-5 py-16">
      <div className="w-full">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            비밀번호를 잊으셨나요?
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            가입한 이메일을 입력하면 재설정 링크를 보내드려요
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/80 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <form className="space-y-5 px-8 py-6">
            <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                이메일
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <button
              type="submit"
              className="h-12 w-full rounded-xl bg-white text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:ring-offset-2 focus:ring-offset-zinc-900"
            >
              이메일 보내기
            </button>
          </form>
        </div>

        <p className="mt-6 text-center">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
          >
            ← 로그인으로 돌아가기
          </Link>
        </p>
      </div>
    </main>
  );
}
