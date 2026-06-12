'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { useQuery } from '@tanstack/react-query';
import { fetchFolderTree, FolderTreeNode } from '@/lib/api/folders';
import { cn } from '@/lib/utils';

interface FolderTreeProps {
  onSelect: (folderId: string | null) => void;
  selectedId: string | null;
}

function TreeNode({
  node,
  depth,
  onSelect,
  selectedId,
}: {
  node: FolderTreeNode;
  depth: number;
  onSelect: (id: string | null) => void;
  selectedId: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <motion.button
        onClick={() => {
          setIsOpen(!isOpen);
          onSelect(node.id);
        }}
        className={cn(
          'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-gray-100',
          isSelected && 'bg-blue-50 text-blue-700',
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        whileTap={{ scale: 0.98 }}
      >
        <motion.span
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: motionTokens.duration.fast }}
          className="text-xs"
        >
          <span className="inline-flex w-3 text-xs">{hasChildren && '▶'}</span>
        </motion.span>
        <span>📁 {node.name}</span>
      </motion.button>
      <AnimatePresence>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease.default }}
            className="overflow-hidden"
          >
            {node.children.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                onSelect={onSelect}
                selectedId={selectedId}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FolderTree({ onSelect, selectedId }: FolderTreeProps) {
  const { data: tree = [] } = useQuery({
    queryKey: ['folderTree'],
    queryFn: fetchFolderTree,
  });

  return (
    <div className="py-2">
      <motion.button
        onClick={() => onSelect(null)}
        className={cn(
          'flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-gray-100',
          selectedId === null && 'bg-blue-50 text-blue-700',
        )}
        whileTap={{ scale: 0.98 }}
      >
        <span>🏠</span>
        <span>根目录</span>
      </motion.button>
      {tree.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          depth={0}
          onSelect={onSelect}
          selectedId={selectedId}
        />
      ))}
    </div>
  );
}
