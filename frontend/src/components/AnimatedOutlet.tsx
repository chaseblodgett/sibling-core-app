import { useState } from "react";
import { useOutlet } from "react-router-dom";

// A plain <Outlet/> re-resolves against the router's live location on
// every re-render — including renders triggered by the very navigation
// that AnimatePresence is fading it out for. Without this, the "exiting"
// motion.div in Layout.tsx would swap to the NEW page's content mid-fade
// (and mount that page's component a second time, double-firing its data
// fetches) instead of finishing its exit still showing the OLD page.
//
// useState's lazy initializer runs once, at this component instance's
// mount, and is never updated again — so whatever this returns stays
// frozen at "the route that was current when this instance was born" for
// its whole lifetime, even though useOutlet() itself keeps re-resolving
// on later renders (context updates still reach mounted-but-exiting
// components). A fresh instance — with a fresh capture — only exists for
// the newly-entering route, since Layout.tsx keys each instance by
// location.pathname.
export function AnimatedOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(() => outlet);
  return frozen;
}
