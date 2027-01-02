import { lazy } from "react";
import type { ComponentType } from "react";
import { matchPath } from "react-router-dom";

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
 */
function lazyRoute(load: () => Promise<PageModule>) {
  let loaded: PageModule | undefined;
  const preload = () =>
    load().then((module) => {
      loaded = module;
      return module;
    });
  const Component = lazy(() => {
    if (!loaded) return foreground(preload);
    const ready = loaded;
    // React reads a thenable's result as soon as then() calls back.
    return { then: (resolve: (module: PageModule) => void) => resolve(ready) } as Promise<PageModule>;
  });
  return Object.assign(Component, { preload });
}

export const Layout = lazyRoute(() => import("./components/Layout").then((module) => ({ default: module.Layout })));
export const DashboardPage = lazyRoute(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
export const FamilyPage = lazyRoute(() => import("./pages/FamilyPage").then((module) => ({ default: module.FamilyPage })));
export const ParentsPage = lazyRoute(() =>
  import("./pages/ParentsPage").then((module) => ({ default: module.ParentsPage })),
);
export const EmergencyCardPage = lazyRoute(() =>
  import("./pages/EmergencyCardPage").then((module) => ({ default: module.EmergencyCardPage })),
);
export const TasksPage = lazyRoute(() => import("./pages/TasksPage").then((module) => ({ default: module.TasksPage })));
export const CalendarPage = lazyRoute(() =>
  import("./pages/CalendarPage").then((module) => ({ default: module.CalendarPage })),
);
export const ExpensesPage = lazyRoute(() =>
  import("./pages/ExpensesPage").then((module) => ({ default: module.ExpensesPage })),
);
export const DocumentsPage = lazyRoute(() =>
  import("./pages/DocumentsPage").then((module) => ({ default: module.DocumentsPage })),
);
export const SettingsPage = lazyRoute(() =>
  import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
export const NotFoundPage = lazyRoute(() =>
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
 * Starts the shell's and this path's page chunks together, so a first visit
 * to an app URL fetches them side by side rather than one after the other
 * (the route gate, then Layout, then the page).
 */
export function preloadForPath(pathname: string) {
  foreground(Layout.preload).catch(() => {});
  const match = appPages.find(({ path }) => matchPath(path, pathname));
  if (match) foreground(match.Page.preload).catch(() => {});
}

let preloaded = false;
let backgroundLoads = 0;
let foregroundLoads = 0;

// Counts a fetch someone is waiting on: the page being opened, or its shell.
function foreground<T>(load: () => Promise<T>) {
  foregroundLoads++;
  return load().finally(() => foregroundLoads--);
}

/**
 * Fetches every app page's chunk, once per session, so moving between them
 * never shows a blank. Layout calls it when the browser is idle. A failed
 * fetch is left for the route itself to retry when it renders.
 */
export function preloadAppPages() {
  if (preloaded) return;
  preloaded = true;
  for (const { Page } of appPages) {
    backgroundLoads++;
    Page.preload()
      .catch(() => {})
      .finally(() => backgroundLoads--);
  }
}

/** Whether the only chunks in flight are preloadAppPages()'s. One of those
 * failing is no reason to reload the page out from under someone: the page
 * it's for retries when it's opened. */
export function onlyBackgroundLoadsPending() {
  return backgroundLoads > 0 && foregroundLoads === 0;
}
