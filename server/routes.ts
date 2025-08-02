import { Router } from "express";
import type { Request, Response } from "express";
import { storage } from "./storage";
import { freeEmailService } from "./services/freeEmailService";
import { emailScheduler } from "./services/emailScheduler";

import type { User, InsertUser } from "@shared/schema";

const router = Router();

// User routes
router.get("/api/users/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const user = await storage.getUser(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/api/users", async (req: Request, res: Response) => {
  try {
    const userData: InsertUser = req.body;
    const user = await storage.createUser(userData);
    res.json(user);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/api/users/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;
    const user = await storage.updateUser(id, updates);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Contact management routes
router.post("/api/contacts", async (req: Request, res: Response) => {
  try {
    const { name, email, category, notes } = req.body;
    const userId = 1; // For now, using user ID 1. In production, get from authentication
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const newContact = {
      id: Date.now().toString(),
      name,
      email,
      category,
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    const updatedContacts = [...(user.contacts || []), newContact];
    await storage.updateUser(userId, { contacts: updatedContacts });
    
    res.json(newContact);
  } catch (error) {
    console.error("Error adding contact:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Email scheduling routes
router.post("/api/emails/schedule", async (req: Request, res: Response) => {
  try {
    const { contactId, subject, content, scheduledDate } = req.body;
    const userId = 1; // For now, using user ID 1
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const newEmail = {
      id: Date.now().toString(),
      contactId,
      subject,
      content,
      scheduledDate,
      status: 'pending' as const,
      createdAt: new Date().toISOString()
    };

    const updatedEmails = [...(user.scheduledEmails || []), newEmail];
    await storage.updateUser(userId, { scheduledEmails: updatedEmails });
    
    // Schedule the email
    await emailScheduler.scheduleEmail(newEmail.id, scheduledDate);
    
    res.json(newEmail);
  } catch (error) {
    console.error("Error scheduling email:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Email service status
router.get("/api/gmail/status", async (req: Request, res: Response) => {
  try {
    const testResult = await freeEmailService.testConnection();
    res.json({ 
      isConnected: testResult.success, 
      email: testResult.provider === 'sendgrid' ? 'noreply@wayahead.app' : 'simulation@wayahead.app',
      message: testResult.message,
      provider: testResult.provider,
      type: 'email-service'
    });
  } catch (error) {
    console.error("Error checking email service status:", error);
    res.json({ isConnected: false, message: 'Email service unavailable' });
  }
});

// Test email endpoint
router.post("/api/emails/test", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email address required" });
    }

    const result = await freeEmailService.sendEmail(
      email,
      "WayAhead Email Test",
      "This is a test email from WayAhead! Your email automation system is working correctly.\n\nYou can now schedule emails through the AI assistant or the Email Automation page.",
      "WayAhead Test"
    );

    if (result.success) {
      const isSimulation = result.provider === 'simulation' || result.provider === 'simulation-fallback';
      res.json({ 
        success: true, 
        message: result.message || "Test email processed successfully!",
        provider: result.provider,
        messageId: result.messageId,
        isSimulation: isSimulation,
        simulatedContent: result.simulatedContent || null,
        note: isSimulation ? 'Check the server console for email preview. To send real emails, verify your sender identity in SendGrid.' : 'Real email sent!'
      });
    } else {
      res.status(500).json({ error: result.error });
    }
  } catch (error) {
    console.error("Error sending test email:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// AI email generation route
router.post("/api/emails/generate", async (req: Request, res: Response) => {
  try {
    const { prompt, contactName, contactCategory } = req.body;
    
    // This is where you would integrate with OpenAI to generate the email
    // For now, we'll create a simple template-based response
    const generatedEmail = generateEmailFromPrompt(prompt, contactName, contactCategory);
    
    res.json(generatedEmail);
  } catch (error) {
    console.error("Error generating email:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Helper function to generate email from prompt (to be enhanced with OpenAI later)
function generateEmailFromPrompt(prompt: string, contactName: string, contactCategory: string) {
  const lowerPrompt = prompt.toLowerCase();
  
  let subject = "";
  let content = "";
  
  if (lowerPrompt.includes("time off") || lowerPrompt.includes("vacation")) {
    subject = "Request for Time Off";
    content = `Dear ${contactName},\n\nI hope this email finds you well. I would like to request time off for personal reasons.\n\nCould we please schedule a meeting to discuss the details and ensure proper coverage of my responsibilities during my absence?\n\nThank you for your consideration.\n\nBest regards`;
  } else if (lowerPrompt.includes("meeting") || lowerPrompt.includes("schedule")) {
    subject = "Meeting Request";
    content = `Dear ${contactName},\n\nI hope you're doing well. I would like to schedule a meeting to discuss some important matters.\n\nPlease let me know your availability, and I'll be happy to work around your schedule.\n\nThank you for your time.\n\nBest regards`;
  } else if (lowerPrompt.includes("project") || lowerPrompt.includes("deadline")) {
    subject = "Project Update";
    content = `Dear ${contactName},\n\nI wanted to provide you with an update on our current project and discuss any concerns regarding the upcoming deadline.\n\nWould it be possible to schedule a brief discussion at your convenience?\n\nThank you for your guidance.\n\nBest regards`;
  } else {
    subject = "Follow Up";
    content = `Dear ${contactName},\n\nI hope this message finds you well. I wanted to follow up on our previous conversation.\n\nPlease let me know if you need any additional information from my end.\n\nThank you for your time.\n\nBest regards`;
  }
  
  return { subject, content };
}

export { router };