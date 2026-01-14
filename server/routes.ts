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

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// Configure multer for athlete registration file uploads (images + documents)
const athleteUpload = multer({ 
  dest: 'uploads/athletes/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.gif'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, PNG, and GIF files are allowed.'));
    }
  }
});

// Helper function to parse calendar document
async function parseCalendarDocument(filePath: string, originalName: string): Promise<any[]> {
  const ext = path.extname(originalName).toLowerCase();
  
  if (ext === '.txt') {
    // Parse text files
    const content = await fs.readFile(filePath, 'utf8');
    return parseTextCalendar(content);
  } else if (ext === '.pdf') {
    // For PDF parsing, we'd need a PDF parser library
    // For now, return mock events
    return [
      {
        title: "Parsed Event from PDF",
        date: "March 15, 2025",
        type: "Competition",
        description: "Event parsed from uploaded PDF calendar",
        venue: "TBD"
      }
    ];
  } else {
    // For DOC/DOCX files, we'd need document parser libraries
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

  app.post("/api/events", async (req, res) => {
    try {
      const result = insertEventSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid event data", details: result.error });
      }
      const event = await storage.createEvent(result.data);
      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const result = insertEventSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid event data", details: result.error });
      }
      const event = await storage.updateEvent(req.params.id, result.data);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.put("/api/events/:id", async (req, res) => {
    try {
      const result = insertEventSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid event data", details: result.error });
      }
      const event = await storage.updateEvent(req.params.id, result.data);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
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

  // Calendar upload endpoint
  app.post("/api/calendar/upload", upload.single('calendar'), async (req, res) => {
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

  // Athletes API routes
  app.get("/api/athletes", async (req, res) => {
    try {
      const athletes = await storage.getAllAthletes();
      res.json(athletes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch athletes" });
    }
  });

  app.get("/api/athletes/:id", async (req, res) => {
    try {
      const athlete = await storage.getAthlete(req.params.id);
      if (!athlete) {
        return res.status(404).json({ error: "Athlete not found" });
      }
      res.json(athlete);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch athlete" });
    }
  });

  app.post("/api/athletes", athleteUpload.fields([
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
    } catch (error) {
      console.error("Athlete registration error:", error);
      res.status(500).json({ error: "Failed to register athlete" });
    }
  });

  // Admin authentication middleware
  const adminAuthMiddleware = (req: any, res: any, next: any) => {
    const adminPassword = req.headers['x-admin-password'];
    if (adminPassword !== 'NKF2025!') {
      return res.status(401).json({ error: "Unauthorized - Admin access required" });
    }
    next();
  };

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

  app.patch("/api/athletes/:id", async (req, res) => {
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

  app.post("/api/featured-athletes", async (req, res) => {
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

  app.patch("/api/featured-athletes/:id", async (req, res) => {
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

  app.delete("/api/featured-athletes/:id", async (req, res) => {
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

  // Event Registrations API routes
  app.get("/api/event-registrations", async (req, res) => {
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

  app.patch("/api/event-registrations/:id", async (req, res) => {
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

  app.delete("/api/event-registrations/:id", async (req, res) => {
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
  app.post("/api/event-registrations/quick", async (req, res) => {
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
      
      // Update event participant count
      await storage.updateEventParticipantCount(eventId, (event.currentParticipants || 0) + 1);
      
      res.status(201).json({ 
        success: true, 
        registration: quickRegistration,
        message: "Registration successful! You will receive a confirmation email shortly."
      });
    } catch (error) {
      console.error("Quick registration error:", error);
      res.status(500).json({ error: "Failed to complete registration" });
    }
  });

  // Featured Athletes API routes
  app.get("/api/featured-athletes", async (req, res) => {
    try {
      const athletes = await storage.getAllFeaturedAthletes();
      res.json(athletes);
    } catch (error) {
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
      res.status(500).json({ error: "Failed to fetch featured athlete" });
    }
  });

  app.post("/api/featured-athletes", async (req, res) => {
    try {
      const result = insertFeaturedAthleteSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid featured athlete data", details: result.error.errors });
      }
      const athlete = await storage.createFeaturedAthlete(result.data);
      res.status(201).json(athlete);
    } catch (error) {
      res.status(500).json({ error: "Failed to create featured athlete" });
    }
  });

  app.patch("/api/featured-athletes/:id", async (req, res) => {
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
      res.status(500).json({ error: "Failed to update featured athlete" });
    }
  });

  app.delete("/api/featured-athletes/:id", async (req, res) => {
    try {
      const success = await storage.deleteFeaturedAthlete(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Featured athlete not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete featured athlete" });
    }
  });

  // Contact form submission endpoint
  app.post("/api/contact", async (req, res) => {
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

  app.post('/api/section-backgrounds/:sectionId', async (req, res) => {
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

  app.put('/api/section-backgrounds/:sectionId', async (req, res) => {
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

  app.delete('/api/section-backgrounds/:sectionId', async (req, res) => {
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

  app.put('/api/hero-content', async (req, res) => {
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
