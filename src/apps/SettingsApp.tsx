'use client';

import { useState, useEffect, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '../components/Icons';

interface SettingsAppProps { onClose: () => void; onMinimize: () => void; }

const CATEGORIES = [{id:'general',label:'General',icon:'home'},{id:'appearance',label:'Appearance',icon:'monitor'},{id:'behavior',label:'Behavior',icon:'settings'},{id:'ai',label:'AI Models',icon:'brain'},{id:'privacy',label:'Privacy',icon:'shield'},{id:'advanced',label:'Advanced',icon:'code'},{id:'about',label:'About',icon:'info'}];

export function SettingsApp({onClose,onMinimize}:SettingsAppProps){
  const [cat,setCat] = useState('general');
  const [theme,setTheme] = useState<'dark'|'light'|'system'>('dark');
  const [accent,setAccent] = useState('#00ffcc');
  const [anim,setAnim] = useState(true);
  const [parts,setParts] = useState(true);
  const [haptics,setHaptics] = useState(true);
  const [lang,setLang] = useState<'th'|'en'>('th');
  const [autoSave,setAutoSave] = useState(true);
  const [reduced,setReduced] = useState(false);
  const [apiKeys,setApiKeys] = useState({openrouter:'',groq:'',telegram:''});

  useEffect(() => {const s = localStorage.getItem('smith-settings'); if(s){try{const p = JSON.parse(s); setTheme(p.theme||'dark'); setAccent(p.accent||'#00ffcc'); setAnim(p.anim??true); setParts(p.parts??true); setHaptics(p.haptics??true); setLang(p.lang||'th'); setAutoSave(p.autoSave??true); setReduced(p.reduced??false);}catch{}}},[]);
  useEffect(() => {localStorage.setItem('smith-settings',JSON.stringify({theme,accent,anim,parts,haptics,lang,autoSave,reduced}));},[theme,accent,anim,parts,haptics,lang,autoSave,reduced]);

  const renderCategory = () => {
    switch(cat) {
      case 'general':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Language</h3><select value={lang} onChange={e=>setLang(e.target.value as 'th'|'en')} className="w-full max-w-xs px-3 py-2 bg-smith-bg border border-smith-border/50 rounded-xl text-smith-text focus:outline-none focus:border-smith-accent"><option value="th">ไทย</option><option value="en">English</option></select></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Auto-save</h3><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl cursor-pointer"><span className="text-sm text-smith-text">Auto-save settings</span><input type="checkbox" checked={autoSave} onChange={e=>setAutoSave(e.target.checked)} className="accent-smith-accent"/></label></div>
          </Fragment>
        );
      case 'appearance':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Theme</h3><div className="grid grid-cols-3 gap-3">{['dark','light','system'].map(t=>(<button key={t} className={cn('p-4 rounded-2xl border-2 transition-all',theme===t?'border-smith-accent bg-smith-accent/20':'border-smith-border/50 hover:border-smith-accent/50')} onClick={()=>setTheme(t as 'dark'|'light'|'system')}><div className={cn('w-full h-24 rounded-xl mb-2',t==='dark'&&'bg-smith-bg border border-smith-border/50',t==='light'&&'bg-white border border-gray-200',t==='system'&&'bg-gradient-to-r from-smith-bg to-white border border-smith-border/50')} /><span className="text-sm font-medium text-smith-text capitalize">{t}</span></button>))}</div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Accent Color</h3><div className="flex items-center gap-4"><input type="color" value={accent} onChange={e=>setAccent(e.target.value)} className="w-12 h-12 rounded-xl border border-smith-border/50 cursor-pointer"/><input type="text" value={accent} onChange={e=>setAccent(e.target.value)} className="flex-1 max-w-xs px-3 py-2 bg-smith-bg border border-smith-border/50 rounded-xl text-smith-text text-sm font-mono"/><div className="flex gap-2">{['#00ffcc','#0099ff','#aa00ff','#ff3366','#ffcc00','#ff6600'].map(c=>(<button key={c} className={cn('w-10 h-10 rounded-xl border-2 transition-all',accent===c?'border-white scale-110':'border-smith-border/50 hover:border-smith-accent/50')} style={{backgroundColor:c}} onClick={()=>setAccent(c)}/>))}</div></div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Effects</h3><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="zap" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Animations</span></div><input type="checkbox" checked={anim} onChange={e=>setAnim(e.target.checked)} className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="sparkles" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Particles</span></div><input type="checkbox" checked={parts} onChange={e=>setParts(e.target.checked)} className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="mouse" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Haptic Feedback</span></div><input type="checkbox" checked={haptics} onChange={e=>setHaptics(e.target.checked)} className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="accessibility" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Reduced Motion</span></div><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)} className="accent-smith-accent"/></label></div></div>
          </Fragment>
        );
      case 'behavior':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Notifications</h3><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="bell" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">System Notifications</span></div><input type="checkbox" checked defaultChecked className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="volume2" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Notification Sounds</span></div><input type="checkbox" className="accent-smith-accent"/></label></div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Window Behavior</h3><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="maximize" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Remember window size/position</span></div><input type="checkbox" checked defaultChecked className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="keyboard" className="w-5 h-5 text-smith-textMuted"/><span className="text-sm text-smith-text">Vim keys in terminal</span></div><input type="checkbox" className="accent-smith-accent"/></label></div></div>
          </Fragment>
        );
      case 'ai':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">API Keys</h3><p className="text-xs text-smith-textMuted mb-4">Enter keys for AI services</p><div className="space-y-3">{[{key:'openrouter',label:'OpenRouter',ph:'sk-or-v1-...',desc:'Access multiple models'},{key:'groq',label:'Groq',ph:'gsk_...',desc:'Fastest inference'},{key:'telegram',label:'Telegram Bot Token',ph:'123456:ABC-DEF...',desc:'For Telegram bot'}].map(k=>(<div key={k.key} className="bg-smith-surface/50 border border-smith-border/50 rounded-xl p-4"><div className="flex items-center justify-between mb-2"><label className="text-sm font-medium text-smith-text">{k.label}</label><span className="text-xs text-smith-textMuted">{k.desc}</span></div><div className="relative"><input type="password" value={apiKeys[k.key as keyof typeof apiKeys]} onChange={e=>setApiKeys(p=>({...p,[k.key]:e.target.value}))} placeholder={k.ph} className="w-full pr-10 px-3 py-2 bg-smith-bg border border-smith-border/50 rounded-xl text-smith-text placeholder-smith-textMuted focus:outline-none focus:border-smith-accent"/><button className="absolute right-2 top-1/2 -translate-y-1/2 text-smith-textMuted hover:text-smith-text"><DynamicIcon name="eye" className="w-4 h-4"/></button></div></div>))}</div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Connected Services</h3><div className="space-y-2">{
              [{name:'GitHub',status:'connected',desc:'DEL/smith-mobile'},{name:'Docker',status:'disconnected',desc:'Not connected'},{name:'Vercel',status:'disconnected',desc:'Not connected'}].map(s=>(<div key={s.name} className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><div className={cn('w-8 h-8 rounded-xl flex items-center justify-center',s.status==='connected'?'bg-smith-accent/20':'bg-smith-border/50')}>
                <DynamicIcon name={s.name.toLowerCase()==='github'?'gitBranch':s.name.toLowerCase()==='docker'?'box':'cloud'} className={cn('w-4 h-4',s.status==='connected'?'text-smith-accent':'text-smith-textMuted')}/>
              </div><div><p className="text-sm text-smith-text">{s.name}</p><p className="text-xs text-smith-textMuted">{s.desc}</p></div></div><button className="px-3 py-1 text-xs rounded-xl bg-smith-accent/20 text-smith-accent hover:bg-smith-accent/30">{s.status==='connected'?'Disconnect':'Connect'}</button></div>))}
            </div></div>
          </Fragment>
        );
      case 'privacy':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Analytics</h3><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="database" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">Anonymous usage data</p><p className="text-xs text-smith-textMuted">Helps improve experience</p></div></div><input type="checkbox" checked className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="bug" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">Auto crash reports</p><p className="text-xs text-smith-textMuted">Includes stack traces</p></div></div><input type="checkbox" checked className="accent-smith-accent"/></label></div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Local Data</h3><div className="space-y-3"><button className="w-full px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl text-left hover:bg-smith-surface/80 transition-colors flex items-center justify-between"><div className="flex items-center gap-3"><DynamicIcon name="trash" className="w-5 h-5 text-smith-danger"/><div><p className="text-sm text-smith-text">Clear cache & temp files</p><p className="text-xs text-smith-textMuted">~ 24 MB</p></div></div><DynamicIcon name="chevronRight" className="w-4 h-4 text-smith-textMuted"/></button><button className="w-full px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl text-left hover:bg-smith-surface/80 transition-colors flex items-center justify-between"><div className="flex items-center gap-3"><DynamicIcon name="database" className="w-5 h-5 text-smith-info"/><div><p className="text-sm text-smith-text">Manage LocalStorage</p><p className="text-xs text-smith-textMuted">View & clear browser data</p></div></div><DynamicIcon name="chevronRight" className="w-4 h-4 text-smith-textMuted"/></button></div></div>
          </Fragment>
        );
      case 'advanced':
        return (
          <Fragment>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Developer Mode</h3><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="code" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">DevTools (F12)</p><p className="text-xs text-smith-textMuted">Console, Network, Elements</p></div></div><button className="px-3 py-1 text-xs bg-smith-accent/20 text-smith-accent rounded-xl hover:bg-smith-accent/30">Open</button></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="cpu" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">Performance Overlay</p><p className="text-xs text-smith-textMuted">FPS, Memory, CPU real-time</p></div></div><input type="checkbox" className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="bug" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">Debug Mode</p><p className="text-xs text-smith-textMuted">Verbose logging</p></div></div><input type="checkbox" className="accent-smith-accent"/></label></div></div>
            <div><h3 className="text-sm font-semibold text-smith-text mb-3">Experimental</h3><p className="text-xs text-smith-textMuted mb-3">Unstable features</p><div className="space-y-3"><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="cpu" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">WebGPU Acceleration</p><p className="text-xs text-smith-textMuted">GPU rendering (Chrome 113+)</p></div></div><input type="checkbox" className="accent-smith-accent"/></label><label className="flex items-center justify-between px-3 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl"><div className="flex items-center gap-3"><DynamicIcon name="box" className="w-5 h-5 text-smith-textMuted"/><div><p className="text-sm text-smith-text">WASM Modules</p><p className="text-xs text-smith-textMuted">Run Rust/Go via WebAssembly</p></div></div><input type="checkbox" className="accent-smith-accent"/></label></div></div>
            <div className="border-t border-smith-border/30 pt-6"><h3 className="text-sm font-semibold text-smith-text mb-3">Reset</h3><div className="flex gap-3"><button className="px-4 py-2 bg-smith-surface/50 border border-smith-border/50 rounded-xl text-sm text-smith-text hover:bg-smith-surface/80">Reset All Settings</button><button className="px-4 py-2 bg-smith-danger/20 border border-smith-danger/30 rounded-xl text-sm text-smith-danger hover:bg-smith-danger/30">Wipe Data & Restart</button></div></div>
          </Fragment>
        );
      case 'about':
        return (
          <Fragment>
            <div className="space-y-6"><div className="text-center"><div className="w-24 h-24 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#00ffcc 0%,#aa00ff 100%)'}}><span className="w-10 h-10 text-white">💻</span></div><h2 className="text-2xl font-bold gradient-text">SMITH Mobile OS</h2><p className="text-smith-textMuted">Version 1.0.0 • Build 2026-12-07</p><p className="text-xs text-smith-textMuted mt-2">React 18 • TypeScript • Vite • Tailwind • Framer Motion</p></div><div className="grid grid-cols-2 gap-3 text-center"><div className="p-4 glass-card rounded-xl"><p className="text-2xl font-bold text-smith-text tabular-nums">1.0.0</p><p className="text-xs text-smith-textMuted">Version</p></div><div className="p-4 glass-card rounded-xl"><p className="text-2xl font-bold text-smith-text tabular-nums">18.2.0</p><p className="text-xs text-smith-textMuted">React</p></div><div className="p-4 glass-card rounded-xl"><p className="text-2xl font-bold text-smith-text tabular-nums">5.0</p><p className="text-xs text-smith-textMuted">Vite</p></div><div className="p-4 glass-card rounded-xl"><p className="text-2xl font-bold text-smith-text tabular-nums">3.3</p><p className="text-xs text-smith-textMuted">Tailwind</p></div></div><div className="border-t border-smith-border/30 pt-4"><h3 className="text-sm font-semibold text-smith-text mb-3">Links</h3><div className="flex flex-wrap gap-2 justify-center">{['GitHub','Documentation','Discord','Twitter'].map(l=>(<a key={l} href="#" className="px-3 py-1.5 bg-smith-surface/50 border border-smith-border/50 rounded-xl text-xs text-smith-textMuted hover:text-smith-accent hover:border-smith-accent/50 transition-colors">{l}</a>))}</div></div><div className="border-t border-smith-border/30 pt-4"><h3 className="text-sm font-semibold text-smith-text mb-3">Licenses</h3><p className="text-xs text-smith-textMuted">MIT License • Built with open source</p></div></div>
          </Fragment>
        );
      default:
        return <Fragment />;
    }
  };

  return(
    <div className="flex flex-col h-full bg-smith-bg">
      <div className="flex items-center justify-between px-4 py-3 bg-smith-surface/50 border-b border-smith-border/50"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#6b7280 0%,#374151 100%)'}}><span className="w-5 h-5 text-white">⚙️</span></div><div><h2 className="font-semibold text-smith-text">Settings</h2><p className="text-xs text-smith-textMuted">Customize SMITH Mobile</p></div></div></div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-52 flex-shrink-0 border-r border-smith-border/30 bg-smith-surface/30 overflow-y-auto">
          <nav className="p-3 space-y-1" role="tablist">{CATEGORIES.map(c=>(<button key={c.id} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',cat===c.id?'bg-smith-accent/20 text-smith-accent':'text-smith-textMuted hover:bg-smith-surface/50 hover:text-smith-text')} onClick={()=>setCat(c.id)} role="tab" aria-selected={cat===c.id}><span className="w-5 h-5 flex-shrink-0">{c.icon === 'home' ? '🏠' : c.icon === 'monitor' ? '🖥️' : c.icon === 'settings' ? '⚙️' : c.icon === 'brain' ? '🧠' : c.icon === 'shield' ? '🛡️' : c.icon === 'code' ? '💻' : c.icon === 'info' ? 'ℹ️' : '📱'}</span><span>{c.label}</span></button>))}</nav>
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-smith-border/30 bg-smith-surface/30"><p className="text-xs text-smith-textMuted text-center">SMITH Mobile OS v1.0</p><p className="text-xs text-smith-textMuted text-center mt-1">Build 2026-12-07</p></div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} key={cat} className="max-w-xl mx-auto space-y-6">
            {renderCategory()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}