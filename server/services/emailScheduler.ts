import * as cron from 'node-cron';
import { storage } from '../storage';
import { freeEmailService } from './freeEmailService';

export class EmailScheduler {
  private scheduledJobs: Map<string, cron.ScheduledTask> = new Map();

  constructor() {
    console.log('📧 Email Scheduler initialized');
    
    // Run every hour to check for emails to send
    cron.schedule('0 * * * *', () => {
      console.log('📧 Running scheduled email check');
      this.processScheduledEmails();
    });

    // Also run immediately on startup to catch any missed emails
    setTimeout(() => {
      console.log('📧 Running startup email check');
      this.processScheduledEmails();
    }, 5000);
  }

  async scheduleEmail(emailId: string, scheduledDate: string) {
    // Parse the scheduled date
    const targetDate = new Date(scheduledDate);
    const now = new Date();

    if (targetDate <= now) {
      // If the date is in the past or now, send immediately
      await this.sendScheduledEmail(emailId);
      return;
    }

    // Create a cron job for the specific time
    const cronExpression = this.dateToCronExpression(targetDate);
    
    const task = cron.schedule(cronExpression, async () => {
      await this.sendScheduledEmail(emailId);
      this.scheduledJobs.delete(emailId);
    }, {
      scheduled: true,
      timezone: "America/New_York" // You can make this configurable
    });

    this.scheduledJobs.set(emailId, task);
  }

  private dateToCronExpression(date: Date): string {
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1;
    
    return `${minute} ${hour} ${day} ${month} *`;
  }

  async processScheduledEmails() {
    try {
      console.log('📧 Processing scheduled emails...');
      const users = await storage.getAllUsers();
      const now = new Date();
      let totalEmailsProcessed = 0;

      for (const user of users) {
        if (!user.scheduledEmails || user.scheduledEmails.length === 0) continue;

        const emailsToSend = user.scheduledEmails.filter(email => {
          const scheduledDate = new Date(email.scheduledDate);
          return email.status === 'pending' && scheduledDate <= now;
        });

        console.log(`📧 User ${user.id} has ${emailsToSend.length} emails to send`);

        for (const email of emailsToSend) {
          await this.sendScheduledEmailForUser(user.id, email.id);
          totalEmailsProcessed++;
        }
      }

      console.log(`📧 Processed ${totalEmailsProcessed} scheduled emails`);
    } catch (error) {
      console.error('❌ Error processing scheduled emails:', error);
    }
  }

  private async sendScheduledEmailForUser(userId: number, emailId: string) {
    try {
      const user = await storage.getUser(userId);
      if (!user) return;

      const email = user.scheduledEmails.find(e => e.id === emailId);
      if (!email || email.status !== 'pending') return;

      const contact = user.contacts.find(c => c.id === email.contactId);
      if (!contact) {
        // Mark as failed if contact not found
        await this.updateEmailStatus(userId, emailId, 'failed');
        return;
      }

      // Send email using free email service
      const result = await freeEmailService.sendEmail(
        contact.email, 
        email.subject, 
        email.content, 
        user.name || 'WayAhead User'
      );

      if (result.success) {
        await this.updateEmailStatus(userId, emailId, 'sent');
        console.log(`Email sent successfully to ${contact.email}`);
        if (result.previewUrl) {
          console.log(`Preview URL: ${result.previewUrl}`);
        }
      } else {
        console.log(`Failed to send email to ${contact.email}: ${result.error}`);
        await this.updateEmailStatus(userId, emailId, 'failed');
      }
    } catch (error) {
      console.error(`Error sending scheduled email ${emailId}:`, error);
      await this.updateEmailStatus(userId, emailId, 'failed');
    }
  }

  private async sendScheduledEmail(emailId: string) {
    // This is called by cron jobs for specific emails
    try {
      const users = await storage.getAllUsers();
      
      for (const user of users) {
        const email = user.scheduledEmails.find(e => e.id === emailId);
        if (email) {
          await this.sendScheduledEmailForUser(user.id, emailId);
          break;
        }
      }
    } catch (error) {
      console.error(`Error in sendScheduledEmail for ${emailId}:`, error);
    }
  }

  private async updateEmailStatus(userId: number, emailId: string, status: 'sent' | 'failed') {
    try {
      const user = await storage.getUser(userId);
      if (!user) return;

      const updatedEmails = user.scheduledEmails.map(email =>
        email.id === emailId ? { ...email, status } : email
      );

      await storage.updateUser(userId, { scheduledEmails: updatedEmails });
    } catch (error) {
      console.error(`Error updating email status for ${emailId}:`, error);
    }
  }

  cancelScheduledEmail(emailId: string) {
    const task = this.scheduledJobs.get(emailId);
    if (task) {
      task.destroy();
      this.scheduledJobs.delete(emailId);
    }
  }
}

export const emailScheduler = new EmailScheduler();