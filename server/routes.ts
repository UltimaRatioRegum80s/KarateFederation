import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertEventSchema, 
  athleteRegistrationSchema, 
  eventRegistrationFormSchema,
  insertEventRegistrationSchema 
} from "@shared/schema";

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

  app.post("/api/athletes", async (req, res) => {
    try {
      const result = athleteRegistrationSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid athlete data", details: result.error.errors });
      }

      // Check if athlete with email already exists
      const existingAthlete = await storage.getAthleteByEmail(result.data.email);
      if (existingAthlete) {
        return res.status(409).json({ error: "Athlete with this email already exists" });
      }

      const athlete = await storage.createAthlete(result.data);
      res.status(201).json(athlete);
    } catch (error) {
      res.status(500).json({ error: "Failed to register athlete" });
    }
  });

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

  const httpServer = createServer(app);

  return httpServer;
}
