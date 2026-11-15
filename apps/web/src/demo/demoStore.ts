/**
 * Demo academic state for the standalone frontend copy.
 * - Kept in memory + sessionStorage so Finish → Overview sees semester/courses
 * - Cleared on full page reload (and on logout / fresh demo login)
 */

export type DemoSemester = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
};

export type DemoCourse = {
  id: string;
  semesterId: string;
  code: string;
  name: string;
  credits: number;
  color: string | null;
  status: 'active' | 'archived' | 'dropped';
  gradingOverrideJson: null;
  createdAt: string;
  updatedAt: string;
};

export type DemoAcademicState = {
  semester: DemoSemester | null;
  courses: DemoCourse[];
  onboardingDone: boolean;
};

const SS_KEY = 'studentos.demo.academic';

function emptyState(): DemoAcademicState {
  return { semester: null, courses: [], onboardingDone: false };
}

let state: DemoAcademicState = emptyState();

function persist(): void {
  try {
    sessionStorage.setItem(SS_KEY, JSON.stringify(state));
  } catch {
    /* ignore quota / private mode */
  }
}

function hydrateFromSession(): void {
  try {
    const raw = sessionStorage.getItem(SS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as DemoAcademicState;
    state = {
      semester: parsed.semester ?? null,
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      onboardingDone: Boolean(parsed.onboardingDone),
    };
  } catch {
    state = emptyState();
  }
}

/** Drop demo academic data on full reload so the next paint starts empty. */
function clearOnFullReload(): void {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === 'reload') {
      sessionStorage.removeItem(SS_KEY);
      state = emptyState();
      return;
    }
  } catch {
    /* ignore */
  }
  hydrateFromSession();
}

clearOnFullReload();

export function getDemoAcademicState(): DemoAcademicState {
  if (!state.semester && state.courses.length === 0 && !state.onboardingDone) {
    hydrateFromSession();
  }
  return {
    semester: state.semester,
    courses: [...state.courses],
    onboardingDone: state.onboardingDone,
  };
}

export function resetDemoAcademicState(): void {
  state = emptyState();
  try {
    sessionStorage.removeItem(SS_KEY);
  } catch {
    /* ignore */
  }
}

export function setDemoSemester(semester: DemoSemester): void {
  state = {
    semester,
    courses: [],
    onboardingDone: false,
  };
  persist();
}

export function addDemoCourse(course: DemoCourse): void {
  state = {
    ...state,
    courses: [...state.courses, course],
    onboardingDone: true,
  };
  persist();
}

export function markDemoOnboardingDone(): void {
  state = { ...state, onboardingDone: true };
  persist();
}
