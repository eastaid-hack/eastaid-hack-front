import Link from "next/link";
import { AuthNavButton } from "@/components/AuthNavButton";
import { ProfileButton } from "@/components/ProfileButton";
import { VideoInputNavLink } from "@/components/VideoInputNavLink";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-5">{children}</div>;
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-medium text-zinc-200 backdrop-blur">
      {children}
    </span>
  );
}

function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
    >
      {children}
    </Link>
  );
}

function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-black/30 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-black/40 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
    >
      {children}
    </Link>
  );
}

function SectionTitle({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="mb-3 flex items-center justify-center">
        <Badge>{eyebrow}</Badge>
      </div>
      <h2 className="text-pretty text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-pretty text-sm leading-7 text-zinc-300 sm:text-base">
        {desc}
      </p>
    </div>
  );
}

export default function Home() {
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

            <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
              <VideoInputNavLink />
              <Link href="/video/browse" className="hover:text-white">
                둘러보기
              </Link>
              <Link href="/ranking" className="hover:text-white">
                랭킹 대시보드
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <ProfileButton />
              <AuthNavButton />
            </div>
          </div>
        </Container>
      </header>

      <main>
        <section className="pt-16 sm:pt-20">
          <Container>
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-4 flex items-center justify-center gap-2">
                <Badge>올인원 AI 영상 제작</Badge>
                <Badge>1차 → 2차 창작 워크플로</Badge>
              </div>

              <h1 className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                텍스트 한 번 입력으로
                <span className="block bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
                  시나리오·이미지·영상까지
                </span>
              </h1>

              <p className="mt-5 text-pretty text-base leading-7 text-zinc-300 sm:text-lg">
                기존엔 시나리오 생성, 콘티/이미지, 영상 합성까지 각각 다른 도구를
                써야 했어요. <br />
                EASTAID는 {" "}
                <b className="text-white">한 곳</b>에서 연결된
                파이프라인으로 <br />
                1차 창작물을 기반으로 한 2차 창작을 더 빠르고
                일관되게 만듭니다.
              </p>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {[
                  { k: "통합", v: "시나리오→이미지→영상" },
                  { k: "일관성", v: "캐릭터/톤 유지" },
                  { k: "속도", v: "템플릿+자동화" },
                ].map((item) => (
                  <div
                    key={item.k}
                    className="rounded-2xl border border-white/12 bg-black/30 p-4 text-left shadow-sm backdrop-blur"
                  >
                    <div className="text-xs font-medium text-zinc-300">
                      {item.k}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {item.v}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mx-auto mt-12 max-w-5xl">
              <div className="grid gap-4 rounded-3xl border border-white/12 bg-black/25 p-4 shadow-sm backdrop-blur sm:grid-cols-3 sm:p-5">
                {[
                  {
                    title: "텍스트 입력",
                    desc: "스토리 아이디어, IP 요약, 세계관, 분위기를 한 번에.",
                  },
                  {
                    title: "시나리오 생성",
                    desc: "씬 구성·대사·톤을 정리하고 리라이트까지.",
                  },
                  {
                    title: "이미지·영상 제작",
                    desc: "콘셉트 아트/컷/스타일을 일관되게 이어서 영상까지.",
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="relative overflow-hidden rounded-2xl border border-white/12 bg-black/30 p-5"
                  >
                    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-500/10 via-transparent to-fuchsia-500/10" />
                    <div className="text-sm font-semibold">{c.title}</div>
                    <div className="mt-2 text-sm leading-7 text-zinc-300">
                      {c.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <section id="how" className="py-16 sm:py-20">
          <Container>
            <SectionTitle
              eyebrow="HOW IT WORKS"
              title="흩어진 제작 과정을 하나로"
              desc="제작 단계별로 분리됐던 도구 사용을 통합해서, 아이디어가 완성본으로 이어지는 흐름을 끊지 않습니다."
            />

            <div className="mx-auto mt-10 grid max-w-5xl gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/12 bg-black/25 p-6 shadow-sm backdrop-blur">
                <div className="text-sm font-semibold">입력 → 출력이 아니라 “연결”</div>
                <p className="mt-2 text-sm leading-7 text-zinc-300">
                  시나리오에서 결정된 캐릭터·배경·톤이 이미지와 영상으로 이어지도록
                  맥락을 유지합니다. 수정은 한 번에 반영되고 결과물은 단계별로
                  축적됩니다.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    "씬 단위 구조화",
                    "캐릭터/소품 라이브러리",
                    "스타일 프리셋",
                    "일괄 리라이트",
                  ].map((t) => (
                    <div
                      key={t}
                      className="rounded-2xl border border-white/12 bg-black/30 px-4 py-3 text-sm font-medium text-white"
                    >
                      {t}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-white/12 bg-black/25 p-6 shadow-sm backdrop-blur">
                <div className="text-sm font-semibold">
                  팀이 아니라도, 파이프라인은 갖추게
                </div>
                <p className="mt-2 text-sm leading-7 text-zinc-300">
                  기획·각본·아트·편집을 한 사람이 모두 하기 어렵다는 걸 전제로
                  설계합니다. 필요한 단계만 선택해도 결과물이 자연스럽게 이어집니다.
                </p>
                <div className="mt-5 rounded-2xl border border-white/12 bg-black/30 p-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-300">
                    {["Script", "Storyboard", "Keyframes", "Video"].map((x) => (
                      <span
                        key={x}
                        className="rounded-full border border-white/12 bg-black/25 px-3 py-1"
                      >
                        {x}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 text-sm leading-7 text-zinc-300">
                    한 프로젝트 안에서 단계별 산출물을 관리하고 버전별로 비교할 수
                    있도록 준비합니다.
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section id="value" className="py-16 sm:py-20">
          <Container>
            <SectionTitle
              eyebrow="SECONDARY CREATION"
              title="1차 창작물을 기반으로 2차 창작을 더 쉽게"
              desc="원작 설정과 세계관을 존중하면서, 다양한 해석과 변주를 빠르게 실험할 수 있는 제작 환경을 만듭니다."
            />

            <div className="mx-auto mt-10 grid max-w-5xl gap-4 lg:grid-cols-3">
              {[
                {
                  title: "IP/설정 입력",
                  desc: "원작 요약, 캐릭터 시트, 금지/허용 규칙을 프로젝트에 고정.",
                },
                {
                  title: "변주 생성",
                  desc: "장르 변경, 톤 시프팅, 스핀오프 등 여러 버전을 빠르게 비교.",
                },
                {
                  title: "일관된 시각화",
                  desc: "스타일·색감·캐릭터 정체성을 유지한 이미지/영상으로 확장.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-3xl border border-white/12 bg-black/25 p-6 shadow-sm backdrop-blur"
                >
                  <div className="text-sm font-semibold">{card.title}</div>
                  <div className="mt-2 text-sm leading-7 text-zinc-300">
                    {card.desc}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section id="features" className="py-16 sm:py-20">
          <Container>
            <SectionTitle
              eyebrow="FEATURES"
              title="제작에 필요한 핵심만, 촘촘하게"
              desc="지금 당장 가장 중요한 문제(연결, 일관성, 반복 작업)를 중심으로 구성했습니다."
            />

            <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2">
              {[
                {
                  title: "씬 기반 편집",
                  desc: "장면 단위로 생성·편집·재생성하며 흐름을 유지합니다.",
                },
                {
                  title: "스타일 프리셋",
                  desc: "필름 룩, 애니메이션, 다큐 등 분위기를 빠르게 적용합니다.",
                },
                {
                  title: "캐릭터 일관성",
                  desc: "인물 설정과 비주얼을 프로젝트 수준에서 고정합니다.",
                },
                {
                  title: "산출물 관리",
                  desc: "시나리오/이미지/영상 버전을 한 공간에서 비교합니다.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-3xl border border-white/12 bg-black/25 p-6 shadow-sm backdrop-blur"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold">{f.title}</div>
                      <div className="mt-2 text-sm leading-7 text-zinc-300">
                        {f.desc}
                      </div>
                    </div>
                    <div className="hidden h-10 w-10 flex-none items-center justify-center rounded-2xl border border-white/12 bg-black/30 text-sm font-semibold text-white sm:flex">
                      ✦
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section id="cta" className="pb-20">
          <Container>
            <div className="mx-auto max-w-5xl">
              <footer className="mt-10 flex flex-col items-center justify-between gap-3 text-xs text-zinc-400 sm:flex-row">
                <div>© {new Date().getFullYear()} EASTAID. All rights reserved.</div>
                <div className="flex items-center gap-4">
                  <Link
                    href="/"
                    className="hover:text-zinc-200"
                  >
                    이용약관
                  </Link>
                  <Link
                    href="/"
                    className="hover:text-zinc-200"
                  >
                    개인정보처리방침
                  </Link>
                  <a
                    href="mailto:hello@eastaid.example"
                    className="hover:text-zinc-200"
                  >
                    문의
                  </a>
                </div>
              </footer>
            </div>
          </Container>
        </section>
      </main>
    </div>
  );
}
