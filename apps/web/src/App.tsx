import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './components/AppLayout';
import { MarketingShell } from './components/MarketingShell';
import { setPageMeta } from './lib/meta';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CourseFormPage } from './pages/CourseFormPage';
import { CoursesPage } from './pages/CoursesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { AttendancePage } from './pages/AttendancePage';
import { BoardEditorPage } from './pages/BoardEditorPage';
import { BoardsPage } from './pages/BoardsPage';
import { CalendarPage } from './pages/CalendarPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExamsPage } from './pages/ExamsPage';
import { GpaPage } from './pages/GpaPage';
import { GradesPage } from './pages/GradesPage';
import { LoginPage } from './pages/LoginPage';
import { NoteDetailPage } from './pages/NoteDetailPage';
import { NotesPage } from './pages/NotesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PdfToolsPage } from './pages/PdfToolsPage';
import { PlannerPage } from './pages/PlannerPage';
import { FeaturesMarketingPage } from './pages/FeaturesMarketingPage';
import { HelpMarketingPage } from './pages/HelpMarketingPage';
import { HowItWorksMarketingPage } from './pages/HowItWorksMarketingPage';
import { LandingHomePage } from './pages/LandingHomePage';
import { PublicContentPage } from './pages/PublicContentPage';
import { QuizTakePage } from './pages/QuizTakePage';
import { QuizzesPage } from './pages/QuizzesPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { RisksPage } from './pages/RisksPage';
import { SecurityPage } from './pages/SecurityPage';
import { SemesterDetailPage } from './pages/SemesterDetailPage';
import { SemestersPage } from './pages/SemestersPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { ThemeCustomizerPage } from './pages/ThemeCustomizerPage';
import { TopicsPage } from './pages/TopicsPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

function AppNoIndex() {
  useEffect(() => {
    setPageMeta({
      title: 'STUDENTOS App',
      robots: 'noindex,nofollow',
    });
  }, []);
  return <AppLayout />;
}

export function App() {
  return (
    <Routes>
      <Route element={<MarketingShell />}>
        <Route index element={<LandingHomePage />} />
        <Route path="features" element={<FeaturesMarketingPage />} />
        <Route path="how-it-works" element={<HowItWorksMarketingPage />} />
        <Route path="privacy" element={<PublicContentPage path="/privacy" />} />
        <Route path="terms" element={<PublicContentPage path="/terms" />} />
        <Route path="help" element={<HelpMarketingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="app"
        element={
          <RequireAuth>
            <AppNoIndex />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="semesters" element={<SemestersPage />} />
        <Route path="semesters/:id" element={<SemesterDetailPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/new" element={<CourseFormPage />} />
        <Route path="courses/:id" element={<CourseDetailPage />} />
        <Route path="grades" element={<GradesPage />} />
        <Route path="gpa" element={<GpaPage />} />
        <Route path="simulator" element={<SimulatorPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="risks" element={<RisksPage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="notes/:id" element={<NoteDetailPage />} />
        <Route path="pdf" element={<PdfToolsPage />} />
        <Route path="boards" element={<BoardsPage />} />
        <Route path="boards/:id" element={<BoardEditorPage />} />
        <Route path="quizzes" element={<QuizzesPage />} />
        <Route path="quizzes/:id" element={<QuizTakePage />} />
        <Route path="topics" element={<TopicsPage />} />
        <Route path="planner" element={<PlannerPage />} />
        <Route path="recommendations" element={<RecommendationsPage />} />
        <Route path="theme" element={<ThemeCustomizerPage />} />
        <Route path="security" element={<SecurityPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>
    </Routes>
  );
}
