import {
  addDemoBoardAsset,
  createDemoBoard,
  deleteDemoBoard,
  getDemoBoard,
  listDemoBoardAssets,
  listDemoBoards,
  updateDemoBoard,
} from './demoBoards';
import {
  DEMO_USER,
  demoCreateCourse,
  demoCreateSemester,
  readDemoCourses,
  readDemoCoursesForSemester,
  readDemoSemester,
  readDemoSemesters,
  sampleDashboard,
} from './sampleAuth';

/**
 * Local responses for sample demo login — never hits the real API.
 */
export function demoApiStub(path: string, options: RequestInit = {}): unknown {
  const method = (options.method ?? 'GET').toUpperCase();
  const qIndex = path.indexOf('?');
  const bare = qIndex >= 0 ? path.slice(0, qIndex) : path;
  const query = qIndex >= 0 ? path.slice(qIndex + 1) : '';

  if (bare === '/dashboard' && method === 'GET') {
    return { dashboard: sampleDashboard() };
  }
  if (bare === '/dashboard/prefs') {
    const body = safeJson(options.body);
    return {
      prefs: {
        showGpa: true,
        showAttendance: true,
        showDeadlines: true,
        showRisks: true,
        upcomingDays: 14,
        ...body,
      },
    };
  }

  if (bare === '/semesters' && method === 'GET') {
    return { semesters: readDemoSemesters() };
  }
  if (bare === '/semesters' && method === 'POST') {
    const body = safeJson(options.body) as {
      name?: string;
      startDate?: string;
      endDate?: string;
    };
    return {
      semester: demoCreateSemester({
        name: String(body.name ?? 'Demo semester'),
        startDate: String(body.startDate ?? ''),
        endDate: String(body.endDate ?? ''),
      }),
    };
  }
  const semMatch = bare.match(/^\/semesters\/([^/]+)(.*)$/);
  if (semMatch) {
    const id = decodeURIComponent(semMatch[1]!);
    const rest = semMatch[2] ?? '';
    const semester = readDemoSemester(id);
    if (rest === '' && method === 'GET') {
      if (!semester) throw new Error('Semester not found');
      return { semester };
    }
    if (rest === '/activate' && method === 'POST') {
      if (!semester) throw new Error('Semester not found');
      return { semester: { ...semester, isActive: true } };
    }
    if (method === 'DELETE') return { archived: true, deleted: false };
    if (method === 'PATCH') return { semester: semester ?? readDemoSemesters()[0] ?? null };
  }

  if (bare === '/courses' && method === 'GET') {
    const semesterId = new URLSearchParams(query).get('semesterId') ?? undefined;
    return { courses: readDemoCoursesForSemester(semesterId) };
  }
  if (bare === '/courses' && method === 'POST') {
    const body = safeJson(options.body) as {
      semesterId: string;
      code: string;
      name: string;
      credits: number;
      color?: string | null;
    };
    return { course: demoCreateCourse(body) };
  }
  const courseMatch = bare.match(/^\/courses\/([^/]+)(.*)$/);
  if (courseMatch) {
    const id = decodeURIComponent(courseMatch[1]!);
    const rest = courseMatch[2] ?? '';
    const course = readDemoCourses().find((c) => c.id === id) ?? null;
    if (rest === '' && method === 'GET') {
      if (!course) throw new Error('Course not found');
      return { course };
    }
    if (rest === '/assessments') {
      return method === 'GET' ? { assessments: [] } : { assessment: emptyAssessment(id) };
    }
    if (rest === '/attendance' || rest.startsWith('/attendance')) {
      return emptyAttendancePayload();
    }
    if (method === 'DELETE') return undefined;
    if (method === 'PATCH') return { course };
  }

  if (bare.startsWith('/assessments/')) {
    if (method === 'DELETE') return undefined;
    return { assessment: emptyAssessment('demo-course') };
  }

  if (bare.startsWith('/gpa/semester/')) {
    return emptyGpa({ semesterId: bare.replace('/gpa/semester/', ''), gpa: null });
  }
  if (bare === '/gpa/cumulative') {
    return emptyGpa({ cgpa: null });
  }
  if (bare === '/gpa/simulate') {
    const sem = emptyGpa({ gpa: null, semesterId: 'demo' });
    const cum = emptyGpa({ cgpa: null });
    return {
      current: { semesterGpa: sem, cgpa: cum },
      projected: { semesterGpa: sem, cgpa: cum },
      delta: { semesterGpa: null, cgpa: null },
    };
  }

  if (bare === '/attendance/insights') {
    return {
      thresholdPct: 75,
      summary: { total: 0, critical: 0, watch: 0, safe: 0, unknown: 0 },
      insights: [],
    };
  }
  if (bare === '/attendance/threshold') {
    return { thresholdPct: 75 };
  }

  if (bare.startsWith('/assignments')) {
    if (method === 'GET') return { assignments: [] };
    if (method === 'DELETE') return undefined;
    return { assignment: emptyAssignment() };
  }

  if (bare.startsWith('/examinations')) {
    if (method === 'GET') return { examinations: [] };
    if (method === 'DELETE') return undefined;
    return { examination: emptyExam() };
  }

  if (bare === '/calendar') {
    const now = new Date().toISOString();
    return { timezone: 'Asia/Dhaka', from: now, to: now, events: [] };
  }
  if (bare === '/calendar/timezone') {
    return { timezone: 'Asia/Dhaka' };
  }

  if (bare === '/notes' && method === 'GET') return { notes: [] };
  if (bare.startsWith('/notes')) {
    if (method === 'GET') throw new Error('Note not found');
    if (method === 'DELETE') return undefined;
    return { note: emptyNote() };
  }

  if (bare === '/quizzes' && method === 'GET') return { quizzes: [] };
  if (bare === '/quizzes/attempts') return { attempts: [] };
  if (bare.startsWith('/quizzes')) {
    if (method === 'GET') return { quiz: emptyQuiz(), questions: [] };
    if (bare.endsWith('/generate')) {
      return { quiz: emptyQuiz(), questionCount: 0, truncated: false };
    }
    return {
      attempt: { id: 'demo-attempt', scorePct: 0, correctCount: 0, total: 0 },
      quiz: emptyQuiz(),
      questions: [],
    };
  }

  if (bare === '/topics') return { topics: [] };

  if (bare === '/planner/current') return { plan: null, sessions: [] };
  if (bare.startsWith('/planner')) {
    return { plan: null, sessions: [], session: emptySession(), warnings: [] as string[] };
  }

  if (bare.startsWith('/recommendations')) {
    return { recommendations: null };
  }

  if (bare === '/boards' || bare.startsWith('/boards')) {
    if (bare === '/boards' && method === 'GET') {
      return { boards: listDemoBoards() };
    }
    if (bare === '/boards' && method === 'POST') {
      const body = safeJson(options.body) as {
        title?: string;
        courseId?: string | null;
        assignmentId?: string | null;
        documentJson?: unknown;
      };
      return { board: createDemoBoard(body) };
    }

    const boardAssetsMatch = bare.match(/^\/boards\/([^/]+)\/assets$/);
    if (boardAssetsMatch) {
      const boardId = decodeURIComponent(boardAssetsMatch[1]!);
      if (method === 'GET') return { assets: listDemoBoardAssets(boardId) };
      return {
        asset: addDemoBoardAsset({ name: 'demo.png', type: 'image/png', size: 0 }, boardId),
      };
    }
    if (bare === '/boards/assets' && method === 'POST') {
      return { asset: addDemoBoardAsset({ name: 'demo.png', type: 'image/png', size: 0 }, null) };
    }

    const boardMatch = bare.match(/^\/boards\/([^/]+)$/);
    if (boardMatch) {
      const id = decodeURIComponent(boardMatch[1]!);
      if (method === 'GET') {
        const board = getDemoBoard(id);
        if (!board) throw new Error('Board not found');
        return { board };
      }
      if (method === 'PATCH') {
        const body = safeJson(options.body) as Partial<{
          title: string;
          courseId: string | null;
          assignmentId: string | null;
          documentJson: unknown;
        }>;
        const board = updateDemoBoard(id, body);
        if (!board) throw new Error('Board not found');
        return { board };
      }
      if (method === 'DELETE') {
        deleteDemoBoard(id);
        return undefined;
      }
    }
  }

  if (bare.startsWith('/notifications')) {
    return { notifications: [], unreadCount: 0, count: 0 };
  }

  if (bare === '/me/export') {
    return {
      exportedAt: new Date().toISOString(),
      formatVersion: 'demo-1',
      user: {
        id: 'demo-user-sample',
        email: 'demo@studentos.local',
        displayName: 'Demo Viewer',
        emailVerified: true,
        timezone: 'Asia/Dhaka',
      },
      semesters: readDemoSemesters(),
      courses: readDemoCourses(),
    };
  }
  if (bare === '/me' && method === 'DELETE') return { deleted: true };
  if (bare === '/me/theme') {
    return {
      theme: {
        mode: 'system',
        paletteId: 'clarity-teal',
        custom: {},
      },
      preference: null,
      ok: true,
    };
  }
  if (bare === '/test/force-verify-me') {
    return { user: { ...DEMO_USER, emailVerified: true } };
  }

  if (bare === '/study-chat') {
    return {
      provider: 'demo',
      model: 'local',
      reply:
        'Demo mode: study coach is offline. Your semester and courses stay local until you refresh.',
    };
  }

  if (bare.includes('theme')) {
    return { preference: null, ok: true };
  }

  if (bare.startsWith('/auth/')) return {};

  if (method === 'DELETE') return undefined;
  return {};
}

function safeJson(body: BodyInit | null | undefined): Record<string, unknown> {
  if (!body || typeof body !== 'string') return {};
  try {
    return JSON.parse(body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function emptyGpa<T extends Record<string, unknown>>(extra: T) {
  return {
    includedCredits: 0,
    excludedCredits: 0,
    reason: null as string | null,
    courses: [] as unknown[],
    ...extra,
  };
}

function emptyAttendancePayload() {
  const insight = {
    percent: null as number | null,
    risk: 'unknown' as const,
    thresholdPct: 75,
    bunkBudget: null as number | null,
    bunkAssumption: '',
    recoveryNeed: null as number | null,
    recoveryStatus: '',
    recoveryExplanation: '',
    nextSteps: [] as string[],
  };
  return {
    record: null,
    insight,
    thresholdPct: 75,
    session: {
      id: 'demo-session',
      sessionDate: new Date().toISOString().slice(0, 10),
      status: 'present',
    },
  };
}

function emptyAssessment(courseId: string) {
  return {
    id: `demo-assess-${Date.now()}`,
    courseId,
    title: 'Demo assessment',
    type: 'exam',
    weightPct: 0,
    maxScore: 100,
    score: null,
    gradeLabel: null,
    gradePoints: null,
    isExcluded: false,
  };
}

function emptyAssignment() {
  return {
    id: `demo-asg-${Date.now()}`,
    courseId: readDemoCourses()[0]?.id ?? 'demo-course',
    title: 'Demo assignment',
    description: null,
    dueAt: new Date().toISOString(),
    estimatedMinutes: 60,
    priority: 'medium' as const,
    status: 'todo' as const,
    completedAt: null,
  };
}

function emptyExam() {
  return {
    id: `demo-exam-${Date.now()}`,
    courseId: readDemoCourses()[0]?.id ?? 'demo-course',
    title: 'Demo exam',
    startsAt: new Date().toISOString(),
    endsAt: null,
    location: null,
    prepMinutes: 0,
    prepStatus: 'not_started' as const,
  };
}

function emptyNote() {
  const now = new Date().toISOString();
  return {
    id: `demo-note-${Date.now()}`,
    courseId: null,
    title: 'Demo note',
    contentText: '',
    topicTagsJson: [],
    createdAt: now,
    updatedAt: now,
  };
}

function emptyQuiz() {
  return {
    id: `demo-quiz-${Date.now()}`,
    noteId: null,
    title: 'Demo quiz',
    status: 'ready',
    createdAt: new Date().toISOString(),
  };
}

function emptySession() {
  return {
    id: `demo-sess-${Date.now()}`,
    planId: null,
    title: 'Demo session',
    status: 'planned',
    minutes: 30,
  };
}
