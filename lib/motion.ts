import type { Transition, Variants } from "framer-motion";

/** Shared timing tokens for consistent motion across CodeMentor AI. */
export const MOTION_TIMING = {
  micro: 0.18,
  standard: 0.28,
  entrance: 0.45,
  easeOut: [0.16, 1, 0.3, 1] as const,
  spring: {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
  } satisfies Transition,
  snappySpring: {
    type: "spring" as const,
    stiffness: 420,
    damping: 32,
  } satisfies Transition,
};

/** Page-level route transition: subtle fade + 10px slide-up. */
export const pageVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.entrance,
      ease: MOTION_TIMING.easeOut,
    },
  },
};

/** Staggered container for card grids and lists (50ms child delay). */
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.03,
    },
  },
};

/** Child item inside a staggered grid or list. */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.standard,
      ease: MOTION_TIMING.easeOut,
    },
  },
};

/** Scroll-triggered reveal for landing and dashboard sections. */
export const scrollReveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.entrance,
      ease: MOTION_TIMING.easeOut,
    },
  },
};

/** Modal / Command Palette entrance. */
export const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_TIMING.spring,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: { duration: MOTION_TIMING.micro },
  },
};

/** Slide-over sheet / drawer entrance from right. */
export const sheetRightVariants: Variants = {
  hidden: { x: "100%", opacity: 0.8 },
  visible: {
    x: 0,
    opacity: 1,
    transition: MOTION_TIMING.spring,
  },
  exit: {
    x: "100%",
    opacity: 0.8,
    transition: { duration: MOTION_TIMING.micro },
  },
};

/** Fade-only fallback for users with prefers-reduced-motion enabled. */
export const reducedFadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};
