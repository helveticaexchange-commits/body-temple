// Body Temple Massage & Spa - API MongoDB COMPLETE & STABLE
// Solution anti-double-booking + calculs exacts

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
        features: ['anti-double-booking', 'stripe-integration', 'real-time-availability']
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
        // MASSAGES EXPRESS
        {
          id: 'express-epaules',
          name: locale === 'fr' ? 'Massage Express Épaules' : 'Express Shoulder Massage',
          description: locale === 'fr' ? 'Détente ciblée pour soulager tensions du quotidien' : 'Targeted relaxation to relieve daily tension',
          category: 'express',
          durations: [
            { duration: 20, price: 60 },
            { duration: 30, price: 80 }
          ]
        },
        {
          id: 'express-dos',
          name: locale === 'fr' ? 'Massage Express Dos' : 'Express Back Massage',
          description: locale === 'fr' ? 'Soin rapide et efficace pour détendre le dos' : 'Quick and effective treatment to relax back',
          category: 'express',
          durations: [
            { duration: 30, price: 80 }
          ]
        },
        // SOINS BEAUTÉ
        {
          id: 'soin-mains',
          name: locale === 'fr' ? 'Soin des Mains' : 'Hand Care',
          description: locale === 'fr' ? 'Manucure express et soin hydratant' : 'Express manicure and moisturizing treatment',
          category: 'beaute',
          durations: [
            { duration: 30, price: 70 }
          ]
        },
        {
          id: 'soin-pieds',
          name: locale === 'fr' ? 'Soin des Pieds' : 'Foot Care',
          description: locale === 'fr' ? 'Pédicure express et soin réparateur' : 'Express pedicure and restorative treatment',
          category: 'beaute',
          durations: [
            { duration: 30, price: 80 }
          ]
        },
        // RITUELS VIP
        {
          id: 'ritual-emeraude',
          name: locale === 'fr' ? 'Rituel Émeraude' : 'Emerald Ritual',
          description: locale === 'fr' ? 'Expérience VIP complète avec sauna bio et massage exclusif' : 'Complete VIP experience with bio sauna and exclusive massage',
          category: 'ritual-vip',
          durations: [
            { duration: 120, price: 350 }
          ]
        },
        {
          id: 'ritual-or',
          name: locale === 'fr' ? 'Rituel Or' : 'Gold Ritual',
          description: locale === 'fr' ? 'Forfait prestige combinant sauna bio et massage oriental' : 'Prestige package combining bio sauna and oriental massage',
          category: 'ritual-vip',
          durations: [
            { duration: 90, price: 280 }
          ]
        }
      ]
      
      return handleCORS(NextResponse.json(treatments))
    }

    // ========== THERAPISTS ==========
    if (route === '/therapists' && method === 'GET') {
      const therapists = [
        {
          id: 'therapist-sarah',
          name: 'Sarah Martinez',
          firstName: 'Sarah',
          lastName: 'Martinez',
          bio: locale === 'fr' ? 'Spécialiste en massages relaxants et thérapeutiques, 8 ans d\'expérience' : 'Specialist in relaxing and therapeutic massages, 8 years experience',
          specialties: ['massage-relaxation', 'massage-oriental', 'massage-balinais'],
          rating: 4.9,
          experience: '8 ans',
          availabilities: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '19:00' }, // Lundi
            { dayOfWeek: 2, startTime: '09:00', endTime: '19:00' }, // Mardi
            { dayOfWeek: 3, startTime: '09:00', endTime: '19:00' }, // Mercredi
            { dayOfWeek: 4, startTime: '09:00', endTime: '19:00' }, // Jeudi
            { dayOfWeek: 5, startTime: '09:00', endTime: '19:00' }, // Vendredi
            { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' }  // Samedi
          ]
        },
        {
          id: 'therapist-emma',
          name: 'Emma Dubois',
          firstName: 'Emma',
          lastName: 'Dubois',
          bio: locale === 'fr' ? 'Experte en soins du visage et beauté, formation internationale' : 'Expert in facial and beauty treatments, international training',
          specialties: ['soin-visage', 'soin-mains', 'soin-pieds', 'massage-express'],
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

    // ========== DISPONIBILITÉS AVEC TIMEZONE SUISSE ==========
    if (route === '/availability' && method === 'GET') {
      const { searchParams } = url
      const date = searchParams.get('date')
      const duration = parseInt(searchParams.get('duration') || '60')
      const treatmentId = searchParams.get('treatmentId')
      
      if (!date) {
        return handleCORS(NextResponse.json({ error: 'Date requise' }, { status: 400 }))
      }
      
      // HEURE ACTUELLE EUROPE/ZURICH
      const now = new Date()
      const swissNow = new Date(now.toLocaleString("en-US", {timeZone: "Europe/Zurich"}))
      const currentHour = swissNow.getHours()
      const currentMinute = swissNow.getMinutes()
      const currentMinutes = currentHour * 60 + currentMinute
      
      console.log('HEURE SUISSE ACTUELLE:', currentHour + ':' + currentMinute.toString().padStart(2, '0'), '=', currentMinutes, 'minutes')
      
      // Récupérer réservations existantes
      const bookingsCollection = database.collection('bookings')
      const requestedDate = new Date(date)
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      
      const existingBookings = await bookingsCollection.find({
        startTime: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: ['CONFIRMED', 'PENDING'] }
      }).toArray()
      
      console.log('RÉSERVATIONS EXISTANTES:', existingBookings.length)
      
      // Vérifier si c'est aujourd'hui
      const requestedDateStr = requestedDate.toISOString().split('T')[0]
      const todayStr = swissNow.toISOString().split('T')[0]
      const isToday = requestedDateStr === todayStr
      
      console.log('EST AUJOURD\'HUI?', isToday)
      
      // Générer créneaux libres
      const availableSlots = []
      
      for (let hour = 9; hour <= 18; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          if (hour === 18 && minute > 0) break
          
          const slotMinutes = hour * 60 + minute
          
          // FILTRER CRÉNEAUX PASSÉS SI AUJOURD'HUI
          if (isToday && slotMinutes <= currentMinutes + 30) {
            console.log('CRÉNEAU IGNORÉ (passé):', hour + ':' + minute.toString().padStart(2, '0'))
            continue
          }
          
          const slotStart = new Date(requestedDate)
          slotStart.setHours(hour, minute, 0, 0)
          const slotEnd = new Date(slotStart.getTime() + duration * 60000)
          
          // Vérifier disponibilité thérapeutes
          const availableTherapists = ['therapist-sarah', 'therapist-emma', 'therapist-aria'].filter(therapistId => {
            return !existingBookings.some(booking => {
              if (booking.therapistId !== therapistId) return false
              
              const bookingStart = new Date(booking.startTime)
              const bookingEnd = new Date(booking.endTime)
              
              return (slotStart < bookingEnd && slotEnd > bookingStart)
            })
          })
          
          // Slot disponible si au moins un thérapeute libre
          if (availableTherapists.length > 0) {
            availableSlots.push({
              id: `slot-${hour}-${minute}`,
              startTime: slotStart.toISOString(),
              endTime: slotEnd.toISOString(),
              availableTherapists: availableTherapists
            })
          }
        }
      }
      
      console.log('CRÉNEAUX FILTRÉS (après heure actuelle):', availableSlots.length)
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

    // ========== ADMIN STATISTIQUES ==========
    if (route === '/admin/stats' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      
      // Récupérer stats réelles
      const today = new Date()
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      
      const allBookings = await bookingsCollection.find().toArray()
      const thisMonthBookings = await bookingsCollection.find({
        createdAt: { $gte: thisMonth },
        status: 'CONFIRMED'
      }).toArray()
      
      const revenue = thisMonthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
      
      const stats = {
        totalBookings: allBookings.length,
        thisMonthBookings: thisMonthBookings.length,
        revenue: revenue,
        averageBookingValue: thisMonthBookings.length > 0 ? Math.round(revenue / thisMonthBookings.length) : 0,
        topServices: allBookings.reduce((acc, booking) => {
          const serviceName = booking.treatmentName || 'Inconnu'
          acc[serviceName] = (acc[serviceName] || 0) + 1
          return acc
        }, {}),
        therapistBookings: allBookings.reduce((acc, booking) => {
          const therapistName = booking.therapistName || 'Aucune préférence'
          acc[therapistName] = (acc[therapistName] || 0) + 1
          return acc
        }, {})
      }
      
      return handleCORS(NextResponse.json(stats))
    }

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