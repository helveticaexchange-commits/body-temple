// Body Temple Spa - Stripe Payment Integration
// Routes pour paiements sécurisés des réservations

import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// PACKAGES BODY TEMPLE - SÉCURISÉ CÔTÉ SERVEUR
const SPA_PACKAGES = {
  // SOINS INDIVIDUELS - CALCULÉS DYNAMIQUEMENT
  'treatment': {
    name: 'Soin Body Temple',
    type: 'treatment',
    calculateAmount: true
  },
  'ritual': {
    name: 'Rituel Signature VIP',
    type: 'ritual', 
    calculateAmount: true
  },
  
  // ABONNEMENTS RÉCURRENTS
  'membership_argent': {
    amount: 280,
    name: 'Adhésion Argent Pro',
    type: 'membership',
    interval: 'month'
  },
  'membership_or': {
    amount: 450,
    name: 'Adhésion Or Pro', 
    type: 'membership',
    interval: 'month'
  },
  'membership_emeraude': {
    amount: 680,
    name: 'Adhésion Émeraude Pro',
    type: 'membership', 
    interval: 'month'
  },
  
  // FORFAITS CLIENTS
  'pack_serenite': {
    amount: 1100,
    name: 'Pack Sérénité - 10 séances',
    type: 'package'
  },
  'pack_vitalite': {
    amount: 2000,
    name: 'Pack Vitalité - 20 séances',
    type: 'package'
  },
  'pack_evasion': {
    amount: 2800, 
    name: 'Pack Évasion - 30 séances',
    type: 'package'
  },
  
  // CARTES CADEAUX
  'gift_card': {
    name: 'Carte Cadeau Body Temple',
    type: 'gift_card',
    customAmount: true,
    minAmount: 50,
    maxAmount: 1000
  }
}

// Calcul sécurisé du montant selon les sélections
async function calculateBookingAmount(bookingData) {
  try {
    let totalAmount = 0
    
    // Traitement principal
    if (bookingData.treatmentId) {
      const treatment = await prisma.treatment.findUnique({
        where: { id: bookingData.treatmentId },
        include: { durations: true }
      })
      
      if (treatment) {
        const duration = treatment.durations.find(d => d.duration === bookingData.duration)
        if (duration) {
          totalAmount += parseFloat(duration.price)
        }
      }
    }
    
    // Rituel VIP
    if (bookingData.ritualId) {
      const ritual = await prisma.ritual.findUnique({
        where: { id: bookingData.ritualId }
      })
      
      if (ritual) {
        totalAmount += parseFloat(ritual.totalPrice)
      }
    }
    
    // Add-ons
    if (bookingData.addOnIds && bookingData.addOnIds.length > 0) {
      const addOns = await prisma.addOn.findMany({
        where: { id: { in: bookingData.addOnIds } }
      })
      
      addOns.forEach(addOn => {
        totalAmount += parseFloat(addOn.price)
      })
    }
    
    return Math.round(totalAmount * 100) // Stripe en centimes
    
  } catch (error) {
    console.error('Erreur calcul montant:', error)
    throw new Error('Impossible de calculer le montant')
  }
}

// Créer une session de paiement Stripe
export async function POST(request) {
  try {
    const body = await request.json()
    const { 
      packageId, 
      bookingData = {}, 
      customAmount = null,
      originUrl 
    } = body
    
    // Vérifier le package
    if (!SPA_PACKAGES[packageId]) {
      return NextResponse.json({ error: 'Package invalide' }, { status: 400 })
    }
    
    const spaPackage = SPA_PACKAGES[packageId]
    let amount = 0
    
    // Calculer le montant selon le type
    if (spaPackage.calculateAmount) {
      amount = await calculateBookingAmount(bookingData)
    } else if (spaPackage.customAmount && customAmount) {
      // Carte cadeau avec montant personnalisé
      if (customAmount < spaPackage.minAmount || customAmount > spaPackage.maxAmount) {
        return NextResponse.json({
          error: `Montant doit être entre CHF ${spaPackage.minAmount} et CHF ${spaPackage.maxAmount}`
        }, { status: 400 })
      }
      amount = Math.round(customAmount * 100)
    } else {
      // Montant fixe (abonnements, forfaits)
      amount = Math.round(spaPackage.amount * 100)
    }
    
    // URLs de retour
    const successUrl = `${originUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}`
    const cancelUrl = `${originUrl}/booking/cancel`
    
    // Metadata pour lier au booking
    const metadata = {
      packageId,
      bookingId: bookingData.bookingId || '',
      treatmentId: bookingData.treatmentId || '',
      ritualId: bookingData.ritualId || '',
      customerId: bookingData.customerId || '',
      treatmentDate: bookingData.treatmentDate || '',
      therapistId: bookingData.therapistId || '',
      duration: bookingData.duration?.toString() || '',
      addOns: JSON.stringify(bookingData.addOnIds || [])
    }
    
    // Simulation Stripe pour développement
    const sessionId = `cs_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Stocker la transaction en attente
    await prisma.payment.create({
      data: {
        stripeSessionId: sessionId,
        amount: amount / 100, // Reconvertir en CHF
        currency: 'CHF',
        status: 'PENDING',
        paymentMethod: 'STRIPE',
        createdAt: new Date()
      }
    })
    
    // En développement, retourner URL de test
    const testCheckoutUrl = `${originUrl}/booking/test-payment?session_id=${sessionId}&amount=${amount / 100}`
    
    return NextResponse.json({
      url: testCheckoutUrl,
      sessionId: sessionId,
      amount: amount / 100,
      currency: 'CHF'
    })
    
  } catch (error) {
    console.error('Erreur création session Stripe:', error)
    return NextResponse.json({ 
      error: 'Erreur lors de la création du paiement' 
    }, { status: 500 })
  }
}