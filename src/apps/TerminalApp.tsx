'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '../components/Icons';
import { hapticFeedback } from '@/lib/utils';

interface TerminalAppProps {
  onClose: () => void;
  onMinimize: () => void;
}

const COMMANDS: Record<string, { desc: string; handler: (args: string[]) => string | Promise<string> }> = {
  help: { desc: 'แสดงคำสั่งทั้งหมด', handler: () => Object.entries(COMMANDS).map(([c, i]) => `  ${c.padEnd(12)} ${i.desc}`).join('\n') },
  clear: { desc: 'ล้างหน้าจอ', handler: () => '__CLEAR__' },
  date: { desc: 'แสดงวันที่และเวลา', handler: () => new Date().toLocaleString('th-TH') },
  uptime: { desc: 'เวลาทำงานระบบ', handler: () => { const s = Math.floor(performance.now()/1000); const h=Math.floor(s/3600), m=Math.floor((s%3600)/60); return `Uptime: ${h}h ${m}m ${s%60}s`; } },
  echo: { desc: 'แสดงข้อความ', handler: (a) => a.join(' ') },
  whoami: { desc: 'ผู้ใช้ปัจจุบัน', handler: () => 'DEL (admin)' },
  uname: { desc: 'ข้อมูลระบบ', handler: () => 'SMITH Mobile OS 1.0' },
  neofetch: { desc: 'ข้อมูลระบบสวยๆ', handler: () => `
███████╗███████╗██████╗ ██╗   ██╗███████╗██████╗ 
██╔════╝██╔════╝██╔══██╗██║   ██║██╔════╝██╔══██╗
███████╗█████╗  ██████╔╝██║   ██║█████╗  ██████╔╝
╚════██║██╔══╝  ██╔══██╗██║   ██║██╔══╝  ██╔══██╗
███████║███████╗██║  ██║╚██████╔╝███████╗██║  ██║
╚══════╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═╝

OS: SMITH Mobile OS 1.0
Kernel: JavaScript V8
Shell: SMITH Terminal
CPU: ${navigator.hardwareConcurrency} cores
Memory: ${((performance as any).memory?.usedJSHeapSize/1024/1024).toFixed(1)} MB
` },
  ls: { desc: 'รายการไฟล์', handler: () => 'Desktop  Documents  Downloads  Music  Pictures  Videos\nsmith_core  projects  scripts  temp  logs  config' },
  pwd: { desc: 'ไดเรกทอรีปัจจุบัน', handler: () => '/home/DEL' },
  matrix: { desc: 'เอฟเฟกต์แมทริกซ์', handler: () => '__MATRIX__' },
  colors: { desc: 'รหัสสีเทอร์มินอล', handler: () => { let o=''; for(let i=0;i<16;i++) o+=`\x1b[48;5;${i}m  \x1b[0m `; return o; } },
  smith: { desc: 'คุยกับ SMITH', handler: async (a) => { const m=a.join(' '); if(!m) return 'ใช้: smith <ข้อความ>'; return `🤖 SMITH: "กำลังประมวลผล: ${m}..."`; } },
};

export function TerminalApp({ onClose, onMinimize }: TerminalAppProps) {
  const [lines, setLines] = useState<Array<{id:string; type:'input'|'output'|'error'|'prompt'; content:string; time:Date}>>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMatrix, setIsMatrix] = useState(false);
  const [matrixChars, setMatrixChars] = useState<string[]>([]);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const matrixInterval = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    addLine('output', `SMITH Mobile Terminal v1.0\nพิมพ์ 'help' ดูคำสั่ง | 'smith' คุยกับ AI`);
    addLine('prompt', '');
  }, []);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight; }, [lines]);

  useEffect(() => {
    if (isMatrix) {
      matrixInterval.current = setInterval(() => setMatrixChars(p => [...p.slice(-200), ...Array(20).fill(0).map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()'[Math.floor(Math.random()*38)])]), 80);
    }
    return () => {
      if (matrixInterval.current) clearInterval(matrixInterval.current);
    };
  }, [isMatrix]);

  const addLine = (type: 'input'|'output'|'error'|'prompt', content: string) => setLines(l => [...l, {id:`l-${Date.now()}-${Math.random()}`, type, content, time:new Date()}].slice(-500));
  const scrollBottom = () => setTimeout(() => terminalRef.current?.scrollTo({top: terminalRef.current.scrollHeight, behavior: 'smooth'}), 0);

  const execute = async (cmd: string) => {
    const t = cmd.trim(); if (!t) { addLine('prompt',''); return; }
    setHistory(p => [...p.slice(-50), t]); setHistoryIndex(-1);
    const [c, ...args] = t.split(' ').filter(Boolean); const cmdL = c.toLowerCase();
    if (cmdL in COMMANDS) {
      const r = await COMMANDS[cmdL].handler(args);
      if (r === '__CLEAR__') { setLines([]); addLine('prompt',''); return; }
      if (r === '__MATRIX__') { setIsMatrix(true); setMatrixChars([]); addLine('output','Matrix mode... กด Ctrl+C ออก'); addLine('prompt',''); return; }
      if (r) addLine('output', r);
    } else { addLine('error', `Command not found: ${cmdL}. Type 'help'`); }
    addLine('prompt','');
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); execute(input); setInput(''); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (historyIndex < history.length-1) { setHistoryIndex(i=>i+1); setInput(history[history.length-1-historyIndex-1]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (historyIndex > 0) { setHistoryIndex(i=>i-1); setInput(history[history.length-1-historyIndex+1]); } else if (historyIndex===0) { setHistoryIndex(-1); setInput(''); } }
    else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(COMMANDS).filter(c => c.startsWith(input.toLowerCase())); if (m.length===1) setInput(m[0]+' '); else if (m.length>1) { addLine('output', m.join('  ')); addLine('prompt', input); } }
    else if (e.key === 'c' && (e.ctrlKey||e.metaKey)) { e.preventDefault(); if (isMatrix) { setIsMatrix(false); addLine('output','^C'); addLine('prompt',''); } else { addLine('output','^C'); addLine('prompt',''); setInput(''); } }
    else if (e.key === 'l' && (e.ctrlKey||e.metaKey)) { e.preventDefault(); setLines([]); addLine('prompt',''); }
  };

  return (
    <div className="flex flex-col h-full bg-smith-bg font-mono text-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-smith-surface/50 border-b border-smith-border/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-smith-danger"/><div className="w-3 h-3 rounded-full bg-smith-warning"/><div className="w-3 h-3 rounded-full bg-smith-accent"/></div>
          <span className="text-xs text-smith-textMuted flex-1 text-center">terminal — /home/DEL</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-xl glass hover:border-glow-hover transition-all" onClick={() => { navigator.clipboard.writeText(lines.map(l=>l.content).join('\n')); hapticFeedback('light'); }}><DynamicIcon name="copy" className="w-4 h-4"/></button>
          <button className="p-2 rounded-xl glass hover:border-glow-hover transition-all" onClick={() => { navigator.clipboard.readText().then(t=>setInput(p=>p+t)); hapticFeedback('light'); }}><DynamicIcon name="paste" className="w-4 h-4"/></button>
          <button className="p-2 rounded-xl glass hover:border-glow-hover hover:bg-smith-danger/20 hover:text-smith-danger transition-all" onClick={() => { setLines([]); addLine('prompt',''); hapticFeedback('light'); }}><DynamicIcon name="trash" className="w-4 h-4"/></button>
        </div>
      </div>

      {/* Terminal */}
      <div ref={terminalRef} className="flex-1 overflow-y-auto p-4 select-text relative" role="log" aria-live="polite">
        {isMatrix && (
          <motion.div className="absolute inset-0 pointer-events-none font-mono text-[10px] leading-none" style={{color:'#00ffcc',opacity:0.15}} animate={{opacity:[0.1,0.15,0.1]}} transition={{duration:3,repeat:Infinity}}>
            {matrixChars.map((c,i)=>(<div key={i} style={{position:'absolute',left:`${Math.random()*100}%`,top:`${(i*1.5)%100}%`}}>{c}</div>))}
          </motion.div>
        )}

        <div className="relative z-10">
          {lines.map(line => (
            <div key={line.id} className={cn('flex gap-2 min-h-[20px]', line.type==='error'&&'text-smith-danger', line.type==='output'&&'text-smith-text', line.type==='prompt'&&'text-smith-accent')}>
              {line.type!=='input' && <span className="text-smith-textMuted/50 whitespace-nowrap">{line.time.toLocaleTimeString('th-TH',{hour12:false})}</span>}
              {line.type==='prompt' ? (
                <>
                  <span className="whitespace-nowrap">DEL@SMITH:~$</span>
                  <input ref={inputRef} type="text" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKey} className="flex-1 bg-transparent border-none outline-none text-smith-text caret-smith-accent font-mono text-sm" style={{minWidth:'100px'}} autoFocus spellCheck={false} aria-label="คำสั่ง"/>
                  <span className="w-4 h-4 inline-block bg-smith-accent animate-pulse" aria-hidden="true"/>
                </>
              ) : (
                <span className="whitespace-pre-wrap break-all">{line.content}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-smith-surface/50 border-t border-smith-border/50 text-xs text-smith-textMuted">
        <span>SMITH Terminal v1.0</span>
        <span>{lines.length} lines</span>
        <span>{isMatrix ? '🌌 MATRIX' : 'Ready'}</span>
      </div>
    </div>
  );
}