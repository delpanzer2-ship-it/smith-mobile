'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '../components/Icons';
import { EDITOR_SAMPLES } from '@/lib/editor-samples';
import { highlightCode, getLanguageFromFilename } from '@/lib/editor-highlight';

interface EditorAppProps { onClose: () => void; onMinimize: () => void; }

export function EditorApp({ onClose, onMinimize }: EditorAppProps) {
  const [tabs, setTabs] = useState<Array<{id:string; name:string; content:string; lang:string; mod:boolean; path:string}>>([
    { id: 'main.py', name: 'main.py', content: EDITOR_SAMPLES['main.py'], lang: 'python', mod: false, path: '/home/DEL/smith_core/main.py' },
    { id: 'orchestrator.py', name: 'orchestrator.py', content: EDITOR_SAMPLES['orchestrator.py'], lang: 'python', mod: false, path: '/home/DEL/smith_core/core/orchestrator.py' },
  ]);
  const [active, setActive] = useState('main.py');
  const [sidebar, setSidebar] = useState(true);
  const [fontSize, setFontSize] = useState(13);
  const [wrap, setWrap] = useState(false);
  const [mini, setMini] = useState(false);
  const refs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const act = tabs.find(t => t.id === active);
  const edRef = refs.current[active];

  const newTab = useCallback(() => {
    const id = `untitled-${Date.now()}.txt`;
    setTabs(p => [...p, { id, name: id, content: '', lang: 'plaintext', mod: false, path: '' }]);
    setActive(id);
  }, []);

  const save = useCallback((id: string) => {
    setTabs(p => p.map(t => t.id === id ? { ...t, mod: false } : t));
  }, []);

  const close = useCallback((id: string) => {
    setTabs(p => p.filter(t => t.id !== id));
    if (active === id) {
      const r = tabs.filter(t => t.id !== id);
      setActive(r[r.length - 1]?.id || '');
    }
  }, [active, tabs]);

  const onChange = useCallback((id: string, c: string) => {
    setTabs(p => p.map(t => t.id === id ? { ...t, content: c, mod: true } : t));
  }, []);

  const toggleTree = useCallback(() => setSidebar(!sidebar), [sidebar]);

  useEffect(() => { edRef?.focus(); }, [active]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        act && save(act.id);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, act]);

  return (
    <div className="flex flex-col h-full bg-smith-bg font-mono">
      <div className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border-b border-smith-border/50">
        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-xl glass hover:border-glow-hover" onClick={newTab} title="New"><DynamicIcon name="plus" className="w-4 h-4"/></button>
          <button className="p-1.5 rounded-xl glass hover:border-glow-hover" onClick={() => act && save(active)} title="Save" disabled={!act?.mod}><DynamicIcon name="save" className="w-4 h-4"/></button>
          <button className="p-1.5 rounded-xl glass hover:border-glow-hover" onClick={toggleTree} title="Sidebar"><DynamicIcon name="folder" className="w-4 h-4"/></button>
        </div>
        <div className="flex-1 flex items-center justify-center overflow-x-auto px-4" role="tablist">
          <div className="flex gap-1 min-w-max">
            {tabs.map((t) => (
              <button
                key={t.id}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl text-sm font-medium transition-all',
                  'whitespace-nowrap min-w-[100px] max-w-[160px]',
                  active === t.id
                    ? 'bg-smith-surface text-smith-text border-b-2 border-smith-accent'
                    : 'bg-smith-surface/50 text-smith-textMuted hover:bg-smith-surface/80 hover:text-smith-text'
                )}
                onClick={() => setActive(t.id)}
                role="tab"
                aria-selected={active === t.id}
              >
                <DynamicIcon name={getLanguageFromFilename(t.name) === 'python' ? 'fileCode' : getLanguageFromFilename(t.name) === 'json' ? 'fileJson' : 'fileText'} className="w-3.5 h-3.5" />
                <span className={cn('truncate flex-1', t.mod && 'italic')}>{t.name} {t.mod && '●'}</span>
                <button
                  className="p-0.5 rounded-xl glass hover:border-glow-hover hover:bg-smith-danger/20 hover:text-smith-danger"
                  onClick={(e) => { e.stopPropagation(); close(t.id); }}
                >
                  <DynamicIcon name="x" className="w-3 h-3" />
                </button>
              </button>
            ))}
            <button className="p-2 rounded-xl glass hover:border-glow-hover" onClick={newTab} aria-label="New tab">
              <DynamicIcon name="plus" className="w-4 h-4 text-smith-textMuted" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="px-2 py-1 bg-smith-bg border border-smith-border/50 rounded-xl text-xs text-smith-text" aria-label="Font">
            {[11, 12, 13, 14, 15, 16, 18, 20].map(s => <option key={s} value={s}>{s}px</option>)}
          </select>
          <label className="flex items-center gap-1 text-xs text-smith-textMuted cursor-pointer">
            <input type="checkbox" checked={wrap} onChange={e => setWrap(e.target.checked)} className="accent-smith-accent" /> Wrap
          </label>
          <label className="flex items-center gap-1 text-xs text-smith-textMuted cursor-pointer">
            <input type="checkbox" checked={mini} onChange={e => setMini(e.target.checked)} className="accent-smith-accent" /> Mini
          </label>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <AnimatePresence>
          {sidebar && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="flex-shrink-0 border-r border-smith-border/30 bg-smith-surface/30 flex flex-col overflow-hidden"
              style={{ minWidth: sidebar ? 240 : 0 }}
            >
              <div className="p-3 border-b border-smith-border/30">
                <h3 className="text-xs font-semibold text-smith-textMuted uppercase tracking-wider mb-2 flex items-center gap-2">
                  <DynamicIcon name="search" className="w-3 h-3" /> Explorer
                </h3>
                <input type="text" placeholder="Search..." className="w-full px-2 py-1.5 bg-smith-bg border border-smith-border/50 rounded-xl text-xs text-smith-text placeholder-smith-textMuted" />
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                <div className="space-y-1">
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm text-smith-textMuted hover:bg-smith-surface/50 hover:text-smith-text transition-colors">
                    <DynamicIcon name="home" className="w-4 h-4" /> Home
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm text-smith-textMuted hover:bg-smith-surface/50 hover:text-smith-text transition-colors">
                    <DynamicIcon name="folderOpen" className="w-4 h-4" /> smith_core
                  </button>
                  <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm text-smith-textMuted hover:bg-smith-surface/50 hover:text-smith-text transition-colors">
                    <DynamicIcon name="code" className="w-4 h-4" /> Projects
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col min-w-0 relative">
          {act && (
            <div className="flex-1 flex overflow-hidden relative">
              <div className={cn('flex-1 flex overflow-hidden', mini && 'pr-40')}>
                <textarea
                  ref={el => { refs.current[act.id] = el; }}
                  value={act.content}
                  onChange={e => onChange(act.id, e.target.value)}
                  className={cn(
                    'flex-1 bg-smith-bg border-none outline-none resize-none',
                    'text-smith-text placeholder-smith-textMuted',
                    'tab-size-4',
                    wrap ? 'whitespace-pre-wrap' : 'whitespace-pre',
                    mini && 'pr-40'
                  )}
                  style={{ fontSize: fontSize + 'px', lineHeight: 1.6, fontFamily: 'JetBrains Mono, Fira Code, monospace' }}
                  spellCheck={false}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const t = e.currentTarget;
                      const s = t.selectionStart;
                      onChange(act.id, act.content.slice(0, s) + '    ' + act.content.slice(s));
                      setTimeout(() => { t.selectionStart = t.selectionEnd = s + 4; }, 0);
                    }
                  }}
                />
                <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" style={{ fontSize: fontSize + 'px', lineHeight: 1.6, fontFamily: 'JetBrains Mono, Fira Code, monospace', padding: '8px' }}>
                  {highlightCode(act.content, act.lang)}
                </div>
              </div>

              {mini && (
                <div className="absolute right-0 top-0 bottom-0 w-40 bg-smith-surface border-l border-smith-border/30 overflow-hidden p-1">
                  <div className="h-full overflow-hidden" style={{ fontSize: '2px', lineHeight: 1.2 }}>
                    {highlightCode(act.content, act.lang).map((l, i) => (
                      <div key={i} className="opacity-60">{l}</div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between px-3 py-1.5 bg-smith-surface/50 border-t border-smith-border/30 text-xs text-smith-textMuted">
                <div className="flex items-center gap-3">
                  <span>{act.lang}</span>
                  <span>UTF-8</span>
                  <span>LF</span>
                  <span>{act.content.split('\n').length} lines</span>
                  {act.mod && <span className="text-smith-accent">● Modified</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span>Ln {edRef ? edRef.value.slice(0, edRef.selectionStart).split('\n').length : 1}</span>
                  <span>Col {edRef ? edRef.selectionStart - edRef.value.lastIndexOf('\n', edRef.selectionStart - 1) : 1}</span>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence>
            {!act && (
              <div className="flex-1 flex items-center justify-center text-smith-textMuted">
                <div className="text-center">
                  <DynamicIcon name="fileText" className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No file open</p>
                  <p className="text-xs mt-1">Press + to create new file</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}