import { lazy } from "react";
import type { ComponentType } from "react";
import { matchPath } from "react-router-dom";
import { RouteChunkError } from "./utils/reloadForNewBuild";

// The signed-in app's shell and pages, split out of the entry chunk so the
// marketing page doesn't download them.

type PageModule = { default: ComponentType };

/**
 * lazy(), plus a preload() that fetches the chunk ahead of the first render.
 *
 * A plain lazy() suspends on its first render even when its chunk is already
 * in the browser: an import() promise always settles a tick later, and once
 * React has put a fallback on screen it keeps it there for about 300ms. So
 * after a preload the component is handed over through a thenable that
 * resolves on the spot, and that first render doesn't suspend at all.
 *
 * If the download fails once the page is being opened, it throws a
 * RouteChunkError, which RouteErrorBoundary may answer with a reload (see
 * utils/reloadForNewBuild.ts). Use this for every route's page, and plain
 * lazy() for anything inside one. `onOpen` runs as that first render starts.
 */
export function lazyRoute(load: () => Promise<PageModule>, onOpen?: () => void) {
  let loaded: PageModule | undefined;
  const preload = () =>
    load().then((module) => {
      loaded = module;
      return module;
    });
  const Component = lazy(() => {
    onOpen?.();
    if (!loaded) {
      return preload().catch((cause: unknown) => {
        throw new RouteChunkError(cause instanceof Error ? cause.message : String(cause), { cause });
      });
    }
    const ready = loaded;
    // React reads a thenable's result as soon as then() calls back.
    return { then: (resolve: (module: PageModule) => void) => resolve(ready) } as Promise<PageModule>;
  });
  return Object.assign(Component, { preload });
}

// The gate around every app page. It renders before Layout can, so opening
// one starts on the shell and the page at the same time as the gate itself.
export const ProtectedRoute = lazyRoute(
  () => import("./components/ProtectedRoute").then((module) => ({ default: module.ProtectedRoute })),
  () => preloadForPath(window.location.pathname),
);
export const Layout = lazyRoute(() => import("./components/Layout").then((module) => ({ default: module.Layout })));
const DashboardPage = lazyRoute(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const FamilyPage = lazyRoute(() => import("./pages/FamilyPage").then((module) => ({ default: module.FamilyPage })));
const ParentsPage = lazyRoute(() =>
  import("./pages/ParentsPage").then((module) => ({ default: module.ParentsPage })),
);
const EmergencyCardPage = lazyRoute(() =>
  import("./pages/EmergencyCardPage").then((module) => ({ default: module.EmergencyCardPage })),
);
const TasksPage = lazyRoute(() => import("./pages/TasksPage").then((module) => ({ default: module.TasksPage })));
const CalendarPage = lazyRoute(() =>
  import("./pages/CalendarPage").then((module) => ({ default: module.CalendarPage })),
);
const ExpensesPage = lazyRoute(() =>
  import("./pages/ExpensesPage").then((module) => ({ default: module.ExpensesPage })),
);
const DocumentsPage = lazyRoute(() =>
  import("./pages/DocumentsPage").then((module) => ({ default: module.DocumentsPage })),
);
const SettingsPage = lazyRoute(() =>
  import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const NotFoundPage = lazyRoute(() =>
  import("./pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })),
);

/** The pages under Layout, in App.tsx's order. The catch-all goes last. */
export const appPages = [
  { path: "/app", Page: DashboardPage },
  { path: "/family", Page: FamilyPage },
  { path: "/parents", Page: ParentsPage },
  { path: "/parents/:id/card", Page: EmergencyCardPage },
  { path: "/tasks", Page: TasksPage },
  { path: "/calendar", Page: CalendarPage },
  { path: "/expenses", Page: ExpensesPage },
  { path: "/documents", Page: DocumentsPage },
  { path: "/settings", Page: SettingsPage },
  { path: "*", Page: NotFoundPage },
];

/**
 * Fetches the gate, the shell and this path's page together, so a first
 * visit to an app URL gets them side by side rather than one after the
 * other. A failed fetch is left for the route to retry when it renders, as
 * in preloadAppPages.
 */
export function preloadForPath(pathname: string) {
  const match = appPages.find(({ path }) => matchPath(path, pathname));
  for (const route of [ProtectedRoute, Layout, match?.Page]) route?.preload().catch(() => {});
}

let preloaded = false;

/**
 * Fetches every app page's chunk, once per session, so moving between them
 * never shows a blank. Layout calls it when the browser is idle. A failed
 * fetch is left for the route itself to retry when it renders.
 */
export function preloadAppPages() {
  if (preloaded) return;
  preloaded = true;
  for (const { Page } of appPages) Page.preload().catch(() => {});
}
