// SMTP Email Service - Zero cost solution with hosting provider
import nodemailer from 'nodemailer'

export class SMTPEmailService {
  constructor() {
    this.transporter = null
    this.smtpConfig = null
  }

  // Initialize SMTP with credentials from database
  async initializeSMTP(smtpSettings) {
    this.smtpConfig = smtpSettings
    
    this.transporter = nodemailer.createTransporter({
      host: smtpSettings.host,
      port: parseInt(smtpSettings.port),
      secure: smtpSettings.port === '465' || smtpSettings.secure, // SSL/TLS
      auth: {
        user: smtpSettings.username,
        pass: smtpSettings.password,
      },
      // Additional options for better compatibility
      tls: {
        rejectUnauthorized: false // For self-signed certificates
      }
    })

    console.log('📧 SMTP INITIALIZED:', {
      host: smtpSettings.host,
      port: smtpSettings.port,
      user: smtpSettings.username,
      secure: smtpSettings.secure
    })
  }

  // Send email with current SMTP settings
  async sendEmail({ to, subject, html, text }) {
    if (!this.transporter) {
      throw new Error('SMTP not initialized. Please configure email settings first.')
    }

    const mailOptions = {
      from: this.smtpConfig.senderEmail,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
    }

    try {
      const result = await this.transporter.sendMail(mailOptions)
      
      console.log('✅ EMAIL SENT:', {
        to,
        subject,
        messageId: result.messageId,
        response: result.response
      })

      return {
        success: true,
        messageId: result.messageId,
        response: result.response
      }
    } catch (error) {
      console.error('❌ SMTP ERROR:', error)
      throw new Error(`SMTP delivery failed: ${error.message}`)
    }
  }

  // Test SMTP connection
  async testConnection(smtpSettings) {
    try {
      const testTransporter = nodemailer.createTransporter({
        host: smtpSettings.host,
        port: parseInt(smtpSettings.port),
        secure: smtpSettings.port === '465' || smtpSettings.secure,
        auth: {
          user: smtpSettings.username,
          pass: smtpSettings.password,
        },
        tls: {
          rejectUnauthorized: false
        }
      })

      await testTransporter.verify()
      
      console.log('✅ SMTP CONNECTION TEST SUCCESSFUL')
      return { success: true, message: 'SMTP connection successful' }
      
    } catch (error) {
      console.error('❌ SMTP CONNECTION TEST FAILED:', error)
      return { 
        success: false, 
        message: `Connection failed: ${error.message}`,
        error: error.code || 'UNKNOWN_ERROR'
      }
    }
  }
}

// Singleton instance
export const smtpService = new SMTPEmailService()

// Email Templates - Multilingue FR/EN
export const EmailTemplates = {
  bookingConfirmation: {
    fr: {
      subject: (booking) => `Confirmation de réservation - ${booking.serviceName}`,
      html: (booking, businessInfo) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa;">
            <div style="background: linear-gradient(135deg, #046A38 0%, #D4AF37 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">${businessInfo?.name || 'Body Temple'}</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.slogan || 'Un sanctuaire. Une expérience. Un art.'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #046A38; margin-top: 0;">Confirmation de Réservation</h2>
              <p style="font-size: 16px; color: #333;">Bonjour <strong>${booking.clientName}</strong>,</p>
              <p>Votre réservation a été confirmée avec succès !</p>
              
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #046A38;">
                <h3 style="color: #046A38; margin-top: 0;">Détails de votre réservation</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td>${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Heure:</td><td>${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Durée:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Thérapeute:</td><td>${booking.therapistName || 'À confirmer'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Prix:</td><td>${booking.displayPrice}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Code de réservation:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;"><strong>${booking.id}</strong></td></tr>
                </table>
              </div>
              
              <div style="background-color: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #0066cc;"><strong>💡 Informations importantes :</strong></p>
                <ul style="margin: 10px 0; color: #333;">
                  <li>Veuillez arriver 10 minutes avant votre rendez-vous</li>
                  <li>Annulation possible jusqu'à 24h avant</li>
                  <li>Apportez une pièce d'identité si c'est votre première visite</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <p>Nous avons hâte de vous accueillir !</p>
                <p style="color: #046A38; font-weight: bold;">L'équipe ${businessInfo?.name || 'Body Temple'}</p>
              </div>
            </div>
            
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
              <p style="margin: 0; color: #6c757d; font-size: 14px;">
                ${businessInfo?.address || 'Adresse du spa'}<br>
                Tél: ${businessInfo?.phone || '+41 XX XXX XX XX'}<br>
                Email: ${businessInfo?.email || 'info@bodytemple.com'}
              </p>
              <p style="margin: 15px 0 0 0; font-size: 12px; color: #6c757d;">
                Cet email a été envoyé automatiquement. ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    },
    en: {
      subject: (booking) => `Booking Confirmation - ${booking.serviceName}`,
      html: (booking, businessInfo) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa;">
            <div style="background: linear-gradient(135deg, #046A38 0%, #D4AF37 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">${businessInfo?.name || 'Body Temple'}</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.slogan || 'A sanctuary. An experience. An art.'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #046A38; margin-top: 0;">Booking Confirmation</h2>
              <p style="font-size: 16px; color: #333;">Hello <strong>${booking.clientName}</strong>,</p>
              <p>Your booking has been successfully confirmed!</p>
              
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #046A38;">
                <h3 style="color: #046A38; margin-top: 0;">Your Booking Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td>${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Time:</td><td>${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Duration:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Therapist:</td><td>${booking.therapistName || 'To be confirmed'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Price:</td><td>${booking.displayPrice}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Booking Code:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;"><strong>${booking.id}</strong></td></tr>
                </table>
              </div>
              
              <div style="background-color: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #0066cc;"><strong>💡 Important Information:</strong></p>
                <ul style="margin: 10px 0; color: #333;">
                  <li>Please arrive 10 minutes before your appointment</li>
                  <li>Cancellation possible up to 24h before</li>
                  <li>Bring ID if this is your first visit</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <p>We look forward to welcoming you!</p>
                <p style="color: #046A38; font-weight: bold;">The ${businessInfo?.name || 'Body Temple'} Team</p>
              </div>
            </div>
            
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
              <p style="margin: 0; color: #6c757d; font-size: 14px;">
                ${businessInfo?.address || 'Spa Address'}<br>
                Phone: ${businessInfo?.phone || '+41 XX XXX XX XX'}<br>
                Email: ${businessInfo?.email || 'info@bodytemple.com'}
              </p>
              <p style="margin: 15px 0 0 0; font-size: 12px; color: #6c757d;">
                This email was sent automatically. ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    }
  },

  bookingReminder: {
    fr: {
      subject: (booking) => `Rappel - Rendez-vous demain à ${booking.displayTime}`,
      html: (booking, businessInfo) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff3cd;">
            <div style="background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">⏰ Rappel de Rendez-vous</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.name || 'Body Temple'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #856404; margin-top: 0;">Votre rendez-vous de demain</h2>
              <p style="font-size: 16px; color: #333;">Bonjour <strong>${booking.clientName}</strong>,</p>
              <p>Nous vous rappelons votre rendez-vous de <strong>demain</strong> :</p>
              
              <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <h3 style="color: #856404; margin-top: 0;">📅 Détails du rendez-vous</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td style="color: #dc3545; font-weight: bold;">${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Heure:</td><td style="color: #dc3545; font-weight: bold;">${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Durée:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Thérapeute:</td><td>${booking.therapistName || 'À confirmer'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Code:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;">${booking.id}</td></tr>
                </table>
              </div>
              
              <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #0c5460;"><strong>📍 Informations pratiques :</strong></p>
                <ul style="margin: 10px 0; color: #333;">
                  <li><strong>Arrivée :</strong> 10 minutes avant le rendez-vous</li>
                  <li><strong>Adresse :</strong> ${businessInfo?.address || 'Adresse du spa'}</li>
                  <li><strong>Téléphone :</strong> ${businessInfo?.phone || '+41 XX XXX XX XX'}</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <p>À très bientôt !</p>
                <p style="color: #046A38; font-weight: bold;">L'équipe ${businessInfo?.name || 'Body Temple'}</p>
              </div>
            </div>
            
            <div style="background-color: #fff3cd; padding: 20px; text-align: center; border-top: 1px solid #ffc107;">
              <p style="margin: 0; color: #856404; font-size: 12px;">
                Email automatique - ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    },
    en: {
      subject: (booking) => `Reminder - Appointment tomorrow at ${booking.displayTime}`,
      html: (booking, businessInfo) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff3cd;">
            <div style="background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">⏰ Appointment Reminder</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.name || 'Body Temple'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #856404; margin-top: 0;">Your appointment tomorrow</h2>
              <p style="font-size: 16px; color: #333;">Hello <strong>${booking.clientName}</strong>,</p>
              <p>This is a reminder about your appointment <strong>tomorrow</strong>:</p>
              
              <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <h3 style="color: #856404; margin-top: 0;">📅 Appointment Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td style="color: #dc3545; font-weight: bold;">${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Time:</td><td style="color: #dc3545; font-weight: bold;">${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Duration:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Therapist:</td><td>${booking.therapistName || 'To be confirmed'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Code:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;">${booking.id}</td></tr>
                </table>
              </div>
              
              <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #0c5460;"><strong>📍 Practical Information:</strong></p>
                <ul style="margin: 10px 0; color: #333;">
                  <li><strong>Arrival:</strong> 10 minutes before appointment</li>
                  <li><strong>Address:</strong> ${businessInfo?.address || 'Spa address'}</li>
                  <li><strong>Phone:</strong> ${businessInfo?.phone || '+41 XX XXX XX XX'}</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <p>See you soon!</p>
                <p style="color: #046A38; font-weight: bold;">The ${businessInfo?.name || 'Body Temple'} Team</p>
              </div>
            </div>
            
            <div style="background-color: #fff3cd; padding: 20px; text-align: center; border-top: 1px solid #ffc107;">
              <p style="margin: 0; color: #856404; font-size: 12px;">
                Automated email - ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    }
  },

  bookingModification: {
    fr: {
      subject: (booking) => `Modification de réservation - ${booking.serviceName}`,
      html: (booking, businessInfo, changes) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa;">
            <div style="background: linear-gradient(135deg, #17a2b8 0%, #007bff 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">🔄 Modification de Réservation</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.name || 'Body Temple'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #17a2b8; margin-top: 0;">Votre réservation a été modifiée</h2>
              <p style="font-size: 16px; color: #333;">Bonjour <strong>${booking.clientName}</strong>,</p>
              <p>Nous vous confirmons les modifications apportées à votre réservation :</p>
              
              <div style="background-color: #d1ecf1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #17a2b8;">
                <h3 style="color: #0c5460; margin-top: 0;">📋 Nouvelles informations</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td>${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Heure:</td><td>${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Durée:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Thérapeute:</td><td>${booking.therapistName || 'À confirmer'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Prix:</td><td>${booking.displayPrice}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Code:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;">${booking.id}</td></tr>
                </table>
              </div>
              
              ${changes && changes.length > 0 ? `
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; color: #856404;"><strong>🔄 Modifications effectuées :</strong></p>
                  <ul style="margin: 10px 0; color: #333;">
                    ${changes.map(change => `<li>${change}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              
              <div style="text-align: center; margin: 30px 0;">
                <p>Merci pour votre compréhension !</p>
                <p style="color: #046A38; font-weight: bold;">L'équipe ${businessInfo?.name || 'Body Temple'}</p>
              </div>
            </div>
            
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
              <p style="margin: 0; color: #6c757d; font-size: 12px;">
                Email automatique - ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    },
    en: {
      subject: (booking) => `Booking Updated - ${booking.serviceName}`,
      html: (booking, businessInfo, changes) => `
        <html>
          <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa;">
            <div style="background: linear-gradient(135deg, #17a2b8 0%, #007bff 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">🔄 Booking Updated</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${businessInfo?.name || 'Body Temple'}</p>
            </div>
            
            <div style="padding: 40px 30px; background-color: white;">
              <h2 style="color: #17a2b8; margin-top: 0;">Your booking has been updated</h2>
              <p style="font-size: 16px; color: #333;">Hello <strong>${booking.clientName}</strong>,</p>
              <p>We confirm the changes made to your booking:</p>
              
              <div style="background-color: #d1ecf1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #17a2b8;">
                <h3 style="color: #0c5460; margin-top: 0;">📋 Updated Information</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; font-weight: bold;">Service:</td><td>${booking.serviceName}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td>${booking.displayDate}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Time:</td><td>${booking.displayTime}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Duration:</td><td>${booking.duration} minutes</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Therapist:</td><td>${booking.therapistName || 'To be confirmed'}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Price:</td><td>${booking.displayPrice}</td></tr>
                  <tr><td style="padding: 8px 0; font-weight: bold;">Code:</td><td style="font-family: monospace; background: #e9ecef; padding: 4px 8px; border-radius: 4px;">${booking.id}</td></tr>
                </table>
              </div>
              
              ${changes && changes.length > 0 ? `
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0; color: #856404;"><strong>🔄 Changes made:</strong></p>
                  <ul style="margin: 10px 0; color: #333;">
                    ${changes.map(change => `<li>${change}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              
              <div style="text-align: center; margin: 30px 0;">
                <p>Thank you for your understanding!</p>
                <p style="color: #046A38; font-weight: bold;">The ${businessInfo?.name || 'Body Temple'} Team</p>
              </div>
            </div>
            
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
              <p style="margin: 0; color: #6c757d; font-size: 12px;">
                Automated email - ${businessInfo?.copyright || '© Body Temple Massage & Spa'}
              </p>
            </div>
          </body>
        </html>
      `
    }
  }
}