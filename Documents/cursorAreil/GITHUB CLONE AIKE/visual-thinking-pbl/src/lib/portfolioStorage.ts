export type PortfolioLayout = 'polaroid' | 'classic' | 'modern';
export type PortfolioSticker = 'star' | 'heart' | 'sparkle';
export type PortfolioSource = 'canvas' | 'paper-photo';

export type PortfolioWork = {
  id: string;
  image: string;
  title: string;
  description: string;
  layout: PortfolioLayout;
  rotation: number;
  sticker?: PortfolioSticker;
  lessonId?: string;
  lessonTitle?: string;
  activityTitle?: string;
  sectionId?: string;
  source?: PortfolioSource;
  createdAt: string;
};

export type PaperPracticeUpload = {
  id: string;
  lessonId: string;
  lessonTitle: string;
  sectionId: string;
  sectionTitle: string;
  image: string;
  createdAt: string;
};

export const PORTFOLIO_WORKS_KEY = 'portfolio_works';
export const PAPER_PRACTICE_UPLOADS_KEY = 'paper_practice_uploads_v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readPortfolioWorks(): PortfolioWork[] {
  return readJson<PortfolioWork[]>(PORTFOLIO_WORKS_KEY, []);
}

export function writePortfolioWorks(works: PortfolioWork[]) {
  writeJson(PORTFOLIO_WORKS_KEY, works);
}

export function upsertPortfolioWork(nextWork: PortfolioWork) {
  const current = readPortfolioWorks();
  const next = [nextWork, ...current.filter((work) => work.id !== nextWork.id)];
  writePortfolioWorks(next);
  return next;
}

export function readPaperPracticeUploads(): PaperPracticeUpload[] {
  return readJson<PaperPracticeUpload[]>(PAPER_PRACTICE_UPLOADS_KEY, []);
}

export function upsertPaperPracticeUpload(nextUpload: PaperPracticeUpload) {
  const current = readPaperPracticeUploads();
  const next = [
    nextUpload,
    ...current.filter((item) => item.id !== nextUpload.id),
  ];
  writeJson(PAPER_PRACTICE_UPLOADS_KEY, next);
  return next;
}

export function findPaperPracticeUpload(lessonId: string, sectionId: string) {
  return readPaperPracticeUploads().find(
    (item) => item.lessonId === lessonId && item.sectionId === sectionId,
  ) ?? null;
}
