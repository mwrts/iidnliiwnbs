import { Timer, BookHeart, Calendar, CheckSquare, Link as LinkIcon, Home, MessageSquare, StickyNote } from 'lucide-react';
import { NavItem, NavItemType } from './types';

export const NAV_ITEMS: NavItem[] = [
  {
    id: NavItemType.DASHBOARD,
    label: 'Home',
    icon: Home,
  },
  {
    id: NavItemType.CHAT,
    label: 'Chat',
    icon: MessageSquare,
  },
  {
    id: NavItemType.POMODORO,
    label: 'Pomodoro Timer',
    icon: Timer,
  },
  {
    id: NavItemType.JOURNAL,
    label: 'Journal',
    icon: BookHeart,
  },
  {
    id: NavItemType.CALENDAR,
    label: 'Calendar',
    icon: Calendar,
  },
  {
    id: NavItemType.CHECKLISTS,
    label: 'Checklists',
    icon: CheckSquare,
  },
  {
    id: NavItemType.NOTES,
    label: 'Notes',
    icon: StickyNote,
  },
  {
    id: NavItemType.QUICK_LINKS,
    label: 'Quick Links',
    icon: LinkIcon,
  },
];

export const GREETINGS = [
  "Good evening. One step at a time.",
  "The quiet mind is a powerful mind.",
  "Focus on the present moment.",
  "You are doing enough.",
  "Small progress is still progress.",
  "Breathe in the future, breathe out the past.",
  "Your potential is endless.",
  "Clarity comes from within.",
  "Make space for what matters.",
  "Rest is productive too.",
  "Trust the process.",
  "Navigate your day with intention.",
  "Every moment is a fresh beginning.",
  "Simplicity is the ultimate sophistication.",
  "Be kind to your mind."
];

export const QUICK_LINKS_DATA = [
  {
    title: "NotebookLM",
    icon: "https://pnghdpro.com/wp-content/themes/pnghdpro/download/social-media-and-brands/google-notebooklm-app-icon.png",
    link: "https://notebooklm.google.com/?icid=home_maincta&authuser=1&pageId=none"
  },
  {
    title: "Duolingo",
    icon: "https://i.pinimg.com/736x/3c/51/0d/3c510d687944ceaa26f3bbd6dc8257e6.jpg",
    link: "https://www.duolingo.com/"
  },
  {
    title: "Google Drive",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Google_Drive_icon_%282020%29.svg/1147px-Google_Drive_icon_%282020%29.svg.png",
    link: "https://drive.google.com/drive/u/1/folders/1w-DolqMDkt1SKwHaCNeJZYT_JlsoMfOn"
  },
  {
    title: "LanguageModel",
    icon: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%237696B7'/><text x='50' y='68' font-family='serif' font-weight='bold' font-size='45' fill='white' text-anchor='middle'>LM</text></svg>",
    link: "languagemodel.vercel.app"
  }
];

export const APP_COLORS = [
    { id: 'slate', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-slate-700', dot: 'bg-slate-500', shadow: 'shadow-slate-200' },
    { id: 'red', bg: 'bg-red-100', border: 'border-red-200', text: 'text-red-700', dot: 'bg-red-500', shadow: 'shadow-red-200' },
    { id: 'orange', bg: 'bg-orange-100', border: 'border-orange-200', text: 'text-orange-700', dot: 'bg-orange-500', shadow: 'shadow-orange-200' },
    { id: 'amber', bg: 'bg-amber-100', border: 'border-amber-200', text: 'text-amber-700', dot: 'bg-amber-500', shadow: 'shadow-amber-200' },
    { id: 'yellow', bg: 'bg-yellow-100', border: 'border-yellow-200', text: 'text-yellow-700', dot: 'bg-yellow-500', shadow: 'shadow-yellow-200' },
    { id: 'lime', bg: 'bg-lime-100', border: 'border-lime-200', text: 'text-lime-700', dot: 'bg-lime-500', shadow: 'shadow-lime-200' },
    { id: 'emerald', bg: 'bg-emerald-100', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500', shadow: 'shadow-emerald-200' },
    { id: 'teal', bg: 'bg-teal-100', border: 'border-teal-200', text: 'text-teal-700', dot: 'bg-teal-500', shadow: 'shadow-teal-200' },
    { id: 'cyan', bg: 'bg-cyan-100', border: 'border-cyan-200', text: 'text-cyan-700', dot: 'bg-cyan-500', shadow: 'shadow-cyan-200' },
    { id: 'sky', bg: 'bg-sky-100', border: 'border-sky-200', text: 'text-sky-700', dot: 'bg-sky-500', shadow: 'shadow-sky-200' },
    { id: 'blue', bg: 'bg-blue-100', border: 'border-blue-200', text: 'text-blue-700', dot: 'bg-blue-500', shadow: 'shadow-blue-200' },
    { id: 'indigo', bg: 'bg-indigo-100', border: 'border-indigo-200', text: 'text-indigo-700', dot: 'bg-indigo-500', shadow: 'shadow-indigo-200' },
    { id: 'violet', bg: 'bg-violet-100', border: 'border-violet-200', text: 'text-violet-700', dot: 'bg-violet-500', shadow: 'shadow-violet-200' },
    { id: 'fuchsia', bg: 'bg-fuchsia-100', border: 'border-fuchsia-200', text: 'text-fuchsia-700', dot: 'bg-fuchsia-500', shadow: 'shadow-fuchsia-200' },
    { id: 'rose', bg: 'bg-rose-100', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-500', shadow: 'shadow-rose-200' },
];

export const MOODS = [
  { label: "Calm", id: "blue" },
  { label: "Focused", id: "emerald" },
  { label: "Anxious", id: "amber" },
  { label: "Tired", id: "slate" },
  { label: "Energetic", id: "orange" },
];

export const MAGIC_8_BALL_ANSWERS = [
  "It is certain.",
  "It is decidedly so.",
  "Without a doubt.",
  "Yes definitely.",
  "You may rely on it.",
  "As I see it, yes.",
  "Most likely.",
  "Outlook good.",
  "Yes.",
  "Signs point to yes.",
  "Reply hazy, try again.",
  "Ask again later.",
  "Better not tell you now.",
  "Cannot predict now.",
  "Concentrate and ask again.",
  "Don't count on it.",
  "My reply is no.",
  "My sources say no.",
  "Outlook not so good.",
  "Very doubtful."
];
