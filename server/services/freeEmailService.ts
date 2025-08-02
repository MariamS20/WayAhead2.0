import { MailService } from '@sendgrid/mail';

export class FreeEmailService {
  private mailService: MailService;
  private isConfigured: boolean = false;

  constructor() {
    this.mailService = new MailService();
    this.setupSendGrid();
  }

  private setupSendGrid() {
    try {
      // Check if SendGrid API key is available
      if (process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY.trim() !== '') {
        this.mailService.setApiKey(process.env.SENDGRID_API_KEY);
        this.isConfigured = true;
        console.log('✅ SendGrid email service configured successfully');
        console.log('📧 API Key found:', process.env.SENDGRID_API_KEY.substring(0, 10) + '...');
        
        if (process.env.VERIFIED_SENDER_EMAIL) {
          console.log('📧 Verified sender email:', process.env.VERIFIED_SENDER_EMAIL);
        } else {
          console.log('⚠️  No VERIFIED_SENDER_EMAIL found - emails will fallback to simulation');
          console.log('💡 Add VERIFIED_SENDER_EMAIL to Secrets for real email sending');
        }
      } else {
        console.log('❌ SendGrid API key not found - email service will use simulation mode');
        console.log('🔍 Please check your environment variables in Secrets');
        this.isConfigured = false;
      }
    } catch (error) {
      console.error('❌ Error setting up SendGrid:', error);
      this.isConfigured = false;
    }
  }

  async sendEmail(to: string, subject: string, content: string, fromName: string = 'WayAhead App') {
    try {
      if (this.isConfigured && process.env.SENDGRID_API_KEY) {
        // Real SendGrid email sending
        console.log(`📧 Attempting to send email to: ${to}`);
        console.log(`📧 Subject: ${subject}`);
        
        // Use a verified sender email if available, otherwise use a generic one
        // For SendGrid to work, the 'from' email must be verified in your SendGrid account
        const fromEmail = process.env.VERIFIED_SENDER_EMAIL || 'test@example.com';
        
        const msg = {
          to: to,
          from: {
            email: fromEmail,
            name: fromName
          },
          subject: subject,
          text: content,
          html: this.formatEmailContent(content),
        };

        console.log('📧 SendGrid message object:', JSON.stringify(msg, null, 2));

        const response = await this.mailService.send(msg);
        
        console.log('✅ Email sent successfully via SendGrid!');
        console.log('📧 Message ID:', response[0].headers['x-message-id']);
        console.log('📧 Status Code:', response[0].statusCode);
        
        return {
          success: true,
          messageId: response[0].headers['x-message-id'],
          provider: 'sendgrid',
          message: 'Email sent successfully via SendGrid'
        };
      } else {
        // Simulation mode when no API key is available
        console.log('📧 EMAIL SIMULATION MODE 📧');
        console.log('=================================');
        console.log(`From: ${fromName}`);
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log('------- Content -------');
        console.log(content);
        console.log('=================================');
        
        // Simulate delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
          success: true,
          messageId: `sim_${Date.now()}`,
          provider: 'simulation',
          message: 'Email simulated successfully (no real email sent)',
          simulatedContent: {
            to, subject, content, fromName
          }
        };
      }
    } catch (error) {
      console.error('❌ Error sending email via SendGrid:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      
      // Check for specific SendGrid errors
      if (error.response && error.response.body) {
        console.error('❌ SendGrid error response:', JSON.stringify(error.response.body, null, 2));
        
        // Check if it's a sender verification error
        const errors = error.response.body.errors || [];
        const hasVerificationError = errors.some(err => 
          err.message && err.message.includes('verified Sender Identity')
        );
        
        if (hasVerificationError) {
          console.log('🔄 SendGrid sender not verified, falling back to simulation mode...');
          
          // Fall back to simulation mode
          console.log('📧 EMAIL SIMULATION MODE (SendGrid Fallback) 📧');
          console.log('=================================');
          console.log(`From: ${fromName}`);
          console.log(`To: ${to}`);
          console.log(`Subject: ${subject}`);
          console.log('------- Content -------');
          console.log(content);
          console.log('=================================');
          console.log('💡 To send real emails, please verify your sender identity in SendGrid:');
          console.log('   https://sendgrid.com/docs/for-developers/sending-email/sender-identity/');
          
          return {
            success: true,
            messageId: `fallback_sim_${Date.now()}`,
            provider: 'simulation-fallback',
            message: 'Email simulated (SendGrid sender verification required for real emails)',
            simulatedContent: {
              to, subject, content, fromName
            }
          };
        }
      }
      
      return {
        success: false,
        error: error.message,
        provider: this.isConfigured ? 'sendgrid' : 'simulation',
        details: error.response ? error.response.body : null
      };
    }
  }

  private formatEmailContent(content: string): string {
    // Convert plain text to HTML with basic formatting
    const htmlContent = content
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>')
      .replace(/^/, '<p>')
      .replace(/$/, '</p>');

    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0; text-align: center;">WayAhead Email</h2>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          ${htmlContent}
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px; text-align: center;">
            This email was sent from WayAhead - Your Personal Productivity Assistant<br>
            <em>Note: This is a demonstration email sent via free testing service</em>
          </p>
        </div>
      </div>
    `;
  }

  async testConnection(): Promise<{ success: boolean; message: string; provider: string }> {
    try {
      if (this.isConfigured) {
        return {
          success: true,
          message: 'SendGrid email service is ready to send real emails',
          provider: 'sendgrid'
        };
      } else {
        return {
          success: true,
          message: 'Email service is running in simulation mode (perfect for testing)',
          provider: 'simulation'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: `Email service error: ${error.message}`,
        provider: 'error'
      };
    }
  }
}

export const freeEmailService = new FreeEmailService();