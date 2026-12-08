export interface App {
  id: string;
  name: string;
  nameTh: string;
  icon: string;
  component: React.ComponentType<AppProps>;
  category: 'system' | 'ai' | 'tools' | 'dev' | 'media';
  description: string;
  color: string;
  gradient: string;
}

export interface AppProps {
  onClose: () => void;
  onMinimize: () => void;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  action?: { label: string; onClick: () => void };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface TerminalCommand {
  id: string;
  command: string;
  output: string;
  timestamp: Date;
  exitCode?: number;
}

export interface FileNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modified: Date;
  children?: FileNode[];
  isExpanded?: boolean;
}

export interface SystemStats {
  cpu: number;
  memory: { used: number; total: number; percentage: number };
  storage: { used: number; total: number; percentage: number };
  battery: { level: number; charging: boolean };
  network: { up: number; down: number };
}

export interface Settings {
  theme: 'dark' | 'light' | 'system';
  accentColor: string;
  animations: boolean;
  particles: boolean;
  haptics: boolean;
  language: 'th' | 'en';
  autoSave: boolean;
  reducedMotion: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'user';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: number;
}