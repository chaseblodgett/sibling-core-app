import { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { appPages, Layout, lazyRoute, ProtectedRoute } from "./appRoutes";
import { RouteErrorBoundary } from "./components/RouteErrorBoundary";
import { RouteFallback } from "./components/RouteFallback";
import { ScrollToTop } from "./components/ScrollToTop";
import { MarketingPage } from "./pages/MarketingPage";

// The marketing page is the one most visitors land on, so it stays in the
// entry chunk; every other route loads its own code when it's first visited.
const LoginPage = lazyRoute(() => import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const SignupPage = lazyRoute(() => import("./pages/SignupPage").then((module) => ({ default: module.SignupPage })));
const ForgotPasswordPage = lazyRoute(() =>
  import("./pages/ForgotPasswordPage").then((module) => ({ default: module.ForgotPasswordPage })),
);
const ResetPasswordPage = lazyRoute(() =>
  import("./pages/ResetPasswordPage").then((module) => ({ default: module.ResetPasswordPage })),
);
const AboutPage = lazyRoute(() => import("./pages/AboutPage").then((module) => ({ default: module.AboutPage })));
const PrivacyPage = lazyRoute(() => import("./pages/PrivacyPage").then((module) => ({ default: module.PrivacyPage })));
const TermsPage = lazyRoute(() => import("./pages/TermsPage").then((module) => ({ default: module.TermsPage })));
// Dev only, so a production build doesn't emit its chunk at all.
const StyleguidePage = import.meta.env.DEV
  ? lazyRoute(() => import("./pages/StyleguidePage").then((module) => ({ default: module.StyleguidePage })))
  : null;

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
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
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
