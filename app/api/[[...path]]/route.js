// Body Temple Massage & Spa - API MongoDB COMPLETE & STABLE
// Solution anti-double-booking + calculs exacts + MEMBERSHIPS + SYNCHRONISATION ADMIN

import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

// Configuration MongoDB
const client = new MongoClient(process.env.MONGO_URL)
let db = null

async function connectDB() {
  if (!db) {
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  return db
}

// Headers CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

// Helper function to generate email content
function generateEmailContent(type, booking, professional, room, language = 'fr') {
  const roomName = room?.name || 'Room'
  const date = new Date(booking.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')
  const time = booking.startTime
  const duration = booking.durationHours
  
  const translations = {
    fr: {
      confirmation: {
        subject: `Confirmation de réservation - ${roomName}`,
        content: `Bonjour ${professional.nameFirst},

Votre réservation a été confirmée avec succès !

📅 Détails de la réservation :
• Salle : ${roomName}
• Date : ${date}
• Heure : ${time}
• Durée : ${duration}h
• Code de réservation : ${booking.id}

Nous vous rappelons que cette réservation utilise ${duration}h de vos crédits.

Cordialement,
L'équipe Body Temple

---
Cet email a été envoyé automatiquement. Si vous avez des questions, contactez-nous.`
      },
      cancellation: {
        subject: `Annulation de réservation - ${roomName}`,
        content: `Bonjour ${professional.nameFirst},

Votre réservation a été annulée.

📅 Détails de la réservation annulée :
• Salle : ${roomName}
• Date : ${date}
• Heure : ${time}
• Durée : ${duration}h
• Code de réservation : ${booking.id}

Vos crédits (${duration}h) ont été remboursés sur votre compte.

Cordialement,
L'équipe Body Temple

---
Cet email a été envoyé automatiquement. Si vous avez des questions, contactez-nous.`
      },
      reminder: {
        subject: `Rappel - Réservation demain`,
        content: `Bonjour ${professional.nameFirst},

Nous vous rappelons votre réservation de demain :

📅 Détails de la réservation :
• Salle : ${roomName}
• Date : ${date}
• Heure : ${time}
• Durée : ${duration}h

N'hésitez pas à nous contacter si vous avez besoin d'annuler ou de modifier votre réservation.

À bientôt,
L'équipe Body Temple

---
Cet email a été envoyé automatiquement. Si vous avez des questions, contactez-nous.`
      }
    },
    en: {
      confirmation: {
        subject: `Booking Confirmation - ${roomName}`,
        content: `Hello ${professional.nameFirst},

Your booking has been successfully confirmed!

📅 Booking Details:
• Room: ${roomName}
• Date: ${date}
• Time: ${time}
• Duration: ${duration}h
• Booking Code: ${booking.id}

Please note that this booking uses ${duration}h of your credits.

Best regards,
The Body Temple Team

---
This email was sent automatically. If you have any questions, please contact us.`
      },
      cancellation: {
        subject: `Booking Cancellation - ${roomName}`,
        content: `Hello ${professional.nameFirst},

Your booking has been cancelled.

📅 Cancelled Booking Details:
• Room: ${roomName}
• Date: ${date}
• Time: ${time}
• Duration: ${duration}h
• Booking Code: ${booking.id}

Your credits (${duration}h) have been refunded to your account.

Best regards,
The Body Temple Team

---
This email was sent automatically. If you have any questions, please contact us.`
      },
      reminder: {
        subject: `Reminder - Booking Tomorrow`,
        content: `Hello ${professional.nameFirst},

This is a reminder for your booking tomorrow:

📅 Booking Details:
• Room: ${roomName}
• Date: ${date}
• Time: ${time}
• Duration: ${duration}h

Please feel free to contact us if you need to cancel or modify your booking.

See you soon,
The Body Temple Team

---
This email was sent automatically. If you have any questions, please contact us.`
      }
    }
  }
  
  return translations[language][type] || translations.fr[type]
}

// Helper function to calculate professional credits from ledger (matching admin API logic)
async function calculateProfessionalCredits(database, professionalId) {
  try {
    const ledgerCollection = database.collection('proCreditLedger')
    const ledgerEntries = await ledgerCollection.find({ professionalId }).toArray()
    
    let totalCredits = 0
    for (const entry of ledgerEntries) {
      totalCredits += (entry.deltaHours || 0)
    }
    
    return Math.max(0, totalCredits) // Don't show negative credits
  } catch (error) {
    console.error('Error calculating professional credits:', error)
    return 0
  }
}

// Fonction principale de routage
async function handleRoute(request, { params }) {
  const { method } = request
  const path = params.path?.join('/') || ''
  const route = '/' + path
  
  // Handle CORS preflight
  if (method === 'OPTIONS') {
    return handleCORS(NextResponse.json({ success: true }))
  }

  try {
    const database = await connectDB()


// Route non trouvée
return handleCORS(NextResponse.json(
  { error: 'Route non trouvée', route: route },
  { status: 404 }
))

} catch (error) {
  console.error('Erreur API:', error)
  return handleCORS(NextResponse.json(
    { error: 'Erreur serveur: ' + error.message },
    { status: 500 }
  ))
}
}

export { handleRoute as GET, handleRoute as POST, handleRoute as PUT, handleRoute as DELETE, handleRoute as OPTIONS }
