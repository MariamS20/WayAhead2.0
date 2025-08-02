import { users, chatRooms, messages, type User, type InsertUser, type UpdateUser, type ChatRoom, type Message, type InsertChatRoom, type InsertMessage } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: UpdateUser): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createChatRoom(room: InsertChatRoom): Promise<ChatRoom>;
  getAllChatRooms(): Promise<ChatRoom[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByRoom(roomId: number): Promise<Message[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private chatRooms: Map<number, ChatRoom>;
  private messages: Map<number, Message>;
  private currentUserId: number;
  private currentRoomId: number;
  private currentMessageId: number;

  constructor() {
    this.users = new Map();
    this.chatRooms = new Map();
    this.messages = new Map();
    this.currentUserId = 1;
    this.currentRoomId = 1;
    this.currentMessageId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      completedWorkouts: 0,
      workoutDays: [],
      todos: [],
      journalEntries: [],
      gratitudeEntries: [],
      moodEntries: [],
      reflectionEntries: [],
      notifications: [],
      darkMode: false,
      friends: [],
      meetings: [],
      religiousStreak: 0,
      completedReligiousPractices: [],
      contacts: [],
      scheduledEmails: [],
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updateUser: UpdateUser): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;

    const updatedUser = { ...existingUser, ...updateUser };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createChatRoom(insertRoom: InsertChatRoom): Promise<ChatRoom> {
    const id = this.currentRoomId++;
    const room: ChatRoom = {
      ...insertRoom,
      id,
      createdAt: new Date(),
    };
    this.chatRooms.set(id, room);
    return room;
  }

  async getAllChatRooms(): Promise<ChatRoom[]> {
    return Array.from(this.chatRooms.values());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByRoom(roomId: number): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(message => message.chatRoomId === roomId);
  }

  async deleteUser(id: number): Promise<void> {
    this.users.delete(id);
  }

  
}

export const storage = new MemStorage();