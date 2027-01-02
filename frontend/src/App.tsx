import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { appPages, Layout, preloadForPath } from "./appRoutes";
import { RouteErrorBoundary } from "./components/RouteErrorBoundary";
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
// Dev only, so a production build doesn't emit its chunk at all.
const StyleguidePage = import.meta.env.DEV
  ? lazy(() => import("./pages/StyleguidePage").then((module) => ({ default: module.StyleguidePage })))
  : null;
// Its factory runs only once a protected route matches: that's when to
// start on the shell and the page as well, alongside the gate itself.
const ProtectedRoute = lazy(() => {
  preloadForPath(window.location.pathname);
  return import("./components/ProtectedRoute").then((module) => ({ default: module.ProtectedRoute }));
});

function App() {
  const { pathname } = useLocation();

  return (
    <>
      <ScrollToTop />
      <RouteErrorBoundary resetKey={pathname}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<MarketingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            {StyleguidePage && <Route path="/styleguide" element={<StyleguidePage />} />}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {appPages.map(({ path, Page }) => (
                  <Route key={path} path={path} element={<Page />} />
                ))}
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  );
}

export default App;
