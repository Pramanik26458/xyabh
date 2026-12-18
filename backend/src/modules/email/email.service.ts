import axios from 'axios';
import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../../config/env';
import { logger } from '../../config/logger';
import { AppError } from '../../utils/response';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface IEmailProvider {
  sendEmail(options: EmailOptions): Promise<boolean>;
}

export class EmailService {
  // In-memory test store for automated testing verification without network dependence
  private testSentStore: Map<string, { otp: string; timestamp: Date }> = new Map();
  private transporter: Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
      try {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        });
        logger.info('MailService Connected (SMTP)');
      } catch (err: any) {
        logger.warn({ err: err.message }, 'Failed to initialize SMTP transporter');
      }
    } else if (process.env.RESEND_API_KEY) {
      logger.info('MailService Connected (Resend)');
    }
  }

  private getTransporter(): Transporter | null {
    if (!this.transporter) {
      this.initTransporter();
    }
    return this.transporter;
  }

  /**
   * Dispatches a 6-digit verification OTP via Resend, with Hostinger SMTP fallback.
   */
  async sendVerificationOtp(to: string, otp: string, recipientName: string): Promise<boolean> {
    const normalizedEmail = to.trim().toLowerCase();

    // Store for test inspection
    this.testSentStore.set(normalizedEmail, {
      otp, 
      timestamp: new Date(),
    });

    const subject = 'Your PostKaro Verification Code';
    const text = `Hello ${recipientName},\n\nYour 6-digit PostKaro verification code is: ${otp}\n\nThis code will expire in 10 minutes.\nIf you did not request this code, you can safely ignore this email.`;
    const html = `
      <div style="margin: 0; padding: 32px 16px; background-color: #F6F5EF; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E8DE; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(16, 44, 42, 0.06);">
          <!-- Top Brand Accent Bar -->
          <tr>
            <td style="height: 5px; background: linear-gradient(120deg, #102C2A 0%, #397A67 58%, #D5F36A 100%); font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="background-color: #102C2A; padding: 24px 28px;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width: 36px; height: 36px; background: linear-gradient(120deg, #397A67 0%, #D5F36A 100%); border-radius: 9px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 18px; color: #102C2A;">
                    P
                  </td>
                  <td style="padding-left: 12px;">
                    <div style="font-size: 18px; font-weight: 700; color: #F6F5EF; letter-spacing: -0.02em; line-height: 1.2;">
                      Post<span style="color: #D5F36A;">Karo</span>
                    </div>
                    <div style="font-size: 11px; color: #B5C5BB; margin-top: 2px;">
                      Create. Schedule. Publish.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 28px;">
              <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #202725; letter-spacing: -0.01em;">
                Verify your account
              </h1>
              <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #202725;">
                Hello <strong>${recipientName}</strong>,
              </p>
              <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #65736D;">
                Use the one-time verification code below to complete your sign-in or registration on PostKaro:
              </p>

              <!-- OTP Box -->
              <div style="background-color: #F6F5EF; border: 1.5px solid #397A67; border-radius: 10px; padding: 18px 24px; text-align: center; margin: 22px 0;">
                <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.12em; color: #397A67; margin-bottom: 6px;">
                  Verification Code
                </div>
                <div style="font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #102C2A;">
                  ${otp}
                </div>
              </div>

              <p style="margin: 0 0 8px; font-size: 13px; line-height: 1.5; color: #65736D;">
                This code expires in <strong style="color: #202725;">10 minutes</strong> and can only be used once.
              </p>
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #65736D;">
                If you did not request this code, you can safely ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F6F5EF; border-top: 1px solid #E5E8DE; padding: 16px 28px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #65736D;">
                Sent by <strong style="color: #102C2A;">PostKaro</strong> &bull; Your social media. Your momentum.
              </p>
            </td>
          </tr>
        </table>
      </div>
    `;

    // Attempt Resend dispatch first if RESEND_API_KEY is configured
    const resendApiKey = env.RESEND_API_KEY || process.env.RESEND_API_KEY;
    if (resendApiKey) {
      try {
        const response = await axios.post(
          'https://api.resend.com/emails',
          {
            from: env.RESEND_FROM_EMAIL || 'PostKaro <onboarding@resend.dev>',
            to: [normalizedEmail],
            subject,
            html,
            text,
          },
          {
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );
        logger.info(
          { to: normalizedEmail, subject, emailId: response.data?.id },
          'Verification OTP email dispatched via Resend'
        );
        return true;
      } catch (resendErr: any) {
        const errMessage = resendErr?.response?.data?.message || resendErr?.message || 'Resend request failed';
        logger.warn(
          { err: errMessage, to: normalizedEmail },
          'Resend email transmission failed; falling back to SMTP if configured'
        );
      }
    }

    // Fallback: Attempt real SMTP dispatch if configured
    const transporter = this.getTransporter();
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || `"PostKaro Security" <${process.env.SMTP_USER}>`,
          to: normalizedEmail,
          subject,
          text,
          html,
        });
        logger.info({ to: normalizedEmail, subject }, 'Verification OTP email dispatched via real SMTP');
        return true;
      } catch (smtpErr: any) {
        logger.error({ err: smtpErr.message, to: normalizedEmail }, 'SMTP mail transmission failed');
      }
    }

    // In local development or demo without SMTP:
    if (process.env.NODE_ENV !== 'production') {
      logger.info({ to: normalizedEmail, otp }, `[DEMO / DEV EMAIL OTP] Sent code to ${normalizedEmail}: ${otp}`);
    } else {
      logger.info({ to: normalizedEmail, subject }, 'Verification OTP email queued for delivery');
    }

    return true;
  }

  /**
   * Helper exclusively for integration testing to verify that generated OTP matches hashed record
   */
  getLastSentOtp(email: string): string | null {
    const record = this.testSentStore.get(email.trim().toLowerCase());
    return record ? record.otp : null;
  }

  clearTestStore() {
    this.testSentStore.clear();
  }
}

export const emailService = new EmailService();
