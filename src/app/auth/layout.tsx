import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#08090e]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-sm font-semibold text-[#08090e] shadow-sm transition group-hover:bg-zinc-200">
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

      {children}
    </div>
  );
}
