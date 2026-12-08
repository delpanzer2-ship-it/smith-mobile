'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DynamicIcon } from './Icons';
import { hapticFeedback } from '@/lib/utils';

const NAV_ITEMS = [
  { id: 'home', label: 'หน้าแรก', icon: 'home', activeIcon: 'home' },
  { id: 'apps', label: 'แอปทั้งหมด', icon: 'grid', activeIcon: 'grid' },
  { id: 'terminal', label: 'เทอร์มินอล', icon: 'terminal', activeIcon: 'terminal' },
  { id: 'chat', label: 'แชท AI', icon: 'bot', activeIcon: 'bot' },
  { id: 'settings', label: 'ตั้งค่า', icon: 'settings', activeIcon: 'settings' },
];

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  notifications: number;
  onQuickAction?: (action: string) => void;
}

export function BottomNav({ activeTab, onTabChange, notifications, onQuickAction }: BottomNavProps) {
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [fabExpanded, setFabExpanded] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowQuickActions(false);
        setFabExpanded(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTabPress = (tabId: string) => {
    hapticFeedback('selection');
    onTabChange(tabId);
    setFabExpanded(false);
  };

  const handleLongPress = (action: string) => {
    hapticFeedback('medium');
    onQuickAction?.(action);
    setFabExpanded(false);
  };

  return (
    <>
      {/* FAB (Floating Action Button) */}
      <motion.button
        ref={fabRef}
        className={cn(
          'fixed bottom-24 right-4 z-40 w-14 h-14 rounded-2xl flex items-center justify-center',
          'shadow-glow-lg transition-all duration-300',
          fabExpanded && 'rotate-45 scale-110'
        )}
        style={{ background: 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' }}
        onClick={() => { hapticFeedback('light'); setFabExpanded(!fabExpanded); }}
        onMouseEnter={() => hapticFeedback('light')}
        whileTap={{ scale: 0.9 }}
        aria-label="เมนูด่วน"
        aria-expanded={fabExpanded}
      >
        <DynamicIcon name={fabExpanded ? 'x' : 'plus'} className="w-7 h-7 text-smith-bg" />
      </motion.button>

      {/* Quick Actions Menu */}
      <AnimatePresence>
        {fabExpanded && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30"
            onClick={() => setFabExpanded(false)}
          />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-24 right-4 z-35 flex flex-col-reverse gap-3 pr-2"
            >
              {[
                { id: 'new-terminal', label: 'เทอร์มินอลใหม่', icon: 'terminal', color: '#00ffcc', action: () => handleLongPress('terminal') },
                { id: 'new-chat', label: 'แชท AI ใหม่', icon: 'bot', color: '#aa00ff', action: () => handleLongPress('chat') },
                { id: 'new-file', label: 'ไฟล์ใหม่', icon: 'fileText', color: '#0099ff', action: () => handleLongPress('file') },
                { id: 'scan', label: 'สแกน QR', icon: 'camera', color: '#ff6600', action: () => handleLongPress('scan') },
                { id: 'ssh', label: 'เชื่อม SSH', icon: 'server', color: '#00ccff', action: () => handleLongPress('ssh') },
              ].map((item, index) => (
                <motion.button
                  key={item.id}
                  onClick={item.action}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, scale: 0.8, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 20 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl glass-card shadow-glow"
                  style={{ background: `linear-gradient(135deg, ${item.color}20 0%, ${item.color}05 100%)`, borderColor: item.color + '40' }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${item.color} 0%, ${item.color}dd 100%)` }}>
                    <DynamicIcon name={item.icon} className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-smith-text">{item.label}</span>
                </motion.button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar */}
      <motion.nav
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-0 left-0 right-0 z-40 safe-bottom"
      >
        <div className="mx-4 mb-4 glass-strong rounded-2xl overflow-hidden shadow-glow-lg" style={{ borderColor: 'rgba(0, 255, 204, 0.2)' }}>
          <div className="flex items-center justify-around h-16">
            {NAV_ITEMS.map((item, index) => {
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  onClick={() => handleTabPress(item.id)}
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    'relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-300',
                    'min-w-[60px]',
                    isActive 
                      ? 'text-smith-accent' 
                      : 'text-smith-textMuted hover:text-smith-text'
                  )}
                  style={{ 
                    background: isActive ? 'linear-gradient(135deg, #00ffcc15 0%, #aa00ff15 100%)' : 'transparent',
                    borderRadius: '16px'
                  }}
                  aria-label={item.label}
                  aria-selected={isActive}
                  role="tab"
                >
                  {/* Active Indicator */}
                  <AnimatePresence mode="popLayout">
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                        style={{ background: 'linear-gradient(135deg, #00ffcc 0%, #aa00ff 100%)' }}
                      />
                    )}
                  </AnimatePresence>
                  
                  <DynamicIcon 
                    name={isActive ? item.activeIcon : item.icon} 
                    className={cn('w-6 h-6 transition-all', isActive && 'text-smith-accent')} 
                  />
                  <span className={cn('text-[10px] font-medium transition-colors', isActive && 'text-smith-accent')}>
                    {item.label}
                  </span>
                  
                  {/* Notification badge for chat */}
                  {item.id === 'chat' && notifications > 0 && (
                    <motion.span
                      className="absolute -top-1 -right-1 min-w-[14px] h-14px px-1 text-[9px] font-bold rounded-full flex items-center justify-center"
                      style={{ background: '#ff3366', color: '#030307' }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      {notifications > 9 ? '9+' : notifications}
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
          
          {/* Active tab glow line */}
          <AnimatePresence mode="popLayout">
            <motion.div
              layoutId="glowLine"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ scaleX: 0 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl"
              style={{ 
                background: 'linear-gradient(90deg, transparent, #00ffcc, #aa00ff, transparent)',
                opacity: 0.6
              }}
            />
          </AnimatePresence>
        </div>
      </motion.nav>
    </>
  );
}