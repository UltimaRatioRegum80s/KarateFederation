import { type User, type InsertUser, type Event, type InsertEvent } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Events
  getAllEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: Map<string, Event>;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    
    // Initialize with existing events
    const initialEvents: Event[] = [
      {
        id: '1',
        title: 'Youth Games 2025',
        date: 'July 2-6, 2025',
        type: 'Competition',
        description: 'National youth competition featuring athletes from across Namibia. Athletes will stay in the Athletes Village in Windhoek',
        imageUrl: null,
        customImageUrl: null,
        aiGenerated: true,
        gradientFrom: 'from-blue-500',
        gradientTo: 'to-purple-600',
        buttonColor: 'bg-blue-600 hover:bg-blue-700'
      },
      {
        id: '2',
        title: 'NKF Training Camps',
        date: 'June 14 & 21, 2025',
        type: 'Training',
        description: 'Intensive training sessions in Windhoek and Swakopmund to prepare athletes for upcoming competitions',
        imageUrl: null,
        customImageUrl: null,
        aiGenerated: true,
        gradientFrom: 'from-green-500',
        gradientTo: 'to-teal-600',
        buttonColor: 'bg-green-600 hover:bg-green-700'
      },
      {
        id: '3',
        title: '50Y Angola Independence Cup',
        date: '2025',
        type: 'International',
        description: 'International karate competition celebrating Angola\'s 50th independence anniversary in Luanda',
        imageUrl: null,
        customImageUrl: null,
        aiGenerated: true,
        gradientFrom: 'from-red-500',
        gradientTo: 'to-orange-600',
        buttonColor: 'bg-red-600 hover:bg-red-700'
      }
    ];
    
    initialEvents.forEach(event => this.events.set(event.id, event));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = { 
      ...insertEvent, 
      id,
      imageUrl: insertEvent.imageUrl || null,
      customImageUrl: insertEvent.customImageUrl || null,
      aiGenerated: insertEvent.aiGenerated ?? true
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: string, eventUpdate: Partial<InsertEvent>): Promise<Event | undefined> {
    const existingEvent = this.events.get(id);
    if (!existingEvent) return undefined;
    
    const updatedEvent: Event = { ...existingEvent, ...eventUpdate };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    return this.events.delete(id);
  }
}

export const storage = new MemStorage();
