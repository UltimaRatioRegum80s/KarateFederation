import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertEventSchema, 
  athleteRegistrationSchema, 
  eventRegistrationFormSchema,
  insertEventRegistrationSchema,
  contactFormSchema,
  insertFeaturedAthleteSchema,
  insertStyleAdminSchema,
  NKF_STYLES
} from "@shared/schema";
import multer from "multer";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// ==================== ADMIN AUTH & RATE LIMITING ====================

// Admin password: configurable via env, defaults to the governed value so
// existing behaviour is preserved. Set ADMIN_PASSWORD in production secrets.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "NKF2025!";

// Constant-time string comparison to prevent timing attacks
function isAdminPassword(candidate: unknown): boolean {
  if (typeof candidate !== "string" || candidate.length === 0) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(ADMIN_PASSWORD);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Minimal in-memory rate limiter (per IP, sliding window)
function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: any, res: any, next: any) => {
    const now = Date.now();
    const key = (req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.ip || "unknown").trim();
    const timestamps = (hits.get(key) || []).filter(t => now - t < windowMs);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }
    timestamps.push(now);
    hits.set(key, timestamps);
    // Opportunistic cleanup to bound memory
    if (hits.size > 5000) {
      hits.forEach((stamps, k) => {
        if (stamps.every((t) => now - t >= windowMs)) hits.delete(k);
      });
    }
    next();
  };
}

const loginLimiter = createRateLimiter(10, 15 * 60 * 1000);      // 10 attempts / 15 min
const submissionLimiter = createRateLimiter(30, 15 * 60 * 1000); // 30 submissions / 15 min

// ==================== FILE UPLOAD CONFIG ====================

// Allowed extension → MIME type map (validates both, not just extension)
const DOCUMENT_TYPES: Record<string, string[]> = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ".txt": ["text/plain"],
};
const MEDIA_TYPES: Record<string, string[]> = {
  ".pdf": ["application/pdf"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".gif": ["image/gif"],
};

function makeFileFilter(allowed: Record<string, string[]>, errorMessage: string) {
  return (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimes = allowed[ext];
    if (mimes && mimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(errorMessage));
    }
  };
}

// Configure multer for calendar document uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: makeFileFilter(DOCUMENT_TYPES, 'Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'),
});

// Configure multer for athlete registration file uploads (images + documents)
const athleteUpload = multer({
  dest: 'uploads/athletes/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: makeFileFilter(MEDIA_TYPES, 'Invalid file type. Only PDF, JPG, PNG, and GIF files are allowed.'),
});

// Helper function to parse calendar document
async function parseCalendarDocument(filePath: string, originalName: string): Promise<any[]> {
  const ext = path.extname(originalName).toLowerCase();
  
  if (ext === '.txt') {
    // Parse text files
    const content = await fs.readFile(filePath, 'utf8');
    return parseTextCalendar(content);
  } else {
    // PDF/DOC/DOCX parsing is not implemented yet. Previously this returned a
    // fake "Parsed Event from PDF" record which silently created bogus events.
    return [];
  }
}

// Simple text calendar parser
function parseTextCalendar(content: string): any[] {
  const events = [];
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for date patterns
    const dateMatch = line.match(/(\w+\s+\d{1,2}(?:-\d{1,2})?,?\s*\d{4})/);
    if (dateMatch) {
      // Try to find event title in the same line or next line
      let title = line.replace(dateMatch[0], '').trim();
      if (!title && i + 1 < lines.length) {
        title = lines[i + 1].trim();
      }
      
      if (title) {
        events.push({
          title: title.length > 50 ? title.substring(0, 50) + '...' : title,
          date: dateMatch[0],
          type: detectEventType(title),
          description: `Event imported from calendar document`,
          venue: "TBD",
          registrationOpen: true
        });
      }
    }
  }
  
  return events;
}

function detectEventType(title: string): string {
  const titleLower = title.toLowerCase();
  if (titleLower.includes('competition') || titleLower.includes('championship') || titleLower.includes('tournament')) {
    return 'Competition';
  } else if (titleLower.includes('training') || titleLower.includes('camp') || titleLower.includes('practice')) {
    return 'Training';
  } else if (titleLower.includes('international') || titleLower.includes('world') || titleLower.includes('africa')) {
    return 'International';
  } else {
    return 'Competition';
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin authentication middleware (single source of truth for admin checks)
  const adminAuthMiddleware = (req: any, res: any, next: any) => {
    if (!isAdminPassword(req.headers['x-admin-password'])) {
      return res.status(401).json({ error: "Unauthorized - Admin access required" });
    }
    next();
  };

  const isAdminRequest = (req: any): boolean => isAdminPassword(req.headers['x-admin-password']);

  // Health check (useful for uptime monitoring / Replit deployments)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // Admin login: verifies the admin password server-side so the client never
  // needs to hardcode or compare the password locally.
  app.post("/api/admin/login", loginLimiter, (req, res) => {
    const { password } = req.body || {};
    if (isAdminPassword(password)) {
      return res.json({ success: true });
    }
    return res.status(401).json({ error: "Incorrect password" });
  });

  // Admin-only access to uploaded documents (birth certificates, passports,
  // indemnity forms contain PII and must never be publicly served).
  app.get("/api/admin/files/:folder/:name", adminAuthMiddleware, (req, res) => {
    const { folder, name } = req.params;
    const allowedFolders = ["athletes", "indemnity"];
    // Multer generates hex filenames; reject anything else (path traversal guard)
    if (!allowedFolders.includes(folder) || !/^[a-f0-9]+$/i.test(name)) {
      return res.status(400).json({ error: "Invalid file reference" });
    }
    const filePath = path.resolve(process.cwd(), "uploads", folder, name);
    res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: "File not found" });
      }
    });
  });

  // Events API routes
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/events", adminAuthMiddleware, async (req, res) => {
    try {
      const result = insertEventSchema.safeParse(coerceEventDates(req.body));
      if (!result.success) {
        return res.status(400).json({ error: "Invalid event data", details: result.error });
      }
      const event = await storage.createEvent(result.data);
      res.status(201).json(event);
    } catch (error) {
      console.error("Failed to create event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  // Coerce date string fields to Date objects for event update/create payloads
  function coerceEventDates(body: Record<string, unknown>): Record<string, unknown> {
    const dateFields = ['registrationDeadline', 'lateFeeStartDate', 'registrationCutoffDate'];
    const coerced = { ...body };
    for (const field of dateFields) {
      if (typeof coerced[field] === 'string') {
        const d = new Date(coerced[field] as string);
        coerced[field] = isNaN(d.getTime()) ? null : d;
      }
    }
    return coerced;
  }

  // Shared handler: PATCH and PUT are intentionally identical
  const updateEventHandler = async (req: any, res: any) => {
    try {
      const result = insertEventSchema.partial().safeParse(coerceEventDates(req.body));
      if (!result.success) {
        return res.status(400).json({ error: "Invalid event data", details: result.error });
      }
      const event = await storage.updateEvent(req.params.id, result.data);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Failed to update event:", error);
      res.status(500).json({ error: "Failed to update event" });
    }
  };

  app.patch("/api/events/:id", adminAuthMiddleware, updateEventHandler);
  app.put("/api/events/:id", adminAuthMiddleware, updateEventHandler);

  app.delete("/api/events/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const success = await storage.deleteEvent(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // Calendar upload endpoint (creates events → admin only)
  app.post("/api/calendar/upload", adminAuthMiddleware, upload.single('calendar'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const filePath = req.file.path;
      const originalName = req.file.originalname;
      
      // Parse the uploaded document
      const parsedEvents = await parseCalendarDocument(filePath, originalName);
      
      // Create events in storage
      let eventsCreated = 0;
      for (const eventData of parsedEvents) {
        try {
          await storage.createEvent(eventData);
          eventsCreated++;
        } catch (error) {
          console.error('Failed to create event:', eventData.title, error);
        }
      }
      
      // Clean up uploaded file
      try {
        await fs.unlink(filePath);
      } catch (error) {
        console.error('Failed to clean up uploaded file:', error);
      }
      
      res.json({ 
        success: true, 
        eventsCreated,
        totalParsed: parsedEvents.length,
        message: `Successfully processed ${eventsCreated} out of ${parsedEvents.length} events from the calendar document.`
      });
    } catch (error) {
      console.error('Calendar upload error:', error);
      res.status(500).json({ 
        error: "Failed to upload calendar",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // PII shield: public consumers only need the fields required for event
  // registration flows. Emails, phones, medical and document data are
  // admin-only. (Previously the full athlete record — including medical
  // conditions and document paths — was exposed publicly.)
  const toPublicAthlete = (a: any) => ({
    id: a.id,
    nkfAthleteId: a.nkfAthleteId,
    firstName: a.firstName,
    lastName: a.lastName,
    dateOfBirth: a.dateOfBirth,
    gender: a.gender,
    region: a.region,
    club: a.club,
    styleName: a.styleName,
    belt: a.belt,
    category: a.category,
    status: a.status,
  });

  // Athletes API routes
  app.get("/api/athletes", async (req, res) => {
    try {
      const athletes = await storage.getAllAthletes();
      if (isAdminRequest(req)) {
        return res.json(athletes);
      }
      res.json(athletes.map(toPublicAthlete));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch athletes" });
    }
  });

  // Search athletes by name (for autofill) - MUST be before :id route
  app.get("/api/athletes/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 2) {
        return res.json([]);
      }
      const athletes = await storage.searchAthletesByName(query);
      res.json(isAdminRequest(req) ? athletes : athletes.map(toPublicAthlete));
    } catch (error) {
      console.error("Failed to search athletes:", error);
      res.status(500).json({ error: "Failed to search athletes" });
    }
  });

  // Get athlete by NKF ID - MUST be before :id route
  app.get("/api/athletes/by-nkf-id/:nkfId", async (req, res) => {
    try {
      const athlete = await storage.getAthleteByNkfId(req.params.nkfId);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json(isAdminRequest(req) ? athlete : toPublicAthlete(athlete));
    } catch (error) {
      console.error("Failed to fetch athlete by NKF ID:", error);
      res.status(500).json({ error: "Failed to fetch athlete" });
    }
  });

  app.get("/api/athletes/:id", async (req, res) => {
    try {
      const athlete = await storage.getAthlete(req.params.id);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json(isAdminRequest(req) ? athlete : toPublicAthlete(athlete));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch athlete" });
    }
  });

  app.post("/api/athletes", submissionLimiter, athleteUpload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'birthCertificate', maxCount: 1 },
    { name: 'passport', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const result = athleteRegistrationSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid athlete data", details: result.error.errors });
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      
      const athleteData = {
        ...result.data,
        profileImageUrl: files?.profileImage?.[0]?.path || null,
        birthCertificateUrl: files?.birthCertificate?.[0]?.path || null,
        passportUrl: files?.passport?.[0]?.path || null,
      };

      const athlete = await storage.createAthlete(athleteData);
      res.status(201).json({
        success: true,
        athlete,
        message: "Registration submitted successfully. Your registration is pending admin approval."
      });
    } catch (error: any) {
      console.error("Athlete registration error:", error);
      // Friendly conflict response for duplicate email instead of a generic 500
      if (error?.code === '23505' || /unique|duplicate/i.test(error?.message || '')) {
        return res.status(409).json({ error: "An athlete with this email address is already registered." });
      }
      res.status(500).json({ error: "Failed to register athlete" });
    }
  });

  // Admin: Get pending athlete registrations
  app.get("/api/admin/athletes/pending", adminAuthMiddleware, async (req, res) => {
    try {
      const athletes = await storage.getPendingAthletes();
      res.json(athletes);
    } catch (error) {
      console.error("Failed to fetch pending athletes:", error);
      res.status(500).json({ error: "Failed to fetch pending athletes" });
    }
  });

  // Admin: Approve athlete registration
  app.post("/api/admin/athletes/:id/approve", adminAuthMiddleware, async (req, res) => {
    try {
      const { adminNotes } = req.body || {};
      const athlete = await storage.approveAthlete(req.params.id, adminNotes);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json({ success: true, athlete, message: "Athlete registration approved" });
    } catch (error) {
      console.error("Failed to approve athlete:", error);
      res.status(500).json({ error: "Failed to approve athlete" });
    }
  });

  // Admin: Reject athlete registration
  app.post("/api/admin/athletes/:id/reject", adminAuthMiddleware, async (req, res) => {
    try {
      const { adminNotes } = req.body || {};
      const athlete = await storage.rejectAthlete(req.params.id, adminNotes);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json({ success: true, athlete, message: "Athlete registration rejected" });
    } catch (error) {
      console.error("Failed to reject athlete:", error);
      res.status(500).json({ error: "Failed to reject athlete" });
    }
  });

  // Admin: Get all contact submissions
  app.get("/api/admin/contact-submissions", adminAuthMiddleware, async (req, res) => {
    try {
      const submissions = await storage.getAllContactSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Failed to fetch contact submissions:", error);
      res.status(500).json({ error: "Failed to fetch contact submissions" });
    }
  });

  // Admin: Mark contact submission as read
  app.post("/api/admin/contact-submissions/:id/read", adminAuthMiddleware, async (req, res) => {
    try {
      const submission = await storage.markContactSubmissionRead(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }
      res.json({ success: true, submission });
    } catch (error) {
      console.error("Failed to mark submission as read:", error);
      res.status(500).json({ error: "Failed to mark submission as read" });
    }
  });

  // ==================== STYLE ADMIN ROUTES ====================

  // Get all NKF styles (public)
  app.get("/api/styles", async (req, res) => {
    res.json(NKF_STYLES);
  });

  // Admin: Get all style admins
  app.get("/api/admin/style-admins", adminAuthMiddleware, async (req, res) => {
    try {
      const admins = await storage.getAllStyleAdmins();
      res.json(admins);
    } catch (error) {
      console.error("Failed to fetch style admins:", error);
      res.status(500).json({ error: "Failed to fetch style admins" });
    }
  });

  // Admin: Get style admins by style
  app.get("/api/admin/style-admins/by-style/:styleName", adminAuthMiddleware, async (req, res) => {
    try {
      const admins = await storage.getStyleAdminsByStyle(req.params.styleName);
      res.json(admins);
    } catch (error) {
      console.error("Failed to fetch style admins:", error);
      res.status(500).json({ error: "Failed to fetch style admins" });
    }
  });

  // Admin: Create style admin (provision)
  app.post("/api/admin/style-admins", adminAuthMiddleware, async (req, res) => {
    try {
      const { name, email, phone, styleName } = req.body;
      
      // Validate style name
      if (!NKF_STYLES.includes(styleName)) {
        return res.status(400).json({ error: "Invalid style name" });
      }
      
      // Generate unique access code (e.g., GOJU-A1B2C3)
      const stylePrefix = styleName.split(' ')[0].substring(0, 4).toUpperCase();
      const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
      const accessCode = `${stylePrefix}-${randomPart}`;
      
      const adminData = {
        name,
        email,
        phone: phone || null,
        styleName,
        accessCode,
        createdBy: 'website_admin'
      };
      
      const result = insertStyleAdminSchema.safeParse(adminData);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid style admin data", details: result.error.errors });
      }
      
      const admin = await storage.createStyleAdmin(result.data);
      res.status(201).json({ success: true, admin, accessCode });
    } catch (error) {
      console.error("Failed to create style admin:", error);
      res.status(500).json({ error: "Failed to create style admin" });
    }
  });

  // Admin: Update style admin
  app.patch("/api/admin/style-admins/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const { name, email, phone, isActive } = req.body;
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const admin = await storage.updateStyleAdmin(req.params.id, updateData);
      if (!admin) {
        return res.status(404).json({ error: "Style admin not found" });
      }
      res.json({ success: true, admin });
    } catch (error) {
      console.error("Failed to update style admin:", error);
      res.status(500).json({ error: "Failed to update style admin" });
    }
  });

  // Admin: Delete style admin
  app.delete("/api/admin/style-admins/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const deleted = await storage.deleteStyleAdmin(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Style admin not found" });
      }
      res.json({ success: true, message: "Style admin deleted" });
    } catch (error) {
      console.error("Failed to delete style admin:", error);
      res.status(500).json({ error: "Failed to delete style admin" });
    }
  });

  // Style Admin: Login with access code (public)
  app.post("/api/style-admin/login", async (req, res) => {
    try {
      const { accessCode } = req.body;
      if (!accessCode) {
        return res.status(400).json({ error: "Access code is required" });
      }
      
      const admin = await storage.getStyleAdminByAccessCode(accessCode);
      if (!admin) {
        return res.status(401).json({ error: "Invalid access code" });
      }
      
      if (!admin.isActive) {
        return res.status(401).json({ error: "This account has been deactivated" });
      }
      
      // Update last login
      await storage.updateStyleAdminLastLogin(admin.id);
      
      res.json({ 
        success: true, 
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          styleName: admin.styleName
        }
      });
    } catch (error) {
      console.error("Style admin login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // ==================== END STYLE ADMIN ROUTES ====================

  // ==================== EVENT CATEGORIES ROUTES ====================

  // Get categories for an event
  app.get("/api/events/:eventId/categories", async (req, res) => {
    try {
      const categories = await storage.getEventCategories(req.params.eventId);
      res.json(categories);
    } catch (error) {
      console.error("Failed to fetch event categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Get single category
  app.get("/api/categories/:id", async (req, res) => {
    try {
      const category = await storage.getEventCategory(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Failed to fetch category:", error);
      res.status(500).json({ error: "Failed to fetch category" });
    }
  });

  // Admin: Create category for an event
  app.post("/api/admin/events/:eventId/categories", adminAuthMiddleware, async (req, res) => {
    try {
      const { name, discipline, formatType, isFormatLocked, minAge, maxAge, gender, maxEntries, seedingEnabled, seedCount, twoBronzes, displayOrder, entryFee } = req.body;
      
      // Apply default format logic based on expected entries — skip when admin has locked the format
      let autoFormatType = formatType;
      if (!isFormatLocked && !formatType && maxEntries) {
        if (maxEntries <= 5) {
          autoFormatType = 'round_robin';
        } else if (maxEntries >= 8) {
          autoFormatType = 'elimination_repechage';
        } else {
          autoFormatType = 'elimination';
        }
      }
      
      const categoryData = {
        eventId: req.params.eventId,
        name,
        discipline,
        formatType: autoFormatType || 'elimination',
        isFormatLocked: isFormatLocked === true,
        minAge: minAge || null,
        maxAge: maxAge || null,
        gender: gender || null,
        maxEntries: maxEntries || null,
        seedingEnabled: seedingEnabled || false,
        seedCount: seedCount || 4,
        twoBronzes: twoBronzes !== false,
        displayOrder: displayOrder || 0,
        entryFee: entryFee != null ? String(entryFee) : null,
      };
      
      const category = await storage.createEventCategory(categoryData);
      res.status(201).json({ success: true, category });
    } catch (error) {
      console.error("Failed to create category:", error);
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  // Admin: Update category
  app.patch("/api/admin/categories/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const category = await storage.updateEventCategory(req.params.id, req.body);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ success: true, category });
    } catch (error) {
      console.error("Failed to update category:", error);
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  // Admin: Delete category
  app.delete("/api/admin/categories/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const deleted = await storage.deleteEventCategory(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ success: true, message: "Category deleted" });
    } catch (error) {
      console.error("Failed to delete category:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // ==================== TOURNAMENT REGISTRATION ROUTES ====================

  // Get registrations for an event (admin only — contains PII)
  app.get("/api/events/:eventId/registrations", adminAuthMiddleware, async (req, res) => {
    try {
      const registrations = await storage.getTournamentRegistrations(req.params.eventId);
      res.json(registrations);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  // Get registrations by category (admin only — contains PII)
  app.get("/api/categories/:categoryId/registrations", adminAuthMiddleware, async (req, res) => {
    try {
      const registrations = await storage.getTournamentRegistrationsByCategory(req.params.categoryId);
      res.json(registrations);
    } catch (error) {
      console.error("Failed to fetch category registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  // Create tournament registration (for athletes or style admins)
  app.post("/api/events/:eventId/register", async (req, res) => {
    try {
      const { 
        categoryId, 
        athleteId, 
        nkfAthleteId, 
        athleteName, 
        athleteClub, 
        athleteStyleName, 
        registeredBy, 
        registeredByType, 
        notes,
        isWalkIn,
        // Manual entry fields for creating new athlete
        manualEntry,
        // Phase 3: Guardian, indemnity
        guardianName,
        guardianPhone,
        indemnityDocumentUrl,
        // DOB for server-side age calculation
        athleteDob,
      } = req.body;
      
      // Client may send ageOnEventDate or we compute it from athleteDob + event date
      let ageOnEventDate: number = req.body.ageOnEventDate;
      
      // Check if event exists and registration is enabled
      const event = await storage.getEvent(req.params.eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      
      // Compute ageOnEventDate server-side from athleteDob if not provided
      if ((ageOnEventDate === null || ageOnEventDate === undefined) && athleteDob) {
        const dobDate = new Date(athleteDob);
        const eventDate = event.date ? new Date(event.date) : new Date();
        let age = eventDate.getFullYear() - dobDate.getFullYear();
        const monthDiff = eventDate.getMonth() - dobDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && eventDate.getDate() < dobDate.getDate())) {
          age--;
        }
        ageOnEventDate = age;
      }
      
      if (ageOnEventDate === null || ageOnEventDate === undefined || isNaN(ageOnEventDate)) {
        return res.status(400).json({ error: "Athlete date of birth is required to compute age" });
      }
      
      // Check registration toggle based on registeredByType
      if (registeredByType === 'athlete' && !event.athleteRegistrationEnabled) {
        return res.status(403).json({ error: "Athlete registration is not enabled for this event" });
      }
      if (registeredByType === 'style_admin' && !event.styleAdminRegistrationEnabled) {
        return res.status(403).json({ error: "Style admin registration is not enabled for this event" });
      }
      
      // Check category exists and has capacity
      const category = await storage.getEventCategory(categoryId);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      
      // Phase 3: Hard category-full check — deterministic error object
      if (category.maxEntries !== null && category.maxEntries !== undefined &&
          category.currentEntries !== null && category.currentEntries !== undefined &&
          category.currentEntries >= category.maxEntries) {
        return res.status(400).json({ 
          error: "Category is full", 
          code: "CATEGORY_FULL",
          maxEntries: category.maxEntries 
        });
      }
      
      // Check age eligibility
      if (category.minAge && ageOnEventDate < category.minAge) {
        return res.status(400).json({ error: `Athlete must be at least ${category.minAge} years old for this category` });
      }
      if (category.maxAge && ageOnEventDate > category.maxAge) {
        return res.status(400).json({ error: `Athlete must be at most ${category.maxAge} years old for this category` });
      }

      // Phase 3: Guardian validation for minors (required for all registrations under 18, including walk-ins)
      if (ageOnEventDate < 18) {
        if (!guardianName || !String(guardianName).trim()) {
          return res.status(400).json({ error: "Guardian name is required for athletes under 18" });
        }
        if (!guardianPhone || !String(guardianPhone).trim()) {
          return res.status(400).json({ error: "Guardian phone is required for athletes under 18" });
        }
      }
      
      // Check late fee
      const now = new Date();
      let lateFeeApplied = false;
      let lateFeeAmountValue: string | null = null;
      if (event.lateFeeStartDate && now >= new Date(event.lateFeeStartDate)) {
        lateFeeApplied = true;
        lateFeeAmountValue = event.lateFeeAmount ? String(event.lateFeeAmount) : null;
      }
      
      // Check cutoff date
      if (event.registrationCutoffDate && now > new Date(event.registrationCutoffDate)) {
        return res.status(400).json({ error: "Registration deadline has passed" });
      }
      
      let finalAthleteId = athleteId;
      let finalNkfAthleteId = nkfAthleteId;
      let createdPendingAthlete = false;
      
      // If this is a manual entry (athlete not found), create a pending athlete record
      if (manualEntry && !isWalkIn) {
        const { firstName, lastName, email, phone, dateOfBirth, gender: athleteGender, club, styleName, emergencyContact, emergencyPhone } = manualEntry;
        
        // Generate NKF ID for new athlete
        const newNkfId = await storage.getNextNkfAthleteId();
        
        // Create pending athlete record (status='pending' set by storage layer)
        const newAthlete = await storage.createAthlete({
          firstName,
          lastName,
          email,
          phone: phone || '',
          dateOfBirth,
          gender: athleteGender,
          nationality: 'Namibian',
          region: '',
          club: club || athleteClub,
          styleName: styleName || athleteStyleName || '',
          belt: '',
          category: category.name,
          emergencyContact: emergencyContact || 'Not provided',
          emergencyPhone: emergencyPhone || 'Not provided',
          medicalConditions: null,
          profileImageUrl: null,
          birthCertificateUrl: null,
          passportUrl: null,
          nkfAthleteId: newNkfId
        });
        
        finalAthleteId = newAthlete.id;
        finalNkfAthleteId = newNkfId;
        createdPendingAthlete = true;
      }

      // Phase 3: Resolve membership status
      let membershipStatus: string = 'unknown';
      if (!isWalkIn && finalAthleteId) {
        const athleteRecord = await storage.getAthlete(finalAthleteId);
        if (athleteRecord) {
          const currentYear = new Date().getFullYear();
          if (athleteRecord.membershipPaidUntilYear && athleteRecord.membershipPaidUntilYear >= currentYear) {
            membershipStatus = 'current';
          } else if (athleteRecord.membershipPaidUntilYear && athleteRecord.membershipPaidUntilYear < currentYear) {
            membershipStatus = 'membership_pending';
          } else {
            membershipStatus = 'unknown';
          }
        }
      }

      // Phase 3: Fee calculation
      const baseFeeVal = event.baseFee ? parseFloat(String(event.baseFee)) : 0;
      const adminFeeVal = event.adminFee ? parseFloat(String(event.adminFee)) : 0;
      const divisionFeeVal = category.entryFee ? parseFloat(String(category.entryFee)) : 0;
      const lateFeeVal = lateFeeApplied && lateFeeAmountValue ? parseFloat(lateFeeAmountValue) : 0;
      const totalFeeVal = baseFeeVal + adminFeeVal + divisionFeeVal + lateFeeVal;

      // Phase 3: Indemnity status — pending unless document provided
      const indemnityStatus = indemnityDocumentUrl ? 'received' : 'pending';

      // Generate a scoped upload token for indemnity document submission by the registrant
      const indemnityUploadToken = crypto.randomBytes(24).toString('hex');

      // Atomically claim a slot in the category BEFORE inserting the
      // registration. This closes the race where two simultaneous
      // registrations could both pass the capacity check above.
      const slotClaimed = await storage.tryIncrementCategoryEntries(categoryId);
      if (!slotClaimed) {
        return res.status(400).json({
          error: "Category is full",
          code: "CATEGORY_FULL",
          maxEntries: category.maxEntries
        });
      }

      let registration;
      try {
        registration = await storage.createTournamentRegistration({
        eventId: req.params.eventId,
        categoryId,
        athleteId: isWalkIn ? null : finalAthleteId,
        isWalkIn: isWalkIn || false,
        nkfAthleteId: finalNkfAthleteId || null,
        athleteName,
        athleteClub,
        athleteStyleName: athleteStyleName || null,
        ageOnEventDate,
        registeredBy: registeredBy || athleteName || 'self',
        registeredByType: registeredByType || 'athlete',
        seedPosition: null,
        lateFeeApplied,
        notes: notes || null,
        // Phase 3 fields
        guardianName: guardianName || null,
        guardianPhone: guardianPhone || null,
        indemnityDocumentUrl: indemnityDocumentUrl || null,
        indemnityStatus,
        indemnityUploadToken,
        membershipStatus,
        baseFee: baseFeeVal > 0 ? String(baseFeeVal) : null,
        adminFee: adminFeeVal > 0 ? String(adminFeeVal) : null,
        divisionFee: divisionFeeVal > 0 ? String(divisionFeeVal) : null,
        lateFeeAmount: lateFeeVal > 0 ? String(lateFeeVal) : null,
        totalFee: totalFeeVal > 0 ? String(totalFeeVal) : null,
        });
      } catch (insertError) {
        // Release the claimed slot if the insert fails (e.g. duplicate athlete)
        await storage.decrementCategoryEntries(categoryId).catch(() => {});
        throw insertError;
      }

      res.status(201).json({ 
        success: true, 
        registration, 
        indemnityUploadToken,
        lateFeeApplied,
        createdPendingAthlete,
        athleteId: finalAthleteId,
        nkfAthleteId: finalNkfAthleteId,
        feeBreakdown: {
          baseFee: baseFeeVal,
          adminFee: adminFeeVal,
          divisionFee: divisionFeeVal,
          lateFee: lateFeeVal,
          total: totalFeeVal,
        }
      });
    } catch (error: any) {
      console.error("Failed to create registration:", error);
      if (error.message?.includes('unique')) {
        return res.status(400).json({ error: "Athlete is already registered for this category" });
      }
      res.status(500).json({ error: "Failed to create registration" });
    }
  });

  // Admin: Update seed position
  app.patch("/api/admin/registrations/:id/seed", adminAuthMiddleware, async (req, res) => {
    try {
      const { seedPosition } = req.body;
      const registration = await storage.updateSeedPosition(req.params.id, seedPosition);
      if (!registration) {
        return res.status(404).json({ error: "Registration not found" });
      }
      res.json({ success: true, registration });
    } catch (error) {
      console.error("Failed to update seed position:", error);
      res.status(500).json({ error: "Failed to update seed position" });
    }
  });

  // Admin: Update indemnity status (Phase 3)
  app.patch("/api/admin/registrations/:id/indemnity", adminAuthMiddleware, async (req, res) => {
    try {
      const { indemnityStatus, indemnityDocumentUrl } = req.body;
      const validStatuses = ["pending", "received", "rejected"];
      if (!validStatuses.includes(indemnityStatus)) {
        return res.status(400).json({ 
          error: "Invalid indemnity status", 
          validValues: validStatuses 
        });
      }
      const registration = await storage.updateTournamentRegistration(req.params.id, {
        indemnityStatus,
        ...(indemnityDocumentUrl !== undefined ? { indemnityDocumentUrl } : {}),
      });
      if (!registration) {
        return res.status(404).json({ error: "Registration not found" });
      }
      res.json({ success: true, registration });
    } catch (error) {
      console.error("Failed to update indemnity status:", error);
      res.status(500).json({ error: "Failed to update indemnity status" });
    }
  });

  // Upload indemnity document for a registration
  const indemnityUpload = multer({ 
    dest: 'uploads/indemnity/',
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (['.pdf', '.jpg', '.jpeg', '.png'].includes(ext)) cb(null, true);
      else cb(new Error('Only PDF and image files are allowed'));
    }
  });

  // Indemnity upload: requires admin auth OR the scoped upload token issued at registration
  app.post("/api/registrations/:id/indemnity-upload", indemnityUpload.single('indemnityDocument'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const isAdmin = isAdminRequest(req);
      const uploadToken = req.headers['x-upload-token'] as string | undefined;
      
      // Fetch existing registration to verify token
      const existing = await storage.getTournamentRegistration(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Registration not found" });
      }
      
      // Authorize: admin OR matching upload token
      if (!isAdmin) {
        if (!uploadToken || uploadToken !== existing.indemnityUploadToken) {
          return res.status(403).json({ error: "Forbidden: valid upload token required" });
        }
      }
      
      const fileUrl = `/uploads/indemnity/${req.file.filename}`;
      const registration = await storage.updateTournamentRegistration(req.params.id, {
        indemnityDocumentUrl: fileUrl,
        indemnityStatus: isAdmin ? 'received' : 'pending',
      });
      res.json({ success: true, indemnityDocumentUrl: fileUrl, registration });
    } catch (error) {
      console.error("Failed to upload indemnity document:", error);
      res.status(500).json({ error: "Failed to upload indemnity document" });
    }
  });

  // Admin: Update membership status (Phase 3)
  app.patch("/api/admin/athletes/:id/membership", adminAuthMiddleware, async (req, res) => {
    try {
      const { membershipPaidUntilYear } = req.body;
      if (membershipPaidUntilYear !== null && (typeof membershipPaidUntilYear !== 'number' || membershipPaidUntilYear < 2000)) {
        return res.status(400).json({ error: "membershipPaidUntilYear must be a valid year (≥ 2000) or null" });
      }
      const athlete = await storage.updateAthlete(req.params.id, { membershipPaidUntilYear });
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json({ success: true, athlete });
    } catch (error) {
      console.error("Failed to update membership year:", error);
      res.status(500).json({ error: "Failed to update membership year" });
    }
  });

  // Admin: Delete registration
  app.delete("/api/admin/registrations/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const deleted = await storage.deleteTournamentRegistration(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Registration not found" });
      }
      res.json({ success: true, message: "Registration deleted" });
    } catch (error) {
      console.error("Failed to delete registration:", error);
      res.status(500).json({ error: "Failed to delete registration" });
    }
  });

  // Get eligible categories for an athlete based on event and DOB
  app.get("/api/events/:eventId/eligible-categories", async (req, res) => {
    try {
      const { dob, gender } = req.query;
      if (!dob) {
        return res.status(400).json({ error: "Date of birth is required" });
      }
      
      const event = await storage.getEvent(req.params.eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      
      // Parse event date (format: "Month DD, YYYY" or similar)
      let eventDate: Date;
      try {
        eventDate = new Date(event.date);
        if (isNaN(eventDate.getTime())) {
          // Try parsing different format
          const parts = event.date.match(/(\w+)\s+(\d+)(?:-\d+)?,?\s*(\d{4})/);
          if (parts) {
            eventDate = new Date(`${parts[1]} ${parts[2]}, ${parts[3]}`);
          }
        }
      } catch {
        eventDate = new Date();
      }
      
      // Calculate age on event date
      const birthDate = new Date(dob as string);
      let age = eventDate.getFullYear() - birthDate.getFullYear();
      const m = eventDate.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && eventDate.getDate() < birthDate.getDate())) {
        age--;
      }
      
      // Get all categories for this event
      const allCategories = await storage.getEventCategories(req.params.eventId);
      
      // Phase 3: Return all active, age/gender-eligible categories with isFull flag (so UI can show FULL badge)
      const eligibleCategories = allCategories
        .filter(cat => {
          if (!cat.isActive) return false;
          if (cat.minAge && age < cat.minAge) return false;
          if (cat.maxAge && age > cat.maxAge) return false;
          if (cat.gender && gender && cat.gender !== gender) return false;
          return true;
        })
        .map(cat => ({
          ...cat,
          isFull: cat.maxEntries !== null && cat.currentEntries !== null && cat.currentEntries >= cat.maxEntries,
        }));

      // Phase 3: Include event fee info for client-side fee preview
      const feeInfo = {
        baseFee: event.baseFee ? parseFloat(String(event.baseFee)) : 0,
        adminFee: event.adminFee ? parseFloat(String(event.adminFee)) : 0,
        lateFeeAmount: event.lateFeeAmount ? parseFloat(String(event.lateFeeAmount)) : 0,
        lateFeeApplicable: !!(event.lateFeeStartDate && new Date() >= new Date(event.lateFeeStartDate)),
      };

      res.json({ age, eligibleCategories, feeInfo });
    } catch (error) {
      console.error("Failed to get eligible categories:", error);
      res.status(500).json({ error: "Failed to get eligible categories" });
    }
  });

  // ==================== PHASE 4: ENTRY SUMMARY & INVOICE AGGREGATION ====================

  // Admin: Entry summary for an event — grouped by style, category, gender, age band
  app.get("/api/admin/events/:eventId/summary", adminAuthMiddleware, async (req, res) => {
    try {
      const { eventId } = req.params;
      const event = await storage.getEvent(eventId);
      if (!event) return res.status(404).json({ error: "Event not found" });

      const [registrations, categories] = await Promise.all([
        storage.getTournamentRegistrations(eventId),
        storage.getEventCategories(eventId),
      ]);

      const categoryMap = Object.fromEntries(categories.map(c => [c.id, c]));

      // Totals
      const totalEntries = registrations.length;
      const totalFees = registrations.reduce((sum, r) => sum + (r.totalFee ? parseFloat(String(r.totalFee)) : 0), 0);
      const indemnityPending = registrations.filter(r => r.indemnityStatus !== "received").length;
      const membershipPending = registrations.filter(r => r.membershipStatus === "membership_pending").length;
      const lateFeeCount = registrations.filter(r => r.lateFeeApplied).length;

      // Per-category fill status
      const categoryStats = categories.map(cat => {
        const catRegs = registrations.filter(r => r.categoryId === cat.id);
        const totalCatFees = catRegs.reduce((sum, r) => sum + (r.totalFee ? parseFloat(String(r.totalFee)) : 0), 0);
        return {
          id: cat.id,
          name: cat.name,
          discipline: cat.discipline,
          gender: cat.gender,
          minAge: cat.minAge,
          maxAge: cat.maxAge,
          maxEntries: cat.maxEntries,
          currentEntries: catRegs.length,
          isFull: cat.maxEntries !== null && catRegs.length >= cat.maxEntries,
          fillPercent: cat.maxEntries ? Math.round((catRegs.length / cat.maxEntries) * 100) : null,
          totalFees: totalCatFees,
        };
      });

      // Per-style aggregation (for invoicing)
      const styleMap: Record<string, {
        styleName: string;
        entries: typeof registrations;
        baseFeeTotal: number;
        adminFeeTotal: number;
        divisionFeeTotal: number;
        lateFeeTotal: number;
        grandTotal: number;
      }> = {};

      for (const reg of registrations) {
        const key = reg.athleteStyleName || "Unaffiliated";
        if (!styleMap[key]) {
          styleMap[key] = { styleName: key, entries: [], baseFeeTotal: 0, adminFeeTotal: 0, divisionFeeTotal: 0, lateFeeTotal: 0, grandTotal: 0 };
        }
        styleMap[key].entries.push(reg);
        styleMap[key].baseFeeTotal += reg.baseFee ? parseFloat(String(reg.baseFee)) : 0;
        styleMap[key].adminFeeTotal += reg.adminFee ? parseFloat(String(reg.adminFee)) : 0;
        styleMap[key].divisionFeeTotal += reg.divisionFee ? parseFloat(String(reg.divisionFee)) : 0;
        styleMap[key].lateFeeTotal += reg.lateFeeAmount ? parseFloat(String(reg.lateFeeAmount)) : 0;
        styleMap[key].grandTotal += reg.totalFee ? parseFloat(String(reg.totalFee)) : 0;
      }

      // Gender breakdown
      const genderBreakdown = registrations.reduce<Record<string, number>>((acc, r) => {
        const cat = categoryMap[r.categoryId];
        const gender = cat?.gender || "unknown";
        acc[gender] = (acc[gender] || 0) + 1;
        return acc;
      }, {});

      // Age band breakdown
      const ageBands: Record<string, number> = {};
      for (const r of registrations) {
        const age = r.ageOnEventDate;
        let band = "Unknown";
        if (age <= 12) band = "Cadet (≤12)";
        else if (age <= 15) band = "Cadet (13-15)";
        else if (age <= 17) band = "Junior (16-17)";
        else if (age <= 20) band = "Under 21 (18-20)";
        else band = "Senior (21+)";
        ageBands[band] = (ageBands[band] || 0) + 1;
      }

      // Invoice integrity checks: verify per-style sum(line totals) == grandTotal
      const invoiceChecks: Record<string, { lineTotal: number; grandTotal: number; match: boolean }> = {};
      for (const [styleName, s] of Object.entries(styleMap)) {
        const lineTotal = parseFloat(s.entries.reduce((sum, r) => sum + (r.totalFee ? parseFloat(String(r.totalFee)) : 0), 0).toFixed(2));
        const grandTotal = parseFloat(s.grandTotal.toFixed(2));
        invoiceChecks[styleName] = { lineTotal, grandTotal, match: lineTotal === grandTotal };
      }

      res.json({
        event: { id: event.id, title: event.title, date: event.date, venue: event.venue },
        totals: { totalEntries, totalFees, indemnityPending, membershipPending, lateFeeCount },
        categoryStats,
        invoiceChecks,
        styleBreakdown: Object.values(styleMap).sort((a, b) => a.styleName.localeCompare(b.styleName)).map(s => ({
          styleName: s.styleName,
          entryCount: s.entries.length,
          baseFeeTotal: s.baseFeeTotal,
          adminFeeTotal: s.adminFeeTotal,
          divisionFeeTotal: s.divisionFeeTotal,
          lateFeeTotal: s.lateFeeTotal,
          grandTotal: s.grandTotal,
          integrityOk: invoiceChecks[s.styleName]?.match ?? true,
          athletes: s.entries.map(r => ({
            id: r.id,
            athleteName: r.athleteName,
            nkfAthleteId: r.nkfAthleteId,
            athleteClub: r.athleteClub,
            ageOnEventDate: r.ageOnEventDate,
            categoryName: categoryMap[r.categoryId]?.name || r.categoryId,
            baseFee: r.baseFee ? parseFloat(String(r.baseFee)) : 0,
            adminFee: r.adminFee ? parseFloat(String(r.adminFee)) : 0,
            divisionFee: r.divisionFee ? parseFloat(String(r.divisionFee)) : 0,
            lateFeeAmount: r.lateFeeAmount ? parseFloat(String(r.lateFeeAmount)) : 0,
            totalFee: r.totalFee ? parseFloat(String(r.totalFee)) : 0,
            lateFeeApplied: r.lateFeeApplied,
            indemnityStatus: r.indemnityStatus,
            membershipStatus: r.membershipStatus,
          })),
        })),
        genderBreakdown,
        ageBands,
      });
    } catch (error) {
      console.error("Failed to generate event summary:", error);
      res.status(500).json({ error: "Failed to generate event summary" });
    }
  });

  // ==================== END TOURNAMENT ROUTES ====================

  app.patch("/api/athletes/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const result = athleteRegistrationSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid athlete data", details: result.error.errors });
      }
      const athlete = await storage.updateAthlete(req.params.id, result.data);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json(athlete);
    } catch (error) {
      res.status(500).json({ error: "Failed to update athlete" });
    }
  });

  // Featured Athletes API routes
  app.get("/api/featured-athletes", async (req, res) => {
    try {
      const athletes = await storage.getAllFeaturedAthletes();
      res.json(athletes);
    } catch (error) {
      console.error("Featured athletes error:", error);
      res.status(500).json({ error: "Failed to fetch featured athletes" });
    }
  });

  app.get("/api/featured-athletes/:id", async (req, res) => {
    try {
      const athlete = await storage.getFeaturedAthlete(req.params.id);
      if (!athlete) {
        return res.status(404).json({ error: "Featured athlete not found" });
      }
      res.json(athlete);
    } catch (error) {
      console.error("Featured athlete fetch error:", error);
      res.status(500).json({ error: "Failed to fetch featured athlete" });
    }
  });

  app.post("/api/featured-athletes", adminAuthMiddleware, async (req, res) => {
    try {
      const result = insertFeaturedAthleteSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid featured athlete data", details: result.error.errors });
      }

      const athlete = await storage.createFeaturedAthlete(result.data);
      res.status(201).json(athlete);
    } catch (error) {
      console.error("Featured athlete creation error:", error);
      res.status(500).json({ error: "Failed to create featured athlete" });
    }
  });

  app.patch("/api/featured-athletes/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const result = insertFeaturedAthleteSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid featured athlete data", details: result.error.errors });
      }
      const athlete = await storage.updateFeaturedAthlete(req.params.id, result.data);
      if (!athlete) {
        return res.status(404).json({ error: "Featured athlete not found" });
      }
      res.json(athlete);
    } catch (error) {
      console.error("Featured athlete update error:", error);
      res.status(500).json({ error: "Failed to update featured athlete" });
    }
  });

  app.delete("/api/featured-athletes/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const success = await storage.deleteFeaturedAthlete(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Featured athlete not found" });
      }
      res.json({ message: "Featured athlete deleted successfully" });
    } catch (error) {
      console.error("Featured athlete deletion error:", error);
      res.status(500).json({ error: "Failed to delete featured athlete" });
    }
  });

  // Event Registrations API routes (contain PII → admin only)
  app.get("/api/event-registrations", adminAuthMiddleware, async (req, res) => {
    try {
      const { eventId, athleteId } = req.query;
      let registrations;
      
      if (eventId) {
        registrations = await storage.getEventRegistrationsByEvent(eventId as string);
      } else if (athleteId) {
        registrations = await storage.getEventRegistrationsByAthlete(athleteId as string);
      } else {
        registrations = await storage.getAllEventRegistrations();
      }
      
      res.json(registrations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event registrations" });
    }
  });

  app.post("/api/event-registrations", async (req, res) => {
    try {
      const result = eventRegistrationFormSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid registration data", details: result.error.errors });
      }

      // Check if athlete exists
      const athlete = await storage.getAthlete(result.data.athleteId);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }

      // Check if event exists
      const event = await storage.getEvent(result.data.eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      // Check if registration is still open
      if (!event.registrationOpen) {
        return res.status(400).json({ error: "Registration for this event is closed" });
      }

      // Check capacity
      if (event.maxParticipants && (event.currentParticipants || 0) >= event.maxParticipants) {
        return res.status(400).json({ error: "Event is at full capacity" });
      }

      // Check if athlete is already registered
      const existingRegistrations = await storage.getEventRegistrationsByEvent(result.data.eventId);
      const isAlreadyRegistered = existingRegistrations.some(reg => reg.athleteId === result.data.athleteId);
      if (isAlreadyRegistered) {
        return res.status(409).json({ error: "Athlete is already registered for this event" });
      }

      const registration = await storage.createEventRegistration(result.data);
      res.status(201).json(registration);
    } catch (error) {
      res.status(500).json({ error: "Failed to create event registration" });
    }
  });

  app.patch("/api/event-registrations/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const result = insertEventRegistrationSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid registration data", details: result.error.errors });
      }
      const registration = await storage.updateEventRegistration(req.params.id, result.data);
      if (!registration) {
        return res.status(404).json({ error: "Registration not found" });
      }
      res.json(registration);
    } catch (error) {
      res.status(500).json({ error: "Failed to update registration" });
    }
  });

  app.delete("/api/event-registrations/:id", adminAuthMiddleware, async (req, res) => {
    try {
      const success = await storage.deleteEventRegistration(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Registration not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete registration" });
    }
  });

  // Quick Event Registration (for users without athlete profiles)
  app.post("/api/event-registrations/quick", submissionLimiter, async (req, res) => {
    try {
      const { firstName, lastName, email, phone, categories, notes, eventId, eventTitle } = req.body;
      
      // Basic validation
      if (!firstName || !lastName || !email || !eventId) {
        return res.status(400).json({ error: "Missing required fields: firstName, lastName, email, eventId" });
      }
      
      if (!categories || !Array.isArray(categories) || categories.length === 0) {
        return res.status(400).json({ error: "Please select at least one category" });
      }
      
      // Check if event exists
      const event = await storage.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      // Check if registration is still open
      if (!event.registrationOpen) {
        return res.status(400).json({ error: "Registration for this event is closed" });
      }

      // Check capacity
      if (event.maxParticipants && (event.currentParticipants || 0) >= event.maxParticipants) {
        return res.status(400).json({ error: "Event is at full capacity" });
      }

      // Create a quick registration record
      const quickRegistration = await storage.createQuickEventRegistration({
        firstName,
        lastName,
        email,
        phone: phone || null,
        categories,
        notes: notes || null,
        eventId,
        eventTitle: eventTitle || event.title,
      });
      
      // Update event participant count (atomic increment — avoids lost updates
      // when two people register at the same time)
      await storage.incrementEventParticipantCount(eventId);

      res.status(201).json({
        success: true,
        registration: quickRegistration,
        // Honest messaging: no email system is wired up yet, so don't promise one.
        message: "Registration successful! The federation will be in touch with further details."
      });
    } catch (error) {
      console.error("Quick registration error:", error);
      res.status(500).json({ error: "Failed to complete registration" });
    }
  });

  // NOTE: a second, duplicate set of /api/featured-athletes routes used to be
  // registered here (dead code — Express only ever matched the first set).
  // Removed during the 2026-07 code health upgrade.

  // Contact form submission endpoint
  app.post("/api/contact", submissionLimiter, async (req, res) => {
    try {
      const result = contactFormSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid contact form data", details: result.error.errors });
      }

      const { firstName, lastName, email, subject, message } = result.data;
      
      // Save contact submission to database for admin inbox
      await storage.saveContactSubmission({
        senderName: `${firstName} ${lastName}`,
        senderEmail: email,
        subject: subject,
        message: message
      });

      res.json({ 
        success: true, 
        message: "Contact form submitted successfully. We will get back to you soon." 
      });
      
    } catch (error) {
      console.error('Contact form submission error:', error);
      res.status(500).json({ error: "Failed to submit contact form" });
    }
  });

  // Section backgrounds API routes
  app.get('/api/section-backgrounds', async (req, res) => {
    try {
      const backgrounds = await storage.getAllSectionBackgrounds();
      res.json(backgrounds);
    } catch (error) {
      console.error('Error fetching section backgrounds:', error);
      res.status(500).json({ error: "Failed to fetch section backgrounds" });
    }
  });

  app.get('/api/section-backgrounds/:sectionId', async (req, res) => {
    try {
      const { sectionId } = req.params;
      const background = await storage.getSectionBackground(sectionId);
      if (!background) {
        return res.status(404).json({ error: "Section background not found" });
      }
      res.json(background);
    } catch (error) {
      console.error('Error fetching section background:', error);
      res.status(500).json({ error: "Failed to fetch section background" });
    }
  });

  app.post('/api/section-backgrounds/:sectionId', adminAuthMiddleware, async (req, res) => {
    try {
      const { sectionId } = req.params;
      const { backgroundImageUrl } = req.body;
      
      if (!backgroundImageUrl) {
        return res.status(400).json({ error: "Background image URL is required" });
      }

      const background = await storage.setSectionBackground(sectionId, backgroundImageUrl);
      res.json(background);
    } catch (error) {
      console.error('Error setting section background:', error);
      res.status(500).json({ error: "Failed to set section background" });
    }
  });

  app.put('/api/section-backgrounds/:sectionId', adminAuthMiddleware, async (req, res) => {
    try {
      const { sectionId } = req.params;
      const { backgroundImageUrl } = req.body;
      
      if (!backgroundImageUrl) {
        return res.status(400).json({ error: "Background image URL is required" });
      }

      const background = await storage.setSectionBackground(sectionId, backgroundImageUrl);
      res.json(background);
    } catch (error) {
      console.error('Error updating section background:', error);
      res.status(500).json({ error: "Failed to update section background" });
    }
  });

  app.delete('/api/section-backgrounds/:sectionId', adminAuthMiddleware, async (req, res) => {
    try {
      const { sectionId } = req.params;
      const success = await storage.removeSectionBackground(sectionId);
      if (!success) {
        return res.status(404).json({ error: "Section background not found" });
      }
      res.json({ success: true, message: "Background removed successfully" });
    } catch (error) {
      console.error('Error removing section background:', error);
      res.status(500).json({ error: "Failed to remove section background" });
    }
  });

  // Hero content API routes
  app.get('/api/hero-content', async (req, res) => {
    try {
      const content = await storage.getHeroContent();
      res.json(content);
    } catch (error) {
      console.error('Error fetching hero content:', error);
      res.status(500).json({ error: "Failed to fetch hero content" });
    }
  });

  app.put('/api/hero-content', adminAuthMiddleware, async (req, res) => {
    try {
      const content = await storage.updateHeroContent(req.body);
      res.json(content);
    } catch (error) {
      console.error('Error updating hero content:', error);
      res.status(500).json({ error: "Failed to update hero content" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
