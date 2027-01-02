import { domMin } from "framer-motion";

// Loaded by MarketingLayout's LazyMotion, so the animation engine isn't part
// of the marketing page's entry chunk. domMin is animations alone: nothing on
// the marketing pages uses hover, tap, drag or layout animation. Add
// domAnimation's gestures here if that changes.
export default domMin;
