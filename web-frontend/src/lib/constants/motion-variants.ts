import { Variants } from 'framer-motion';

export const variants: Record<string, Variants> = {
  fadeInUp: {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  },

  fadeInScale: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },

  slideInRight: {
    hidden: { x: '100%' },
    visible: { x: 0 },
    exit: { x: '100%' },
  },

  slideInDown: {
    hidden: { y: '-100%', opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: '-100%', opacity: 0 },
  },

  staggerList: {
    visible: {
      transition: { staggerChildren: 0.05, delayChildren: 0.1 },
    },
  },

  expandCollapse: {
    hidden: { height: 0, opacity: 0 },
    visible: { height: 'auto', opacity: 1 },
    exit: { height: 0, opacity: 0 },
  },

  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  },
};
