import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EASTAID — 텍스트로 만드는 AI 영상 제작",
  description:
    "텍스트 한 번 입력으로 영화 시나리오·이미지·영상까지. 1차 창작물을 기반으로 2차 창작물을 빠르게 제작하는 올인원 AI 영상 제작 서비스.",
  applicationName: "EASTAID",
  metadataBase: new URL("https://eastaid.example"),
  openGraph: {
    title: "EASTAID — 텍스트로 만드는 AI 영상 제작",
    description:
      "텍스트 한 번 입력으로 시나리오·이미지·영상까지. 1차 창작물을 기반으로 2차 창작물을 빠르게 제작하는 올인원 AI 영상상 제작 서비스.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-[#08090e] text-white antialiased`}
      >
        {/* Global background design */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{ isolation: "isolate" }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 120% 80% at 50% -20%, rgba(30,58,138,0.25) 0%, transparent 50%), radial-gradient(ellipse 80% 120% at 100% 100%, rgba(6,78,59,0.12) 0%, transparent 50%), radial-gradient(ellipse 60% 80% at 0% 80%, rgba(88,28,135,0.1) 0%, transparent 50%)",
            }}
          />
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 left-1/2 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-violet-600/15 blur-[100px]" />
            <div className="absolute bottom-[-15%] right-[-5%] h-[400px] w-[400px] rounded-full bg-gradient-to-tr from-cyan-600/12 to-emerald-600/10 blur-[90px]" />
            <div className="absolute top-1/2 -left-[8%] h-[300px] w-[300px] rounded-full bg-gradient-to-br from-violet-600/10 to-indigo-600/8 blur-[80px]" />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 30%, rgba(0,0,0,0.6) 100%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-[10%] left-[6%] aspect-video w-52 rotate-[-8deg] rounded-lg border-2 border-white/30 bg-white/10" />
            <div className="absolute top-[15%] right-[10%] aspect-video w-40 rotate-[6deg] rounded-lg border-2 border-cyan-400/40 bg-cyan-500/10" />
            <div className="absolute bottom-[22%] left-[4%] aspect-video w-36 rotate-[4deg] rounded-lg border-2 border-white/25 bg-white/8" />
            <div className="absolute bottom-[12%] right-[6%] aspect-video w-48 rotate-[-5deg] rounded-lg border-2 border-violet-400/35 bg-violet-500/10" />
          </div>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 left-0 h-[3px] w-[150%] origin-left rotate-[-22deg] translate-y-[35%] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
            <div className="absolute top-0 left-0 h-[2px] w-[150%] origin-left rotate-[-18deg] translate-y-[52%] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />
            <div className="absolute bottom-0 right-0 h-[3px] w-[150%] origin-right rotate-[12deg] translate-y-[-35%] bg-gradient-to-l from-transparent via-violet-400/50 to-transparent" />
          </div>
          {[
            { x: "12%", y: "22%", size: 8 },
            { x: "90%", y: "15%", size: 6 },
            { x: "18%", y: "68%", size: 5 },
            { x: "94%", y: "62%", size: 10 },
            { x: "5%", y: "42%", size: 5 },
            { x: "82%", y: "88%", size: 7 },
            { x: "42%", y: "8%", size: 6 },
            { x: "58%", y: "94%", size: 9 },
          ].map((d, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/60"
              style={{
                left: d.x,
                top: d.y,
                width: `${d.size}px`,
                height: `${d.size}px`,
              }}
            />
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute h-80 w-80 rounded-full border-2 border-white/25" />
            <div className="absolute h-56 w-56 rounded-full border-2 border-cyan-400/30" />
            <svg
              className="absolute h-14 w-14 text-white/35"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
