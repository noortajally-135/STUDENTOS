import type { AuthUser } from '../lib/api';
import type { Course, DashboardPayload, Semester } from '../lib/academic';
import { resetDemoBoards } from './demoBoards';
import {
  addDemoCourse,
  getDemoAcademicState,
  markDemoOnboardingDone,
  resetDemoAcademicState,
  setDemoSemester,
  type DemoCourse,
  type DemoSemester,
} from './demoStore';

/** Frontend-only sample login for demos — no API required. */
export const SAMPLE_LOGIN = {
  email: 'demo@studentos.local',
  password: 'DemoViewer123!',
} as const;

export const DEMO_ACCESS_TOKEN = 'demo-frontend-sample-token';

export const DEMO_USER: AuthUser = {
  id: 'demo-user-sample',
  email: SAMPLE_LOGIN.email,
  displayName: 'Demo Viewer',
  emailVerified: true,
  timezone: 'Asia/Dhaka',
};

export function isDemoAccessToken(token: string | null | undefined): boolean {
  return token === DEMO_ACCESS_TOKEN;
}

export function credentialsMatchSample(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === SAMPLE_LOGIN.email &&
    password === SAMPLE_LOGIN.password
  );
}

export function clearDemoSession(): void {
  resetDemoAcademicState();
  resetDemoBoards();
}

/** Start a fresh demo: clear prior in-memory academic entries. */
export function beginFreshDemoSession(): void {
  resetDemoAcademicState();
  resetDemoBoards();
}

function toSemester(s: DemoSemester): Semester {
  return { ...s };
}

function toCourse(c: DemoCourse): Course {
  return { ...c };
}

export function demoCreateSemester(input: {
  name: string;
  startDate: string;
  endDate: string;
}): Semester {
  const now = new Date().toISOString();
  const semester: DemoSemester = {
    id: `demo-sem-${Date.now()}`,
    name: input.name.trim(),
    startDate: input.startDate,
    endDate: input.endDate,
    isActive: true,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };
  setDemoSemester(semester);
  return toSemester(semester);
}

export function demoCreateCourse(input: {
  semesterId: string;
  code: string;
  name: string;
  credits: number;
  color?: string | null;
}): Course {
  const now = new Date().toISOString();
  const course: DemoCourse = {
    id: `demo-course-${Date.now()}`,
    semesterId: input.semesterId,
    code: input.code.trim(),
    name: input.name.trim(),
    credits: input.credits,
    color: input.color ?? null,
    status: 'active',
    gradingOverrideJson: null,
    createdAt: now,
    updatedAt: now,
  };
  addDemoCourse(course);
  return toCourse(course);
}

/** Mark onboarding finished (e.g. Skip after creating a semester). */
export function demoFinishOnboarding(): void {
  markDemoOnboardingDone();
}

export function readDemoCourses(): Course[] {
  return getDemoAcademicState().courses.map(toCourse);
}

export function readDemoSemesters(): Semester[] {
  const semester = getDemoAcademicState().semester;
  return semester ? [toSemester(semester)] : [];
}

export function readDemoSemester(id: string): Semester | null {
  const semester = getDemoAcademicState().semester;
  if (!semester || semester.id !== id) return null;
  return toSemester(semester);
}

export function readDemoCoursesForSemester(semesterId?: string): Course[] {
  const courses = readDemoCourses();
  if (!semesterId) return courses;
  return courses.filter((c) => c.semesterId === semesterId);
}

/**
 * Dashboard for sample login.
 * Fresh session → needsSemester (create-first-semester screen).
 * After onboarding → overview with the semester/courses just entered (until refresh).
 */
export function sampleDashboard(): DashboardPayload {
  const now = new Date();
  const horizon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const session = getDemoAcademicState();
  const semester = session.semester ? toSemester(session.semester) : null;
  const courses = session.courses.map(toCourse);
  const needsSemester = !semester;
  const courseCount = courses.length;

  return {
    generatedAt: now.toISOString(),
    timezone: 'Asia/Dhaka',
    prefs: {
      showGpa: true,
      showAttendance: true,
      showDeadlines: true,
      showRisks: true,
      upcomingDays: 14,
    },
    onboarding: {
      needsSemester,
      needsCourse: Boolean(semester) && courseCount === 0,
      completed: Boolean(semester) && (session.onboardingDone || courseCount > 0),
    },
    counts: {
      semesters: semester ? 1 : 0,
      courses: courseCount,
      activeCourses: courseCount,
    },
    activeSemester: semester,
    gpa: {
      cumulative: { cgpa: null, credits: 0, reason: null },
      semester: semester
        ? {
            semesterId: semester.id,
            gpa: null,
            credits: 0,
            reason: null,
          }
        : null,
    },
    attendance: {
      thresholdPct: 75,
      summary: {
        total: 0,
        critical: 0,
        watch: 0,
        safe: 0,
        unknown: 0,
      },
      highlights: [],
    },
    upcoming: {
      from: now.toISOString(),
      to: horizon.toISOString(),
      events: [],
    },
    comingSoon: {
      studyPlan: { available: true, phase: 1, href: '/app/planner' },
      recommendations: { available: true, phase: 1, href: '/app/recommendations' },
    },
  };
}
