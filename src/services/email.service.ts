import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = process.env.EMAIL_FROM || 'SaudiThon <noreply@saudithon.com>'
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'SaudiThon'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

// ============================================
// Email Templates
// ============================================

function baseTemplate(content: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${APP_NAME}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 2px solid #0F172A; }
          .logo { font-size: 24px; font-weight: bold; color: #0F172A; text-decoration: none; }
          .content { padding: 30px 0; }
          .button { display: inline-block; background: #0F172A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; }
          .footer { text-align: center; padding: 20px 0; border-top: 1px solid #E2E8F0; color: #64748B; font-size: 14px; }
          h1, h2 { color: #0F172A; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <a href="${APP_URL}" class="logo">${APP_NAME}</a>
          </div>
          <div class="content">
            ${content}
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
            <p>Discover hackathons across Saudi Arabia</p>
          </div>
        </div>
      </body>
    </html>
  `
}

// ============================================
// Email Service
// ============================================

export const emailService = {
  /**
   * Send welcome email after registration
   */
  async sendWelcomeEmail(to: string, name: string) {
    const html = baseTemplate(`
      <h1>Welcome to ${APP_NAME}! 🎉</h1>
      <p>Hi ${name || 'there'},</p>
      <p>Thank you for joining ${APP_NAME} - your gateway to hackathons and tech competitions in Saudi Arabia.</p>
      <p>Here's what you can do:</p>
      <ul>
        <li>Discover upcoming hackathons</li>
        <li>Save your favorite events</li>
        <li>Set up alerts for new hackathons</li>
        <li>Connect with organizations</li>
      </ul>
      <p style="text-align: center; margin-top: 30px;">
        <a href="${APP_URL}/hackathons" class="button">Explore Hackathons</a>
      </p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Welcome to ${APP_NAME}!`,
      html,
    })
  },

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(to: string, token: string) {
    const resetUrl = `${APP_URL}/reset-password?token=${token}`
    
    const html = baseTemplate(`
      <h1>Reset Your Password</h1>
      <p>We received a request to reset your password. Click the button below to create a new password:</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" class="button">Reset Password</a>
      </p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
      <p style="font-size: 12px; color: #64748B; margin-top: 30px;">
        If the button doesn't work, copy and paste this link into your browser:<br>
        ${resetUrl}
      </p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Reset your ${APP_NAME} password`,
      html,
    })
  },

  /**
   * Send email verification
   */
  async sendVerificationEmail(to: string, token: string) {
    const verifyUrl = `${APP_URL}/verify-email?token=${token}`
    
    const html = baseTemplate(`
      <h1>Verify Your Email</h1>
      <p>Please verify your email address by clicking the button below:</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}" class="button">Verify Email</a>
      </p>
      <p>This link will expire in 24 hours.</p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Verify your ${APP_NAME} email`,
      html,
    })
  },

  /**
   * Send new hackathon alert
   */
  async sendHackathonAlert(
    to: string,
    hackathon: {
      title: string
      slug: string
      shortDescription: string
      startDate: Date
      endDate: Date
      format: string
      city?: string | null
      country: string
    }
  ) {
    const hackathonUrl = `${APP_URL}/hackathons/${hackathon.slug}`
    const location = hackathon.format === 'ONLINE' 
      ? 'Online' 
      : `${hackathon.city || ''}${hackathon.city ? ', ' : ''}${hackathon.country}`
    
    const html = baseTemplate(`
      <h1>New Hackathon Alert! 🚀</h1>
      <p>A new hackathon matching your preferences has been published:</p>
      <div style="background: #F8FAFC; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <h2 style="margin-top: 0;">${hackathon.title}</h2>
        <p>${hackathon.shortDescription}</p>
        <p>
          <strong>📅 Dates:</strong> ${hackathon.startDate.toLocaleDateString()} - ${hackathon.endDate.toLocaleDateString()}<br>
          <strong>📍 Location:</strong> ${location}
        </p>
      </div>
      <p style="text-align: center;">
        <a href="${hackathonUrl}" class="button">View Details</a>
      </p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `New Hackathon: ${hackathon.title}`,
      html,
    })
  },

  /**
   * Send weekly digest
   */
  async sendWeeklyDigest(
    to: string,
    hackathons: Array<{
      title: string
      slug: string
      startDate: Date
      format: string
    }>
  ) {
    const hackathonsList = hackathons
      .map(h => `
        <li style="margin-bottom: 15px;">
          <a href="${APP_URL}/hackathons/${h.slug}" style="color: #0F172A; font-weight: 500;">${h.title}</a>
          <br>
          <span style="color: #64748B; font-size: 14px;">
            ${h.format} • ${h.startDate.toLocaleDateString()}
          </span>
        </li>
      `)
      .join('')

    const html = baseTemplate(`
      <h1>Your Weekly Hackathon Digest 📬</h1>
      <p>Here are the new hackathons from this week that match your interests:</p>
      <ul style="padding-left: 20px;">
        ${hackathonsList}
      </ul>
      <p style="text-align: center; margin-top: 30px;">
        <a href="${APP_URL}/hackathons" class="button">View All Hackathons</a>
      </p>
      <p style="font-size: 14px; color: #64748B; margin-top: 30px;">
        <a href="${APP_URL}/settings/alerts">Manage your alert preferences</a>
      </p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Your Weekly Hackathon Digest - ${APP_NAME}`,
      html,
    })
  },

  /**
   * Send organization verification notification
   */
  async sendOrganizationVerified(to: string, organizationName: string) {
    const html = baseTemplate(`
      <h1>Organization Verified! ✅</h1>
      <p>Great news! Your organization <strong>${organizationName}</strong> has been verified.</p>
      <p>You now have access to:</p>
      <ul>
        <li>Verified badge on your profile</li>
        <li>Priority support</li>
        <li>Featured placement options</li>
      </ul>
      <p style="text-align: center; margin-top: 30px;">
        <a href="${APP_URL}/dashboard" class="button">Go to Dashboard</a>
      </p>
    `)

    return resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Your organization has been verified - ${APP_NAME}`,
      html,
    })
  },
}
