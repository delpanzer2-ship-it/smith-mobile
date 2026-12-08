'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '../components/Icons';

interface ChatAppProps {
  onClose: () => void;
  onMinimize: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  time: Date;
  streaming?: boolean;
}

export function ChatApp({ onClose, onMinimize }: ChatAppProps) {
  const [messages, setMessages] = useState<Array<{id:string; role:'user'|'assistant'|'system'; content:string; time:Date; streaming?:boolean}>>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [model] = useState('nvidia/nemotron-3-ultra');
  const [temp] = useState(0.7);
  const [maxTokens] = useState(2000);
  const [attachments, setAttachments] = useState<File[]>([]);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { if (!messages.length) setMessages([{id:'w',role:'assistant',content:"Welcome! I'm SMITH ready to help.",time:new Date()}]); }, []);
  useEffect(() => { messagesEnd.current?.scrollIntoView({behavior:'smooth'}); }, [messages]);
  useEffect(() => { if (textareaRef.current) { textareaRef.current.style.height='auto'; textareaRef.current.style.height=Math.min(textareaRef.current.scrollHeight,200)+'px'; } }, [input]);
  useEffect(() => { textareaRef.current?.focus(); }, []);

  const send = useCallback(async () => {
    if (!input.trim()) return;
    const u = {id:`m-${Date.now()}`,role:'user' as const,content:input,time:new Date()};
    setMessages(p=>[...p,u]); const q=input; setInput(''); 
    const a = {id:`m-${Date.now()+1}`,role:'assistant' as const,content:'',time:new Date(),streaming:true};
    setMessages(p=>[...p,a]);
    await new Promise(r=>setTimeout(r,400+Math.random()*800));
    let resp = `I understand. Regarding "${input}" I think...`;
    const words = resp.split(' '); let cur='';
    for(let i=0;i<words.length;i++){ cur+=words[i]+(i<words.length-1?' ':''); setMessages(p=>p.map(m=>m.id===a.id?{...m,content:cur}:m)); await new Promise(r=>setTimeout(r,15)); }
    setMessages(p=>p.map(m=>m.id===a.id?{...m,content:resp,streaming:false}:m)); 
  },[streaming]);

  const handleKey = (e: React.KeyboardEvent) => { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();} };

  return (
    <div className="flex flex-col h-full bg-smith-bg">
      <div className="flex items-center justify-between px-4 py-3 bg-smith-surface/50 border-b border-smith-border/50">
        <div className="flex items-center gap-3">
          <div className="relative"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#aa00ff 0%,#00ffcc 100%)'}}><span className="w-5 h-5 text-white">BOT</span></div></div>
          <div><h2 className="font-semibold text-smith-text">SMITH AI</h2><p className="text-xs text-smith-textMuted">Ready</p></div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-xl glass hover:border-glow-hover transition-all" onClick={()=>setShowSidebar(!showSidebar)}>Sidebar</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {messages.map((m,i)=>(<motion.div key={m.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}} transition={{delay:i*0.02}} className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-smith-accent/20">Bot</div>
            <div className="relative rounded-2xl px-4 py-2.5 bg-smith-surface border border-smith-border/50 text-smith-text rounded-bl-md">
              <div className="prose prose-sm prose-invert max-w-none">{m.content.split('\n').map((l,j)=>(<p key={j} className="whitespace-pre-wrap">{l}</p>))}</div>
              <div className="text-[10px] text-smith-textMuted/60 mt-1 text-right">{m.time.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})}</div>
            </div>
          </motion.div>))}
        </AnimatePresence>
        <div ref={messagesEnd}/>
      </div>

      <div className="border-t border-smith-border/50 bg-smith-surface/50 p-3">
        <div className="flex items-end gap-2">
          <label className="p-2 rounded-xl glass hover:border-glow-hover text-smith-textMuted hover:text-smith-accent transition-colors" title="Attach file"><input type="file" multiple onChange={e=>e.target.files&&setAttachments(p=>[...p,...Array.from(e.target.files!)])} className="hidden" accept=".txt,.md,.js,.ts,.py,.json,.csv,.pdf,.png,.jpg,.jpeg,.gif,.webp"/><span>Attach</span></label>
          <button className="p-2 rounded-xl transition-colors hover:bg-smith-surfaceHover text-smith-textMuted" onClick={()=>{}}><span>MIC</span></button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={(e)=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}}
            onDragOver={e=>e.preventDefault()}
            placeholder="Type a message... (Shift+Enter=new line, Enter=send)"
            className="flex-1 min-h-[44px] max-h-[180px] px-4 py-3 bg-smith-bg border border-smith-border/50 rounded-xl text-sm text-smith-text placeholder-smith-textMuted resize-none focus:outline-none focus:border-smith-accent transition-colors"
            rows={1}
            spellCheck={false}
          />
          <button className="p-2 rounded-xl flex-shrink-0 transition-all bg-smith-accent text-smith-bg hover:bg-smith-accent/90" onClick={()=>{}}><span>Send</span></button>
        </div>
        <p className="text-xs text-smith-textMuted/60 mt-2 text-center">Shift+Enter=new line | Enter=send</p>
      </div>
    </div>
  );
}