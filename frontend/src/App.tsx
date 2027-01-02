import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import {
  CalendarPage,
  DashboardPage,
  DocumentsPage,
  EmergencyCardPage,
  ExpensesPage,
  FamilyPage,
  Layout,
  NotFoundPage,
  ParentsPage,
  SettingsPage,
  TasksPage,
} from "./appRoutes";
import { RouteFallback } from "./components/RouteFallback";
import { ScrollToTop } from "./components/ScrollToTop";
import { MarketingPage } from "./pages/MarketingPage";

// The marketing page is the one most visitors land on, so it stays in the
// entry chunk; every other route loads its own code when it's first visited.
const LoginPage = lazy(() => import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const SignupPage = lazy(() => import("./pages/SignupPage").then((module) => ({ default: module.SignupPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((module) => ({ default: module.AboutPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage").then((module) => ({ default: module.PrivacyPage })));
const TermsPage = lazy(() => import("./pages/TermsPage").then((module) => ({ default: module.TermsPage })));
const StyleguidePage = lazy(() =>
  import("./pages/StyleguidePage").then((module) => ({ default: module.StyleguidePage })),
);
const ProtectedRoute = lazy(() =>
  import("./components/ProtectedRoute").then((module) => ({ default: module.ProtectedRoute })),
);

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<MarketingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          {import.meta.env.DEV && <Route path="/styleguide" element={<StyleguidePage />} />}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/app" element={<DashboardPage />} />
              <Route path="/family" element={<FamilyPage />} />
              <Route path="/parents" element={<ParentsPage />} />
              <Route path="/parents/:id/card" element={<EmergencyCardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
