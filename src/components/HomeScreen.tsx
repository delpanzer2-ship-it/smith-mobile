'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from './Icons';
import { ParticleBackground } from './ParticleBackground';
import type { App } from '@/lib/types';

const APPS: App[] = [
  {id: 'terminal', name: 'Terminal', nameTh: 'เทอร์มินอล', icon: 'terminal', component: () => null, category: 'system', description: 'Command line interface', color: '#00ffcc', gradient: 'linear-gradient(135deg, #00ffcc 0%, #0099ff 100%)'},
  {id: 'ai-chat', name: 'AI Chat', nameTh: 'แชท AI', icon: 'bot', component: () => null, category: 'ai', description: 'Chat with SMITH AI', color: '#aa00ff', gradient: 'linear-gradient(135deg, #aa00ff 0%, #00ffcc 100%)'},
  {id: 'files', name: 'Files', nameTh: 'ไฟล์', icon: 'folder', component: () => null, category: 'tools', description: 'File manager', color: '#0099ff', gradient: 'linear-gradient(135deg, #0099ff 0%, #aa00ff 100%)'},
  {id: 'monitor', name: 'Monitor', nameTh: 'มอนิเตอร์', icon: 'activity', component: () => null, category: 'tools', description: 'System monitoring', color: '#ffcc00', gradient: 'linear-gradient(135deg, #ffcc00 0%, #ff6600 100%)'},
  {id: 'editor', name: 'Code Editor', nameTh: 'แก้โค้ด', icon: 'code', component: () => null, category: 'dev', description: 'Code editor with syntax highlight', color: '#ff3366', gradient: 'linear-gradient(135deg, #ff3366 0%, #aa00ff 100%)'},
  {id: 'settings', name: 'Settings', nameTh: 'ตั้งค่า', icon: 'settings', component: () => null, category: 'system', description: 'App settings', color: '#6b7280', gradient: 'linear-gradient(135deg, #6b7280 0%, #374151 100%)'},
  {id: 'browser', name: 'Browser', nameTh: 'เบราว์เซอร์', icon: 'globe', component: () => null, category: 'tools', description: 'Web browser', color: '#00ffea', gradient: 'linear-gradient(135deg, #00ffea 0%, #0099ff 100%)'},
  {id: 'camera', name: 'Camera', nameTh: 'กล้อง', icon: 'camera', component: () => null, category: 'media', description: 'Camera & scanner', color: '#ff6600', gradient: 'linear-gradient(135deg, #ff6600 0%, #ff3366 100%)'},
  {id: 'music', name: 'Music', nameTh: 'เพลง', icon: 'music', component: () => null, category: 'media', description: 'Music player', color: '#00ff88', gradient: 'linear-gradient(135deg, #00ff88 0%, #00ffcc 100%)'},
  {id: 'notes', name: 'Notes', nameTh: 'บันทึก', icon: 'fileText', component: () => null, category: 'tools', description: 'Quick notes', color: '#ffcc00', gradient: 'linear-gradient(135deg, #ffcc00 0%, #ffff00 100%)'},
  {id: 'calc', name: 'Calculator', nameTh: 'เครื่องคิดเลข', icon: 'calculator', component: () => null, category: 'tools', description: 'Scientific calculator', color: '#8844ff', gradient: 'linear-gradient(135deg, #8844ff 0%, #aa00ff 100%)'},
  {id: 'ssh', name: 'SSH Client', nameTh: 'SSH ไคลเอนต์', icon: 'server', component: () => null, category: 'dev', description: 'Remote terminal', color: '#00ccff', gradient: 'linear-gradient(135deg, #00ccff 0%, #0066ff 100%)'},
];

const CATEGORIES = [
  {id: 'all', label: 'ทั้งหมด', icon: 'grid'},
  {id: 'system', label: 'ระบบ', icon: 'cpu'},
  {id: 'ai', label: 'AI', icon: 'brain'},
  {id: 'tools', label: 'เครื่องมือ', icon: 'wrench'},
  {id: 'dev', label: 'พัฒนา', icon: 'code'},
  {id: 'media', label: 'สื่อ', icon: 'music'},
];

const ICON_EMOJIS: Record<string, string> = {
  'grid': '📱', 'cpu': '⚙️', 'brain': '🧠', 'wrench': '🔧', 'code': '💻', 'music': '🎵',
  'terminal': '💻', 'bot': '🤖', 'folder': '📁', 'activity': '📊',
  'settings': '⚙️', 'globe': '🌐', 'camera': '📷', 'fileText': '📝',
  'calculator': '🔢', 'server': '🔗',
};

export function HomeScreen({
  onAppLaunch,
  onSearch,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  notifications,
  onNotificationClick,
  user,
}: {
  onAppLaunch: (app: App) => void;
  onSearch: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  notifications: Array<{ id: string; title: string; message: string; read: boolean }>;
  onNotificationClick: (id: string) => void;
  user: { name: string; avatar?: string };
}) {
  const [hoveredApp, setHoveredApp] = useState<string | null>(null);
  const [showCategorySheet, setShowCategorySheet] = useState(false);

  const filteredApps = APPS.filter(app => {
    const matchesSearch = app.nameTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         app.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const appGradient = (app: App) => ({ background: app.gradient });
  const appBg = (app: App) => ({ background: `linear-gradient(135deg, ${app.color}15 0%, ${app.color}05 100%)`, borderColor: app.color + '40' });
  const appGlow = (app: App) => ({ boxShadow: `0 0 30px ${app.color}80, 0 0 60px ${app.color}40`, borderRadius: '16px' });
  const catBg = (cat: typeof CATEGORIES[0], active: boolean) => ({ background: active ? 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' : 'rgba(30,30,46,0.5)' });
  const catColor = (active: boolean) => active ? '#030307' : '#f0f4f8';
  const catBorder = (active: boolean) => active ? 'border-glow border border-smith-accent/30' : '';

  return (
    <div className="fixed inset-0 bg-smith-bg overflow-y-auto safe-top safe-bottom">
      <ParticleBackground 
        particleCount={40} 
        connectionDistance={100}
        accentColor="#00ffcc"
        secondaryColor="#0099ff"
        tertiaryColor="#aa00ff"
      />
      <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 bg-mesh-gradient pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 min-h-screen pb-24 px-4">
        <header className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' }}
            >
              <span className="w-5 h-5 text-smith-bg">T</span>
            </motion.div>
            <div>
              <h1 className="font-display font-bold text-lg tracking-tight gradient-text">SMITH</h1>
              <p className="text-xs text-smith-textMuted">Mobile Web OS</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onSearch}
              className="relative p-2 rounded-xl glass hover:border-glow-hover transition-all"
              aria-label="แจ้งเตือน"
            >
              <span className="w-5 h-5 text-smith-text">🔔</span>
              {unreadCount > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{ background: '#ff3366', color: '#030307' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </motion.span>
              )}
            </button>
            
            <button
              onClick={onSearch}
              className="p-2 rounded-xl glass hover:border-glow-hover transition-all"
              aria-label="ค้นหา"
            >
              <span className="w-5 h-5 text-smith-text">🔍</span>
            </button>
            
            <button className="p-1 rounded-xl glass hover:border-glow-hover transition-all">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' }}>
                <span className="w-4 h-4 text-smith-bg">U</span>
              </div>
            </button>
          </div>
        </header>

        <div className="mb-4">
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4" role="tablist">
            {CATEGORIES.map(cat => (
              <motion.button
                key={cat.id}
                role="tab"
                aria-selected={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all',
                  selectedCategory === cat.id
                    ? 'bg-smith-accent/20 text-smith-accent border border-smith-accent/30'
                    : 'text-smith-textMuted hover:text-smith-text hover:bg-smith-surfaceHover/50'
                )}
                whileTap={{ scale: 0.95 }}
              >
                <span className="w-4 h-4">{ICON_EMOJIS[cat.icon] || '📱'}</span>
                <span>{cat.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {searchQuery && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-smith-textMuted">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาแอปพลิเคชัน..."
                  className="w-full pl-10 pr-4 py-3 bg-smith-surface/50 border border-smith-border rounded-xl text-smith-text placeholder-smith-textMuted focus:outline-none focus:border-smith-accent focus:ring-1 focus:ring-smith-accent transition-all"
                  autoFocus
                />
                {searchQuery && (
                  <motion.button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-smith-textMuted hover:text-smith-text transition-colors"
                  >
                    <span className="w-5 h-5">✕</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-3">
          {filteredApps.length === 0 ? (
            <div className="col-span-3 flex flex-col items-center justify-center py-16 text-smith-textMuted">
              <span className="w-12 h-12 mb-4 opacity-50">🔍</span>
              <p className="text-sm">ไม่พบแอปที่ตรงกับการค้นหา</p>
              <p className="text-xs mt-1">ลองเปลี่ยนคำค้นหาหรือหมวดหมู่</p>
            </div>
          ) : (
            filteredApps.map((app, index) => (
              <motion.button
                key={app.id}
                onClick={() => onAppLaunch(app)}
                onMouseEnter={() => setHoveredApp(app.id)}
                onMouseLeave={() => setHoveredApp(null)}
                whileTap={{ scale: 0.92 }}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: index * 0.03, type: 'spring', stiffness: 200, damping: 20 }}
                className={cn(
                  'relative flex flex-col items-center gap-2 p-4 rounded-2xl glass-card',
                  'transition-all duration-200',
                  'hover:border-glow-hover hover:shadow-glow',
                  hoveredApp === app.id && 'border-glow shadow-glow scale-[1.02] z-10'
                )}
                style={appBg(app)}
              >
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center mb-2 transition-transform',
                  'group-hover:scale-110'
                )} style={appGradient(app)}>
                  <span className="w-7 h-7 text-white">{ICON_EMOJIS[app.icon] || '📱'}</span>
                </div>
                <span className="text-sm font-medium text-smith-text text-center truncate w-full">{app.nameTh}</span>
                <span className="text-xs text-smith-textMuted text-center truncate w-full">{app.description}</span>
                
                <AnimatePresence>
                  {hoveredApp === app.id && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute inset-0 rounded-2xl pointer-events-none"
                      style={appGlow(app)}
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            )))}
        </div>

        <div className="h-20" />
      </div>

      <AnimatePresence>
        {showCategorySheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            onClick={() => setShowCategorySheet(false)}
          >
            <div className="absolute bottom-0 left-0 right-0 glass-strong rounded-t-2xl p-4" style={{ maxHeight: '60vh' }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-smith-text">หมวดหมู่แอป</h3>
                <button onClick={() => setShowCategorySheet(false)} className="p-2 rounded-xl glass hover:border-glow-hover">
                  <span className="w-5 h-5">✕</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                {CATEGORIES.map(cat => (
                  <motion.button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.id); setShowCategorySheet(false); }}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl glass-card transition-all',
                      selectedCategory === cat.id && 'border-glow'
                    )}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center',
                      selectedCategory === cat.id ? 'border-glow' : ''
                    )} style={catBg(cat, selectedCategory === cat.id)}>
                      <span className="w-6 h-6" style={{ color: catColor(selectedCategory === cat.id) }}>{ICON_EMOJIS[cat.icon] || '📱'}</span>
                    </div>
                    <span className={cn('text-sm font-medium', selectedCategory === cat.id ? 'text-smith-accent' : 'text-smith-text')}>{cat.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}