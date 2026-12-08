'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '../components/Icons';
import { hapticFeedback } from '@/lib/utils';

interface FilesAppProps { onClose: () => void; onMinimize: () => void; }

type FileNode = {id:string; name:string; path:string; type:'file'|'directory'; size?:number; modified:Date; children?:FileNode[]; expanded?:boolean; };

const MOCK_FS: FileNode = {id:'root',name:'DEL',path:'/home/DEL',type:'directory',modified:new Date(),expanded:true,children:[
  {id:'desktop',name:'Desktop',path:'/home/DEL/Desktop',type:'directory',modified:new Date(),children:[
    {id:'readme',name:'README.md',path:'/home/DEL/Desktop/README.md',type:'file',size:2048,modified:new Date()},
    {id:'todo',name:'TODO.txt',path:'/home/DEL/Desktop/TODO.txt',type:'file',size:512,modified:new Date()},
  ]},
  {id:'docs',name:'Documents',path:'/home/DEL/Documents',type:'directory',modified:new Date(),children:[
    {id:'proj',name:'Project.pdf',path:'/home/DEL/Documents/Project.pdf',type:'file',size:1024000,modified:new Date()},
    {id:'notes',name:'Notes.md',path:'/home/DEL/Documents/Notes.md',type:'file',size:4096,modified:new Date()},
  ]},
  {id:'dl',name:'Downloads',path:'/home/DEL/Downloads',type:'directory',modified:new Date(),children:[
    {id:'zip',name:'archive.zip',path:'/home/DEL/Downloads/archive.zip',type:'file',size:50000000,modified:new Date()},
    {id:'sh',name:'install.sh',path:'/home/DEL/Downloads/install.sh',type:'file',size:20480,modified:new Date()},
  ]},
  {id:'smith',name:'smith_core',path:'/home/DEL/smith_core',type:'directory',modified:new Date(),expanded:true,children:[
    {id:'main',name:'main.py',path:'/home/DEL/smith_core/main.py',type:'file',size:15360,modified:new Date()},
    {id:'cfg',name:'config.yaml',path:'/home/DEL/smith_core/config.yaml',type:'file',size:2048,modified:new Date()},
    {id:'core',name:'core',path:'/home/DEL/smith_core/core',type:'directory',modified:new Date(),children:[
      {id:'orch',name:'orchestrator.py',path:'/home/DEL/smith_core/core/orchestrator.py',type:'file',size:38912,modified:new Date()},
      {id:'mem',name:'memory.py',path:'/home/DEL/smith_core/core/memory.py',type:'file',size:8192,modified:new Date()},
      {id:'db',name:'db.py',path:'/home/DEL/smith_core/core/db.py',type:'file',size:12288,modified:new Date()},
    ]},
  ]},
]};

const fmtSize = (b:number)=>b<1024?`${b}B`:b<1024*1024?`${(b/1024).toFixed(1)}KB`:b<1024*1024*1024?`${(b/1024/1024).toFixed(1)}MB`:`${(b/1024/1024/1024).toFixed(1)}GB`;
const getIcon = (n:string,t:'file'|'directory')=>{if(t==='directory')return'folder';const e=n.split('.').pop()?.toLowerCase();switch(e){case'py':case'js':case'ts':case'jsx':case'tsx':return'fileCode';case'json':return'fileJson';case'md':case'txt':return'fileText';case'pdf':return'filePdf';case'zip':case'tar':case'gz':return'fileArchive';case'png':case'jpg':case'jpeg':case'gif':case'webp':return'fileImage';case'mp4':case'webm':return'fileVideo';case'mp3':case'wav':return'fileAudio';case'csv':return'fileCsv';case'sh':case'bash':return'terminal';default:return'fileText';}};

export function FilesApp({onClose,onMinimize}:FilesAppProps){
  const [path,setPath]=useState('/home/DEL');
  const [view,setView]=useState<'grid'|'list'>('grid');
  const [sel,setSel]=useState<string[]>([]);
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState<'name'|'type'|'size'|'date'>('name');
  const [asc,setAsc]=useState(true);
  const [showHidden,setShowHidden]=useState(false);
  const [ctx,setCtx]=useState<{x:number;y:number;file?:FileNode} | null>(null);

  const getDir=(p:string):FileNode|null=>{const ps=p.split('/').filter(Boolean);let c:FileNode|null=MOCK_FS;for(const s of ps){if(!c?.children)return null;c=c.children.find(x=>x.name===s)||null;}return c;};
  const cur=getDir(path);
  const crumbs=path.split('/').filter(Boolean).map((s,i)=>({name:s,path:'/'+path.split('/').filter(Boolean).slice(0,i+1).join('/')}));
  const files=cur?.children?.filter(f=>showHidden||!f.name.startsWith('.'))||[];
  const sorted=[...files].sort((a,b)=>{if(a.type!==b.type)return a.type==='directory'?-1:1;let c=0;switch(sort){case'name':c=a.name.localeCompare(b.name);break;case'type':c=(a.type==='directory'?0:1)-(b.type==='directory'?0:1)||a.name.localeCompare(b.name);break;case'size':c=(a.size||0)-(b.size||0);break;case'date':c=a.modified.getTime()-b.modified.getTime();break;}return asc?c:-c;});
  const filtered=search?sorted.filter(f=>f.name.toLowerCase().includes(search.toLowerCase())):sorted;

  const nav=(p:string)=>setPath(p);
  const up=()=>{const ps=path.split('/').filter(Boolean);if(ps.length>1)nav('/'+ps.slice(0,-1).join('/'));else nav('/home/DEL');};
  const click=(f:FileNode,e:React.MouseEvent)=>{if(e.ctrlKey||e.metaKey)setSel(p=>p.includes(f.id)?p.filter(x=>x!==f.id):[...p,f.id]);else if(e.shiftKey&&sel.length)setSel(p=>[...p,f.id]);else setSel([f.id]);if(f.type==='directory'&&!e.ctrlKey&&!e.metaKey)nav(f.path);};
  const dbl=(f:FileNode)=>{if(f.type==='directory')nav(f.path);};
  const ctxMenu=(e:React.MouseEvent,f?:FileNode)=>{e.preventDefault();setCtx({x:e.clientX,y:e.clientY,file:f});};
  useEffect(()=>{const c=()=>setCtx(null);if(ctx)document.addEventListener('mousedown',c);return()=>document.removeEventListener('mousedown',c);},[ctx]);

  const renderGridItem = (f: FileNode, i: number) => {
    return (
      <motion.div
        key={f.id}
        initial={{opacity:0,scale:0.9}}
        animate={{opacity:1,scale:1}}
        transition={{delay:i*0.02}}
        className={cn('group cursor-pointer transition-all','flex flex-col items-center p-3 rounded-2xl','hover:bg-smith-surface/50',sel.includes(f.id)&&'bg-smith-accent/10 border border-smith-accent/30')}
        onClick={e=>click(f,e)}
        onDoubleClick={()=>dbl(f)}
        onContextMenu={e=>ctxMenu(e,f)}
        role="listitem"
        aria-selected={sel.includes(f.id)}
      >
        <div className={cn('w-16 h-16 rounded-xl flex items-center justify-center mb-2 transition-transform','group-hover:scale-110',f.type==='directory'?'bg-amber-400/20':'bg-blue-400/20')}>
          <DynamicIcon name={getIcon(f.name,f.type)} className={cn('w-8 h-8',f.type==='directory'?'text-amber-400':'text-blue-400')}/>
        </div>
        <span className="text-sm text-center truncate w-full px-1 text-smith-text">{f.name}</span>
        <span className="text-xs text-smith-textMuted truncate w-full px-1">{f.type==='file'&&f.size?fmtSize(f.size):f.type==='directory'?'Folder':''}</span>
      </motion.div>
    );
  };

  const renderListItem = (f: FileNode, i: number) => {
    return (
      <motion.div
        key={f.id}
        initial={{opacity:0,scale:0.9}}
        animate={{opacity:1,scale:1}}
        transition={{delay:i*0.02}}
        className={cn('group cursor-pointer transition-all','flex items-center gap-3 px-3 py-2 rounded-xl','hover:bg-smith-surface/50',sel.includes(f.id)&&'bg-smith-accent/10 border border-smith-accent/30')}
        onClick={e=>click(f,e)}
        onDoubleClick={()=>dbl(f)}
        onContextMenu={e=>ctxMenu(e,f)}
        role="listitem"
        aria-selected={sel.includes(f.id)}
      >
        <div className="w-36 flex items-center gap-3 min-w-0"><DynamicIcon name={getIcon(f.name,f.type)} className={cn('w-6 h-6 flex-shrink-0',f.type==='directory'?'text-amber-400':'text-blue-400')}/><span className="text-sm truncate text-smith-text">{f.name}</span></div>
        <div className="flex-1 min-w-0 truncate text-sm text-smith-textMuted capitalize">{f.type==='directory'?'Folder':f.name.split('.').pop()?.toUpperCase()+' File'}</div>
        <div className="w-20 text-right text-sm text-smith-textMuted font-mono tabular-nums pr-2">{f.type==='file'&&f.size?fmtSize(f.size):'—'}</div>
        <div className="w-28 text-right text-sm text-smith-textMuted pr-2">{f.modified.toLocaleDateString('th-TH',{day:'2-digit',month:'2-digit',year:'numeric'})}</div>
      </motion.div>
    );
  };

  const renderContextMenu = () => {
    if (!ctx) return null;

    return (
      <AnimatePresence>
        <motion.div
          initial={{opacity:0,scale:0.95,y:4}}
          animate={{opacity:1,scale:1,y:0}}
          exit={{opacity:0,scale:0.95,y:4}}
          className="fixed z-50 glass-strong border border-smith-border/50 rounded-xl shadow-xl py-1 min-w-[180px]"
          style={{left:ctx.x,top:ctx.y,transformOrigin:'top left'}}
          role="menu"
        >
          <div>
            {ctx.file ? (
              <div>
                <div className="px-3 py-1.5 text-xs text-smith-textMuted border-b border-smith-border/50 flex items-center gap-2">
                  <DynamicIcon name={getIcon(ctx.file!.name,ctx.file!.type)} className="w-4 h-4"/>
                  <span className="truncate">{ctx.file!.name}</span>
                </div>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" role="menuitem"><DynamicIcon name="maximize" className="w-4 h-4"/> เปิด</button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" role="menuitem"><DynamicIcon name="edit" className="w-4 h-4"/> แก้ไข</button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" role="menuitem"><DynamicIcon name="copy" className="w-4 h-4"/> คัดลอก</button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" role="menuitem"><DynamicIcon name="cut" className="w-4 h-4"/> ย้าย</button>
                <div className="border-t border-smith-border/50 my-1"/>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-danger hover:bg-smith-danger/10" onClick={()=>{setSel(p=>p.filter(x=>x!==ctx.file!.id));setCtx(null);}} role="menuitem"><DynamicIcon name="trash" className="w-4 h-4"/> ลบ</button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-textMuted hover:bg-smith-surface/50" role="menuitem"><DynamicIcon name="info" className="w-4 h-4"/> Properties</button>
              </div>
            ) : (
              <div>
                <div className="px-3 py-1.5 text-xs text-smith-textMuted border-b border-smith-border/50">Folder</div>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" onClick={()=>{const n=prompt('Folder name:');if(n){console.log('mkdir',path+'/'+n);setCtx(null);}}} role="menuitem"><DynamicIcon name="folderPlus" className="w-4 h-4"/> New Folder</button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" onClick={()=>{const n=prompt('File name:');if(n){console.log('touch',path+'/'+n);setCtx(null);}}} role="menuitem"><DynamicIcon name="fileText" className="w-4 h-4"/> New File</button>
                <div className="border-t border-smith-border/50 my-1"/>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-smith-text hover:bg-smith-surface/50" onClick={()=>setCtx(null)} role="menuitem"><DynamicIcon name="refresh" className="w-4 h-4"/> Refresh</button>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className="flex flex-col h-full bg-smith-bg">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-3 border-b border-smith-border glass">
        <button onClick={up} className="p-2 rounded-xl glass hover:border-glow-hover" aria-label="ย้อนกลับ">
          <DynamicIcon name="chevronLeft" className="w-5 h-5 text-smith-text" />
        </button>
        <div className="flex-1 flex items-center gap-1 overflow-x-auto pb-1">
          {crumbs.map((crumb, i) => (
            <button
              key={crumb.path}
              onClick={() => nav(crumb.path)}
              className="px-2 py-1 rounded-lg text-sm text-smith-textMuted hover:text-smith-text hover:bg-smith-surface/50 whitespace-nowrap"
            >
              {crumb.name}
            </button>
          ))}
          <span className="px-2 py-1 rounded-lg text-sm text-smith-text font-medium">DEL</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setView(v => v === 'grid' ? 'list' : 'grid')} className="p-2 rounded-xl glass hover:border-glow-hover" aria-label={view === 'grid' ? 'List view' : 'Grid view'}>
            <DynamicIcon name={view === 'grid' ? 'list' : 'grid'} className="w-5 h-5 text-smith-text" />
          </button>
          <div className="relative">
            <DynamicIcon name="search" className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-smith-textMuted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ค้นหา..."
              className="pl-8 pr-2 py-1.5 bg-smith-surface border border-smith-border rounded-xl text-sm text-smith-text placeholder-smith-textMuted focus:outline-none focus:border-smith-accent w-40"
            />
          </div>
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-auto p-3" onContextMenu={e => ctxMenu(e)}>
        {view === 'grid' ? (
          <div className="grid grid-cols-3 gap-2" role="list" aria-label="Files">
            {filtered.map((f, i) => renderGridItem(f, i))}
          </div>
        ) : (
          <div className="space-y-1" role="list" aria-label="Files">
            {filtered.map((f, i) => renderListItem(f, i))}
          </div>
        )}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-smith-textMuted">
            <DynamicIcon name="folderOpen" className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">โฟลเดอร์ว่างเปล่า</p>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-smith-border glass text-xs text-smith-textMuted">
        <span>{filtered.length} รายการ</span>
        <span>{sel.length} เลือกแล้ว</span>
      </div>

      {renderContextMenu()}
    </div>
  );
}