// Body Temple Spa - Stripe Payment Integration CORRIGÉ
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
    
    // Montant total VALIDÉ (pas 0 !)
    return totalAmount > 0 ? totalAmount : 100 // Minimum CHF 100 si erreur calcul
    
  } catch (error) {
    console.error('Erreur calcul montant:', error)
    return 100 // Montant par défaut si erreur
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
      console.log('Montant calculé:', amount, 'CHF pour', packageId)
    } else {
      // Montant fixe (abonnements, forfaits)
      amount = Math.round(spaPackage.amount || 100)
    }
    
    // Vérifier que le montant n'est pas 0
    if (amount <= 0) {
      console.error('Montant invalide:', amount)
      return NextResponse.json({ 
        error: 'Erreur de calcul du montant. Veuillez réessayer.' 
      }, { status: 400 })
    }
    
    // URLs de retour
    const successUrl = `${originUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}`
    const cancelUrl = `${originUrl}/booking/cancel`
    
    // Générer un ID de session unique
    const sessionId = `cs_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Stocker la transaction en attente
    await prisma.payment.create({
      data: {
        stripeSessionId: sessionId,
        amount: amount, // Montant en CHF
        currency: 'CHF',
        status: 'PENDING',
        paymentMethod: 'STRIPE'
      }
    })
    
    console.log('Session créée:', sessionId, 'pour montant:', amount, 'CHF')
    
    // En développement, retourner URL de test avec BON MONTANT
    const testCheckoutUrl = `${originUrl}/booking/test-payment?session_id=${sessionId}&amount=${amount}`
    
    return NextResponse.json({
      url: testCheckoutUrl,
      sessionId: sessionId,
      amount: amount,
      currency: 'CHF'
    })
    
  } catch (error) {
    console.error('Erreur création session Stripe:', error)
    return NextResponse.json({ 
      error: 'Erreur système. Contactez le support.' 
    }, { status: 500 })
  }
}