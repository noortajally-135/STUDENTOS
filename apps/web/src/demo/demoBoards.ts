/**
 * In-memory + sessionStorage boards for demo login.
 * Cleared on full page reload and on fresh demo login/logout.
 */

export type DemoBoard = {
  id: string;
  courseId: string | null;
  assignmentId: string | null;
  title: string;
  documentJson: unknown;
  createdAt: string;
  updatedAt: string;
  assetCount?: number;
};

export type DemoBoardAsset = {
  id: string;
  boardId: string | null;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
  url: string;
  createdAt: string;
};

const SS_KEY = 'studentos.demo.boards';

type BoardsState = {
  boards: DemoBoard[];
  assets: DemoBoardAsset[];
};

let state: BoardsState = { boards: [], assets: [] };

function persist(): void {
  try {
    sessionStorage.setItem(SS_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

function hydrate(): void {
  try {
    const raw = sessionStorage.getItem(SS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as BoardsState;
    state = {
      boards: Array.isArray(parsed.boards) ? parsed.boards : [],
      assets: Array.isArray(parsed.assets) ? parsed.assets : [],
    };
  } catch {
    state = { boards: [], assets: [] };
  }
}

function clearOnFullReload(): void {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === 'reload') {
      sessionStorage.removeItem(SS_KEY);
      state = { boards: [], assets: [] };
      return;
    }
  } catch {
    /* ignore */
  }
  hydrate();
}

clearOnFullReload();

function ensureHydrated(): void {
  if (state.boards.length === 0 && state.assets.length === 0) {
    hydrate();
  }
}

export function resetDemoBoards(): void {
  state = { boards: [], assets: [] };
  try {
    sessionStorage.removeItem(SS_KEY);
  } catch {
    /* ignore */
  }
}

export function listDemoBoards(): DemoBoard[] {
  ensureHydrated();
  return state.boards.map((b) => ({ ...b }));
}

export function getDemoBoard(id: string): DemoBoard | null {
  ensureHydrated();
  const board = state.boards.find((b) => b.id === id);
  return board ? { ...board } : null;
}

export function createDemoBoard(input: {
  title?: string;
  courseId?: string | null;
  assignmentId?: string | null;
  documentJson?: unknown;
}): DemoBoard {
  ensureHydrated();
  const now = new Date().toISOString();
  const board: DemoBoard = {
    id: `demo-board-${Date.now()}`,
    courseId: input.courseId ?? null,
    assignmentId: input.assignmentId ?? null,
    title: (input.title ?? 'Untitled board').trim() || 'Untitled board',
    documentJson: input.documentJson ?? { version: 1, objects: [] },
    createdAt: now,
    updatedAt: now,
    assetCount: 0,
  };
  state = { ...state, boards: [board, ...state.boards] };
  persist();
  return { ...board };
}

export function updateDemoBoard(
  id: string,
  input: Partial<{
    title: string;
    courseId: string | null;
    assignmentId: string | null;
    documentJson: unknown;
  }>,
): DemoBoard | null {
  ensureHydrated();
  const idx = state.boards.findIndex((b) => b.id === id);
  if (idx < 0) return null;
  const prev = state.boards[idx]!;
  const next: DemoBoard = {
    ...prev,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  const boards = [...state.boards];
  boards[idx] = next;
  state = { ...state, boards };
  persist();
  return { ...next };
}

export function deleteDemoBoard(id: string): void {
  ensureHydrated();
  state = {
    boards: state.boards.filter((b) => b.id !== id),
    assets: state.assets.filter((a) => a.boardId !== id),
  };
  persist();
}

export function listDemoBoardAssets(boardId: string): DemoBoardAsset[] {
  ensureHydrated();
  return state.assets.filter((a) => a.boardId === boardId).map((a) => ({ ...a }));
}

export function addDemoBoardAsset(
  file: { name: string; type: string; size: number },
  boardId?: string | null,
): DemoBoardAsset {
  ensureHydrated();
  const asset: DemoBoardAsset = {
    id: `demo-asset-${Date.now()}`,
    boardId: boardId ?? null,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    originalName: file.name,
    url: '',
    createdAt: new Date().toISOString(),
  };
  state = { ...state, assets: [asset, ...state.assets] };
  if (boardId) {
    state = {
      ...state,
      boards: state.boards.map((b) =>
        b.id === boardId ? { ...b, assetCount: (b.assetCount ?? 0) + 1 } : b,
      ),
    };
  }
  persist();
  return { ...asset };
}
