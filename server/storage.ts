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

  // Contact form
  saveContactFormSubmission(submission: any): Promise<void>;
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
    
    // Initialize with NKF official calendar events
    const initialEvents: Event[] = [
      // AUGUST 2025
      {
        id: '1',
        title: 'OGKN GASHUKU',
        date: 'August 1-2, 2025',
        type: 'Training',
        description: 'OGKN Gashuku training camp - intensive karate training session',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMzk4M2Y2O3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM4YjVjZjY7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTI4LC0yNSBMLTgsLTQ1IEw4LC0zMCBMMjgsLTE1IEwyMywwIEwzOCwyMCBMMTgsNDAgTC0yLDI1IEwtMjIsNDAgTS00MiwxNSBMLTI3LDAgTS00MC0xNSBaIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxlbGxpcHNlIGN4PSIwIiBjeT0iLTM1IiByeD0iOCIgcnk9IjEwIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxjaXJjbGUgY3g9IjMxMCIgY3k9IjcwIiByPSIyNSIgZmlsbD0iZ29sZCIgb3BhY2l0eT0iMC44Ii8+CjwvZz4KPHRF4G0geD0iMjAwIiB5PSIyMjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMiIgZm9udC13ZWlnaHQ9ImJvbGQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5Db21wZXRpdGlvbjwvdGV4dD4KPC9zdmc+',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMzk4M2Y2O3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM4YjVjZjY7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTI4LC0yNSBMLTgsLTQ1IEw4LC0zMCBMMjgsLTE1IEwyMywwIEwzOCwyMCBMMTgsNDAgTC0yLDI1IEwtMjIsNDAgMS00MiwxNSBMLTI3LDAgTS00MC0xNSBaIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxlbGxpcHNlIGN4PSIwIiBjeT0iLTM1IiByeD0iOCIgcnk9IjEwIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxjaXJjbGUgY3g9IjMxMCIgY3k9IjcwIiByPSIyNSIgZmlsbD0iZ29sZCIgb3BhY2l0eT0iMC44Ii8+CjwvZz4KPHRLEHEGEWEGEWEGEWEGEWEGEWEGEXR4PSIyMDAiIHk9IjIyMCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkNvbXBldGl0aW9uPC90ZXh0Pgo8L3N2Zz4=',
        aiGenerated: false,
        gradientFrom: 'from-green-500',
        gradientTo: 'to-green-600',
        buttonColor: 'bg-green-600 hover:bg-green-700',
        venue: 'TBD',
        maxParticipants: 50,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-07-25'),
        requirements: 'Open to all OGKN members',
        contactEmail: 'info@nkf.na'
      },
      {
        id: '2',
        title: 'World Games (Karate) China',
        date: 'August 8-9, 2025',
        type: 'International',
        description: 'World Games Karate competition in China - international competition',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBiOTgxO3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwZDk0ODg7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTMwLC0yMCBMLTEwLC00MCBMMC0zNSBMMTAsLTQwIEwzMCwtMjAgTDI1LDAgTDQwLDIwIEwyMCw0MCBMMC4zNSBMLTIwLDQwIEwtNDAsMjAgTC0yNSwwIFoiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjkiLz4KPGVsbGlwc2UgY3g9IjAiIGN5PSItMzUiIHJ4PSI4IiByeT0iMTAiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjkiLz4KPC9nPgo8dGV4dCB4PSIyMDAiIHk9IjIyMCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjI0IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlRyYWluaW5nPC90ZXh0Pgo8L3N2Zz4=',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBiOTgxO3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwZDk0ODg7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTMwLC0yMCBMLTEwLC00MCBMMC0zNSBMMTAsLTQwIEwzMCwtMjAgTDI1LDAgTDQwLDIwIEwyMCw0MCBMMC4zNSBMLTIwLDQwIEwtNDAsMjAgTC0yNSwwIFoiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjkiLz4KPGVsbGlwc2UgY3g9IjAiIGN5PSItMzUiIHJ4PSI4IiByeT0iMTAiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjkiLz4KPC9nPgo8dGV4dCB4PSIyMDAiIHk9IjIyMCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjI0IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlRyYWluaW5nPC90ZXh0Pgo8L3N2Zz4=',
        aiGenerated: false,
        gradientFrom: 'from-red-500',
        gradientTo: 'to-red-600',
        buttonColor: 'bg-red-600 hover:bg-red-700',
        venue: 'China',
        maxParticipants: 20,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-07-15'),
        requirements: 'National team selection required',
        contactEmail: 'international@nkf.na'
      },
      {
        id: '3',
        title: 'NKF Referee/Judges/Table Officials (Central)',
        date: 'August 9, 2025',
        type: 'Training',
        description: 'NKF referee and officials training - Central region',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZWYyNDQ0O3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNlYTU4MGM7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTI1LC0zMCBMLTUsLTQ1IEwxNSwtMzAgTDM1LC0xNSBMMzAsMCBMNDUsMjUgTDI1LDQ1IEw1LDMwIEwtMTUsNDUgTC0zNSwyNSBMLTIwLDAgTC0zNSwtMTUgWiIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuOSIvPgo8ZWxsaXBzZSBjeD0iMCIgY3k9Ii0zNSIgcng9IjgiIHJ5PSIxMCIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuOSIvPgo8Y2lyY2xlIGN4PSIzMDAiIGN5PSI1MCIgcj0iMjAiIGZpbGw9ImdvbGQiIG9wYWNpdHk9IjAuOCIvPgo8L2c+Cjx0ZXh0IHg9IjIwMCIgeT0iMjIwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW50ZXJuYXRpb25hbDwvdGV4dD4KPC9zdmc+',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZWYyNDQ0O3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNlYTU4MGM7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTI1LC0zMCBMLTUsLTQ1IEwxNSwtMzAgTDM1LC0xNSBMMzAsMCBMNDUsMjUgTDI1LDQ1IEw1LDMwIEwtMTUsNDUgTC0zNSwyNSBMLTIwLDAgTC0zNSwtMTUgWiIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuOSIvPgo8ZWxsaXBzZSBjeD0iMCIgY3k9Ii0zNSIgcng9IjgiIHJ5PSIxMCIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuOSIvPgo8Y2lyY2xlIGN4PSIzMDAiIGN5PSI1MCIgcj0iMjAiIGZpbGw9ImdvbGQiIG9wYWNpdHk9IjAuOCIvPgo8L2c+Cjx0ZXh0IHg9IjIwMCIgeT0iMjIwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW50ZXJuYXRpb25hbDwvdGV4dD4KPC9zdmc+',
        aiGenerated: false,
        gradientFrom: 'from-blue-500',
        gradientTo: 'to-purple-600',
        buttonColor: 'bg-blue-600 hover:bg-blue-700',
        venue: 'Central Region',
        maxParticipants: 30,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-08-05'),
        requirements: 'Officials training for Central region',
        contactEmail: 'officials@nkf.na'
      },
      {
        id: '4',
        title: 'IOGKF National Championship',
        date: 'August 16, 2025',
        type: 'Competition',
        description: 'IOGKF National Championship - premier national karate competition',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        aiGenerated: false,
        gradientFrom: 'from-yellow-500',
        gradientTo: 'to-orange-500',
        buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
        venue: 'TBD',
        maxParticipants: 200,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-08-10'),
        requirements: 'Open to all NKF registered athletes',
        contactEmail: 'championship@nkf.na'
      },
      {
        id: '5',
        title: 'NKF Referee/Judges/Table Officials (Coast)',
        date: 'August 23, 2025',
        type: 'Training',
        description: 'NKF referee and officials training - Coast region',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZGY0O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzVkYjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZGY0O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzVkYjtz',
        aiGenerated: false,
        gradientFrom: 'from-cyan-500',
        gradientTo: 'to-blue-500',
        buttonColor: 'bg-cyan-600 hover:bg-cyan-700',
        venue: 'Coast Region',
        maxParticipants: 25,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-08-18'),
        requirements: 'Officials training for coast region',
        contactEmail: 'coast@nkf.na'
      },
      {
        id: '6',
        title: 'NKF National Training Team',
        date: 'August 30, 2025',
        type: 'Training',
        description: 'NKF National Training Team session - elite athlete development',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOGIzNWYzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzZlMjFjNTtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOGIzNWYzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzZlMjFjNTtz',
        aiGenerated: false,
        gradientFrom: 'from-purple-500',
        gradientTo: 'to-purple-700',
        buttonColor: 'bg-purple-600 hover:bg-purple-700',
        venue: 'Central Region',
        maxParticipants: 20,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-08-25'),
        requirements: 'Selected national team athletes only',
        contactEmail: 'nationalteam@nkf.na'
      },
      {
        id: '6',
        title: 'NKF National Training Team',
        date: 'August 30, 2025',
        type: 'Training',
        description: 'National training team session - elite athlete development',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOWNhM2FmO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzZiNzI4Mjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOWNhM2FmO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzZiNzI4Mjtz',
        aiGenerated: false,
        gradientFrom: 'from-slate-500',
        gradientTo: 'to-slate-600',
        buttonColor: 'bg-slate-600 hover:bg-slate-700',
        venue: 'National Training Center',
        maxParticipants: 15,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-08-25'),
        requirements: 'By invitation only - elite athletes',
        contactEmail: 'national.team@nkf.na'
      },
      // SEPTEMBER 2025
      {
        id: '7',
        title: 'PRV School Close',
        date: 'September 5, 2025',
        type: 'Training',
        description: 'Private school close - training opportunity',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        aiGenerated: false,
        gradientFrom: 'from-green-500',
        gradientTo: 'to-green-600',
        buttonColor: 'bg-green-600 hover:bg-green-700',
        venue: 'TBD',
        maxParticipants: 40,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-09-01'),
        requirements: 'Open to all levels',
        contactEmail: 'training@nkf.na'
      },
      {
        id: '8',
        title: 'GRN School Mid-Term Break',
        date: 'September 8-12, 2025',
        type: 'Training',
        description: 'Government school mid-term break training camp',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZGY0O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzVkYjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZGY0O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzVkYjtz',
        aiGenerated: false,
        gradientFrom: 'from-cyan-500',
        gradientTo: 'to-blue-500',
        buttonColor: 'bg-cyan-600 hover:bg-cyan-700',
        venue: 'Multiple locations',
        maxParticipants: 100,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-09-05'),
        requirements: 'Students welcome during mid-term break',
        contactEmail: 'camps@nkf.na'
      },
      {
        id: '9',
        title: 'OGKN National Championship',
        date: 'September 19-20, 2025',
        type: 'Competition',
        description: 'OGKN National Championship - premier OGKN competition',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        aiGenerated: false,
        gradientFrom: 'from-yellow-500',
        gradientTo: 'to-orange-500',
        buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
        venue: 'TBD',
        maxParticipants: 150,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-09-15'),
        requirements: 'Open to all OGKN members',
        contactEmail: 'ogkn.championship@nkf.na'
      },
      {
        id: '10',
        title: 'IOGKF GASHUKU',
        date: 'September 20, 2025',
        type: 'Training',
        description: 'IOGKF Gashuku special training session',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        aiGenerated: false,
        gradientFrom: 'from-green-500',
        gradientTo: 'to-green-600',
        buttonColor: 'bg-green-600 hover:bg-green-700',
        venue: 'TBD',
        maxParticipants: 60,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-09-17'),
        requirements: 'Open to all IOGKF members',
        contactEmail: 'gashuku@nkf.na'
      },
      // OCTOBER 2025
      {
        id: '11',
        title: 'NKF Nationals 2025',
        date: 'October 3-4, 2025',
        type: 'Competition',
        description: 'NKF Nationals 2025 - Premier national karate championship in Oshakati',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
        aiGenerated: false,
        gradientFrom: 'from-yellow-500',
        gradientTo: 'to-orange-500',
        buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
        venue: 'Oshakati',
        maxParticipants: 300,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-09-25'),
        requirements: 'Open to all NKF registered athletes',
        contactEmail: 'nationals@nkf.na'
      },
      // NOVEMBER 2025
      {
        id: '12',
        title: 'NKF Coaches Workshop',
        date: 'November 15, 2025',
        type: 'Training',
        description: 'NKF Coaches Workshop - Professional development for karate coaches',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        customImageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMTBlZDQzO3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzIzYzU1Mjtz',
        aiGenerated: false,
        gradientFrom: 'from-green-500',
        gradientTo: 'to-green-600',
        buttonColor: 'bg-green-600 hover:bg-green-700',
        venue: 'TBD',
        maxParticipants: 50,
        currentParticipants: 0,
        registrationOpen: true,
        registrationDeadline: new Date('2025-11-10'),
        requirements: 'Current NKF coaches and aspiring coaches',
        contactEmail: 'coaches@nkf.na'
      }
    ];
    
    initialEvents.forEach(event => this.events.set(event.id, event));

    // Initialize with sample athletes for testing
    const sampleAthletes: Athlete[] = [
      {
        id: 'athlete-1',
        firstName: 'Sakura',
        secondName: '',
        surname: 'Nakamura',
        email: 'sakura.nakamura@email.com',
        phone: '+264 81 123 4567',
        dateOfBirth: '2005-03-15',
        gender: 'female',
        style: 'Shotokan',
        dojo: 'Windhoek Karate Club',
        city: 'Windhoek',
        region: 'Khomas',
        belt: 'Black Belt (1st Dan)',
        category: 'Junior Female (-59kg)',
        emergencyContactName: 'Hiroshi Nakamura',
        emergencyContactPhone: '+264 81 987 6543',
        medicalConditions: null,
        profileImageUrl: null,
        isActive: true,
        registrationDate: new Date('2025-01-01')
      },
      {
        id: 'athlete-2',
        firstName: 'Johannes',
        secondName: '',
        surname: 'Mukonda',
        email: 'johannes.mukonda@email.com',
        phone: '+264 85 234 5678',
        dateOfBirth: '2003-08-22',
        gender: 'male',
        style: 'Kyokushin',
        dojo: 'Oshakati Martial Arts',
        city: 'Oshakati',
        region: 'Oshana',
        belt: 'Brown Belt (1st Kyu)',
        category: 'Senior Kata Male',
        emergencyContactName: 'Maria Mukonda',
        emergencyContactPhone: '+264 85 876 5432',
        medicalConditions: null,
        profileImageUrl: null,
        isActive: true,
        registrationDate: new Date('2025-01-15')
      },
      {
        id: 'athlete-3',
        firstName: 'Amara',
        secondName: '',
        surname: 'Shipanga',
        email: 'amara.shipanga@email.com',
        phone: '+264 86 345 6789',
        dateOfBirth: '2007-11-08',
        gender: 'female',
        style: 'Goju-Ryu',
        dojo: 'Swakopmund Karate Academy',
        city: 'Swakopmund',
        region: 'Erongo',
        belt: 'Green Belt (7th Kyu)',
        category: 'Junior Kata Female',
        emergencyContactName: 'Peter Shipanga',
        emergencyContactPhone: '+264 86 765 4321',
        medicalConditions: 'Asthma (mild)',
        profileImageUrl: null,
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
      aiGenerated: insertEvent.aiGenerated ?? true,
      currentParticipants: 0,
      registrationDeadline: insertEvent.registrationDeadline || null,
      maxParticipants: insertEvent.maxParticipants || null,
      venue: insertEvent.venue || null,
      requirements: insertEvent.requirements || null,
      contactEmail: insertEvent.contactEmail || null,
      registrationOpen: insertEvent.registrationOpen ?? true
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
      secondName: insertAthlete.secondName || null,
      profileImageUrl: insertAthlete.profileImageUrl || null,
      medicalConditions: insertAthlete.medicalConditions || null,
      isActive: true,
      registrationDate: new Date(),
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
      paymentStatus: "pending",
      notes: insertRegistration.notes || null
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

  async saveContactFormSubmission(submission: any): Promise<void> {
    // In a real implementation, this would save to database
    // For now, we just log the submission for server admin processing
    console.log('Contact form submission saved:', JSON.stringify(submission, null, 2));
  }
}

export const storage = new MemStorage();
