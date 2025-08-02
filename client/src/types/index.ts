export interface UserData {
  id?: number;
  name: string;
  struggle?: "discipline" | "consistency";
  habit?: string;
  habits?: string[]; // Multiple habits support
  learned?: string;
  liked?: string;
  feedback?: string;
  completedWorkouts?: number;
  workoutDays?: string[];
  language?: "english" | "spanish" | "german" | "mandarin";
  selectedReligion?: Religion;
  religion?: string; // For custom religions
  religiousStreak?: number;
  lastReligiousActivity?: string;
  customPractices?: string[];
  completedReligiousPractices?: string[];

  // Survey feature
  surveyCompleted?: boolean;
  customRoutine?: CustomRoutine;

  // New fields for additional features
  todos?: TodoItem[];
  journalEntries?: JournalEntry[];
  gratitudeEntries?: GratitudeEntry[];
  moodEntries?: MoodEntry[];
  meetings?: Meeting[];
  books?: Book[];
  visionItems?: VisionItem[];
  actionSteps?: ActionStep[];
  habitCompletions?: { [habitIndex: string]: string[] }; // habitIndex -> array of completed dates
  credits?: number;
  lastStreakCheck?: string;
  workoutGoal?: "weight_loss" | "strength";
  workoutEquipment?: boolean;
  workoutPlan?: WorkoutDay[];
  workoutCompletions?: { [dayIndex: string]: boolean };
}

export interface VisionItem {
  id: string;
  title: string;
  description: string;
  category: "personal" | "career" | "health" | "financial" | "relationships";
  targetDate: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface ActionStep {
  id: string;
  visionId: string;
  text: string;
  timeframe: "daily" | "weekly" | "monthly" | "yearly";
  isCompleted: boolean;
  dueDate?: string;
}

export interface WorkoutDay {
  day: string;
  exercises: Exercise[];
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: number;
  rest?: number;
  description?: string;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  text: string;
  createdAt: string;
}

export interface GratitudeEntry {
  id: string;
  date: string;
  items: string[];
  createdAt: string;
}

export interface MoodEntry {
  id: string;
  date: string;
  mood: "happy" | "sad";
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: Date;
  time: string;
  description: string;
  reminder: boolean;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  uploadedAt: string;
  color: string;
}

export interface TimerState {
  timeRemaining: number;
  isRunning: boolean;
  isCompleted: boolean;
}

export interface CalendarDay {
  day: number;
  isCompleted: boolean;
  isCurrentMonth: boolean;
}

export type Religion = "islam" | "christianity" | "buddhism" | "hinduism" | "judaism";

export interface ReligiousPractice {
  name: string;
  description: string;
  frequency: "daily" | "weekly" | "monthly";
  duration: number; // in minutes
}

export interface CustomRoutine {
  workoutPlan: WorkoutDay[];
  habits: string[];
  studySchedule: string;
  goals: string[];
}

export interface SurveyResponse {
  workoutGoal: "weight_loss" | "muscle_gain" | "endurance" | "general_health";
  workoutFrequency: "daily" | "3_times_week" | "5_times_week" | "weekend_only";
  workoutDuration: "15_min" | "30_min" | "45_min" | "60_min" | "90_min";
  hasEquipment: boolean;
  fitnessLevel: "beginner" | "intermediate" | "advanced";
  preferredHabits: string[];
  studyGoals: string[];
  sleepSchedule: "early_bird" | "night_owl" | "flexible";
  motivationStyle: "gentle" | "challenging" | "balanced";
}

export interface LanguageKeys {
  english: string;
  spanish: string;
  german: string;
  mandarin: string;
}

export interface LanguageContent {
  [key: string]: LanguageKeys;
  welcome: LanguageKeys;
  selectLanguage: LanguageKeys;
  continue: LanguageKeys;
  habits: LanguageKeys;
  workout: LanguageKeys;
  religion: LanguageKeys;
  timer: LanguageKeys;
  start: LanguageKeys;
  pause: LanguageKeys;
  reset: LanguageKeys;
  complete: LanguageKeys;
  streak: LanguageKeys;
  days: LanguageKeys;
  religiousQuestion: LanguageKeys;
  religiousSubtitle: LanguageKeys;
  religiousProgress: LanguageKeys;
}