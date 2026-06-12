'use client';

import { ReactNode } from 'react';
import { motion, Variants } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  maxItems?: number;
}

export function StaggerContainer({
  children,
  className,
  maxItems = 20,
}: StaggerContainerProps) {
  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {Array.isArray(children)
        ? children.slice(0, maxItems).map((child, index) => (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: motionTokens.duration.normal,
                    ease: motionTokens.ease.default,
                  },
                },
              }}
            >
              {child}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
}
