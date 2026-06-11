'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/files', label: '文件管理', icon: '📁' },
  { href: '/shares', label: '分享管理', icon: '🔗' },
  { href: '/trash', label: '回收站', icon: '🗑️' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -240 }}
      animate={{ x: 0 }}
      transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.default }}
      className="fixed left-0 top-0 z-40 h-screen w-60 border-r bg-white pt-16"
    >
      <nav className="flex flex-col gap-1 p-3">
        {navItems.map((item, index) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-lg bg-blue-50"
                  transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease.default }}
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );
}
