
import { z } from "zod";

// User schema
export const insertUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  language: z.enum(["english", "spanish", "german", "mandarin"]).default("english"),
  struggle: z.string().optional(),
  habit: z.string().optional(),
  religion: z.string().optional(),
  customPractices: z.array(z.string()).optional(),
  workoutType: z.string().optional(),
  workoutDuration: z.number().optional(),
  feedback: z.string().optional(),
});

export const updateUserSchema = insertUserSchema.partial();

export const userSchema = insertUserSchema.extend({
  id: z.number(),
  completedWorkouts: z.number().default(0),
  workoutDays: z.array(z.string()).default([]),
  todos: z.array(z.object({
    id: z.string(),
    text: z.string(),
    completed: z.boolean(),
    createdAt: z.string()
  })).default([]),
  journalEntries: z.array(z.object({
    id: z.string(),
    content: z.string(),
    date: z.string(),
    mood: z.string().optional()
  })).default([]),
  gratitudeEntries: z.array(z.object({
    id: z.string(),
    content: z.string(),
    date: z.string()
  })).default([]),
  moodEntries: z.array(z.object({
    id: z.string(),
    mood: z.string(),
    date: z.string(),
    notes: z.string().optional()
  })).default([]),
  reflectionEntries: z.array(z.object({
    id: z.string(),
    content: z.string(),
    tags: z.array(z.string()).optional(),
    date: z.string(),
    mood: z.string().optional()
  })).default([]),
  notifications: z.array(z.object({
    id: z.string(),
    type: z.string(),
    title: z.string(),
    message: z.string(),
    isRead: z.boolean(),
    createdAt: z.string()
  })).default([]),
  darkMode: z.boolean().default(false),
  friends: z.array(z.object({
    id: z.string(),
    name: z.string(),
    email: z.string()
  })).default([]),
  meetings: z.array(z.object({
    id: z.string(),
    title: z.string(),
    date: z.string(),
    time: z.string(),
    duration: z.string(),
    location: z.string().optional(),
    participants: z.array(z.string()).optional(),
    emails: z.array(z.string()).optional(),
    description: z.string().optional()
  })).default([]),
  lastReligiousActivity: z.string().optional(),
  religiousStreak: z.number().default(0),
  completedReligiousPractices: z.array(z.string()).default([]),
  contacts: z.array(z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
    category: z.string(), // Boss, Intern, Professor, etc.
    notes: z.string().optional(),
    createdAt: z.string()
  })).default([]),
  scheduledEmails: z.array(z.object({
    id: z.string(),
    contactId: z.string(),
    subject: z.string(),
    content: z.string(),
    scheduledDate: z.string(),
    status: z.enum(["pending", "sent", "failed"]).default("pending"),
    createdAt: z.string()
  })).default([]),
  gmailAuth: z.object({
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
    isConnected: z.boolean().default(false)
  }).optional(),
  createdAt: z.date(),
});

export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;

// For backward compatibility, keep these exports
export const users = "users";
export const chatRooms = "chatRooms";
export const messages = "messages";

export type ChatRoom = {
  id: number;
  name: string;
  createdAt: Date;
};

export type InsertChatRoom = Omit<ChatRoom, 'id' | 'createdAt'>;

export type Message = {
  id: number;
  chatRoomId: number;
  content: string;
  createdAt: Date;
};

export type InsertMessage = Omit<Message, 'id' | 'createdAt'>;
