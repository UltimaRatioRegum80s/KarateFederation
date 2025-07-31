import { 
  type User, type InsertUser, 
  type Event, type InsertEvent,
  type Athlete, type InsertAthlete,
  type EventRegistration, type InsertEventRegistration
} from "@shared/schema";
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

  // Athletes
  getAllAthletes(): Promise<Athlete[]>;
  getAthlete(id: string): Promise<Athlete | undefined>;
  getAthleteByEmail(email: string): Promise<Athlete | undefined>;
  createAthlete(athlete: InsertAthlete): Promise<Athlete>;
  updateAthlete(id: string, athlete: Partial<InsertAthlete>): Promise<Athlete | undefined>;
  deleteAthlete(id: string): Promise<boolean>;

  // Event Registrations
  getAllEventRegistrations(): Promise<EventRegistration[]>;
  getEventRegistration(id: string): Promise<EventRegistration | undefined>;
  getEventRegistrationsByEvent(eventId: string): Promise<EventRegistration[]>;
  getEventRegistrationsByAthlete(athleteId: string): Promise<EventRegistration[]>;
  createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration>;
  updateEventRegistration(id: string, registration: Partial<InsertEventRegistration>): Promise<EventRegistration | undefined>;
  deleteEventRegistration(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: Map<string, Event>;
  private athletes: Map<string, Athlete>;
  private eventRegistrations: Map<string, EventRegistration>;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    this.athletes = new Map();
    this.eventRegistrations = new Map();
    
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
        buttonColor: 'bg-blue-600 hover:bg-blue-700',
        venue: 'Athletes Village, Windhoek',
        maxParticipants: 150,
        currentParticipants: 0,
        registrationOpen: true,
        requirements: 'Open to all youth athletes aged 12-17. Valid NKF registration required.',
        contactEmail: 'youth@nkf.na'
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
        buttonColor: 'bg-green-600 hover:bg-green-700',
        venue: 'Windhoek & Swakopmund',
        maxParticipants: 80,
        currentParticipants: 0,
        registrationOpen: true,
        requirements: 'All belt levels welcome. Bring your gi and protective gear.',
        contactEmail: 'training@nkf.na'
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
        buttonColor: 'bg-red-600 hover:bg-red-700',
        venue: 'Luanda, Angola',
        maxParticipants: 200,
        currentParticipants: 0,
        registrationOpen: false,
        requirements: 'International competitors only. Minimum brown belt level.',
        contactEmail: 'international@nkf.na'
      }
    ];
    
    initialEvents.forEach(event => this.events.set(event.id, event));

    // Initialize with sample athletes for testing
    const sampleAthletes: Athlete[] = [
      {
        id: 'athlete-1',
        firstName: 'Sakura',
        lastName: 'Nakamura',
        email: 'sakura.nakamura@email.com',
        phone: '+264 81 123 4567',
        dateOfBirth: '2005-03-15',
        gender: 'Female',
        nationality: 'Namibian',
        region: 'Khomas',
        club: 'Windhoek Karate Club',
        belt: 'Black Belt (1st Dan)',
        category: 'Youth Kumite',
        emergencyContact: 'Hiroshi Nakamura',
        emergencyPhone: '+264 81 987 6543',
        medicalConditions: null,
        isActive: true,
        registrationDate: new Date('2025-01-01')
      },
      {
        id: 'athlete-2',
        firstName: 'Johannes',
        lastName: 'Mukonda',
        email: 'johannes.mukonda@email.com',
        phone: '+264 85 234 5678',
        dateOfBirth: '2003-08-22',
        gender: 'Male',
        nationality: 'Namibian',
        region: 'Oshana',
        club: 'Oshakati Martial Arts',
        belt: 'Brown Belt (1st Kyu)',
        category: 'Senior Kata',
        emergencyContact: 'Maria Mukonda',
        emergencyPhone: '+264 85 876 5432',
        medicalConditions: null,
        isActive: true,
        registrationDate: new Date('2025-01-15')
      },
      {
        id: 'athlete-3',
        firstName: 'Amara',
        lastName: 'Shipanga',
        email: 'amara.shipanga@email.com',
        phone: '+264 86 345 6789',
        dateOfBirth: '2007-11-08',
        gender: 'Female',
        nationality: 'Namibian',
        region: 'Erongo',
        club: 'Swakopmund Karate Academy',
        belt: 'Green Belt (6th Kyu)',
        category: 'Youth Kata',
        emergencyContact: 'Peter Shipanga',
        emergencyPhone: '+264 86 765 4321',
        medicalConditions: 'Asthma (mild)',
        isActive: true,
        registrationDate: new Date('2025-01-20')
      }
    ];

    sampleAthletes.forEach(athlete => this.athletes.set(athlete.id, athlete));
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

  // Athletes
  async getAllAthletes(): Promise<Athlete[]> {
    return Array.from(this.athletes.values());
  }

  async getAthlete(id: string): Promise<Athlete | undefined> {
    return this.athletes.get(id);
  }

  async getAthleteByEmail(email: string): Promise<Athlete | undefined> {
    return Array.from(this.athletes.values()).find(athlete => athlete.email === email);
  }

  async createAthlete(insertAthlete: InsertAthlete): Promise<Athlete> {
    const id = randomUUID();
    const athlete: Athlete = { 
      ...insertAthlete, 
      id,
      isActive: true,
      registrationDate: new Date()
    };
    this.athletes.set(id, athlete);
    return athlete;
  }

  async updateAthlete(id: string, athleteUpdate: Partial<InsertAthlete>): Promise<Athlete | undefined> {
    const existingAthlete = this.athletes.get(id);
    if (!existingAthlete) return undefined;
    
    const updatedAthlete: Athlete = { ...existingAthlete, ...athleteUpdate };
    this.athletes.set(id, updatedAthlete);
    return updatedAthlete;
  }

  async deleteAthlete(id: string): Promise<boolean> {
    return this.athletes.delete(id);
  }

  // Event Registrations
  async getAllEventRegistrations(): Promise<EventRegistration[]> {
    return Array.from(this.eventRegistrations.values());
  }

  async getEventRegistration(id: string): Promise<EventRegistration | undefined> {
    return this.eventRegistrations.get(id);
  }

  async getEventRegistrationsByEvent(eventId: string): Promise<EventRegistration[]> {
    return Array.from(this.eventRegistrations.values()).filter(reg => reg.eventId === eventId);
  }

  async getEventRegistrationsByAthlete(athleteId: string): Promise<EventRegistration[]> {
    return Array.from(this.eventRegistrations.values()).filter(reg => reg.athleteId === athleteId);
  }

  async createEventRegistration(insertRegistration: InsertEventRegistration): Promise<EventRegistration> {
    const id = randomUUID();
    const registration: EventRegistration = { 
      ...insertRegistration,
      id,
      registrationDate: new Date(),
      status: "pending",
      paymentStatus: "pending"
    };
    this.eventRegistrations.set(id, registration);

    // Update event participant count
    const event = this.events.get(insertRegistration.eventId);
    if (event) {
      event.currentParticipants = (event.currentParticipants || 0) + 1;
      this.events.set(event.id, event);
    }

    return registration;
  }

  async updateEventRegistration(id: string, registrationUpdate: Partial<InsertEventRegistration>): Promise<EventRegistration | undefined> {
    const existingRegistration = this.eventRegistrations.get(id);
    if (!existingRegistration) return undefined;
    
    const updatedRegistration: EventRegistration = { ...existingRegistration, ...registrationUpdate };
    this.eventRegistrations.set(id, updatedRegistration);
    return updatedRegistration;
  }

  async deleteEventRegistration(id: string): Promise<boolean> {
    const registration = this.eventRegistrations.get(id);
    if (registration) {
      // Update event participant count
      const event = this.events.get(registration.eventId);
      if (event && event.currentParticipants) {
        event.currentParticipants = Math.max(0, event.currentParticipants - 1);
        this.events.set(event.id, event);
      }
    }
    return this.eventRegistrations.delete(id);
  }
}

export const storage = new MemStorage();
