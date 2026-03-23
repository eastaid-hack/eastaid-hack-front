"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getStoredScenario,
  setStoredScenario,
  getLatestScenario,
  regenerateScenario,
  generateSceneCuts,
  generateCutImages,
  regenerateSceneCuts,
  regenerateCutImages,
  generateVideo,
  getImages,
  assignCharacterImage,
  getImageUrl,
  type Scenario,
  type ScenarioScene,
  type SceneCut,
  type ImageItem,
} from "@/lib/api";

export default function ScenarioPage() {
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [modalScene, setModalScene] = useState<ScenarioScene | null>(null);
  const [modalCuts, setModalCuts] = useState<SceneCut[] | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isLoadingCuts, setIsLoadingCuts] = useState(false);
  const [isRegeneratingCuts, setIsRegeneratingCuts] = useState(false);
  const [isRegeneratingCutImages, setIsRegeneratingCutImages] = useState(false);
  const [isLoadingCutImages, setIsLoadingCutImages] = useState(false);
  const [showCutImages, setShowCutImages] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [modalCharacter, setModalCharacter] = useState<string | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [characterImages, setCharacterImages] = useState<Record<string, ImageItem>>({});
  const [isAssigningImage, setIsAssigningImage] = useState(false);
  const [characterModalError, setCharacterModalError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredScenario();
    setScenario(stored);

    getLatestScenario()
      .then((latest) => {
        if (!latest || latest.is_completed) return;
        setScenario({
          id: latest.id,
          title: latest.title,
          synopsis: latest.synopsis,
          main_characters: latest.main_characters,
          scenes: latest.scenes,
        });
        setStoredScenario({
          id: latest.id,
          title: latest.title,
          synopsis: latest.synopsis,
          main_characters: latest.main_characters,
          scenes: latest.scenes,
        });
        if (latest.character_images && Object.keys(latest.character_images).length > 0) {
          const images: Record<string, ImageItem> = {};
          for (const [name, ref] of Object.entries(latest.character_images)) {
            images[name] = {
              id: ref.id,
              name,
              author: "",
              url: ref.url,
              filename: "",
            };
          }
          setCharacterImages(images);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!modalScene && !modalCharacter) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeModal();
        closeCharacterModal();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalScene, modalCharacter]);

  async function handleCharacterClick(character: string) {
    if (!scenario?.id) return;
    setModalCharacter(character);
    setImages([]);
    setCharacterModalError(null);
    setIsLoadingImages(true);
    try {
      const list = await getImages();
      setImages(list);
    } catch (err) {
      setCharacterModalError(err instanceof Error ? err.message : "이미지 목록을 불러오지 못했습니다.");
    } finally {
      setIsLoadingImages(false);
    }
  }

  function closeCharacterModal() {
    setModalCharacter(null);
    setCharacterModalError(null);
  }

  async function handleAssignImage(image: ImageItem) {
    if (!scenario?.id || !modalCharacter) return;
    setIsAssigningImage(true);
    setCharacterModalError(null);
    try {
      await assignCharacterImage(scenario.id, modalCharacter, image.id);
      setCharacterImages((prev) => ({ ...prev, [modalCharacter]: image }));
    } catch (err) {
      setCharacterModalError(err instanceof Error ? err.message : "이미지 할당에 실패했습니다.");
    } finally {
      setIsAssigningImage(false);
    }
  }

  function hasUnassignedCharacters(): boolean {
    const characters = scenario?.main_characters ?? [];
    if (characters.length === 0) return false;
    return characters.some((name) => !characterImages[name]);
  }

  async function handleSceneClick(scene: ScenarioScene) {
    if (!scenario?.id) return;

    setModalScene(scene);
    setShowCutImages(false);
    setShowVideo(false);

    if (hasUnassignedCharacters()) {
      setModalError("인물을 지정하세요");
      setModalCuts(null);
      setGeneratedVideoUrl(null);
      return;
    }

    setModalError(null);

    if (scene.cuts && scene.cuts.length > 0) {
      setModalCuts(scene.cuts);
      setGeneratedVideoUrl(scene.generated_video_url ?? null);
      return;
    }

    setModalCuts(null);
    setGeneratedVideoUrl(null);
    setIsLoadingCuts(true);
    try {
      const res = await generateSceneCuts(scenario.id, scene.scene_number);
      const cuts = res.cuts;
      setModalCuts(cuts);
      const updatedScenario = {
        ...scenario,
        scenes: scenario.scenes.map((s) =>
          s.scene_number === scene.scene_number ? { ...s, cuts } : s
        ),
      };
      setScenario(updatedScenario);
      setStoredScenario(updatedScenario);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "컷 생성에 실패했습니다.");
    } finally {
      setIsLoadingCuts(false);
    }
  }

  async function handleShowCutImages() {
    if (!scenario?.id || !modalScene || !modalCuts) return;
    setShowCutImages(true);

    if (modalCuts.every((c) => c.generated_image_url)) return;

    const characterIds = (modalScene.main_characters ?? []).map(
      (name) => characterImages[name]?.id ?? 0
    );
    const hasAnyImage = characterIds.some((id) => id > 0);
    const characterImageIds = hasAnyImage ? characterIds : [0];

    setIsLoadingCutImages(true);
    setModalError(null);
    try {
      const imgRes = await generateCutImages(scenario.id, modalScene.scene_number, {
        cuts: modalCuts.map((cut) => ({
          cut_number: cut.cut_number,
          prompt: cut.prompt ?? cut.description ?? "",
          shot_type: cut.shot_type,
          angle: cut.angle,
          character_image_ids: characterImageIds,
        })),
      });
      const cutsWithImages = imgRes.cuts;
      setModalCuts(cutsWithImages);
      const updatedScenario = {
        ...scenario,
        scenes: scenario.scenes.map((s) =>
          s.scene_number === modalScene.scene_number ? { ...s, cuts: cutsWithImages } : s
        ),
      };
      setScenario(updatedScenario);
      setStoredScenario(updatedScenario);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "컷 이미지 생성에 실패했습니다."
      );
    } finally {
      setIsLoadingCutImages(false);
    }
  }

  async function handleRegenerateCuts() {
    if (!scenario?.id || !modalScene) return;

    setIsRegeneratingCuts(true);
    setModalError(null);
    try {
      const res = await regenerateSceneCuts(scenario.id, modalScene.scene_number);
      const cuts = res.cuts;
      setModalCuts(cuts);
      setShowCutImages(false);
      setShowVideo(false);
      setGeneratedVideoUrl(null);
      const updatedScenario = {
        ...scenario,
        scenes: scenario.scenes.map((s) =>
          s.scene_number === modalScene!.scene_number
            ? { ...s, cuts, generated_video_url: undefined }
            : s
        ),
      };
      setScenario(updatedScenario);
      setStoredScenario(updatedScenario);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "컷 재생성에 실패했습니다."
      );
    } finally {
      setIsRegeneratingCuts(false);
    }
  }

  async function handleRegenerateCutImages() {
    if (!scenario?.id || !modalScene || !modalCuts) return;

    const characterIds = (modalScene.main_characters ?? []).map(
      (name) => characterImages[name]?.id ?? 0
    );
    const hasAnyImage = characterIds.some((id) => id > 0);
    const characterImageIds = hasAnyImage ? characterIds : [0];

    setIsRegeneratingCutImages(true);
    setModalError(null);
    try {
      const res = await regenerateCutImages(scenario.id, modalScene.scene_number, {
        cuts: modalCuts.map((cut) => ({
          cut_number: cut.cut_number,
          prompt: cut.prompt ?? cut.description ?? "",
          shot_type: cut.shot_type,
          angle: cut.angle,
          character_image_ids: characterImageIds,
        })),
      });
      const cutsWithImages = res.cuts;
      setModalCuts(cutsWithImages);
      setShowVideo(false);
      setGeneratedVideoUrl(null);
      const updatedScenario = {
        ...scenario,
        scenes: scenario.scenes.map((s) =>
          s.scene_number === modalScene!.scene_number
            ? { ...s, cuts: cutsWithImages, generated_video_url: undefined }
            : s
        ),
      };
      setScenario(updatedScenario);
      setStoredScenario(updatedScenario);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "컷 이미지 재생성에 실패했습니다."
      );
    } finally {
      setIsRegeneratingCutImages(false);
    }
  }

  async function handleGenerateVideo() {
    if (!scenario?.id || !modalScene) return;
    setShowVideo(true);

    if (generatedVideoUrl) return;

    setIsLoadingVideo(true);
    setModalError(null);
    try {
      const res = await generateVideo(scenario.id, modalScene.scene_number);
      const url = res.generated_video_url;
      setGeneratedVideoUrl(url);
      const updatedScenario = {
        ...scenario,
        scenes: scenario.scenes.map((s) =>
          s.scene_number === modalScene!.scene_number ? { ...s, generated_video_url: url } : s
        ),
      };
      setScenario(updatedScenario);
      setStoredScenario(updatedScenario);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "영상 생성에 실패했습니다."
      );
    } finally {
      setIsLoadingVideo(false);
    }
  }

  function closeModal() {
    setModalScene(null);
    setModalCuts(null);
    setModalError(null);
    setShowCutImages(false);
    setShowVideo(false);
    setGeneratedVideoUrl(null);
  }

  async function handleRegenerate() {
    if (!scenario?.id) return;

    setError(null);
    setIsRegenerating(true);
    try {
      const updated = await regenerateScenario(scenario.id);
      setStoredScenario(updated);
      setScenario(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "시나리오 재생성에 실패했습니다.");
    } finally {
      setIsRegenerating(false);
    }
  }

  if (scenario === null) {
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
              href="/video/input"
              className="text-sm font-medium text-zinc-400 transition hover:text-white"
            >
              ← 입력으로
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-5 py-16">
          <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/80 p-8 text-center">
            <p className="text-zinc-400">
              시나리오가 없습니다. 먼저 텍스트를 입력해 주세요.
            </p>
            <Link
              href="/video/input"
              className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
            >
              입력하기
            </Link>
          </div>
        </main>
      </div>
    );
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
            href="/video/input"
            className="text-sm font-medium text-zinc-400 transition hover:text-white"
          >
            ← 입력으로
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-16">
        <div className="mb-6 rounded-xl border border-white/10 bg-black/20 px-5 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            안내
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            먼저 등장인물에 맞는 인물 이미지를 지정해 주세요.
            이후 원하는 씬을 선택해 장면별 컷 구성을 완성해 보세요.
            하루에 생성할 수 있는 영상 수는 제한되어 있다는 점을 주의해주세요.
          </p>
        </div>

        <div className="mb-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {scenario.title}
              </h1>
              <p className="mt-3 text-sm leading-7 text-zinc-300">
                {scenario.synopsis}
              </p>
            </div>
            {scenario.id && (
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-black/40 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRegenerating ? (
                  <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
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
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                )}
                {isRegenerating ? "재생성 중..." : "재생성"}
              </button>
            )}
          </div>
          {scenario.main_characters && scenario.main_characters.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                주요인물
              </h3>
              <div className="flex flex-wrap gap-2">
                {scenario.main_characters.map((name) => {
                  const assignedImage = characterImages[name];
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleCharacterClick(name)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-2.5 text-sm font-medium text-white backdrop-blur transition hover:border-white/20 hover:bg-zinc-800/80 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                    >
                      {assignedImage ? (
                        <img
                          src={getImageUrl(assignedImage.url)}
                          alt={name}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xs font-semibold text-white">
                          {name[0]}
                        </span>
                      )}
                      <span>{name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {scenario.scenes.map((scene) => (
            <button
              type="button"
              key={scene.scene_number}
              onClick={() => handleSceneClick(scene)}
              className="w-full rounded-2xl border border-white/[0.08] bg-zinc-900/80 p-6 text-left shadow-xl backdrop-blur-xl transition hover:border-white/20 hover:bg-zinc-900/90 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-white">
                  {scene.scene_number}
                </span>
                <h2 className="text-lg font-semibold text-white">
                  {scene.title}
                </h2>
                {scene.generated_video_url && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                    영상 생성됨
                  </span>
                )}
              </div>
              <p className="text-sm leading-7 text-zinc-300">
                {scene.description}
              </p>
              <p className="mt-3 text-xs font-medium uppercase tracking-wider text-cyan-400">
                {scene.location}
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                클릭하여 3개의 컷 보기
              </p>
            </button>
          ))}

        {scenario.id && (
          <div className="mt-10 flex justify-center">
            {scenario.scenes.every((s) => s.generated_video_url) ? (
              <Link
                href="/video/movie"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                </svg>
                영상 합치기
              </Link>
            ) : (
              <span
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-cyan-500/50 px-6 py-3 text-sm font-semibold text-white/80"
                title="모든 씬의 영상이 생성되어야 합니다"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                </svg>
                영상 합치기
              </span>
            )}
          </div>
        )}
        </div>
      </main>

      {modalCharacter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeCharacterModal}
          role="dialog"
          aria-modal
          aria-labelledby="character-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-zinc-900/95 px-6 py-4 backdrop-blur shrink-0">
              <h2 id="character-modal-title" className="text-lg font-semibold text-white">
                {modalCharacter} — 이미지 지정
              </h2>
              <button
                type="button"
                onClick={closeCharacterModal}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                aria-label="닫기"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {characterModalError && (
                <div className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {characterModalError}
                </div>
              )}
              {characterImages[modalCharacter] && (
                <div className="mb-6">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    현재 지정된 이미지
                  </p>
                  <img
                    src={getImageUrl(characterImages[modalCharacter].url)}
                    alt={modalCharacter}
                    className="h-32 w-auto rounded-xl border border-white/10 object-contain"
                  />
                </div>
              )}
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                이미지 선택
              </p>
              {isLoadingImages ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                  <p className="mt-4 text-sm text-zinc-400">이미지 로딩 중...</p>
                </div>
              ) : images.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-400">
                  사용 가능한 이미지가 없습니다.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {images.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => handleAssignImage(img)}
                      disabled={isAssigningImage}
                      className={`group rounded-xl border overflow-hidden transition focus:outline-none focus:ring-2 focus:ring-cyan-500/40 ${
                        characterImages[modalCharacter]?.id === img.id
                          ? "border-cyan-500/50 ring-2 ring-cyan-500/30"
                          : "border-white/10 hover:border-white/30"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <img
                        src={getImageUrl(img.url)}
                        alt={img.name}
                        className="h-40 w-full object-contain bg-zinc-900/50"
                      />
                      <div className="bg-zinc-900/90 px-2 py-2 text-left">
                        <p className="text-xs font-medium text-white truncate">{img.name}</p>
                        <p className="text-xs text-zinc-400 truncate">{img.author}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {modalScene && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeModal}
          role="dialog"
          aria-modal
          aria-labelledby="scene-modal-title"
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-zinc-900/95 px-6 py-4 backdrop-blur">
              <h2 id="scene-modal-title" className="text-lg font-semibold text-white">
                Scene {modalScene.scene_number} — {modalScene.title}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                aria-label="닫기"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {isLoadingCuts ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                  <p className="mt-4 text-sm text-zinc-400">컷 생성 중...</p>
                </div>
              ) : modalError ? (
                <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {modalError}
                </div>
              ) : modalCuts && modalCuts.length > 0 ? (
                <div className="space-y-4">
                  {showVideo ? (
                    <div className="space-y-4">
                      <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
                        {isLoadingVideo ? (
                          <div className="flex aspect-video flex-col items-center justify-center">
                            <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                            <p className="mt-4 text-sm text-zinc-400">
                              영상 생성 중...
                            </p>
                          </div>
                        ) : generatedVideoUrl ? (
                          <video
                            src={getImageUrl(generatedVideoUrl)}
                            controls
                            className="w-full"
                            playsInline
                          />
                        ) : null}
                      </div>
                      <div className="flex justify-center pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setShowVideo(false)}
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
                          이전
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                    {modalCuts.map((cut) => (
                      <div
                        key={cut.id}
                        className="rounded-xl border border-white/10 bg-black/30 p-5"
                      >
                        {showCutImages && (
                          <>
                            {isLoadingCutImages ? (
                              <div className="mb-4 flex aspect-video items-center justify-center rounded-lg border border-white/10 bg-zinc-900/50">
                                <div className="flex flex-col items-center gap-3">
                                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                                  <p className="text-sm text-zinc-400">
                                    이미지 생성 중...
                                  </p>
                                </div>
                              </div>
                            ) : cut.generated_image_url ? (
                              <div className="mb-4 overflow-hidden rounded-lg border border-white/10">
                                <img
                                  src={getImageUrl(cut.generated_image_url)}
                                  alt={`Cut ${cut.cut_number}`}
                                  className="w-full object-contain"
                                />
                              </div>
                            ) : null}
                          </>
                        )}
                        <div className="mb-3 flex items-center gap-3">
                          <span className="inline-flex items-center justify-center rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-semibold text-cyan-400 whitespace-nowrap">
                            Cut {cut.cut_number}
                          </span>
                          <span className="text-xs text-zinc-400">
                            {cut.shot_type} · {cut.angle}
                          </span>
                        </div>
                        <p className="text-sm leading-6 text-zinc-300">
                          {cut.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2 border-t border-white/10">
                    {!showCutImages ? (
                      <>
                        <button
                          type="button"
                          onClick={handleShowCutImages}
                          disabled={isLoadingCutImages}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50"
                        >
                          {isLoadingCutImages ? (
                            <>
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                              이미지 생성 중...
                            </>
                          ) : (
                            <>
                              다음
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
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleRegenerateCuts}
                          disabled={isRegeneratingCuts}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isRegeneratingCuts ? (
                            <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          ) : (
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
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              />
                            </svg>
                          )}
                          {isRegeneratingCuts ? "재생성 중..." : "재생성"}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowCutImages(false)}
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
                          이전
                        </button>
                        <button
                          type="button"
                          onClick={handleGenerateVideo}
                          disabled={isLoadingVideo || isLoadingCutImages || isRegeneratingCutImages}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50"
                        >
                          {isLoadingVideo ? (
                            <>
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                              영상 생성 중...
                            </>
                          ) : (
                            <>
                              다음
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
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleRegenerateCutImages}
                          disabled={isRegeneratingCutImages}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isRegeneratingCutImages ? (
                            <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          ) : (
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
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              />
                            </svg>
                          )}
                          {isRegeneratingCutImages ? "재생성 중..." : "재생성"}
                        </button>
                      </>
                    )}
                  </div>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
