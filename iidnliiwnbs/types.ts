import { LucideIcon } from 'lucide-react';

export enum NavItemType {
  DASHBOARD = 'DASHBOARD',
  POMODORO = 'POMODORO',
  JOURNAL = 'JOURNAL',
  CALENDAR = 'CALENDAR',
  CHECKLISTS = 'CHECKLISTS',
  NOTES = 'NOTES',
  QUICK_LINKS = 'QUICK_LINKS',
  CHAT = 'CHAT',
}

export interface NavItem {
  id: NavItemType;
  label: string;
  icon: LucideIcon;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeItem: NavItemType;
  onSelect: (id: NavItemType) => void;
  isNightMode: boolean;
  toggleNightMode: () => void;
  onOpenSync: () => void;
}

// Data types for app state
export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  content: string;
  color: string;
  updatedAt: number;
}

export interface PomodoroSession {
  id: string;
  durationMinutes: number;
  completedAt: Date;
  type: 'FOCUS' | 'BREAK';
}

export interface AppState {
  focusTimeMinutes: number;
  tasksCompleted: number;
  mood: string;
  tasks: Task[];
  sessions: PomodoroSession[];
}

// Timer Types
export interface TimerState {
  timeLeft: number;
  isActive: boolean;
  mode: 'FOCUS' | 'BREAK';
  initialTime: number;
}

export interface PomodoroProps {
  sessions: PomodoroSession[];
  timerState: TimerState;
  toggleTimer: () => void;
  resetTimer: () => void;
  setTimerMode: (mode: 'FOCUS' | 'BREAK', minutes: number) => void;
}

export interface DraggableTimerWidgetProps {
  timerState: TimerState;
  toggleTimer: () => void;
  resetTimer: () => void;
  onNavigateToPomodoro: () => void;
}

// Chat Types
export type ChatContentPart = 
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface ChatAttachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'text' | 'other';
  data?: string; // Base64 or text content
  preview?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string | ChatContentPart[];
  attachments?: ChatAttachment[]; // Metadata for UI rendering
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  folderId?: string;
  updatedAt: number;
}

export interface ChatFolder {
  id: string;
  name: string;
  color?: string;
}

// Journal Types
export interface JournalEntry {
  id: string;
  date: string; // ISO string
  title: string;
  content: string;
  mood: string;
}

// Calendar Types
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD (Start date)
  endDate?: string; // YYYY-MM-DD (End date for multi-day)
  title: string;
  time?: string; // HH:mm (24h format)
  recurrence: RecurrenceType;
  recurrenceEnds?: string; // YYYY-MM-DD (Limit for recurrence)
  color?: string; // id from APP_COLORS
}

// Props
export interface DashboardProps {
  focusTimeMinutes: number;
  tasksCompleted: number;
  mood: string;
  setMood: (m: string) => void;
  events: CalendarEvent[];
  onNavigate: (item: NavItemType) => void;
  onStartChat: (message: string) => void;
}
