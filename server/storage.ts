import { 
  type User, type InsertUser, 
  type Event, type InsertEvent,
  type Athlete, type InsertAthlete,
  type EventRegistration, type InsertEventRegistration,
  type FeaturedAthlete, type InsertFeaturedAthlete,
  type SectionBackground, type InsertSectionBackground,
  type HeroContent, type InsertHeroContent,
  type WkfRanking, type InsertWkfRanking,
  type QuickEventRegistration, type InsertQuickEventRegistration,
  type ContactSubmission, type InsertContactSubmission,
  type StyleAdmin, type InsertStyleAdmin,
  type EventCategory, type InsertEventCategory,
  type TournamentRegistration, type InsertTournamentRegistration
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, asc, ne, desc, ilike, or, sql } from "drizzle-orm";
import { events, featuredAthletes, athletes, eventRegistrations, users, sectionBackgrounds, heroContent, wkfRankings, quickEventRegistrations, contactSubmissions, styleAdmins, eventCategories, tournamentRegistrations, nkfAthleteIdSequence } from "@shared/schema";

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
  getPendingAthletes(): Promise<Athlete[]>;
  approveAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined>;
  rejectAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined>;

  // Event Registrations
  getAllEventRegistrations(): Promise<EventRegistration[]>;
  getEventRegistration(id: string): Promise<EventRegistration | undefined>;
  getEventRegistrationsByEvent(eventId: string): Promise<EventRegistration[]>;
  getEventRegistrationsByAthlete(athleteId: string): Promise<EventRegistration[]>;
  createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration>;
  updateEventRegistration(id: string, registration: Partial<InsertEventRegistration>): Promise<EventRegistration | undefined>;
  deleteEventRegistration(id: string): Promise<boolean>;

  // Featured Athletes
  getAllFeaturedAthletes(): Promise<FeaturedAthlete[]>;
  getFeaturedAthlete(id: string): Promise<FeaturedAthlete | undefined>;
  createFeaturedAthlete(athlete: InsertFeaturedAthlete): Promise<FeaturedAthlete>;
  updateFeaturedAthlete(id: string, athlete: Partial<InsertFeaturedAthlete>): Promise<FeaturedAthlete | undefined>;
  deleteFeaturedAthlete(id: string): Promise<boolean>;

  // Section Backgrounds
  getSectionBackground(sectionId: string): Promise<SectionBackground | undefined>;
  setSectionBackground(sectionId: string, backgroundImageUrl: string): Promise<SectionBackground>;
  removeSectionBackground(sectionId: string): Promise<boolean>;
  getAllSectionBackgrounds(): Promise<SectionBackground[]>;

  // Hero Content
  getHeroContent(): Promise<HeroContent | undefined>;
  updateHeroContent(content: Partial<InsertHeroContent>): Promise<HeroContent>;

  // WKF Rankings
  getAllWkfRankings(): Promise<WkfRanking[]>;
  getWkfRankingsByCategory(category: string): Promise<WkfRanking[]>;
  createWkfRanking(ranking: InsertWkfRanking): Promise<WkfRanking>;
  updateWkfRanking(id: string, ranking: Partial<InsertWkfRanking>): Promise<WkfRanking | undefined>;
  deleteWkfRanking(id: string): Promise<boolean>;

  // Contact Submissions
  saveContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission>;
  getAllContactSubmissions(): Promise<ContactSubmission[]>;
  markContactSubmissionRead(id: string): Promise<ContactSubmission | undefined>;

  // Quick Event Registrations
  createQuickEventRegistration(registration: InsertQuickEventRegistration): Promise<QuickEventRegistration>;
  getQuickEventRegistrationsByEvent(eventId: string): Promise<QuickEventRegistration[]>;
  
  // Update event participant count
  updateEventParticipantCount(eventId: string, count: number): Promise<void>;

  // Style Admins
  getAllStyleAdmins(): Promise<StyleAdmin[]>;
  getStyleAdmin(id: string): Promise<StyleAdmin | undefined>;
  getStyleAdminByAccessCode(accessCode: string): Promise<StyleAdmin | undefined>;
  getStyleAdminsByStyle(styleName: string): Promise<StyleAdmin[]>;
  createStyleAdmin(admin: InsertStyleAdmin): Promise<StyleAdmin>;
  updateStyleAdmin(id: string, admin: Partial<InsertStyleAdmin>): Promise<StyleAdmin | undefined>;
  deleteStyleAdmin(id: string): Promise<boolean>;
  updateStyleAdminLastLogin(id: string): Promise<void>;

  // Event Categories
  getEventCategories(eventId: string): Promise<EventCategory[]>;
  getEventCategory(id: string): Promise<EventCategory | undefined>;
  createEventCategory(category: InsertEventCategory): Promise<EventCategory>;
  updateEventCategory(id: string, category: Partial<InsertEventCategory>): Promise<EventCategory | undefined>;
  deleteEventCategory(id: string): Promise<boolean>;
  incrementCategoryEntries(categoryId: string): Promise<void>;

  // Tournament Registrations
  getTournamentRegistrations(eventId: string): Promise<TournamentRegistration[]>;
  getTournamentRegistrationsByCategory(categoryId: string): Promise<TournamentRegistration[]>;
  getTournamentRegistration(id: string): Promise<TournamentRegistration | undefined>;
  createTournamentRegistration(registration: InsertTournamentRegistration): Promise<TournamentRegistration>;
  updateTournamentRegistration(id: string, registration: Partial<InsertTournamentRegistration>): Promise<TournamentRegistration | undefined>;
  deleteTournamentRegistration(id: string): Promise<boolean>;
  updateSeedPosition(registrationId: string, seedPosition: number | null): Promise<TournamentRegistration | undefined>;

  // NKF Athlete ID
  getNextNkfAthleteId(): Promise<string>;
  searchAthletesByName(query: string): Promise<Athlete[]>;
  getAthleteByNkfId(nkfAthleteId: string): Promise<Athlete | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: Map<string, Event>;
  private athletes: Map<string, Athlete>;
  private eventRegistrations: Map<string, EventRegistration>;
  private featuredAthletes: Map<string, FeaturedAthlete>;
  private sectionBackgrounds: Map<string, SectionBackground>;
  private quickEventRegistrations: Map<string, QuickEventRegistration>;
  private heroContent: HeroContent | undefined;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    this.athletes = new Map();
    this.eventRegistrations = new Map();
    this.featuredAthletes = new Map();
    this.sectionBackgrounds = new Map();
    this.quickEventRegistrations = new Map();
    this.heroContent = {
      id: '1',
      affiliatedStyles: '15+',
      registeredAthletes: '500+',
      annualEvents: '25+',
      yearsExcellence: '50+',
      facebookUrl: 'https://facebook.com/namibiakaratefederation',
      twitterUrl: 'https://twitter.com/nkf_namibia',
      instagramUrl: 'https://instagram.com/nkf_namibia',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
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
        contactEmail: 'info@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'international@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'officials@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'championship@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'coast@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'nationalteam@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'national.team@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'training@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'camps@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'ogkn.championship@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'gashuku@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'nationals@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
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
        contactEmail: 'coaches@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null,
        baseFee: null,
        adminFee: null
      }
    ];
    
    initialEvents.forEach(event => this.events.set(event.id, event));

    // Initialize with default featured athletes
    const initialFeaturedAthletes: FeaturedAthlete[] = [
      {
        id: '1',
        name: 'Johan Smith',
        achievement: 'National Champion 2024',
        discipline: 'Kumite +84kg',
        initials: 'JS',
        fullBio: 'Johan Smith is a dedicated martial artist who has been training in karate for over 15 years. His journey began at age 8, and through consistent training and determination, he has become one of Namibia\'s top kumite competitors.',
        region: 'Khomas',
        club: 'Windhoek Karate Club',
        rank: 'Shodan (1st Dan)',
        displayOrder: 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '2',
        name: 'Maria Santos',
        achievement: 'Kata World Championship Qualifier',
        discipline: 'Kata Female',
        initials: 'MS',
        fullBio: 'Maria Santos represents the pinnacle of kata excellence in Namibia. Her precise technique and fluid movements have earned her recognition both nationally and internationally.',
        region: 'Erongo',
        club: 'Swakopmund Karate Dojo',
        rank: 'Nidan (2nd Dan)',
        displayOrder: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '3',
        name: 'David Nghipangelwa',
        achievement: 'Junior African Champion',
        discipline: 'Kumite -75kg',
        initials: 'DN',
        fullBio: 'David Nghipangelwa burst onto the scene as a promising young talent. His aggressive yet controlled kumite style has made him a formidable competitor in the junior divisions.',
        region: 'Oshana',
        club: 'Northern Warriors',
        rank: 'Shodan (1st Dan)',
        displayOrder: 2,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '4',
        name: 'Anna Kapenda',
        achievement: 'Regional Kata Champion',
        discipline: 'Kata Female',
        initials: 'AK',
        fullBio: 'Anna Kapenda is known for her exceptional focus and precision in kata performance. She has been training for 12 years and represents the future of Namibian karate.',
        region: 'Hardap',
        club: 'Rehoboth Karate Academy',
        rank: 'Shodan (1st Dan)',
        displayOrder: 3,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '5',
        name: 'Michael Uukule',
        achievement: 'Commonwealth Games Participant',
        discipline: 'Kumite -67kg',
        initials: 'MU',
        fullBio: 'Michael Uukule represented Namibia at the Commonwealth Games, showcasing his explosive kumite techniques and tactical brilliance on the international stage.',
        region: 'Kavango East',
        club: 'Rundu Martial Arts',
        rank: 'Nidan (2nd Dan)',
        displayOrder: 4,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '6',
        name: 'Selma Hamunyela',
        achievement: 'Youth World Championships Finalist',
        discipline: 'Kumite -55kg',
        initials: 'SH',
        fullBio: 'Selma Hamunyela is a rising star in youth karate. Her lightning-fast techniques and strategic approach have earned her recognition as one of Africa\'s most promising young talents.',
        region: 'Ohangwena',
        club: 'Eenhana Karate Club',
        rank: 'Shodan (1st Dan)',
        displayOrder: 5,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '7',
        name: 'Peter Shikongo',
        achievement: 'African Games Medalist',
        discipline: 'Kata Male',
        initials: 'PS',
        fullBio: 'Peter Shikongo brought home a bronze medal from the African Games with his powerful and precise kata performance. His dedication to traditional karate values is inspiring.',
        region: 'Oshikoto',
        club: 'Omuthiya Dojo',
        rank: 'Sandan (3rd Dan)',
        displayOrder: 6,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      },
      {
        id: '8',
        name: 'Isabella Mukambi',
        achievement: 'National Junior Champion',
        discipline: 'Kumite -50kg',
        initials: 'IM',
        fullBio: 'Isabella Mukambi dominates the junior division with her technical excellence and competitive spirit. She trains rigorously and serves as a role model for young female athletes.',
        region: 'Zambezi',
        club: 'Katima Mulilo Karate',
        rank: 'Ikkyu (1st Kyu)',
        displayOrder: 7,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        profileImageUrl: null
      }
    ];

    initialFeaturedAthletes.forEach(athlete => this.featuredAthletes.set(athlete.id, athlete));

    // Initialize with sample athletes for testing
    const sampleAthletes: Athlete[] = [
      {
        id: 'athlete-1',
        nkfAthleteId: null,
        firstName: 'Sakura',
        lastName: 'Nakamura',
        legalFullName: 'Sakura Nakamura',
        email: 'sakura.nakamura@email.com',
        phone: '+264 81 123 4567',
        dateOfBirth: '2005-03-15',
        gender: 'female',
        nationality: 'Namibian',
        region: 'Khomas',
        club: 'Windhoek Karate Club',
        styleName: 'Shotokan',
        belt: 'Black Belt (1st Dan)',
        category: 'Junior Female (-59kg)',
        emergencyContact: 'Hiroshi Nakamura',
        emergencyPhone: '+264 81 987 6543',
        medicalConditions: null,
        profileImageUrl: null,
        birthCertificateUrl: null,
        passportUrl: null,
        status: 'approved',
        adminNotes: null,
        reviewedAt: null,
        reviewedBy: null,
        isActive: true,
        registrationDate: new Date('2025-01-01'),
        membershipPaidUntilYear: null
      },
      {
        id: 'athlete-2',
        nkfAthleteId: null,
        firstName: 'Johannes',
        lastName: 'Mukonda',
        legalFullName: 'Johannes Mukonda',
        email: 'johannes.mukonda@email.com',
        phone: '+264 85 234 5678',
        dateOfBirth: '2003-08-22',
        gender: 'male',
        nationality: 'Namibian',
        region: 'Oshana',
        club: 'Oshakati Martial Arts',
        styleName: 'Kyokushin',
        belt: 'Brown Belt (1st Kyu)',
        category: 'Senior Kata Male',
        emergencyContact: 'Maria Mukonda',
        emergencyPhone: '+264 85 876 5432',
        medicalConditions: null,
        profileImageUrl: null,
        birthCertificateUrl: null,
        passportUrl: null,
        status: 'approved',
        adminNotes: null,
        reviewedAt: null,
        reviewedBy: null,
        isActive: true,
        registrationDate: new Date('2025-01-15'),
        membershipPaidUntilYear: null
      },
      {
        id: 'athlete-3',
        nkfAthleteId: null,
        firstName: 'Amara',
        lastName: 'Shipanga',
        legalFullName: 'Amara Shipanga',
        email: 'amara.shipanga@email.com',
        phone: '+264 86 345 6789',
        dateOfBirth: '2007-11-08',
        gender: 'female',
        nationality: 'Namibian',
        region: 'Erongo',
        club: 'Swakopmund Karate Academy',
        styleName: 'Goju-Ryu',
        belt: 'Green Belt (7th Kyu)',
        category: 'Junior Kata Female',
        emergencyContact: 'Peter Shipanga',
        emergencyPhone: '+264 86 765 4321',
        medicalConditions: 'Asthma (mild)',
        profileImageUrl: null,
        birthCertificateUrl: null,
        passportUrl: null,
        status: 'approved',
        adminNotes: null,
        reviewedAt: null,
        reviewedBy: null,
        isActive: true,
        registrationDate: new Date('2025-01-20'),
        membershipPaidUntilYear: null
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
    const events = Array.from(this.events.values());
    // Sort events chronologically by date
    return events.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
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
      registrationOpen: insertEvent.registrationOpen ?? true,
      athleteRegistrationEnabled: insertEvent.athleteRegistrationEnabled ?? false,
      styleAdminRegistrationEnabled: insertEvent.styleAdminRegistrationEnabled ?? false,
      registrationCutoffDate: insertEvent.registrationCutoffDate || null,
      lateFeeAmount: insertEvent.lateFeeAmount || null,
      lateFeeStartDate: insertEvent.lateFeeStartDate || null,
      baseFee: insertEvent.baseFee ?? null,
      adminFee: insertEvent.adminFee ?? null,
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
      nkfAthleteId: insertAthlete.nkfAthleteId || null,
      legalFullName: insertAthlete.legalFullName || null,
      styleName: insertAthlete.styleName || null,
      profileImageUrl: insertAthlete.profileImageUrl || null,
      birthCertificateUrl: insertAthlete.birthCertificateUrl || null,
      passportUrl: insertAthlete.passportUrl || null,
      medicalConditions: insertAthlete.medicalConditions || null,
      status: 'pending',
      adminNotes: null,
      reviewedAt: null,
      reviewedBy: null,
      isActive: true,
      registrationDate: new Date(),
      membershipPaidUntilYear: insertAthlete.membershipPaidUntilYear ?? null,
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

  async getPendingAthletes(): Promise<Athlete[]> {
    return Array.from(this.athletes.values()).filter(athlete => athlete.status === 'pending');
  }

  async approveAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined> {
    const athlete = this.athletes.get(id);
    if (!athlete) return undefined;
    const updatedAthlete: Athlete = { 
      ...athlete, 
      status: 'approved',
      adminNotes: adminNotes || athlete.adminNotes || null
    };
    this.athletes.set(id, updatedAthlete);
    return updatedAthlete;
  }

  async rejectAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined> {
    const athlete = this.athletes.get(id);
    if (!athlete) return undefined;
    const updatedAthlete: Athlete = { 
      ...athlete, 
      status: 'rejected',
      adminNotes: adminNotes || athlete.adminNotes || null
    };
    this.athletes.set(id, updatedAthlete);
    return updatedAthlete;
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

  // Featured Athletes methods
  async getAllFeaturedAthletes(): Promise<FeaturedAthlete[]> {
    return Array.from(this.featuredAthletes.values()).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  async getFeaturedAthlete(id: string): Promise<FeaturedAthlete | undefined> {
    return this.featuredAthletes.get(id);
  }

  async createFeaturedAthlete(athleteData: InsertFeaturedAthlete): Promise<FeaturedAthlete> {
    const id = randomUUID();
    const athlete: FeaturedAthlete = {
      name: athleteData.name,
      region: athleteData.region || null,
      profileImageUrl: athleteData.profileImageUrl || null,
      achievement: athleteData.achievement,
      discipline: athleteData.discipline,
      initials: athleteData.initials,
      fullBio: athleteData.fullBio || null,
      club: athleteData.club || null,
      rank: athleteData.rank || null,
      displayOrder: athleteData.displayOrder || null,
      id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.featuredAthletes.set(id, athlete);
    return athlete;
  }

  async updateFeaturedAthlete(id: string, athleteUpdate: Partial<InsertFeaturedAthlete>): Promise<FeaturedAthlete | undefined> {
    const existingAthlete = this.featuredAthletes.get(id);
    if (!existingAthlete) return undefined;
    
    const updatedAthlete: FeaturedAthlete = { 
      ...existingAthlete, 
      ...athleteUpdate,
      updatedAt: new Date()
    };
    this.featuredAthletes.set(id, updatedAthlete);
    return updatedAthlete;
  }

  async deleteFeaturedAthlete(id: string): Promise<boolean> {
    return this.featuredAthletes.delete(id);
  }

  // Section Backgrounds
  async getSectionBackground(sectionId: string): Promise<SectionBackground | undefined> {
    return this.sectionBackgrounds.get(sectionId);
  }

  async setSectionBackground(sectionId: string, backgroundImageUrl: string): Promise<SectionBackground> {
    const existing = this.sectionBackgrounds.get(sectionId);
    const background: SectionBackground = {
      id: existing?.id || randomUUID(),
      sectionId,
      backgroundImageUrl,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date()
    };
    this.sectionBackgrounds.set(sectionId, background);
    return background;
  }

  async removeSectionBackground(sectionId: string): Promise<boolean> {
    return this.sectionBackgrounds.delete(sectionId);
  }

  async getAllSectionBackgrounds(): Promise<SectionBackground[]> {
    return Array.from(this.sectionBackgrounds.values());
  }

  private contactSubmissions: Map<string, ContactSubmission> = new Map();

  async saveContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission> {
    const id = randomUUID();
    const contactSubmission: ContactSubmission = {
      id,
      senderName: submission.senderName,
      senderEmail: submission.senderEmail,
      subject: submission.subject || null,
      message: submission.message,
      isRead: false,
      createdAt: new Date()
    };
    this.contactSubmissions.set(id, contactSubmission);
    return contactSubmission;
  }

  async getAllContactSubmissions(): Promise<ContactSubmission[]> {
    return Array.from(this.contactSubmissions.values()).sort((a, b) => 
      (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
    );
  }

  async markContactSubmissionRead(id: string): Promise<ContactSubmission | undefined> {
    const submission = this.contactSubmissions.get(id);
    if (!submission) return undefined;
    submission.isRead = true;
    this.contactSubmissions.set(id, submission);
    return submission;
  }

  // Hero Content methods
  async getHeroContent(): Promise<HeroContent | undefined> {
    return this.heroContent;
  }

  async updateHeroContent(content: Partial<InsertHeroContent>): Promise<HeroContent> {
    if (!this.heroContent) {
      this.heroContent = {
        id: '1',
        affiliatedStyles: content.affiliatedStyles || '15+',
        registeredAthletes: content.registeredAthletes || '500+',
        annualEvents: content.annualEvents || '25+',
        yearsExcellence: content.yearsExcellence || '50+',
        facebookUrl: content.facebookUrl || 'https://facebook.com/namibiakaratefederation',
        twitterUrl: content.twitterUrl || 'https://twitter.com/nkf_namibia',
        instagramUrl: content.instagramUrl || 'https://instagram.com/nkf_namibia',
        createdAt: new Date(),
        updatedAt: new Date()
      };
    } else {
      this.heroContent = {
        ...this.heroContent,
        ...content,
        updatedAt: new Date()
      };
    }
    return this.heroContent;
  }

  // Quick Event Registration methods
  async createQuickEventRegistration(registration: InsertQuickEventRegistration): Promise<QuickEventRegistration> {
    const id = randomUUID();
    const quickRegistration: QuickEventRegistration = {
      id,
      eventId: registration.eventId,
      eventTitle: registration.eventTitle,
      firstName: registration.firstName,
      lastName: registration.lastName,
      email: registration.email,
      phone: registration.phone || null,
      categories: registration.categories,
      notes: registration.notes || null,
      status: 'pending',
      registrationDate: new Date()
    };
    this.quickEventRegistrations.set(id, quickRegistration);
    return quickRegistration;
  }

  async getQuickEventRegistrationsByEvent(eventId: string): Promise<QuickEventRegistration[]> {
    return Array.from(this.quickEventRegistrations.values()).filter(r => r.eventId === eventId);
  }

  async updateEventParticipantCount(eventId: string, count: number): Promise<void> {
    const event = this.events.get(eventId);
    if (event) {
      event.currentParticipants = count;
      this.events.set(eventId, event);
    }
  }

  // Style Admin methods (MemStorage)
  private styleAdmins: Map<string, StyleAdmin> = new Map();

  async getAllStyleAdmins(): Promise<StyleAdmin[]> {
    return Array.from(this.styleAdmins.values());
  }

  async getStyleAdmin(id: string): Promise<StyleAdmin | undefined> {
    return this.styleAdmins.get(id);
  }

  async getStyleAdminByAccessCode(accessCode: string): Promise<StyleAdmin | undefined> {
    return Array.from(this.styleAdmins.values()).find(a => a.accessCode === accessCode);
  }

  async getStyleAdminsByStyle(styleName: string): Promise<StyleAdmin[]> {
    return Array.from(this.styleAdmins.values()).filter(a => a.styleName === styleName);
  }

  async createStyleAdmin(admin: InsertStyleAdmin): Promise<StyleAdmin> {
    const id = randomUUID();
    const styleAdmin: StyleAdmin = {
      id,
      name: admin.name,
      email: admin.email,
      phone: admin.phone || null,
      styleName: admin.styleName,
      accessCode: admin.accessCode,
      isActive: true,
      lastLoginAt: null,
      createdBy: admin.createdBy,
      createdAt: new Date()
    };
    this.styleAdmins.set(id, styleAdmin);
    return styleAdmin;
  }

  async updateStyleAdmin(id: string, admin: Partial<InsertStyleAdmin>): Promise<StyleAdmin | undefined> {
    const existing = this.styleAdmins.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...admin };
    this.styleAdmins.set(id, updated);
    return updated;
  }

  async deleteStyleAdmin(id: string): Promise<boolean> {
    return this.styleAdmins.delete(id);
  }

  async updateStyleAdminLastLogin(id: string): Promise<void> {
    const admin = this.styleAdmins.get(id);
    if (admin) {
      admin.lastLoginAt = new Date();
      this.styleAdmins.set(id, admin);
    }
  }

  // Event Categories methods (MemStorage)
  private eventCategoriesMap: Map<string, EventCategory> = new Map();
  private tournamentRegistrationsMap: Map<string, TournamentRegistration> = new Map();
  private nkfAthleteIdCounter: number = 0;

  async getEventCategories(eventId: string): Promise<EventCategory[]> {
    return Array.from(this.eventCategoriesMap.values()).filter(c => c.eventId === eventId);
  }

  async getEventCategory(id: string): Promise<EventCategory | undefined> {
    return this.eventCategoriesMap.get(id);
  }

  async createEventCategory(category: InsertEventCategory): Promise<EventCategory> {
    const id = randomUUID();
    const eventCategory: EventCategory = {
      id,
      eventId: category.eventId,
      name: category.name,
      discipline: category.discipline,
      formatType: category.formatType || "elimination",
      isFormatLocked: category.isFormatLocked ?? false,
      minAge: category.minAge ?? null,
      maxAge: category.maxAge ?? null,
      gender: category.gender ?? null,
      maxEntries: category.maxEntries ?? null,
      currentEntries: 0,
      seedingEnabled: category.seedingEnabled ?? false,
      seedCount: category.seedCount ?? 4,
      twoBronzes: category.twoBronzes ?? true,
      displayOrder: category.displayOrder ?? 0,
      isActive: true,
      entryFee: category.entryFee ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.eventCategoriesMap.set(id, eventCategory);
    return eventCategory;
  }

  async updateEventCategory(id: string, category: Partial<InsertEventCategory>): Promise<EventCategory | undefined> {
    const existing = this.eventCategoriesMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...category, updatedAt: new Date() };
    this.eventCategoriesMap.set(id, updated);
    return updated;
  }

  async deleteEventCategory(id: string): Promise<boolean> {
    return this.eventCategoriesMap.delete(id);
  }

  async incrementCategoryEntries(categoryId: string): Promise<void> {
    const category = this.eventCategoriesMap.get(categoryId);
    if (category) {
      category.currentEntries = (category.currentEntries || 0) + 1;
      this.eventCategoriesMap.set(categoryId, category);
    }
  }

  // Tournament Registrations methods (MemStorage)
  async getTournamentRegistrations(eventId: string): Promise<TournamentRegistration[]> {
    return Array.from(this.tournamentRegistrationsMap.values()).filter(r => r.eventId === eventId);
  }

  async getTournamentRegistrationsByCategory(categoryId: string): Promise<TournamentRegistration[]> {
    return Array.from(this.tournamentRegistrationsMap.values()).filter(r => r.categoryId === categoryId);
  }

  async getTournamentRegistration(id: string): Promise<TournamentRegistration | undefined> {
    return this.tournamentRegistrationsMap.get(id);
  }

  async createTournamentRegistration(registration: InsertTournamentRegistration): Promise<TournamentRegistration> {
    const id = randomUUID();
    const tournamentReg: TournamentRegistration = {
      id,
      eventId: registration.eventId,
      categoryId: registration.categoryId,
      athleteId: registration.athleteId ?? null,
      isWalkIn: registration.isWalkIn ?? false,
      nkfAthleteId: registration.nkfAthleteId ?? null,
      athleteName: registration.athleteName,
      athleteClub: registration.athleteClub ?? null,
      athleteStyleName: registration.athleteStyleName ?? null,
      ageOnEventDate: registration.ageOnEventDate,
      registeredBy: registration.registeredBy,
      registeredByType: registration.registeredByType,
      seedPosition: registration.seedPosition ?? null,
      status: "pending",
      paymentStatus: "pending",
      lateFeeApplied: registration.lateFeeApplied ?? false,
      registrationDate: new Date(),
      notes: registration.notes ?? null,
      // Phase 3 fields
      indemnityStatus: registration.indemnityStatus ?? "pending",
      indemnityDocumentUrl: registration.indemnityDocumentUrl ?? null,
      guardianName: registration.guardianName ?? null,
      guardianPhone: registration.guardianPhone ?? null,
      membershipStatus: registration.membershipStatus ?? "unknown",
      baseFee: registration.baseFee ?? null,
      adminFee: registration.adminFee ?? null,
      divisionFee: registration.divisionFee ?? null,
      lateFeeAmount: registration.lateFeeAmount ?? null,
      totalFee: registration.totalFee ?? null,
      indemnityUploadToken: registration.indemnityUploadToken ?? null,
    };
    this.tournamentRegistrationsMap.set(id, tournamentReg);
    return tournamentReg;
  }

  async updateTournamentRegistration(id: string, registration: Partial<InsertTournamentRegistration>): Promise<TournamentRegistration | undefined> {
    const existing = this.tournamentRegistrationsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...registration };
    this.tournamentRegistrationsMap.set(id, updated);
    return updated;
  }

  async deleteTournamentRegistration(id: string): Promise<boolean> {
    return this.tournamentRegistrationsMap.delete(id);
  }

  async updateSeedPosition(registrationId: string, seedPosition: number | null): Promise<TournamentRegistration | undefined> {
    const existing = this.tournamentRegistrationsMap.get(registrationId);
    if (!existing) return undefined;
    existing.seedPosition = seedPosition;
    this.tournamentRegistrationsMap.set(registrationId, existing);
    return existing;
  }

  // NKF Athlete ID methods (MemStorage)
  async getNextNkfAthleteId(): Promise<string> {
    this.nkfAthleteIdCounter++;
    return `NKF-${this.nkfAthleteIdCounter.toString().padStart(6, '0')}`;
  }

  async searchAthletesByName(query: string): Promise<Athlete[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.athletes.values()).filter(a => 
      a.firstName.toLowerCase().includes(lowerQuery) || 
      a.lastName.toLowerCase().includes(lowerQuery)
    );
  }

  async getAthleteByNkfId(nkfAthleteId: string): Promise<Athlete | undefined> {
    return Array.from(this.athletes.values()).find(a => a.nkfAthleteId === nkfAthleteId);
  }

  // WKF Rankings methods (MemStorage - stub implementation)
  private wkfRankingsMap: Map<string, WkfRanking> = new Map();

  async getAllWkfRankings(): Promise<WkfRanking[]> {
    return Array.from(this.wkfRankingsMap.values());
  }

  async getWkfRankingsByCategory(category: string): Promise<WkfRanking[]> {
    return Array.from(this.wkfRankingsMap.values()).filter(r => r.category === category);
  }

  async createWkfRanking(ranking: InsertWkfRanking): Promise<WkfRanking> {
    const id = randomUUID();
    const wkfRanking: WkfRanking = {
      id,
      athleteId: ranking.athleteId,
      category: ranking.category,
      division: ranking.division,
      weightClass: ranking.weightClass ?? null,
      ranking: ranking.ranking,
      points: ranking.points ?? 0,
      lastUpdated: new Date(),
      createdAt: new Date()
    };
    this.wkfRankingsMap.set(id, wkfRanking);
    return wkfRanking;
  }

  async updateWkfRanking(id: string, ranking: Partial<InsertWkfRanking>): Promise<WkfRanking | undefined> {
    const existing = this.wkfRankingsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...ranking, lastUpdated: new Date() };
    this.wkfRankingsMap.set(id, updated);
    return updated;
  }

  async deleteWkfRanking(id: string): Promise<boolean> {
    return this.wkfRankingsMap.delete(id);
  }
}

// Database storage implementation

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // Events
  async getAllEvents(): Promise<Event[]> {
    // Filter out system seeding marker
    return await db.select().from(events).where(ne(events.id, 'SEEDING_MARKER')).orderBy(asc(events.date));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(eventData: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(eventData).returning();
    return event;
  }

  async updateEvent(id: string, eventUpdate: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db.update(events).set(eventUpdate).where(eq(events.id, id)).returning();
    return event;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const result = await db.delete(events).where(eq(events.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Athletes
  async getAllAthletes(): Promise<Athlete[]> {
    return await db.select().from(athletes);
  }

  async getAthlete(id: string): Promise<Athlete | undefined> {
    const [athlete] = await db.select().from(athletes).where(eq(athletes.id, id));
    return athlete;
  }

  async getAthleteByEmail(email: string): Promise<Athlete | undefined> {
    const [athlete] = await db.select().from(athletes).where(eq(athletes.email, email));
    return athlete;
  }

  async createAthlete(athleteData: InsertAthlete): Promise<Athlete> {
    const [athlete] = await db.insert(athletes).values(athleteData).returning();
    return athlete;
  }

  async updateAthlete(id: string, athleteUpdate: Partial<InsertAthlete>): Promise<Athlete | undefined> {
    const [athlete] = await db.update(athletes).set(athleteUpdate).where(eq(athletes.id, id)).returning();
    return athlete;
  }

  async deleteAthlete(id: string): Promise<boolean> {
    const result = await db.delete(athletes).where(eq(athletes.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getPendingAthletes(): Promise<Athlete[]> {
    return await db.select().from(athletes).where(eq(athletes.status, 'pending'));
  }

  async approveAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined> {
    const updateData: Record<string, any> = { status: 'approved', reviewedAt: new Date() };
    if (adminNotes) updateData.adminNotes = adminNotes;
    const [athlete] = await db.update(athletes).set(updateData as any).where(eq(athletes.id, id)).returning();
    return athlete;
  }

  async rejectAthlete(id: string, adminNotes?: string): Promise<Athlete | undefined> {
    const updateData: Record<string, any> = { status: 'rejected', reviewedAt: new Date() };
    if (adminNotes) updateData.adminNotes = adminNotes;
    const [athlete] = await db.update(athletes).set(updateData as any).where(eq(athletes.id, id)).returning();
    return athlete;
  }

  // Event Registrations
  async getAllEventRegistrations(): Promise<EventRegistration[]> {
    return await db.select().from(eventRegistrations);
  }

  async getEventRegistration(id: string): Promise<EventRegistration | undefined> {
    const [registration] = await db.select().from(eventRegistrations).where(eq(eventRegistrations.id, id));
    return registration;
  }

  async getEventRegistrationsByEvent(eventId: string): Promise<EventRegistration[]> {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, eventId));
  }

  async getEventRegistrationsByAthlete(athleteId: string): Promise<EventRegistration[]> {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.athleteId, athleteId));
  }

  async createEventRegistration(registrationData: InsertEventRegistration): Promise<EventRegistration> {
    const [registration] = await db.insert(eventRegistrations).values(registrationData).returning();
    
    // Update event participant count
    const eventRegistrationsCount = await db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, registrationData.eventId));
    await db.update(events)
      .set({ currentParticipants: eventRegistrationsCount.length })
      .where(eq(events.id, registrationData.eventId));
    
    return registration;
  }

  async updateEventRegistration(id: string, registrationUpdate: Partial<InsertEventRegistration>): Promise<EventRegistration | undefined> {
    const [registration] = await db.update(eventRegistrations).set(registrationUpdate).where(eq(eventRegistrations.id, id)).returning();
    return registration;
  }

  async deleteEventRegistration(id: string): Promise<boolean> {
    const result = await db.delete(eventRegistrations).where(eq(eventRegistrations.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Featured Athletes
  async getAllFeaturedAthletes(): Promise<FeaturedAthlete[]> {
    return await db.select().from(featuredAthletes).orderBy(asc(featuredAthletes.displayOrder));
  }

  async getFeaturedAthlete(id: string): Promise<FeaturedAthlete | undefined> {
    const [athlete] = await db.select().from(featuredAthletes).where(eq(featuredAthletes.id, id));
    return athlete;
  }

  async createFeaturedAthlete(athleteData: InsertFeaturedAthlete): Promise<FeaturedAthlete> {
    const [athlete] = await db.insert(featuredAthletes).values(athleteData).returning();
    return athlete;
  }

  async updateFeaturedAthlete(id: string, athleteUpdate: Partial<InsertFeaturedAthlete>): Promise<FeaturedAthlete | undefined> {
    const [athlete] = await db.update(featuredAthletes).set(athleteUpdate).where(eq(featuredAthletes.id, id)).returning();
    return athlete;
  }

  async deleteFeaturedAthlete(id: string): Promise<boolean> {
    const result = await db.delete(featuredAthletes).where(eq(featuredAthletes.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Section Backgrounds
  async getSectionBackground(sectionId: string): Promise<SectionBackground | undefined> {
    const [background] = await db.select().from(sectionBackgrounds).where(eq(sectionBackgrounds.sectionId, sectionId));
    return background;
  }

  async setSectionBackground(sectionId: string, backgroundImageUrl: string): Promise<SectionBackground> {
    const [existing] = await db.select().from(sectionBackgrounds).where(eq(sectionBackgrounds.sectionId, sectionId));
    
    if (existing) {
      // Update existing record
      const [updated] = await db.update(sectionBackgrounds)
        .set({ backgroundImageUrl, updatedAt: new Date() })
        .where(eq(sectionBackgrounds.sectionId, sectionId))
        .returning();
      return updated;
    } else {
      // Create new record
      const [created] = await db.insert(sectionBackgrounds)
        .values({ sectionId, backgroundImageUrl })
        .returning();
      return created;
    }
  }

  async removeSectionBackground(sectionId: string): Promise<boolean> {
    const result = await db.delete(sectionBackgrounds).where(eq(sectionBackgrounds.sectionId, sectionId));
    return (result.rowCount || 0) > 0;
  }

  async getAllSectionBackgrounds(): Promise<SectionBackground[]> {
    return await db.select().from(sectionBackgrounds);
  }

  async saveContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission> {
    const [created] = await db.insert(contactSubmissions).values({
      senderName: submission.senderName,
      senderEmail: submission.senderEmail,
      subject: submission.subject,
      message: submission.message
    }).returning();
    return created;
  }

  async getAllContactSubmissions(): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  }

  async markContactSubmissionRead(id: string): Promise<ContactSubmission | undefined> {
    const [updated] = await db.update(contactSubmissions)
      .set({ isRead: true })
      .where(eq(contactSubmissions.id, id))
      .returning();
    return updated;
  }

  // Hero Content methods
  async getHeroContent(): Promise<HeroContent | undefined> {
    const [content] = await db.select().from(heroContent).limit(1);
    return content;
  }

  async updateHeroContent(content: Partial<InsertHeroContent>): Promise<HeroContent> {
    // Check if hero content exists
    const [existing] = await db.select().from(heroContent).limit(1);
    
    if (existing) {
      // Update existing content
      const [updated] = await db
        .update(heroContent)
        .set({ ...content, updatedAt: new Date() })
        .where(eq(heroContent.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new content
      const [created] = await db
        .insert(heroContent)
        .values(content)
        .returning();
      return created;
    }
  }

  // Quick Event Registration methods
  async createQuickEventRegistration(registration: InsertQuickEventRegistration): Promise<QuickEventRegistration> {
    const [created] = await db
      .insert(quickEventRegistrations)
      .values({
        eventId: registration.eventId,
        eventTitle: registration.eventTitle,
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        phone: registration.phone,
        categories: registration.categories,
        notes: registration.notes,
      })
      .returning();
    return created;
  }

  async getQuickEventRegistrationsByEvent(eventId: string): Promise<QuickEventRegistration[]> {
    return await db.select().from(quickEventRegistrations).where(eq(quickEventRegistrations.eventId, eventId));
  }

  async updateEventParticipantCount(eventId: string, count: number): Promise<void> {
    await db.update(events)
      .set({ currentParticipants: count })
      .where(eq(events.id, eventId));
  }

  // Style Admin methods (DatabaseStorage)
  async getAllStyleAdmins(): Promise<StyleAdmin[]> {
    return await db.select().from(styleAdmins).orderBy(asc(styleAdmins.styleName));
  }

  async getStyleAdmin(id: string): Promise<StyleAdmin | undefined> {
    const [admin] = await db.select().from(styleAdmins).where(eq(styleAdmins.id, id));
    return admin;
  }

  async getStyleAdminByAccessCode(accessCode: string): Promise<StyleAdmin | undefined> {
    const [admin] = await db.select().from(styleAdmins).where(eq(styleAdmins.accessCode, accessCode));
    return admin;
  }

  async getStyleAdminsByStyle(styleName: string): Promise<StyleAdmin[]> {
    return await db.select().from(styleAdmins).where(eq(styleAdmins.styleName, styleName));
  }

  async createStyleAdmin(admin: InsertStyleAdmin): Promise<StyleAdmin> {
    const [created] = await db.insert(styleAdmins).values(admin).returning();
    return created;
  }

  async updateStyleAdmin(id: string, admin: Partial<InsertStyleAdmin>): Promise<StyleAdmin | undefined> {
    const [updated] = await db.update(styleAdmins).set(admin).where(eq(styleAdmins.id, id)).returning();
    return updated;
  }

  async deleteStyleAdmin(id: string): Promise<boolean> {
    const result = await db.delete(styleAdmins).where(eq(styleAdmins.id, id));
    return (result.rowCount || 0) > 0;
  }

  async updateStyleAdminLastLogin(id: string): Promise<void> {
    await db.update(styleAdmins).set({ lastLoginAt: new Date() }).where(eq(styleAdmins.id, id));
  }

  // Event Categories methods (DatabaseStorage)
  async getEventCategories(eventId: string): Promise<EventCategory[]> {
    return await db.select().from(eventCategories).where(eq(eventCategories.eventId, eventId)).orderBy(asc(eventCategories.displayOrder));
  }

  async getEventCategory(id: string): Promise<EventCategory | undefined> {
    const [category] = await db.select().from(eventCategories).where(eq(eventCategories.id, id));
    return category;
  }

  async createEventCategory(category: InsertEventCategory): Promise<EventCategory> {
    const [created] = await db.insert(eventCategories).values(category).returning();
    return created;
  }

  async updateEventCategory(id: string, category: Partial<InsertEventCategory>): Promise<EventCategory | undefined> {
    const [updated] = await db.update(eventCategories).set({ ...category, updatedAt: new Date() }).where(eq(eventCategories.id, id)).returning();
    return updated;
  }

  async deleteEventCategory(id: string): Promise<boolean> {
    const result = await db.delete(eventCategories).where(eq(eventCategories.id, id));
    return (result.rowCount || 0) > 0;
  }

  async incrementCategoryEntries(categoryId: string): Promise<void> {
    await db.update(eventCategories)
      .set({ currentEntries: sql`COALESCE(${eventCategories.currentEntries}, 0) + 1` })
      .where(eq(eventCategories.id, categoryId));
  }

  // Tournament Registrations methods (DatabaseStorage)
  async getTournamentRegistrations(eventId: string): Promise<TournamentRegistration[]> {
    return await db.select().from(tournamentRegistrations).where(eq(tournamentRegistrations.eventId, eventId));
  }

  async getTournamentRegistrationsByCategory(categoryId: string): Promise<TournamentRegistration[]> {
    return await db.select().from(tournamentRegistrations).where(eq(tournamentRegistrations.categoryId, categoryId));
  }

  async getTournamentRegistration(id: string): Promise<TournamentRegistration | undefined> {
    const [registration] = await db.select().from(tournamentRegistrations).where(eq(tournamentRegistrations.id, id));
    return registration;
  }

  async createTournamentRegistration(registration: InsertTournamentRegistration): Promise<TournamentRegistration> {
    const [created] = await db.insert(tournamentRegistrations).values(registration).returning();
    return created;
  }

  async updateTournamentRegistration(id: string, registration: Partial<InsertTournamentRegistration>): Promise<TournamentRegistration | undefined> {
    const [updated] = await db.update(tournamentRegistrations).set(registration).where(eq(tournamentRegistrations.id, id)).returning();
    return updated;
  }

  async deleteTournamentRegistration(id: string): Promise<boolean> {
    const result = await db.delete(tournamentRegistrations).where(eq(tournamentRegistrations.id, id));
    return (result.rowCount || 0) > 0;
  }

  async updateSeedPosition(registrationId: string, seedPosition: number | null): Promise<TournamentRegistration | undefined> {
    const [updated] = await db.update(tournamentRegistrations)
      .set({ seedPosition })
      .where(eq(tournamentRegistrations.id, registrationId))
      .returning();
    return updated;
  }

  // NKF Athlete ID methods (DatabaseStorage)
  async getNextNkfAthleteId(): Promise<string> {
    // First ensure the sequence is at least as high as the max existing NKF ID
    // to guard against sequence drift (e.g. after direct DB seeding)
    const existingMax = await db.execute(
      sql`SELECT COALESCE(MAX(CAST(SUBSTRING(nkf_athlete_id FROM 5) AS INTEGER)), 0) AS max_num FROM athletes WHERE nkf_athlete_id LIKE 'NKF-%'`
    );
    const maxExisting: number = (existingMax.rows[0] as any).max_num ?? 0;

    const [seq] = await db.select().from(nkfAthleteIdSequence);
    if (!seq) {
      const [inserted] = await db.insert(nkfAthleteIdSequence)
        .values({ lastIssuedNumber: maxExisting + 1 })
        .returning();
      return `NKF-${inserted.lastIssuedNumber.toString().padStart(6, '0')}`;
    }

    const nextNum = Math.max(seq.lastIssuedNumber, maxExisting) + 1;
    const [result] = await db.update(nkfAthleteIdSequence)
      .set({ lastIssuedNumber: nextNum, updatedAt: new Date() })
      .returning();

    return `NKF-${result.lastIssuedNumber.toString().padStart(6, '0')}`;
  }

  async searchAthletesByName(query: string): Promise<Athlete[]> {
    const pattern = `%${query}%`;
    return await db.select().from(athletes).where(
      or(
        ilike(athletes.firstName, pattern),
        ilike(athletes.lastName, pattern)
      )
    );
  }

  async getAthleteByNkfId(nkfAthleteId: string): Promise<Athlete | undefined> {
    const [athlete] = await db.select().from(athletes).where(eq(athletes.nkfAthleteId, nkfAthleteId));
    return athlete;
  }

  // WKF Rankings methods (DatabaseStorage)
  async getAllWkfRankings(): Promise<WkfRanking[]> {
    return await db.select().from(wkfRankings);
  }

  async getWkfRankingsByCategory(category: string): Promise<WkfRanking[]> {
    return await db.select().from(wkfRankings).where(eq(wkfRankings.category, category));
  }

  async createWkfRanking(ranking: InsertWkfRanking): Promise<WkfRanking> {
    const [wkfRanking] = await db.insert(wkfRankings).values(ranking).returning();
    return wkfRanking;
  }

  async updateWkfRanking(id: string, ranking: Partial<InsertWkfRanking>): Promise<WkfRanking | undefined> {
    const [updated] = await db.update(wkfRankings).set({ ...ranking, lastUpdated: new Date() }).where(eq(wkfRankings.id, id)).returning();
    return updated;
  }

  async deleteWkfRanking(id: string): Promise<boolean> {
    const result = await db.delete(wkfRankings).where(eq(wkfRankings.id, id));
    return (result.rowCount || 0) > 0;
  }
}

// Initialize database with default data - but only on first run
async function seedDatabase() {
  try {
    // Create a table to track if we've seeded before
    const hasSeedingRecord = await db.select().from(events).where(eq(events.id, 'SEEDING_MARKER')).limit(1);
    
    // Check if we have seeded before
    if (hasSeedingRecord.length === 0) {
      console.log('First time seeding database with initial events...');
      
      // Add a seeding marker so we don't re-seed later
      await db.insert(events).values({
        id: 'SEEDING_MARKER',
        title: '__SEEDING_COMPLETE__',
        date: 'N/A',
        type: 'System',
        description: 'Database seeding completion marker - do not delete',
        gradientFrom: 'from-gray-500',
        gradientTo: 'to-gray-600',
        buttonColor: 'bg-gray-600',
        venue: 'System',
        registrationOpen: false,
        requirements: 'System marker',
        contactEmail: 'system@nkf.na'
      });
      
      // Insert all the initial events
      const initialEvents = [
        {
          title: 'OGKN GASHUKU',
          date: 'August 1-2, 2025',
          type: 'Training',
          description: 'OGKN Gashuku training camp - intensive karate training session',
          imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSJ1cmwoI2dyYWQpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9ImdyYWQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgo8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMzk4M2Y2O3N0b3Atb3BhY2l0eToxIiAvPgo8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM4YjVjZjY7c3RvcC1vcGFjaXR5OjEiIC8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwLDEyNSkiPgo8cGF0aCBkPSJNLTI4LC0yNSBMLTgsLTQ1IEw4LC0zMCBMMjgsLTE1IEwyMywwIEwzOCwyMCBMMTgsNDAgTC0yLDI1IEwtMjIsNDAgTS00MiwxNSBMLTI3LDAgTS00MC0xNSBaIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxlbGxpcHNlIGN4PSIwIiBjeT0iLTM1IiByeD0iOCIgcnk9IjEwIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC45Ii8+CjxjaXJjbGUgY3g9IjMxMCIgY3k9IjcwIiByPSIyNSIgZmlsbD0iZ29sZCIgb3BhY2l0eT0iMC44Ii8+CjwvZz4KPHRLEGEGEWEGEWEGEWEGEWEGEWEGEXR4PSIyMDAiIHk9IjIyMCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkNvbXBldGl0aW9uPC90ZXh0Pgo8L3N2Zz4=',
          gradientFrom: 'from-green-500',
          gradientTo: 'to-green-600',
          buttonColor: 'bg-green-600 hover:bg-green-700',
          venue: 'TBD',
          maxParticipants: 50,
          currentParticipants: 0,
          registrationOpen: true,
          registrationDeadline: new Date('2025-07-25'),
          requirements: 'Open to all OGKN members',
          contactEmail: 'info@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null
        },
        {
          title: 'NKF Nationals 2025',
          date: 'October 3-4, 2025',
          type: 'Competition',
          description: 'NKF Nationals 2025 - Premier national karate championship in Oshakati',
          imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojZGM5ZDE3O3N0b3Atb3BhY2l0eToxIiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6I2Y0ZDQ0Mztz',
          gradientFrom: 'from-yellow-500',
          gradientTo: 'to-orange-500',
          buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
          venue: 'Oshakati',
          maxParticipants: 300,
          currentParticipants: 0,
          registrationOpen: true,
          registrationDeadline: new Date('2025-09-25'),
          requirements: 'Open to all NKF registered athletes',
          contactEmail: 'nationals@nkf.na',
        athleteRegistrationEnabled: false,
        styleAdminRegistrationEnabled: false,
        registrationCutoffDate: null,
        lateFeeAmount: null,
        lateFeeStartDate: null
        }
      ];
      
      await db.insert(events).values(initialEvents);
      
      // Insert initial featured athletes
      const initialFeaturedAthletes = [
        {
          name: 'Johan Smith',
          achievement: 'National Champion 2024',
          discipline: 'Kumite +84kg',
          initials: 'JS',
          full_bio: 'Johan Smith is a dedicated martial artist who has been training in karate for over 15 years. His journey began at age 8, and through consistent training and determination, he has become one of Namibia\'s top kumite competitors.',
          region: 'Khomas',
          club: 'Windhoek Karate Club',
          rank: 'Shodan (1st Dan)',
          display_order: 0
        },
        {
          name: 'Maria Santos',
          achievement: 'Kata World Championship Qualifier',
          discipline: 'Kata Female',
          initials: 'MS',
          full_bio: 'Maria Santos represents the pinnacle of kata excellence in Namibia. Her precise technique and fluid movements have earned her recognition both nationally and internationally.',
          region: 'Erongo',
          club: 'Swakopmund Karate Dojo',
          rank: 'Nidan (2nd Dan)',
          display_order: 1
        },
        {
          name: 'David Nghipangelwa',
          achievement: 'Junior African Champion',
          discipline: 'Kumite -75kg',
          initials: 'DN',
          full_bio: 'David Nghipangelwa burst onto the scene as a promising young talent. His aggressive yet controlled kumite style has made him a formidable competitor in the junior divisions.',
          region: 'Oshana',
          club: 'Northern Warriors',
          rank: 'Shodan (1st Dan)',
          display_order: 2
        },
        {
          name: 'Lineekela Nangula',
          achievement: 'Commonwealth Games Bronze',
          discipline: 'Kumite -55kg',
          initials: 'LN',
          full_bio: 'Lineekela Nangula made history as the first Namibian to medal at Commonwealth Games in karate. Her lightning-fast techniques and strategic fighting style inspire the next generation.',
          region: 'Erongo',
          club: 'Swakopmund Karate Club',
          rank: 'Nidan (2nd Dan)',
          display_order: 3
        },
        {
          name: 'Johannes Shaanika',
          achievement: 'Continental Kata Champion',
          discipline: 'Kata Senior Male',
          initials: 'JS',
          full_bio: 'Johannes Shaanika is known for his powerful and precise kata performances. His deep understanding of traditional forms and modern competition standards makes him a feared competitor.',
          region: 'Oshikoto',
          club: 'Tsumeb Martial Arts',
          rank: 'Sandan (3rd Dan)',
          display_order: 4
        },
        {
          name: 'Maria Hamunyela',
          achievement: 'Youth World Championships Silver',
          discipline: 'Kumite -50kg',
          initials: 'MH',
          full_bio: 'Maria Hamunyela is a rising star in youth karate. Her technical excellence and fighting spirit earned her a silver medal at the Youth World Championships.',
          region: 'Ohangwena',
          club: 'Eenhana Karate Dojo',
          rank: 'Ikkyu (1st Kyu)',
          display_order: 5
        },
        {
          name: 'Andreas Nakanyala',
          achievement: 'African Championships Bronze',
          discipline: 'Kumite -84kg',
          initials: 'AN',
          full_bio: 'Andreas Nakanyala combines traditional karate values with modern competition techniques. His bronze medal at African Championships showcases his dedication and skill.',
          region: 'Kavango East',
          club: 'Rundu Fighting Academy',
          rank: 'Shodan (1st Dan)',
          display_order: 6
        },
        {
          name: 'Selma Mungunda',
          achievement: 'National Team Captain',
          discipline: 'Kata & Kumite',
          initials: 'SM',
          full_bio: 'Selma Mungunda leads by example as national team captain. Her versatility in both kata and kumite makes her one of Namibia\'s most complete karateka.',
          region: 'Hardap',
          club: 'Mariental Karate Club',
          rank: 'Nidan (2nd Dan)',
          display_order: 7
        },
        {
          name: 'Petrus Iileka',
          achievement: 'Junior National Champion',
          discipline: 'Kumite -76kg',
          initials: 'PI',
          full_bio: 'Petrus Iileka is the future of Namibian karate. His explosive techniques and competitive mindset have already earned him junior national championship titles.',
          region: 'Omusati',
          club: 'Outapi Sports Club',
          rank: 'Ikkyu (1st Kyu)',
          display_order: 8
        }
      ];
      
      await db.insert(featuredAthletes).values(initialFeaturedAthletes);
      
      // Insert initial athletes for testing - using exact database column names
      const initialAthletes = [
        {
          first_name: 'Sakura',
          last_name: 'Nakamura', 
          email: 'sakura.nakamura@email.com',
          phone: '+264 81 123 4567',
          date_of_birth: '2005-03-15',
          gender: 'female',
          nationality: 'Namibian',
          region: 'Khomas',
          club: 'Windhoek Karate Club',
          belt: 'Black Belt (1st Dan)', 
          category: 'Junior Female (-59kg)',
          emergency_contact: 'Hiroshi Nakamura',
          emergency_phone: '+264 81 987 6543',
          medical_conditions: null,
          profile_image_url: null,
          is_active: true,
          registration_date: new Date('2025-01-01')
        },
        {
          first_name: 'Johannes',
          last_name: 'Mukonda',
          email: 'johannes.mukonda@email.com',
          phone: '+264 85 234 5678',
          date_of_birth: '2003-08-22',
          gender: 'male',
          nationality: 'Namibian',
          region: 'Oshana',
          club: 'Oshakati Martial Arts',
          belt: 'Brown Belt (1st Kyu)',
          category: 'Senior Kata Male',
          emergency_contact: 'Maria Mukonda',
          emergency_phone: '+264 85 876 5432',
          medical_conditions: null,
          profile_image_url: null,
          is_active: true,
          registration_date: new Date('2025-01-15')
        },
        {
          first_name: 'Amara',
          last_name: 'Shipanga',
          email: 'amara.shipanga@email.com',
          phone: '+264 86 345 6789',
          date_of_birth: '2007-11-08',
          gender: 'female',
          nationality: 'Namibian',
          region: 'Hardap',
          club: 'Rehoboth Karate Academy',
          belt: 'Green Belt (6th Kyu)',
          category: 'Cadet Female (-47kg)',
          emergency_contact: 'Thomas Shipanga',
          emergency_phone: '+264 86 987 6543',
          medical_conditions: 'Mild asthma',
          profile_image_url: null,
          is_active: true,
          registration_date: new Date('2025-02-01')
        },
        {
          first_name: 'Petrus',
          last_name: 'Shikongo',
          email: 'petrus.shikongo@email.com',
          phone: '+264 87 456 7890',
          date_of_birth: '2001-06-30',
          gender: 'male',
          nationality: 'Namibian',
          region: 'Oshikoto',
          club: 'Omuthiya Dojo',
          belt: 'Black Belt (2nd Dan)',
          category: 'Senior Kumite Male (-75kg)',
          emergency_contact: 'Anna Shikongo',
          emergency_phone: '+264 87 654 3210',
          medical_conditions: null,
          profile_image_url: null,
          is_active: true,
          registration_date: new Date('2025-01-20')
        },
        {
          first_name: 'Helena',  
          last_name: 'Hamunyela',
          email: 'helena.hamunyela@email.com',
          phone: '+264 88 567 8901',
          date_of_birth: '2004-12-12',
          gender: 'female',
          nationality: 'Namibian',
          region: 'Ohangwena',
          club: 'Eenhana Karate Club',
          belt: 'Brown Belt (2nd Kyu)',
          category: 'Junior Female (-55kg)',
          emergency_contact: 'Simon Hamunyela',
          emergency_phone: '+264 88 890 1234',
          medical_conditions: null,
          profile_image_url: null,
          is_active: true,
          registration_date: new Date('2025-01-28')
        }
      ];
      
      // Use only the columns that exist in the actual database (camelCase as per schema)
      const athletesSimplified = initialAthletes.map(athlete => ({
        nkfAthleteId: null,
        firstName: athlete.first_name,
        lastName: athlete.last_name,
        legalFullName: athlete.first_name + ' ' + athlete.last_name,
        email: athlete.email,
        phone: athlete.phone,
        dateOfBirth: athlete.date_of_birth,
        gender: athlete.gender,
        nationality: 'Namibian',
        region: athlete.region,
        club: athlete.club,
        styleName: 'Shotokan', // Default style since not in source data
        belt: athlete.belt,
        category: athlete.category,
        emergencyContact: athlete.emergency_contact,
        emergencyPhone: athlete.emergency_phone,
        medicalConditions: athlete.medical_conditions,
        profileImageUrl: athlete.profile_image_url,
        birthCertificateUrl: null,
        passportUrl: null,
        status: 'approved',
        adminNotes: null,
        reviewedAt: null,
        reviewedBy: null,
        isActive: athlete.is_active,
        registrationDate: athlete.registration_date
      }));
      
      await db.insert(athletes).values(athletesSimplified);
      
      console.log('Database seeding completed successfully');
    } else {
      console.log('Database already seeded, skipping initial data insertion...');
    }
  } catch (error) {
    console.error('Database seeding failed:', error);
    // Fall back to MemStorage if database fails
    return new MemStorage();
  }
  return new DatabaseStorage();
}

// Initialize storage with fallback
export let storage: IStorage = new MemStorage();

// Initialize database storage asynchronously
seedDatabase().then(dbStorage => {
  storage = dbStorage;
  console.log('Successfully switched to database storage');
}).catch(error => {
  console.error('Database initialization failed, using memory storage:', error);
});
