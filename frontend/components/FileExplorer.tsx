'use client';

import { useState } from 'react';
import type { FileNode } from '@/shared/types';
import { 
  HiOutlineFolder, 
  HiOutlineFolderOpen, 
  HiOutlineDocument, 
  HiOutlineChevronRight, 
  HiOutlineChevronDown,
  HiOutlineCodeBracket,
  HiOutlineQueueList,
  HiOutlineDocumentText
} from 'react-icons/hi2';

interface FileExplorerProps {
  structure: FileNode;
  onFileSelect: (file: FileNode) => void;
  selectedFile: FileNode | null;
}

export default function FileExplorer({ structure, onFileSelect, selectedFile }: FileExplorerProps) {
  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      <FileTreeNode
        node={structure}
        level={0}
        onSelect={onFileSelect}
        selectedPath={selectedFile?.path}
      />
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  level: number;
  onSelect: (file: FileNode) => void;
  selectedPath?: string;
}

function FileTreeNode({ node, level, onSelect, selectedPath }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 1);

  const isDirectory = node.type === 'directory';
  const isSelected = node.path === selectedPath;

  const handleClick = () => {
    if (isDirectory) {
      setIsExpanded(!isExpanded);
    } else {
      onSelect(node);
    }
  };

  const getFileIcon = () => {
    if (isDirectory) {
      return isExpanded 
        ? <HiOutlineFolderOpen className="text-foreground text-sm" /> 
        : <HiOutlineFolder className="text-foreground text-sm" />;
    }
    
    const ext = node.extension?.toLowerCase();
    if (['.ts', '.tsx', '.js', '.jsx'].includes(ext || '')) {
      return <HiOutlineCodeBracket className="text-foreground text-sm opacity-60" />;
    } else if (['.json', '.yaml', '.yml'].includes(ext || '')) {
      return <HiOutlineQueueList className="text-foreground text-sm opacity-60" />;
    } else if (['.md', '.txt'].includes(ext || '')) {
      return <HiOutlineDocumentText className="text-foreground text-sm opacity-60" />;
    }
    return <HiOutlineDocument className="text-muted text-sm" />;
  };

  return (
    <div className="select-none">
      <div
        onClick={handleClick}
        className={`flex items-center gap-2 py-1.5 px-3 cursor-pointer transition-all duration-100 group border-l-2 ${
          isSelected
            ? 'bg-surface border-foreground text-foreground font-bold'
            : 'border-transparent text-muted hover:text-foreground hover:bg-surface/50'
        }`}
        style={{ paddingLeft: `${(level * 12) + 12}px` }}
      >
        <div className="flex items-center gap-2">
          {isDirectory && (
            <span className="text-[10px] opacity-40 group-hover:opacity-100">
              {isExpanded ? <HiOutlineChevronDown /> : <HiOutlineChevronRight />}
            </span>
          )}
          {!isDirectory && <div className="w-[10px]"></div>}
          {getFileIcon()}
        </div>
        
        <span className="text-[11px] font-black uppercase tracking-wider truncate">
          {node.name}
        </span>
      </div>

      {isDirectory && isExpanded && node.children && (
        <div>
          {node.children
            .sort((a, b) => {
              if (a.type === b.type) return a.name.localeCompare(b.name);
              return a.type === 'directory' ? -1 : 1;
            })
            .map((child) => (
              <FileTreeNode
                key={child.path}
                node={child}
                level={level + 1}
                onSelect={onSelect}
                selectedPath={selectedPath}
              />
            ))}
        </div>
      )}
    </div>
  );
}
