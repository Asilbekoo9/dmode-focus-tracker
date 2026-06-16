export type SubjectType = 'SAT Math' | 'SAT RW' | 'IELTS';

export interface TrackProgress {
  id: string; // 'study' | 'coding' | 'sleep'
  name: string;
  targetHours: number;
  completedHours: boolean[]; // Array representing each hour checked/unchecked
  color: string; // Hex or tailwind class
  icon: string; // lucide icon name
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  studyCompleted: number;
  codingCompleted: number;
  sleepCompleted: number;
  studyTarget: number;
  codingTarget: number;
  sleepTarget: number;
  streakAchieved: number;
  success: boolean; // if 100% coding and study were met
}

export interface AlarmSettings {
  id: string;
  label: string; // "Wake up" or "Sleep"
  time: string; // "HH:MM" 24h format
  enabled: boolean;
  type: 'wakeup' | 'sleep';
  triggered: boolean;
  sound?: 'classic' | 'interstellar' | 'galaxy_bell' | 'atomic_bell' | 'iphone';
}

export interface Puzzle {
  id: string;
  type: 'math' | 'python';
  question: string;
  options?: string[]; // for multiple choice math
  answer: string; // expected trimmed string
  hint: string;
}

export interface ErrorLog {
  id: string;
  date: string; // YYYY-MM-DD
  subject: SubjectType;
  topic: string;
  errorReason: string;
}
