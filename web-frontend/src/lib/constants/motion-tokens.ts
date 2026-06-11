export const motionTokens = {
  duration: {
    instant: 0.1,
    fast: 0.15,
    normal: 0.25,
    slow: 0.4,
    reveal: 0.6,
  },
  ease: {
    default: [0.4, 0, 0.2, 1] as const,
    decelerate: [0.0, 0, 0.2, 1] as const,
    accelerate: [0.4, 0, 1, 1] as const,
    sharp: [0.4, 0, 0.6, 1] as const,
    spring: { stiffness: 300, damping: 30, mass: 0.8 },
    bounce: { stiffness: 400, damping: 15 },
  },
} as const;
