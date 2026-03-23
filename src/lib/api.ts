const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export function getImageUrl(url: string): string {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

const TOKEN_KEY = "access_token";
const USER_ID_KEY = "user_id";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new CustomEvent("auth-change"));
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new CustomEvent("auth-change"));
}

export function getUserId(): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_ID_KEY);
  if (raw === null) return null;
  const id = parseInt(raw, 10);
  return Number.isNaN(id) ? null : id;
}

export function setUserId(userId: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_ID_KEY, String(userId));
}

export function clearUserId(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_ID_KEY);
}

async function apiFetch(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<Response> {
  const { skipAuth, ...init } = options;
  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  return fetch(`${API_BASE}${path}`, { ...init, headers });
}

export async function signup(body: {
  email: string;
  nickname: string;
  password: string;
}) {
  const res = await apiFetch("/auth/signup", {
    method: "POST",
    body: JSON.stringify(body),
    skipAuth: true,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "회원가입에 실패했습니다.");
  }

  return res.json();
}

export type MeResponse = {
  id: number;
  email: string;
  nickname: string;
  total_points: number;
  badge?: {
    name: string;
    image_url: string;
  } | null;
  creator_evaluation_averages?: {
    avg_impact: number;
    avg_completeness: number;
    avg_fun: number;
  } | null;
};

export async function getMe(): Promise<MeResponse> {
  const res = await apiFetch("/auth/me");
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "프로필을 불러오지 못했습니다.");
  }
  return res.json();
}

export type BadgeItem = {
  id: number;
  name: string;
  min_points: number;
  max_points: number;
  image_url: string;
};

export type BadgesResponse = {
  badges: BadgeItem[];
};

export async function getBadges(): Promise<BadgesResponse> {
  const res = await apiFetch("/auth/badges");
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "뱃지 목록을 불러오지 못했습니다.");
  }
  return res.json();
}

export type RankingEntry = {
  rank: number;
  user_id: number;
  nickname: string;
  total_points: number;
  badge?: {
    name: string;
    image_url: string;
  } | null;
  avg_score: number;
};

export type RankingResponse = {
  week_start: string;
  week_end: string;
  impact: RankingEntry[];
  completeness: RankingEntry[];
  fun: RankingEntry[];
};

export async function getRanking(): Promise<RankingResponse> {
  const res = await apiFetch("/scenario/rankings/weekly");
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "랭킹을 불러오지 못했습니다.");
  }
  return res.json();
}

export async function login(body: { email: string; password: string }) {
  const res = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
    skipAuth: true,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "로그인에 실패했습니다.");
  }

  const data = (await res.json()) as { access_token: string; user_id: number };
  return data;
}

export type SceneCut = {
  id: number;
  cut_number: number;
  prompt: string;
  description: string;
  shot_type: string;
  angle: string;
  generated_image_url?: string;
};

export type ScenarioScene = {
  scene_number: number;
  title: string;
  description: string;
  location: string;
  main_characters?: string[];
  cuts?: SceneCut[];
  generated_video_url?: string;
};

export type Scenario = {
  id: number;
  title: string;
  synopsis: string;
  main_characters?: string[];
  scenes: ScenarioScene[];
};

export type ImageItem = {
  id: number;
  name: string;
  author: string;
  url: string;
  filename: string;
};

export async function getImages(): Promise<ImageItem[]> {
  const res = await apiFetch("/images");
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "이미지 목록을 불러오지 못했습니다.");
  }
  return res.json();
}

export async function assignCharacterImage(
  scenarioId: number,
  characterName: string,
  imageId: number
): Promise<void> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/characters/${encodeURIComponent(characterName)}/image`,
    {
      method: "PUT",
      body: JSON.stringify({ image_id: imageId }),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "이미지 할당에 실패했습니다."
    );
  }
}

const SCENARIO_STORAGE_KEY = "current_scenario";
const CHARACTER_IMAGE_URLS_KEY = "character_image_urls";

export type CharacterImageRef = {
  id: number;
  url: string;
};

export type LatestScenario = {
  id: number;
  title: string;
  synopsis: string;
  main_characters?: string[];
  character_images?: Record<string, CharacterImageRef>;
  is_completed: boolean;
  completed_at?: string;
  generated_movie_url?: string;
  scenes: ScenarioScene[];
};

export async function getLatestScenario(): Promise<LatestScenario | null> {
  const res = await apiFetch("/scenario/latest");
  if (!res.ok) {
    if (res.status === 404) return null;
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "최근 시나리오를 불러오지 못했습니다."
    );
  }
  return res.json();
}

export type CompletedScenarioCharacterRef = {
  image_name: string;
  image_author: string;
};

export type CompletedScenario = {
  id: number;
  user_id: number;
  title: string;
  synopsis: string;
  main_characters?: string[];
  character_image_refs?: Record<string, CompletedScenarioCharacterRef>;
  generated_movie_url: string;
  completed_at: string;
  created_at: string;
};

export type CompletedScenariosResponse = {
  items: CompletedScenario[];
};

export async function getCompletedScenarios(): Promise<CompletedScenariosResponse> {
  const res = await apiFetch("/scenario/completed");

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "완료된 영상 목록을 불러오지 못했습니다."
    );
  }
  return res.json();
}

export type EvaluationsResponse = {
  scenario_id: number;
  avg_impact: number;
  avg_completeness: number;
  avg_fun: number;
  count: number;
};

export async function getEvaluations(
  scenarioId: number
): Promise<EvaluationsResponse> {
  const res = await apiFetch(`/scenario/${scenarioId}/evaluations`);

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "평가 목록을 불러오지 못했습니다."
    );
  }
  return res.json();
}

export type CreateEvaluationRequest = {
  impact: number;
  completeness: number;
  fun: number;
};

export type CreateEvaluationResponse = {
  id: number;
  scenario_id: number;
  user_id: number;
  impact: number;
  completeness: number;
  fun: number;
  created_at: string;
};

export async function createEvaluation(
  scenarioId: number,
  body: CreateEvaluationRequest
): Promise<CreateEvaluationResponse> {
  const res = await apiFetch(`/scenario/${scenarioId}/evaluate`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "평가에 실패했습니다."
    );
  }
  return res.json();
}

export function getStoredCharacterImageUrls(): Record<string, string> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CHARACTER_IMAGE_URLS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : null;
  } catch {
    return null;
  }
}

export function setStoredCharacterImageUrls(urls: Record<string, string>): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(CHARACTER_IMAGE_URLS_KEY, JSON.stringify(urls));
}

export function clearStoredCharacterImageUrls(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(CHARACTER_IMAGE_URLS_KEY);
}

export function getStoredScenario(): Scenario | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SCENARIO_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Scenario) : null;
  } catch {
    return null;
  }
}

export function setStoredScenario(scenario: Scenario): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(scenario));
}

export async function createScenario(text: string): Promise<Scenario> {
  const res = await apiFetch("/scenario", {
    method: "POST",
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "시나리오 생성에 실패했습니다.");
  }

  return res.json();
}

export type GenerateMovieResponse = {
  scenario_id: number;
  generated_movie_url: string;
  filename: string;
};

export async function generateMovie(
  scenarioId: number
): Promise<GenerateMovieResponse> {
  const res = await apiFetch(`/scenario/${scenarioId}/movie`, {
    method: "POST",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "영상 합치기에 실패했습니다."
    );
  }

  return res.json();
}

export type CompleteScenarioResponse = {
  scenario_id: number;
  is_completed: boolean;
  completed_at: string;
};

export async function completeScenario(
  scenarioId: number
): Promise<CompleteScenarioResponse> {
  const res = await apiFetch(`/scenario/${scenarioId}/complete`, {
    method: "PUT",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "공유에 실패했습니다."
    );
  }

  return res.json();
}

export async function regenerateScenario(scenarioId: number): Promise<Scenario> {
  const res = await apiFetch(`/scenario/${scenarioId}/regenerate`, {
    method: "POST",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "시나리오 재생성에 실패했습니다."
    );
  }

  return res.json();
}

export type SceneCutsResponse = {
  scene_id: number;
  cuts: SceneCut[];
};

export type GenerateCutImagesRequest = {
  cuts: Array<{
    cut_number: number;
    prompt: string;
    shot_type: string;
    angle: string;
    character_image_ids: number[];
  }>;
};

export async function generateCutImages(
  scenarioId: number,
  sceneNumber: number,
  body: GenerateCutImagesRequest
): Promise<SceneCutsResponse> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/scene/${sceneNumber}/cuts/images`,
    {
      method: "POST",
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "컷 이미지 생성에 실패했습니다."
    );
  }

  return res.json();
}

export async function regenerateSceneCuts(
  scenarioId: number,
  sceneNumber: number
): Promise<SceneCutsResponse> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/scene/${sceneNumber}/cuts/regenerate`,
    { method: "POST" }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "컷 재생성에 실패했습니다."
    );
  }

  return res.json();
}

export async function regenerateCutImages(
  scenarioId: number,
  sceneNumber: number,
  body: GenerateCutImagesRequest
): Promise<SceneCutsResponse> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/scene/${sceneNumber}/cuts/images/regenerate`,
    {
      method: "POST",
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "컷 이미지 재생성에 실패했습니다."
    );
  }

  return res.json();
}

export type GenerateVideoResponse = {
  scene_id: number;
  generated_video_url: string;
  filename: string;
};

export async function generateVideo(
  scenarioId: number,
  sceneNumber: number
): Promise<GenerateVideoResponse> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/scene/${sceneNumber}/video`,
    { method: "POST" }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "영상 생성에 실패했습니다."
    );
  }

  return res.json();
}

export async function generateSceneCuts(
  scenarioId: number,
  sceneNumber: number
): Promise<SceneCutsResponse> {
  const res = await apiFetch(
    `/scenario/${scenarioId}/scene/${sceneNumber}/cuts/generate`,
    { method: "POST" }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (err as { message?: string }).message ?? "컷 생성에 실패했습니다."
    );
  }

  return res.json();
}
