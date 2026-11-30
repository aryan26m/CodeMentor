"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { pageVariants, reducedFadeVariants } from "@/lib/motion";

export function MotionPage({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={prefersReduced ? reducedFadeVariants : pageVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}
