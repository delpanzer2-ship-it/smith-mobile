'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from './components/Icons';
import { ParticleBackground } from './components/ParticleBackground';
import { HomeScreen } from './components/HomeScreen';
import { BottomNav } from './components/BottomNav';
import { TerminalApp } from './apps/TerminalApp';
import { ChatApp } from './apps/ChatApp';
import { FilesApp } from './apps/FilesApp';
import { MonitorApp } from './apps/MonitorApp';
import { EditorApp } from './apps/EditorApp';
import { SettingsApp } from './apps/SettingsApp';
import type { App, AppProps, ChatMessage, Notification } from '@/lib/types';

const APPS: Record<string, React.ComponentType<AppProps>> = {
  terminal: TerminalApp,
  chat: ChatApp,
  files: FilesApp,
  monitor: MonitorApp,
  editor: EditorApp,
  settings: SettingsApp,
};

const ALL_APPS: App[] = [
  { id: 'terminal', name: 'Terminal', nameTh: 'เทอร์มินอล', icon: 'terminal', component: TerminalApp, category: 'system', description: 'Command line interface', color: '#00ffcc', gradient: 'linear-gradient(135deg, #00ffcc 0%, #0099ff 100%)' },
  { id: 'chat', name: 'AI Chat', nameTh: 'แชท AI', icon: 'bot', component: ChatApp, category: 'ai', description: 'Chat with SMITH AI', color: '#aa00ff', gradient: 'linear-gradient(135deg, #aa00ff 0%, #00ffcc 100%)' },
  { id: 'files', name: 'Files', nameTh: 'ไฟล์', icon: 'folder', component: FilesApp, category: 'tools', description: 'File manager', color: '#0099ff', gradient: 'linear-gradient(135deg, #0099ff 0%, #aa00ff 100%)' },
  { id: 'monitor', name: 'Monitor', nameTh: 'มอนิเตอร์', icon: 'activity', component: MonitorApp, category: 'tools', description: 'System monitoring', color: '#ffcc00', gradient: 'linear-gradient(135deg, #ffcc00 0%, #ff6600 100%)' },
  { id: 'editor', name: 'Code Editor', nameTh: 'แก้โค้ด', icon: 'code', component: EditorApp, category: 'dev', description: 'Code editor with syntax highlight', color: '#ff3366', gradient: 'linear-gradient(135deg, #ff3366 0%, #aa00ff 100%)' },
  { id: 'settings', name: 'Settings', nameTh: 'ตั้งค่า', icon: 'settings', component: SettingsApp, category: 'system', description: 'App settings', color: '#6b7280', gradient: 'linear-gradient(135deg, #6b7280 0%, #374151 100%)' },
  { id: 'browser', name: 'Browser', nameTh: 'เบราว์เซอร์', icon: 'globe', component: () => null, category: 'tools', description: 'Web browser', color: '#00ffea', gradient: 'linear-gradient(135deg, #00ffea 0%, #0099ff 100%)' },
  { id: 'camera', name: 'Camera', nameTh: 'กล้อง', icon: 'camera', component: () => null, category: 'media', description: 'Camera & scanner', color: '#ff6600', gradient: 'linear-gradient(135deg, #ff6600 0%, #ff3366 100%)' },
  { id: 'music', name: 'Music', nameTh: 'เพลง', icon: 'music', component: () => null, category: 'media', description: 'Music player', color: '#00ff88', gradient: 'linear-gradient(135deg, #00ff88 0%, #00ffcc 100%)' },
  { id: 'notes', name: 'Notes', nameTh: 'บันทึก', icon: 'fileText', component: () => null, category: 'tools', description: 'Quick notes', color: '#ffcc00', gradient: 'linear-gradient(135deg, #ffcc00 0%, #ffff00 100%)' },
  { id: 'calc', name: 'Calculator', nameTh: 'เครื่องคิดเลข', icon: 'calculator', component: () => null, category: 'tools', description: 'Scientific calculator', color: '#8844ff', gradient: 'linear-gradient(135deg, #8844ff 0%, #aa00ff 100%)' },
  { id: 'ssh', name: 'SSH Client', nameTh: 'SSH ไคลเอนต์', icon: 'server', component: () => null, category: 'dev', description: 'Remote terminal', color: '#00ccff', gradient: 'linear-gradient(135deg, #00ccff 0%, #0066ff 100%)' },
];

const APP_META = {
  terminal: { name: 'Terminal', nameTh: 'เทอร์มินอล', icon: 'terminal', color: '#00ffcc' },
  chat: { name: 'AI Chat', nameTh: 'แชท AI', icon: 'bot', color: '#aa00ff' },
  files: { name: 'Files', nameTh: 'ไฟล์', icon: 'folder', color: '#0099ff' },
  monitor: { name: 'Monitor', nameTh: 'มอนิเตอร์', icon: 'activity', color: '#ffcc00' },
  editor: { name: 'Code Editor', nameTh: 'แก้โค้ด', icon: 'code', color: '#ff3366' },
  settings: { name: 'Settings', nameTh: 'ตั้งค่า', icon: 'settings', color: '#6b7280' },
};

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'terminal' | 'chat' | 'files' | 'monitor' | 'editor' | 'settings'>('home');
  const [openApps, setOpenApps] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showSearch, setShowSearch] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: 'SMITH OS', message: 'ระบบพร้อมใช้งาน', timestamp: new Date(), read: false, type: 'info' },
    { id: '2', title: 'Terminal', message: 'เซสชันใหม่พร้อมใช้งาน', timestamp: new Date(Date.now() - 60000), read: false, type: 'success' },
    { id: '3', title: 'AI Chat', message: 'โมเดล Nemotron 3 Ultra โหลดแล้ว', timestamp: new Date(Date.now() - 120000), read: true, type: 'info' },
  ]);
  const [user] = useState({ name: 'DEL', avatar: undefined });
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [particlesEnabled, setParticlesEnabled] = useState(true);

  // Persist settings
  useEffect(() => {
    const saved = localStorage.getItem('smith-mobile-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHapticsEnabled(parsed.haptics ?? true);
        setAnimationsEnabled(parsed.animations ?? true);
        setParticlesEnabled(parsed.particles ?? true);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('smith-mobile-settings', JSON.stringify({
      haptics: hapticsEnabled,
      animations: animationsEnabled,
      particles: particlesEnabled,
    }));
  }, [hapticsEnabled, animationsEnabled, particlesEnabled]);

  const launchApp = useCallback((app: App) => {
    const appId = app.id;
    setOpenApps(prev => {
      if (prev.includes(appId)) return prev;
      return [...prev, appId];
    });
    setActiveTab(appId as typeof activeTab);
  }, []);

  const closeApp = useCallback((appId: string) => {
    setOpenApps(prev => prev.filter(id => id !== appId));
    if (activeTab === appId) {
      setActiveTab('home');
    }
  }, [activeTab]);

  const minimizeApp = useCallback((appId: string) => {
    setActiveTab('home');
  }, []);

  const handleQuickAction = useCallback((action: string) => {
    const actionMap: Record<string, string> = {
      terminal: 'terminal',
      chat: 'chat',
      file: 'files',
      scan: 'camera',
      ssh: 'terminal',
    };
    const appId = actionMap[action];
    if (appId) {
      const app = ALL_APPS.find(a => a.id === appId);
      if (app) launchApp(app);
    }
  }, [launchApp]);

  const handleNotificationClick = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Handle back gesture / hardware back button
  useEffect(() => {
    const handlePopState = () => {
      if (activeTab !== 'home') {
        setActiveTab('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    history.pushState(null, '', '#home');
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeTab]);

  // Current app component
  const CurrentApp = openApps.length > 0 && APPS[openApps[openApps.length - 1]];

  return (
    <div className="fixed inset-0 bg-smith-bg overflow-hidden">
      {/* Global Particle Background */}
      {particlesEnabled && (
        <ParticleBackground 
          particleCount={30} 
          connectionDistance={80}
          accentColor="#00ffcc"
          secondaryColor="#0099ff"
          tertiaryColor="#aa00ff"
        />
      )}
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-grid opacity-10 pointer-events-none" aria-hidden="true" />
      
      {/* Mesh Gradient */}
      <div className="absolute inset-0 bg-mesh-gradient pointer-events-none" aria-hidden="true" />

      {/* Home Screen */}
      <AnimatePresence mode="wait">
        {activeTab === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <HomeScreen
              onAppLaunch={launchApp}
              onSearch={() => setShowSearch(true)}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              notifications={notifications}
              onNotificationClick={handleNotificationClick}
              user={user}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* App Screens */}
      <AnimatePresence mode="wait">
        {openApps.map((appId, index) => {
          const AppComponent = APPS[appId];
          const meta = APP_META[appId as keyof typeof APP_META];
          if (!AppComponent) return null;

          return (
            <motion.div
              key={appId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.25, delay: 0.05 }}
              className="fixed inset-0 z-50 flex flex-col"
            >
              {/* App Header */}
              <motion.header
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center justify-between h-16 px-4 glass-strong border-b"
                style={{ borderColor: meta?.color + '40', background: `linear-gradient(135deg, ${meta?.color}10 0%, transparent 100%)` }}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => minimizeApp(appId)}
                    className="p-2 rounded-xl glass hover:border-glow-hover transition-all"
                    aria-label="ย่อแอป"
                  >
                    <DynamicIcon name="chevronDown" className="w-5 h-5 text-smith-text" />
                  </button>
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: meta?.color ? `linear-gradient(135deg, ${meta.color} 0%, ${meta.color}dd 100%)` : 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' }}>
                      <DynamicIcon name={meta?.icon || 'terminal'} className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-smith-text">{meta?.nameTh || 'App'}</h2>
                      <p className="text-xs text-smith-textMuted">Active</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <button className="p-2 rounded-xl glass hover:border-glow-hover transition-all" aria-label="เมนูเพิ่มเติม">
                    <DynamicIcon name="moreVertical" className="w-5 h-5 text-smith-text" />
                  </button>
                  <button 
                    onClick={() => closeApp(appId)}
                    className="p-2 rounded-xl glass hover:border-glow-hover hover:bg-smith-danger/20 hover:text-smith-danger transition-all"
                    aria-label="ปิดแอป"
                  >
                    <DynamicIcon name="x" className="w-5 h-5 text-smith-text" />
                  </button>
                </div>
              </motion.header>

              {/* App Content */}
              <div className="flex-1 overflow-hidden">
                <AppComponent 
                  onClose={() => closeApp(appId)}
                  onMinimize={() => minimizeApp(appId)}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab: string) => setActiveTab(tab as typeof activeTab)}
        notifications={unreadNotifications}
        onQuickAction={handleQuickAction}
      />

      {/* Search Overlay */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 glass-strong flex flex-col"
            style={{ background: 'rgba(3, 3, 7, 0.95)' }}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="p-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <button onClick={() => setShowSearch(false)} className="p-2 rounded-xl glass hover:border-glow-hover">
                  <DynamicIcon name="chevronDown" className="w-6 h-6 text-smith-text" />
                </button>
                <div className="relative flex-1">
                  <DynamicIcon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-smith-textMuted" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="ค้นหาแอป คำสั่ง ไฟล์..."
                    className="w-full pl-12 pr-4 py-4 bg-smith-surface border border-smith-border rounded-xl text-lg text-smith-text placeholder-smith-textMuted focus:outline-none focus:border-smith-accent"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Escape') setShowSearch(false); }}
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto px-4 pb-20">
                {/* Recent Apps */}
                <div className="mb-6">
                  <h3 className="text-xs font-semibold text-smith-textMuted uppercase tracking-wider mb-3">แอปที่เปิดล่าสุด</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {ALL_APPS.filter(a => ['terminal', 'chat', 'files', 'monitor', 'editor', 'settings'].includes(a.id)).map(app => (
                        <button
                          key={app.id}
                          onClick={() => { launchApp(app); setShowSearch(false); }}
                          className="flex flex-col items-center gap-2 p-4 rounded-xl glass-card transition-all hover:border-glow-hover"
                          style={{ background: `linear-gradient(135deg, ${app.color}15 0%, ${app.color}05 100%)` }}
                        >
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: app.gradient }}>
                            <DynamicIcon name={app.icon} className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-sm font-medium text-smith-text">{app.nameTh}</span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* All Apps Search Results */}
                <div>
                  <h3 className="text-xs font-semibold text-smith-textMuted uppercase tracking-wider mb-3">แอปทั้งหมด</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {ALL_APPS.filter(app => !searchQuery || app.nameTh.toLowerCase().includes(searchQuery.toLowerCase()) || app.name.toLowerCase().includes(searchQuery.toLowerCase())).map(app => (
                        <button
                          key={app.id}
                          onClick={() => { launchApp(app); setShowSearch(false); }}
                          className="flex flex-col items-center gap-2 p-4 rounded-xl glass-card transition-all hover:border-glow-hover"
                          style={{ background: `linear-gradient(135deg, ${app.color}15 0%, ${app.color}05 100%)` }}
                        >
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: app.gradient }}>
                            <DynamicIcon name={app.icon} className="w-6 h-6 text-white" />
                          </div>
                          <span className="text-sm font-medium text-smith-text">{app.nameTh}</span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      <AnimatePresence>
        {false && ( // TODO: Implement settings panel
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 glass-strong flex flex-col"
          >
            {/* Settings content */}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}