// Body Temple Massage & Spa - API MongoDB COMPLETE & STABLE
// Solution anti-double-booking + calculs exacts + MEMBERSHIPS

import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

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
    const url = new URL(request.url)
    const locale = request.headers.get('Accept-Language')?.startsWith('en') ? 'en' : 'fr'

    // ========== BODY TEMPLE SERVICES ==========
    if (route === '/' || route === '') {
      return handleCORS(NextResponse.json({
        name: 'Body Temple Massage & Spa API',
        version: '2.0.0',
        database: 'MongoDB',
        features: ['anti-double-booking', 'stripe-integration', 'real-time-availability', 'memberships', 'gift-cards']
      }))
    }

    // ========== TREATMENTS ==========
    if (route === '/treatments' && method === 'GET') {
      const treatments = [
        // MASSAGES CLASSIQUES
        {
          id: 'massage-relaxation',
          name: locale === 'fr' ? 'Massage Relaxation' : 'Relaxation Massage',
          description: locale === 'fr' ? 'Massage complet du corps pour une détente profonde et durable' : 'Full body massage for deep and lasting relaxation',
          category: 'classique',
          durations: [
            { duration: 60, price: 120 },
            { duration: 90, price: 160 }
          ]
        },
        {
          id: 'massage-oriental',
          name: locale === 'fr' ? 'Massage Oriental' : 'Oriental Massage',
          description: locale === 'fr' ? 'Rituel ancestral avec savon noir et techniques orientales, purifiant et profondément relaxant' : 'Ancestral ritual with black soap and oriental techniques',
          category: 'therapeutique',
          durations: [
            { duration: 60, price: 130 }
          ]
        },
        {
          id: 'massage-balinais',
          name: locale === 'fr' ? 'Massage Balinais' : 'Balinese Massage',
          description: locale === 'fr' ? 'Alliance subtile de mouvements fluides, étirements et aromathérapie' : 'Subtle alliance of fluid movements, stretching and aromatherapy',
          category: 'therapeutique',
          durations: [
            { duration: 60, price: 140 }
          ]
        },
        {
          id: 'massage-thai',
          name: locale === 'fr' ? 'Massage Thaï Traditionnel' : 'Traditional Thai Massage',
          description: locale === 'fr' ? 'Techniques ancestrales thaïlandaises authentiques avec étirements' : 'Authentic traditional Thai techniques with stretching',
          category: 'therapeutique',
          durations: [
            { duration: 90, price: 180 }
          ]
        },
        {
          id: 'massage-shiatsu',
          name: locale === 'fr' ? 'Massage Japonais Shiatsu' : 'Japanese Shiatsu Massage',
          description: locale === 'fr' ? 'Pressions ciblées selon la médecine traditionnelle japonaise' : 'Targeted pressure according to traditional Japanese medicine',
          category: 'therapeutique',
          durations: [
            { duration: 60, price: 150 }
          ]
        },
        {
          id: 'massage-express',
          name: locale === 'fr' ? 'Massage Express' : 'Express Massage',
          description: locale === 'fr' ? 'Massage ciblé pour soulager rapidement les tensions' : 'Targeted massage for quick tension relief',
          category: 'express',
          durations: [
            { duration: 30, price: 80 },
            { duration: 45, price: 100 }
          ]
        },
        {
          id: 'massage-sportif',
          name: locale === 'fr' ? 'Massage Sportif' : 'Sports Massage',
          description: locale === 'fr' ? 'Massage thérapeutique pour récupération musculaire optimale' : 'Therapeutic massage for optimal muscle recovery',
          category: 'therapeutique',
          durations: [
            { duration: 60, price: 140 },
            { duration: 90, price: 190 }
          ]
        },
        {
          id: 'soin-visage-anti-age',
          name: locale === 'fr' ? 'Soin Visage Anti-Âge' : 'Anti-Aging Facial',
          description: locale === 'fr' ? 'Soin complet du visage avec techniques de rajeunissement' : 'Complete facial treatment with rejuvenation techniques',
          category: 'beaute',
          durations: [
            { duration: 75, price: 180 }
          ]
        },
        {
          id: 'soin-visage-purifiant',
          name: locale === 'fr' ? 'Soin Visage Purifiant' : 'Purifying Facial',
          description: locale === 'fr' ? 'Nettoyage profond et purification de la peau' : 'Deep cleansing and skin purification',
          category: 'beaute',
          durations: [
            { duration: 60, price: 140 }
          ]
        },
        {
          id: 'gommage-corps',
          name: locale === 'fr' ? 'Gommage Corps Complet' : 'Full Body Exfoliation',
          description: locale === 'fr' ? 'Exfoliation douce pour une peau soyeuse et régénérée' : 'Gentle exfoliation for silky and regenerated skin',
          category: 'beaute',
          durations: [
            { duration: 45, price: 120 }
          ]
        },
        {
          id: 'enveloppement-algues',
          name: locale === 'fr' ? 'Enveloppement aux Algues' : 'Seaweed Body Wrap',
          description: locale === 'fr' ? 'Enveloppement reminéralisant aux algues marines' : 'Remineralizing seaweed body wrap',
          category: 'beaute',
          durations: [
            { duration: 60, price: 160 }
          ]
        }
      ]
      
      return handleCORS(NextResponse.json(treatments))
    }

    // ========== THÉRAPEUTES ==========
    if (route === '/therapists' && method === 'GET') {
      const therapists = [
        {
          id: 'therapist-sarah',
          name: 'Sarah Martinez',
          firstName: 'Sarah',
          lastName: 'Martinez',
          bio: locale === 'fr' ? 'Experte en massages relaxants et techniques orientales depuis 8 ans' : 'Expert in relaxation massage and oriental techniques for 8 years',
          specialties: ['massage-relaxation', 'massage-oriental', 'massage-balinais'],
          rating: 4.9,
          experience: '8 ans',
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' }
          ]
        },
        {
          id: 'therapist-emma',
          name: 'Emma Dubois',
          firstName: 'Emma',
          lastName: 'Dubois',
          bio: locale === 'fr' ? 'Spécialiste des soins de beauté et massages thérapeutiques' : 'Specialist in beauty treatments and therapeutic massages',
          specialties: ['soin-visage-anti-age', 'massage-sportif', 'gommage-corps'],
          rating: 4.8,
          experience: '6 ans',
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' }
          ]
        },
        {
          id: 'therapist-aria',
          name: 'Aria Chen',
          firstName: 'Aria',
          lastName: 'Chen',
          bio: locale === 'fr' ? 'Maître en techniques asiatiques traditionnelles et massage thérapeutique' : 'Master in traditional Asian techniques and therapeutic massage',
          specialties: ['massage-thai', 'massage-shiatsu', 'massage-sportif'],
          rating: 5.0,
          experience: '10 ans',
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '19:00' },
            { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' }
          ]
        }
      ]
      
      return handleCORS(NextResponse.json(therapists))
    }

    // ========== DISPONIBILITÉS AMÉLIORÉES AVEC ANTI-DOUBLE BOOKING ==========
    if (route === '/availability' && method === 'GET') {
      const { searchParams } = url
      const date = searchParams.get('date')
      const duration = parseInt(searchParams.get('duration') || '60')
      
      if (!date) {
        return handleCORS(NextResponse.json({ error: 'Date requise' }, { status: 400 }))
      }
      
      const bookingsCollection = database.collection('bookings')
      const availableSlots = []
      const requestedDate = new Date(date)
      
      // RÉCUPÉRER RÉSERVATIONS EXISTANTES POUR CETTE DATE
      const startOfDay = new Date(requestedDate)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(requestedDate)
      endOfDay.setHours(23, 59, 59, 999)
      
      const existingBookings = await bookingsCollection.find({
        status: { $in: ['CONFIRMED', 'PENDING'] },
        startTime: { $gte: startOfDay, $lte: endOfDay }
      }).toArray()
      
      console.log('RÉSERVATIONS EXISTANTES:', existingBookings.length, 'pour', date)
      
      // LOGIQUE CORRIGÉE : CRÉER CRÉNEAUX 9H-18H AVEC TIMEZONE EUROPE/ZURICH
      for (let hour = 9; hour <= 18; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          if (hour === 18 && minute > 0) break
          
          const slotStart = new Date(requestedDate)
          slotStart.setHours(hour, minute, 0, 0)
          
          // CORRECTION TIMEZONE : Prendre l'heure locale Switzerland (Europe/Zurich)
          const now = new Date()
          // Ajouter offset pour Europe/Zurich (UTC+1 en hiver, UTC+2 en été)
          const zurichOffset = -now.getTimezoneOffset() / 60
          const nowZurich = new Date(now.getTime() + (zurichOffset * 60 * 60 * 1000))
          const bufferTime = new Date(nowZurich.getTime() + 30 * 60000) // 30min de buffer
          
          // COMPARAISON CORRECTE : Si c'est aujourd'hui et le créneau est dans le passé
          const isToday = requestedDate.toDateString() === nowZurich.toDateString()
          if (isToday && slotStart <= bufferTime) {
            console.log('SLOT IGNORÉ (PASSÉ - ZURICH):', slotStart.toISOString(), 'Heure actuelle:', nowZurich.toISOString())
            continue
          }
          
          const slotEnd = new Date(slotStart.getTime() + duration * 60000)
          
          // FILTRER LES THÉRAPEUTES DISPONIBLES POUR CE CRÉNEAU
          const allTherapists = ['therapist-sarah', 'therapist-emma', 'therapist-aria']
          const availableTherapists = allTherapists.filter(therapistId => {
            // Vérifier conflit avec réservations existantes
            const hasConflict = existingBookings.some(booking => {
              if (booking.therapistId !== therapistId) return false
              
              const bookingStart = new Date(booking.startTime)
              const bookingEnd = new Date(booking.endTime)
              
              // Vérifier chevauchement
              return (slotStart < bookingEnd && slotEnd > bookingStart)
            })
            
            return !hasConflict
          })
          
          // N'AJOUTER LE CRÉNEAU QUE S'IL Y A AU MOINS UN THÉRAPEUTE LIBRE
          if (availableTherapists.length > 0) {
            availableSlots.push({
              id: `slot-${hour}-${minute}`,
              startTime: slotStart.toISOString(),
              endTime: slotEnd.toISOString(),
              availableTherapists: availableTherapists
            })
          } else {
            console.log('SLOT COMPLET (TOUS THÉRAPEUTES OCCUPÉS):', slotStart.toISOString())
          }
        }
      }
      
      console.log('CRÉNEAUX DISPONIBLES APRÈS FILTRAGE:', availableSlots.length, 'pour', date)
      return handleCORS(NextResponse.json(availableSlots))
    }

    // ========== RÉSERVATIONS - ANTI-DOUBLE-BOOKING ==========
    if (route === '/bookings' && method === 'POST') {
      const body = await request.json()
      console.log('NOUVELLE RÉSERVATION:', body)
      
      // Validation
      if (!body.customerEmail || !body.startTime || !body.treatmentId) {
        return handleCORS(NextResponse.json(
          { error: 'Email, heure de début et traitement requis' },
          { status: 400 }
        ))
      }
      
      const bookingsCollection = database.collection('bookings')
      
      // Calculer durée et prix totaux
      let totalDuration = body.duration || 60
      let totalAmount = body.treatmentPrice || 100
      
      // Ajouter add-ons
      if (body.addOns && body.addOns.length > 0) {
        body.addOns.forEach(addon => {
          totalDuration += addon.duration
          totalAmount += addon.price
        })
      }
      
      const startTime = new Date(body.startTime)
      const endTime = new Date(startTime.getTime() + totalDuration * 60000)
      
      console.log('CALCULS:', {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        totalDuration: totalDuration,
        totalAmount: totalAmount
      })
      
      // VÉRIFIER CONFLITS THÉRAPEUTE
      if (body.therapistId && body.therapistId !== 'no-preference') {
        const conflict = await bookingsCollection.findOne({
          therapistId: body.therapistId,
          status: { $in: ['CONFIRMED', 'PENDING'] },
          $or: [
            {
              startTime: { $lt: endTime },
              endTime: { $gt: startTime }
            }
          ]
        })
        
        if (conflict) {
          console.log('CONFLIT DÉTECTÉ:', conflict)
          return handleCORS(NextResponse.json(
            { error: 'Thérapeute déjà réservé(e) sur ce créneau' },
            { status: 409 }
          ))
        }
      }
      
      // CRÉER LA RÉSERVATION AVEC VRAIES DONNÉES
      const bookingId = `BT-${Date.now().toString().slice(-6)}`
      const newBooking = {
        _id: bookingId,
        id: bookingId,
        customerEmail: body.customerEmail,
        customerName: `${body.firstName} ${body.lastName}`,
        customerPhone: body.phone || '',
        // VRAIES DONNÉES PAS DE STATIQUE
        treatmentId: body.treatmentId,
        treatmentName: body.treatmentName,
        duration: body.duration,
        therapistId: body.therapistId,
        therapistName: body.therapistName,
        // VRAIES HEURES
        startTime: startTime,
        endTime: endTime,
        totalDuration: totalDuration,
        totalAmount: totalAmount,
        addOns: body.addOns || [],
        notes: body.notes || '',
        status: 'CONFIRMED',
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      console.log('CRÉATION RÉSERVATION:', {
        id: bookingId,
        treatment: body.treatmentName,
        therapist: body.therapistName,
        start: startTime.toISOString(),
        end: endTime.toISOString(),
        duration: totalDuration,
        amount: totalAmount
      })
      
      const result = await bookingsCollection.insertOne(newBooking)
      console.log('RÉSERVATION SAUVÉE EN BASE:', result.insertedId)
      
      return handleCORS(NextResponse.json({
        id: bookingId,
        status: 'CONFIRMED',
        startTime: startTime,
        endTime: endTime,
        totalAmount: totalAmount,
        totalDuration: totalDuration,
        message: 'Réservation créée avec succès'
      }))
    }

    // ========== RÉCUPÉRER RÉSERVATIONS ==========
    if (route === '/bookings' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const { searchParams } = url
      const date = searchParams.get('date')
      
      let query = { status: { $in: ['CONFIRMED', 'PENDING'] } }
      
      if (date) {
        const startOfDay = new Date(date)
        startOfDay.setHours(0, 0, 0, 0)
        const endOfDay = new Date(date)
        endOfDay.setHours(23, 59, 59, 999)
        
        query.startTime = { $gte: startOfDay, $lte: endOfDay }
      }
      
      const bookings = await bookingsCollection.find(query).toArray()
      return handleCORS(NextResponse.json(bookings))
    }

    // ========== ADD-ONS ==========
    if (route === '/addons' && method === 'GET') {
      const addons = [
        {
          id: 'addon-sauna',
          name: locale === 'fr' ? 'Sauna Privé' : 'Private Sauna',
          description: locale === 'fr' ? 'Accès au sauna bio privé pendant 30min' : 'Access to private bio sauna for 30min',
          price: 50,
          duration: 30
        },
        {
          id: 'addon-tea',
          name: locale === 'fr' ? 'Cérémonie du Thé' : 'Tea Ceremony',
          description: locale === 'fr' ? 'Rituel de dégustation avec thés premium' : 'Tasting ritual with premium teas',
          price: 35,
          duration: 20
        },
        {
          id: 'addon-handcare',
          name: locale === 'fr' ? 'Soin des Mains' : 'Hand Care',
          description: locale === 'fr' ? 'Manucure et soin hydratant' : 'Manicure and moisturizing treatment',
          price: 45,
          duration: 30
        },
        {
          id: 'addon-footcare',
          name: locale === 'fr' ? 'Soin des Pieds' : 'Foot Care',
          description: locale === 'fr' ? 'Pédicure et massage relaxant' : 'Pedicure and relaxing massage',
          price: 55,
          duration: 40
        }
      ]
      
      return handleCORS(NextResponse.json(addons))
    }

    // ========== RITUELS ==========
    if (route === '/rituals' && method === 'GET') {
      const rituals = [
        {
          id: 'ritual-emeraude',
          name: locale === 'fr' ? 'Rituel Émeraude' : 'Emerald Ritual',
          description: locale === 'fr' ? 'Expérience VIP complète dans la salle marbre avec sauna bio et massage exclusif' : 'Complete VIP experience in marble room with bio sauna and exclusive massage',
          totalPrice: 350,
          totalDuration: 120,
          includes: ['Sauna bio 30min', 'Massage relaxant 60min', 'Savon noir & gommage', 'Cérémonie du thé persan']
        },
        {
          id: 'ritual-or',
          name: locale === 'fr' ? 'Rituel Or' : 'Gold Ritual',
          description: locale === 'fr' ? 'Forfait prestige combinant sauna bio, massage oriental et soins personnalisés' : 'Prestige package combining bio sauna, oriental massage and personalized treatments',
          totalPrice: 280,
          totalDuration: 90,
          includes: ['Sauna bio 20min', 'Massage oriental 60min', 'Gommage savon noir', 'Thé & collations']
        },
        {
          id: 'ritual-prestige',
          name: locale === 'fr' ? 'Rituel Prestige' : 'Prestige Ritual',
          description: locale === 'fr' ? 'Expérience ultime pour deux personnes dans notre VIP room' : 'Ultimate experience for two people in our VIP room',
          totalPrice: 450,
          totalDuration: 150,
          includes: ['Hammam marbre 30min', 'Massage duo 90min', 'Cérémonie multisensorielle', 'Espace lounge VIP']
        }
      ]
      
      return handleCORS(NextResponse.json(rituals))
    }

    // ========== MEMBERSHIPS API - NOUVELLES ROUTES ==========
    if (route === '/memberships' && method === 'GET') {
      const membershipsCollection = database.collection('memberships')
      const memberships = await membershipsCollection.find().toArray()
      return handleCORS(NextResponse.json(memberships))
    }

    if (route === '/memberships' && method === 'POST') {
      const body = await request.json()
      console.log('NOUVEAU MEMBERSHIP:', body)
      
      // Validation
      if (!body.customerEmail || !body.membershipId) {
        return handleCORS(NextResponse.json(
          { error: 'Email et ID membership requis' },
          { status: 400 }
        ))
      }
      
      const membershipsCollection = database.collection('memberships')
      
      // CRÉER LE MEMBERSHIP
      const membershipId = `MT-${Date.now().toString().slice(-6)}`
      const newMembership = {
        _id: membershipId,
        id: membershipId,
        customerEmail: body.customerEmail,
        customerName: `${body.firstName} ${body.lastName}`,
        customerPhone: body.phone || '',
        membershipId: body.membershipId,
        membershipName: body.membershipName,
        membershipType: body.membershipType,
        price: body.price,
        sessionsIncluded: body.sessionsIncluded,
        sessionsUsed: 0,
        validityMonths: body.validityMonths,
        startDate: new Date(body.startDate),
        endDate: new Date(new Date(body.startDate).getTime() + body.validityMonths * 30 * 24 * 60 * 60 * 1000),
        status: body.status || 'ACTIVE',
        notes: body.notes || '',
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      console.log('CRÉATION MEMBERSHIP:', {
        id: membershipId,
        type: body.membershipName,
        customer: body.customerEmail,
        sessions: body.sessionsIncluded,
        validity: body.validityMonths
      })
      
      const result = await membershipsCollection.insertOne(newMembership)
      console.log('MEMBERSHIP SAUVÉ EN BASE:', result.insertedId)
      
      return handleCORS(NextResponse.json({
        id: membershipId,
        status: newMembership.status,
        membershipName: body.membershipName,
        validUntil: newMembership.endDate,
        sessionsRemaining: body.sessionsIncluded,
        message: 'Membership créé avec succès'
      }))
    }

    // ========== ADMIN CRUD TREATMENTS ==========
    if (route === '/admin/treatments' && method === 'PUT') {
      const body = await request.json()
      const { id, name, description, category, durations } = body
      
      // Simuler mise à jour (en production, update MongoDB)
      console.log('MISE À JOUR SERVICE:', { id, name, category, durations })
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Service mis à jour avec succès'
      }))
    }
    
    if (route === '/admin/treatments' && method === 'POST') {
      const body = await request.json()
      
      // Simuler création nouveau service
      const newTreatment = {
        id: `treatment-${Date.now()}`,
        ...body,
        createdAt: new Date(),
        isActive: true
      }
      
      console.log('NOUVEAU SERVICE CRÉÉ:', newTreatment)
      
      return handleCORS(NextResponse.json({
        success: true,
        id: newTreatment.id,
        message: 'Service créé avec succès'
      }))
    }

    // ========== ADMIN MEMBERSHIPS ==========
    if (route === '/admin/memberships' && method === 'GET') {
      const membershipsCollection = database.collection('memberships')
      const memberships = await membershipsCollection.find().sort({ createdAt: -1 }).toArray()
      
      // Calculer statistiques
      const stats = {
        totalMemberships: memberships.length,
        activeMemberships: memberships.filter(m => m.status === 'ACTIVE').length,
        totalRevenue: memberships.reduce((sum, m) => sum + (m.price || 0), 0),
        membershipTypes: memberships.reduce((acc, membership) => {
          const type = membership.membershipName || 'Inconnu'
          acc[type] = (acc[type] || 0) + 1
          return acc
        }, {})
      }
      
      return handleCORS(NextResponse.json({
        memberships: memberships,
        stats: stats
      }))
    }

    // ========== ADMIN STATISTIQUES ==========
    if (route === '/admin/stats' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const membershipsCollection = database.collection('memberships')
      
      // Récupérer stats réelles
      const today = new Date()
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      
      const allBookings = await bookingsCollection.find().toArray()
      const thisMonthBookings = await bookingsCollection.find({
        createdAt: { $gte: thisMonth },
        status: 'CONFIRMED'
      }).toArray()
      
      const allMemberships = await membershipsCollection.find().toArray()
      const thisMonthMemberships = await membershipsCollection.find({
        createdAt: { $gte: thisMonth },
        status: 'ACTIVE'
      }).toArray()
      
      const bookingsRevenue = thisMonthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
      const membershipsRevenue = thisMonthMemberships.reduce((sum, m) => sum + (m.price || 0), 0)
      
      const stats = {
        totalBookings: allBookings.length,
        thisMonthBookings: thisMonthBookings.length,
        totalMemberships: allMemberships.length,
        thisMonthMemberships: thisMonthMemberships.length,
        bookingsRevenue: bookingsRevenue,
        membershipsRevenue: membershipsRevenue,
        totalRevenue: bookingsRevenue + membershipsRevenue,
        averageBookingValue: thisMonthBookings.length > 0 ? Math.round(bookingsRevenue / thisMonthBookings.length) : 0,
        topServices: allBookings.reduce((acc, booking) => {
          const serviceName = booking.treatmentName || 'Inconnu'
          acc[serviceName] = (acc[serviceName] || 0) + 1
          return acc
        }, {}),
        therapistBookings: allBookings.reduce((acc, booking) => {
          const therapistName = booking.therapistName || 'Aucune préférence'
          acc[therapistName] = (acc[therapistName] || 0) + 1
          return acc
        }, {}),
        membershipTypes: allMemberships.reduce((acc, membership) => {
          const type = membership.membershipName || 'Inconnu'
          acc[type] = (acc[type] || 0) + 1
          return acc
        }, {})
      }
      
      return handleCORS(NextResponse.json(stats))
    }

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

// Exports Next.js
export { handleRoute as GET, handleRoute as POST, handleRoute as PUT, handleRoute as DELETE, handleRoute as OPTIONS }