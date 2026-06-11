'use client';

import { useReducedMotion } from 'framer-motion';

export function useAccessibleMotion() {
  const prefersReduced = useReducedMotion();

  return {
    shouldAnimate: !prefersReduced,
    duration: prefersReduced ? 0 : undefined,
  };
}
