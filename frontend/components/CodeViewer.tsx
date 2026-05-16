'use client';

import { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { HiOutlineLightBulb, HiOutlineBeaker, HiOutlineCommandLine } from 'react-icons/hi2';
import { useTheme } from './ThemeProvider';

interface CodeViewerProps {
  content: string;
  language: string;
  filename: string;
  onExplain?: () => void;
  onGenerateTests?: () => void;
}

export default function CodeViewer({
  content,
  language,
  filename,
  onExplain,
  onGenerateTests,
}: CodeViewerProps) {
  const editorRef = useRef<any>(null);
  const { theme } = useTheme();

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    
    // Define Monochrome themes
    monaco.editor.defineTheme('mono-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '666666', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'ffffff', fontStyle: 'bold' },
        { token: 'string', foreground: '999999' },
        { token: 'number', foreground: 'cccccc' },
      ],
      colors: {
        'editor.background': '#00000000',
        'editor.foreground': '#ffffff',
        'editor.lineHighlightBackground': '#ffffff05',
        'editorCursor.foreground': '#ffffff',
        'editorIndentGuide.activeBackground': '#ffffff20',
      }
    });

    monaco.editor.defineTheme('mono-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '999999', fontStyle: 'italic' },
        { token: 'keyword', foreground: '000000', fontStyle: 'bold' },
        { token: 'string', foreground: '666666' },
        { token: 'number', foreground: '333333' },
      ],
      colors: {
        'editor.background': '#00000000',
        'editor.foreground': '#000000',
        'editor.lineHighlightBackground': '#00000005',
        'editorCursor.foreground': '#000000',
        'editorIndentGuide.activeBackground': '#00000020',
      }
    });

    monaco.editor.setTheme(theme === 'dark' ? 'mono-dark' : 'mono-light');
  };

  useEffect(() => {
    if (editorRef.current) {
      const monaco = (window as any).monaco;
      if (monaco) {
        monaco.editor.setTheme(theme === 'dark' ? 'mono-dark' : 'mono-light');
      }
    }
  }, [theme]);

  return (
    <div className="bg-background border border-border overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 bg-foreground/20"></div>
            <div className="w-2.5 h-2.5 bg-foreground/20"></div>
            <div className="w-2.5 h-2.5 bg-foreground/20"></div>
          </div>
          <div className="flex items-center gap-3">
            <HiOutlineCommandLine className="text-muted text-sm" />
            <span className="text-[10px] font-black uppercase tracking-widest text-foreground">{filename}</span>
          </div>
          <span className="text-[9px] px-2 py-0.5 border border-foreground text-foreground font-black uppercase tracking-widest bg-background">
            {language}
          </span>
        </div>
        <div className="flex gap-4">
          {onExplain && (
            <button
              onClick={onExplain}
              className="flex items-center gap-2 px-4 py-1.5 border border-foreground bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-background hover:text-foreground transition-all"
            >
              <HiOutlineLightBulb />
              <span>EXPLAIN</span>
            </button>
          )}
          {onGenerateTests && (
            <button
              onClick={onGenerateTests}
              className="flex items-center gap-2 px-4 py-1.5 border border-foreground bg-background text-foreground text-[10px] font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-all"
            >
              <HiOutlineBeaker />
              <span>TESTS</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="h-[600px] bg-background">
        <Editor
          height="100%"
          language={language === 'tsx' ? 'typescript' : language === 'jsx' ? 'javascript' : language}
          value={content}
          onMount={handleEditorDidMount}
          options={{
            readOnly: true,
            minimap: { enabled: true, scale: 0.8 },
            fontSize: 13,
            fontFamily: 'var(--font-mono)',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            wordWrap: 'on',
            padding: { top: 20, bottom: 20 },
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            contextmenu: false,
          }}
        />
      </div>
    </div>
  );
}
