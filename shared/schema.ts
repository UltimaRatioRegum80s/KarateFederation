import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, date, unique, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  date: text("date").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  customImageUrl: text("custom_image_url"),
  aiGenerated: boolean("ai_generated").default(true),
  gradientFrom: text("gradient_from").notNull(),
  gradientTo: text("gradient_to").notNull(),
  buttonColor: text("button_color").notNull(),
  registrationOpen: boolean("registration_open").default(true),
  maxParticipants: integer("max_participants"),
  currentParticipants: integer("current_participants").default(0),
  registrationDeadline: timestamp("registration_deadline"),
  venue: text("venue"),
  requirements: text("requirements"),
  contactEmail: varchar("contact_email"),
  athleteRegistrationEnabled: boolean("athlete_registration_enabled").default(false),
  styleAdminRegistrationEnabled: boolean("style_admin_registration_enabled").default(false),
  registrationCutoffDate: timestamp("registration_cutoff_date"),
  lateFeeAmount: decimal("late_fee_amount", { precision: 10, scale: 2 }),
  lateFeeStartDate: timestamp("late_fee_start_date"),
  // Phase 3: Fee structure
  baseFee: decimal("base_fee", { precision: 10, scale: 2 }),
  adminFee: decimal("admin_fee", { precision: 10, scale: 2 }),
});

export const athletes = pgTable("athletes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nkfAthleteId: varchar("nkf_athlete_id").unique(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  legalFullName: varchar("legal_full_name"),
  email: varchar("email").unique().notNull(),
  phone: varchar("phone").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  gender: varchar("gender").notNull(),
  nationality: varchar("nationality").notNull(),
  region: varchar("region").notNull(),
  club: varchar("club").notNull(),
  styleName: varchar("style_name"),
  belt: varchar("belt").notNull(),
  category: varchar("category").notNull(),
  emergencyContact: varchar("emergency_contact").notNull(),
  emergencyPhone: varchar("emergency_phone").notNull(),
  medicalConditions: text("medical_conditions"),
  profileImageUrl: text("profile_image_url"),
  birthCertificateUrl: text("birth_certificate_url"),
  passportUrl: text("passport_url"),
  status: varchar("status").default("pending").notNull(),
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by"),
  isActive: boolean("is_active").default(true),
  registrationDate: timestamp("registration_date").defaultNow(),
  // Phase 3: Membership year tracking
  membershipPaidUntilYear: integer("membership_paid_until_year"),
});

export const eventRegistrations = pgTable("event_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id),
  athleteId: varchar("athlete_id").notNull().references(() => athletes.id),
  currentWeight: decimal("current_weight", { precision: 5, scale: 2 }).notNull(), // Current weight in kg
  categories: text("categories").array().notNull(), // Array of categories: kata, kumite, team_kata, team_kumite
  registrationDate: timestamp("registration_date").defaultNow(),
  status: varchar("status").default("pending"),
  paymentStatus: varchar("payment_status").default("pending"),
  notes: text("notes"),
}, (table) => ({
  uniqueRegistration: unique().on(table.eventId, table.athleteId),
}));

export const quickEventRegistrations = pgTable("quick_event_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id),
  eventTitle: varchar("event_title").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  categories: text("categories").array().notNull(),
  notes: text("notes"),
  status: varchar("status").default("pending"),
  registrationDate: timestamp("registration_date").defaultNow(),
});

export const featuredAthletes = pgTable("featured_athletes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  achievement: text("achievement").notNull(),
  discipline: text("discipline").notNull(),
  initials: text("initials").notNull(),
  profileImageUrl: text("profile_image_url"),
  fullBio: text("full_bio"),
  region: text("region"),
  club: text("club"),
  rank: text("rank"),
  displayOrder: integer("display_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sectionBackgrounds = pgTable("section_backgrounds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sectionId: varchar("section_id").notNull().unique(), // e.g. 'events', 'development-programs', 'executive-committee', 'regional-structure'
  backgroundImageUrl: text("background_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// WKF Rankings system
export const wkfRankings = pgTable("wkf_rankings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  athleteId: varchar("athlete_id").notNull().references(() => athletes.id),
  category: varchar("category").notNull(), // Senior, Junior, Under 21, Cadet
  division: varchar("division").notNull(), // Kata Male, Kata Female, Kumite Male, Kumite Female, etc.
  weightClass: varchar("weight_class"), // For kumite divisions
  ranking: integer("ranking").notNull(), // 1, 2, 3, 4 (top 4)
  points: integer("points").notNull().default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueRanking: unique().on(table.category, table.division, table.weightClass, table.ranking),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  currentParticipants: true,
});

export const insertAthleteSchema = createInsertSchema(athletes).omit({
  id: true,
  status: true,
  adminNotes: true,
  reviewedAt: true,
  reviewedBy: true,
  isActive: true,
  registrationDate: true,
});

export const insertEventRegistrationSchema = createInsertSchema(eventRegistrations).omit({
  id: true,
  registrationDate: true,
  status: true,
  paymentStatus: true,
});

export const insertFeaturedAthleteSchema = createInsertSchema(featuredAthletes).omit({
  id: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSectionBackgroundSchema = createInsertSchema(sectionBackgrounds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWkfRankingSchema = createInsertSchema(wkfRankings).omit({
  id: true,
  lastUpdated: true,
  createdAt: true,
});

// Simplified athlete registration schema
export const athleteRegistrationSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  legalFullName: z.string().min(1, "Legal full name (as per birth certificate) is required"),
  dateOfBirth: z.string().refine((date) => {
    const birthDate = new Date(date);
    const age = new Date().getFullYear() - birthDate.getFullYear();
    return age >= 6 && age <= 100;
  }, "Age must be between 6 and 100 years"),
  gender: z.enum(["male", "female"], { required_error: "Please select gender" }),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  nationality: z.string().min(1, "Nationality is required"),
  region: z.string().min(1, "Region is required"),
  club: z.string().min(1, "Club/Dojo is required"),
  belt: z.string().min(1, "Belt level is required"),
  category: z.string().min(1, "Category is required"),
  emergencyContact: z.string().min(1, "Emergency contact name is required"),
  emergencyPhone: z.string().min(1, "Emergency contact phone is required"),
  medicalConditions: z.string().optional(),
});

export const eventRegistrationFormSchema = z.object({
  athleteId: z.string().min(1, "Please select an athlete"),
  eventId: z.string().min(1, "Please select an event"),
  currentWeight: z.string().min(1, "Please enter current weight").refine((val) => {
    const weight = parseFloat(val);
    return !isNaN(weight) && weight > 0 && weight <= 200;
  }, "Weight must be between 0.1 and 200 kg"),
  categories: z.array(z.enum(["kata", "kumite", "team_kata", "team_kumite"])).min(1, "Please select at least one category"),
  notes: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;
export type InsertAthlete = z.infer<typeof insertAthleteSchema>;
export type Athlete = typeof athletes.$inferSelect;
export type InsertEventRegistration = z.infer<typeof insertEventRegistrationSchema>;
export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type QuickEventRegistration = typeof quickEventRegistrations.$inferSelect;
export type InsertQuickEventRegistration = {
  eventId: string;
  eventTitle: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  categories: string[];
  notes?: string | null;
};
export type InsertFeaturedAthlete = z.infer<typeof insertFeaturedAthleteSchema>;
export type FeaturedAthlete = typeof featuredAthletes.$inferSelect;
export type InsertSectionBackground = z.infer<typeof insertSectionBackgroundSchema>;
export type SectionBackground = typeof sectionBackgrounds.$inferSelect;
export type InsertWkfRanking = z.infer<typeof insertWkfRankingSchema>;
export type WkfRanking = typeof wkfRankings.$inferSelect;
export type AthleteRegistrationForm = z.infer<typeof athleteRegistrationSchema>;
export type EventRegistrationForm = z.infer<typeof eventRegistrationFormSchema>;

// Hero content schema
export const heroContent = pgTable("hero_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  affiliatedStyles: varchar("affiliated_styles").notNull().default("15+"),
  registeredAthletes: varchar("registered_athletes").notNull().default("500+"),
  annualEvents: varchar("annual_events").notNull().default("25+"),
  yearsExcellence: varchar("years_excellence").notNull().default("50+"),
  facebookUrl: varchar("facebook_url").default("https://facebook.com/namibiakaratefedera"),
  twitterUrl: varchar("twitter_url").default("https://twitter.com/nkf_namibia"),
  instagramUrl: varchar("instagram_url").default("https://instagram.com/nkf_namibia"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertHeroContentSchema = createInsertSchema(heroContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Contact form schema
export const contactFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters long")
});

// Contact submissions table (for admin inbox)
export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderName: varchar("sender_name").notNull(),
  senderEmail: varchar("sender_email").notNull(),
  subject: varchar("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

export type InsertHeroContent = z.infer<typeof insertHeroContentSchema>;
export type HeroContent = typeof heroContent.$inferSelect;
export type ContactForm = z.infer<typeof contactFormSchema>;
export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;

// NKF Affiliate Styles (Organizations)
export const NKF_STYLES = [
  "Goju-Kai",
  "Okinawan Goju-Ryu Karate Namibia (OGKN)",
  "Karate-Zen Namibia",
  "Ryushinkan International Karate-do Namibia",
  "Japan Shotokan Karate Association Namibia (JSKA Namibia)",
  "International Okinawan Goju-Ryu Karate Federation (IOGKF)",
  "Shitō-ryū (Shitoryu)",
  "Tenshinkan"
] as const;

export type NkfStyle = typeof NKF_STYLES[number];

// Style Admins table - manages style organization administrators
export const styleAdmins = pgTable("style_admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  styleName: varchar("style_name").notNull(),
  accessCode: varchar("access_code").notNull().unique(),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStyleAdminSchema = createInsertSchema(styleAdmins).omit({
  id: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
});

export type InsertStyleAdmin = z.infer<typeof insertStyleAdminSchema>;
export type StyleAdmin = typeof styleAdmins.$inferSelect;

// Discipline and format enums
export const DISCIPLINES = ["kata", "kumite", "team_kata", "team_kumite"] as const;
export type Discipline = typeof DISCIPLINES[number];

export const FORMAT_TYPES = ["elimination", "elimination_repechage", "round_robin"] as const;
export type FormatType = typeof FORMAT_TYPES[number];

// Phase 3: Indemnity and membership status enums
export const INDEMNITY_STATUSES = ["pending", "received", "rejected"] as const;
export type IndemnityStatus = typeof INDEMNITY_STATUSES[number];

export const MEMBERSHIP_STATUSES = ["current", "membership_pending", "unknown"] as const;
export type MembershipStatus = typeof MEMBERSHIP_STATUSES[number];

// Event Categories table - defines divisions/categories for tournament events
export const eventCategories = pgTable("event_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id),
  name: varchar("name").notNull(),
  discipline: varchar("discipline").notNull(),
  formatType: varchar("format_type").notNull().default("elimination"),
  isFormatLocked: boolean("is_format_locked").default(false),
  minAge: integer("min_age"),
  maxAge: integer("max_age"),
  gender: varchar("gender"),
  maxEntries: integer("max_entries"),
  currentEntries: integer("current_entries").default(0),
  seedingEnabled: boolean("seeding_enabled").default(false),
  seedCount: integer("seed_count").default(4),
  twoBronzes: boolean("two_bronzes").default(true),
  displayOrder: integer("display_order").default(0),
  isActive: boolean("is_active").default(true),
  // Phase 3: Per-division entry fee
  entryFee: decimal("entry_fee", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEventCategorySchema = createInsertSchema(eventCategories).omit({
  id: true,
  currentEntries: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEventCategory = z.infer<typeof insertEventCategorySchema>;
export type EventCategory = typeof eventCategories.$inferSelect;

// Tournament Registrations - for Type A events with full category system
export const tournamentRegistrations = pgTable("tournament_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id),
  categoryId: varchar("category_id").notNull().references(() => eventCategories.id),
  athleteId: varchar("athlete_id").references(() => athletes.id),
  isWalkIn: boolean("is_walk_in").default(false),
  nkfAthleteId: varchar("nkf_athlete_id"),
  athleteName: varchar("athlete_name").notNull(),
  athleteClub: varchar("athlete_club"),
  athleteStyleName: varchar("athlete_style_name"),
  ageOnEventDate: integer("age_on_event_date").notNull(),
  registeredBy: varchar("registered_by").notNull(),
  registeredByType: varchar("registered_by_type").notNull(),
  seedPosition: integer("seed_position"),
  status: varchar("status").default("pending").notNull(),
  paymentStatus: varchar("payment_status").default("pending"),
  lateFeeApplied: boolean("late_fee_applied").default(false),
  registrationDate: timestamp("registration_date").defaultNow(),
  notes: text("notes"),
  // Phase 3: Compliance and fee fields
  indemnityStatus: varchar("indemnity_status").default("pending").notNull(),
  indemnityDocumentUrl: text("indemnity_document_url"),
  guardianName: varchar("guardian_name"),
  guardianPhone: varchar("guardian_phone"),
  membershipStatus: varchar("membership_status").default("unknown").notNull(),
  baseFee: decimal("base_fee", { precision: 10, scale: 2 }),
  adminFee: decimal("admin_fee", { precision: 10, scale: 2 }),
  divisionFee: decimal("division_fee", { precision: 10, scale: 2 }),
  lateFeeAmount: decimal("late_fee_amount", { precision: 10, scale: 2 }),
  totalFee: decimal("total_fee", { precision: 10, scale: 2 }),
  indemnityUploadToken: varchar("indemnity_upload_token"),
}, (table) => ({
  uniqueCategoryAthlete: unique().on(table.categoryId, table.athleteId),
}));

export const insertTournamentRegistrationSchema = createInsertSchema(tournamentRegistrations).omit({
  id: true,
  status: true,
  paymentStatus: true,
  registrationDate: true,
});

export type InsertTournamentRegistration = z.infer<typeof insertTournamentRegistrationSchema>;
export type TournamentRegistration = typeof tournamentRegistrations.$inferSelect;

// NKF Athlete ID sequence tracker
export const nkfAthleteIdSequence = pgTable("nkf_athlete_id_sequence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lastIssuedNumber: integer("last_issued_number").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});
