'use client';

import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { useAuthStore } from '@/stores/auth-store';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';

export function Header() {
  const { user } = useAuthStore();
  const { logout } = useAuth();

  return (
    <motion.header
      initial={{ y: -64 }}
      animate={{ y: 0 }}
      transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease.default }}
      className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b bg-white px-6"
    >
      <div className="flex items-center gap-3">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: motionTokens.duration.normal }}
          className="text-xl font-bold text-blue-600"
        >
          ☁️ CloudDrive
        </motion.span>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3"
          >
            <span className="text-sm text-gray-600">{user.name}</span>
            <Button variant="outline" size="sm" onClick={logout}>
              退出
            </Button>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}
