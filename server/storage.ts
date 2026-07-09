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
  
  // Atomically increment event participant count
  incrementEventParticipantCount(eventId: string): Promise<void>;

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
  // Atomically claim a slot; returns false when the category is full
  tryIncrementCategoryEntries(categoryId: string): Promise<boolean>;
  decrementCategoryEntries(categoryId: string): Promise<void>;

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

// NOTE: the former 1,200-line MemStorage class was removed in the 2026-07
// code health upgrade. It was unreachable dead code: server/db.ts throws at
// import time when DATABASE_URL is missing, so the in-memory fallback could
// never be used. Git history preserves it if ever needed.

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

  async incrementEventParticipantCount(eventId: string): Promise<void> {
    await db.update(events)
      .set({ currentParticipants: sql`COALESCE(${events.currentParticipants}, 0) + 1` })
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

  async tryIncrementCategoryEntries(categoryId: string): Promise<boolean> {
    // Single atomic statement: only claims a slot when capacity remains
    // (or when the category has no maxEntries limit).
    const result = await db.update(eventCategories)
      .set({ currentEntries: sql`COALESCE(${eventCategories.currentEntries}, 0) + 1` })
      .where(sql`${eventCategories.id} = ${categoryId} AND (${eventCategories.maxEntries} IS NULL OR COALESCE(${eventCategories.currentEntries}, 0) < ${eventCategories.maxEntries})`)
      .returning({ id: eventCategories.id });
    return result.length > 0;
  }

  async decrementCategoryEntries(categoryId: string): Promise<void> {
    await db.update(eventCategories)
      .set({ currentEntries: sql`GREATEST(COALESCE(${eventCategories.currentEntries}, 0) - 1, 0)` })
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
    // Ensure a sequence row exists (no-op when already present)
    await db.execute(sql`INSERT INTO nkf_athlete_id_sequence (last_issued_number)
      SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM nkf_athlete_id_sequence)`);

    // Single atomic UPDATE: self-corrects drift against existing athlete IDs
    // and increments in one statement, so concurrent calls can never issue
    // the same NKF ID.
    const result = await db.execute(sql`
      UPDATE nkf_athlete_id_sequence
      SET last_issued_number = GREATEST(
            last_issued_number,
            (SELECT COALESCE(MAX(CAST(SUBSTRING(nkf_athlete_id FROM 5) AS INTEGER)), 0)
             FROM athletes WHERE nkf_athlete_id LIKE 'NKF-%')
          ) + 1,
          updated_at = NOW()
      RETURNING last_issued_number`);
    const nextNum: number = (result.rows[0] as any).last_issued_number;
    return `NKF-${nextNum.toString().padStart(6, '0')}`;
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
    // Seeding is best-effort: the app still runs against the database even if
    // the initial seed data could not be inserted.
  }
}

// The database is the single source of truth. Previously the app booted on an
// in-memory store and swapped to the database asynchronously — any requests
// (or a DB blip at startup) during that window silently read/wrote throwaway
// memory. Now storage is the database from the first request.
export const storage: IStorage = new DatabaseStorage();

// Seed initial data in the background (idempotent — guarded by SEEDING_MARKER)
seedDatabase()
  .then(() => console.log('Database seed check complete'))
  .catch(error => console.error('Database seed check failed:', error));
