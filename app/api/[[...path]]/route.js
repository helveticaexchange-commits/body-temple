// Body Temple Massage & Spa - API FIXED AND WORKING
import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

// MongoDB Configuration - FIXED DB NAME
const client = new MongoClient(process.env.MONGO_URL)
let database = null

async function connectDB() {
  if (!database) {
    await client.connect()
    database = client.db('body_temple_spa') // FIXED: Use correct database name
  }
  return database
}

// CORS Headers
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

// Helper function to calculate professional credits
async function calculateProfessionalCredits(db, professionalId) {
  const ledgerCollection = db.collection('proCreditLedger')
  const entries = await ledgerCollection.find({ professionalId }).toArray()
  return entries.reduce((total, entry) => total + (entry.deltaHours || 0), 0)
}

// Main Route Handler
async function handleRoute(request, { params }) {
  const { method } = request
  const path = params.path?.join('/') || ''
  const route = '/' + path
  const url = new URL(request.url)

  try {
    const database = await connectDB()

    // BUSINESS INFO
    if (route === '/business-info' && method === 'GET') {
      const configCollection = database.collection('configuration')
      const config = await configCollection.findOne({}) || {}
      const businessInfo = config.businessInfo || {
        name: 'Body Temple',
        slogan: 'Massage & Spa',
        logoUrl: '',
        address: 'Chemin Louis-Hébert 2\n1213 Petit-Lancy',
        phone: '+41 22 XXX XX XX',
        email: 'info@bodytemple.ch'
      }
      return handleCORS(NextResponse.json(businessInfo))
    }

    // RESET ALL PROFESSIONAL PASSWORDS TO body2025 (FOR TESTING)
    if (route === '/debug/reset-all-passwords' && method === 'POST') {
      const professionalsCollection = database.collection('professionals')
      const hashedPassword = await bcrypt.hash('body2025', 12)
      
      const result = await professionalsCollection.updateMany(
        {},
        { $set: { password: hashedPassword } }
      )
      
      return handleCORS(NextResponse.json({
        success: true,
        message: `Updated ${result.modifiedCount} professional passwords to 'body2025'`,
        modifiedCount: result.modifiedCount
      }))
    }

    // CREATE TEST PROFESSIONAL (for demo)
    if (route === '/debug/create-test-professional' && method === 'POST') {
      const professionalsCollection = database.collection('professionals')
      
      // Create Marie Dubois test professional
      const hashedPassword = await bcrypt.hash('body2025', 12)
      
      const testProfessional = {
        id: 'pro-marie-' + Date.now(),
        proCode: 'BODY-MD78AB12',
        nameFirst: 'Marie',
        nameLast: 'Dubois',
        email: 'marie.dubois@bodytemple.com',
        phone: '+41 22 123 45 67',
        password: hashedPassword,
        bio: 'Professionnelle expérimentée en massage thérapeutique',
        photoUrl: '',
        status: 'active',
        ledgerBalanceHours: 10,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await professionalsCollection.insertOne(testProfessional)
      
      // Create initial credit entry
      const ledgerCollection = database.collection('proCreditLedger')
      await ledgerCollection.insertOne({
        professionalId: testProfessional.id,
        type: 'PURCHASE',
        deltaHours: 10,
        reason: 'INITIAL_SETUP',
        note: 'Initial setup credits',
        createdAt: new Date()
      })
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Test professional created',
        professional: {
          proCode: testProfessional.proCode,
          nameFirst: testProfessional.nameFirst,
          nameLast: testProfessional.nameLast,
          credits: 10
        }
      }))
    }

    // TEST PASSWORD VERIFICATION (for debugging)
    if (route === '/debug/test-password' && method === 'POST') {
      const body = await request.json()
      const { proCode, password } = body

      const professionalsCollection = database.collection('professionals')
      const professional = await professionalsCollection.findOne({ 
        proCode: proCode.toUpperCase() 
      })

      if (!professional) {
        return handleCORS(NextResponse.json({
          error: 'Professional not found',
          proCode: proCode
        }))
      }

      // Test password comparison
      const isValidPassword = await bcrypt.compare(password, professional.password)
      
      return handleCORS(NextResponse.json({
        professional: {
          proCode: professional.proCode,
          nameFirst: professional.nameFirst,
          nameLast: professional.nameLast,
          status: professional.status
        },
        passwordTest: {
          provided: password,
          storedHashExists: !!professional.password,
          storedHashLength: professional.password?.length || 0,
          isValidPassword: isValidPassword
        }
      }))
    }

    // GET ALL PROFESSIONALS (for debugging)
    if (route === '/debug/professionals' && method === 'GET') {
      const professionalsCollection = database.collection('professionals')
      const professionals = await professionalsCollection.find({}).toArray()
      return handleCORS(NextResponse.json({
        count: professionals.length,
        professionals: professionals.map(p => ({
          proCode: p.proCode,
          nameFirst: p.nameFirst,
          nameLast: p.nameLast,
          email: p.email,
          status: p.status
        }))
      }))
    }

    // CANCEL BOOKING - FIXED ABUSE PROTECTION
    if (route.startsWith('/pro/calendar/bookings/') && route.endsWith('/cancel') && method === 'DELETE') {
      const authHeader = request.headers.get('authorization')
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return handleCORS(NextResponse.json(
          { error: 'No token provided' },
          { status: 401 }
        ))
      }
      
      try {
        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret')
        const professionalId = decoded.professionalId
        
        // Extract booking ID from route
        const bookingId = route.split('/')[4] // /pro/calendar/bookings/{id}/cancel
        
        console.log('🚫 CANCELLATION ATTEMPT:', bookingId, 'by professional:', professionalId)
        
        // Get booking details
        const bookingsCollection = database.collection('proBookings')
        const booking = await bookingsCollection.findOne({ 
          id: bookingId,
          professionalId: professionalId
        })
        
        if (!booking) {
          return handleCORS(NextResponse.json(
            { error: 'Booking not found or not owned by this professional' },
            { status: 404 }
          ))
        }
        
        if (booking.status === 'cancelled') {
          return handleCORS(NextResponse.json(
            { error: 'Booking is already cancelled' },
            { status: 400 }
          ))
        }
        
        // CRITICAL FIX: Check if session has already passed
        const bookingDateTime = new Date(`${booking.date.toISOString().split('T')[0]}T${booking.startTime}`)
        const now = new Date()
        
        console.log('⏰ TIME CHECK:', {
          bookingDateTime: bookingDateTime.toISOString(),
          now: now.toISOString(),
          hasPassedCompletely: now > bookingDateTime
        })
        
        // ABUSE PROTECTION: Cannot cancel if session has already started/passed
        if (now >= bookingDateTime) {
          console.log('🚫 ABUSE PREVENTION: Cannot cancel - session has already started/passed')
          return handleCORS(NextResponse.json(
            { error: 'Cannot cancel booking - the session time has already passed.' },
            { status: 400 }
          ))
        }
        
        const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60)
        let canCancelWithRefund = hoursUntilBooking >= 24
        
        console.log('⏰ CANCELLATION TIMING:', {
          hoursUntilBooking: hoursUntilBooking.toFixed(2),
          canCancelWithRefund
        })
        
        // Get professional data
        const professionalsCollection = database.collection('professionals')
        const professional = await professionalsCollection.findOne({ id: professionalId })
        
        // Get room details for logging
        const roomsCollection = database.collection('rooms')
        const room = await roomsCollection.findOne({ id: booking.roomId })
        
        // Cancel the booking
        await bookingsCollection.updateOne(
          { id: bookingId },
          { 
            $set: { 
              status: 'cancelled',
              cancelledAt: now,
              cancelledBy: professionalId,
              cancellationReason: canCancelWithRefund ? 'Normal cancellation (>24h)' : 'Late cancellation (<24h)',
              refundGiven: canCancelWithRefund
            }
          }
        )
        
        // Handle credits based on timing
        const ledgerCollection = database.collection('proCreditLedger')
        if (canCancelWithRefund) {
          // Full refund for >24h cancellations
          await ledgerCollection.insertOne({
            professionalId: professionalId,
            type: 'REFUND',
            deltaHours: booking.durationHours,
            reason: 'BOOKING_CANCELLATION',
            bookingId: bookingId,
            note: `Booking cancelled >24h - full refund`,
            createdAt: now
          })
        } else {
          // No refund for <24h cancellations, just log
          await ledgerCollection.insertOne({
            professionalId: professionalId,
            type: 'PENALTY',
            deltaHours: 0, // No refund
            reason: 'LATE_CANCELLATION',
            bookingId: bookingId,
            note: `Late cancellation <24h - no refund given`,
            createdAt: now
          })
        }
        
        // DETAILED LOGGING: Store cancellation history
        const cancellationHistoryCollection = database.collection('cancellationHistory')
        const cancellationRecord = {
          id: 'cancel-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
          professionalId: professionalId,
          bookingId: bookingId,
          originalBooking: {
            roomName: room?.name || 'Unknown Room',
            date: booking.date,
            startTime: booking.startTime,
            durationHours: booking.durationHours
          },
          cancellationDetails: {
            cancelledAt: now,
            hoursInAdvance: hoursUntilBooking,
            refundGiven: canCancelWithRefund,
            reason: canCancelWithRefund ? 'Normal cancellation' : 'Late cancellation'
          },
          logMessage: `Cancelled on ${now.toLocaleDateString('fr-FR')} at ${now.toLocaleTimeString('fr-FR')} – Session was scheduled for ${new Date(booking.date).toLocaleDateString('fr-FR')} at ${booking.startTime}–${booking.startTime.split(':').map((t, i) => i === 0 ? parseInt(t) + Math.floor(booking.durationHours) : parseInt(t) + ((booking.durationHours % 1) * 60)).join(':')}`,
          createdAt: now
        }
        
        await cancellationHistoryCollection.insertOne(cancellationRecord)
        
        // Count cancellations this month for abuse tracking
        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0, 0, 0, 0)
        
        const cancellationsThisMonth = await bookingsCollection.countDocuments({
          professionalId: professionalId,
          status: 'cancelled',
          cancelledAt: { $gte: startOfMonth }
        })
        
        const newCancellationCount = cancellationsThisMonth + 1
        
        console.log('📊 CANCELLATION LOGGED:', cancellationRecord.logMessage)
        console.log('📊 MONTHLY COUNT:', newCancellationCount)
        
        return handleCORS(NextResponse.json({
          success: true,
          message: 'Booking cancelled successfully',
          bookingId: bookingId,
          refundedCredits: canCancelWithRefund ? booking.durationHours : 0,
          cancellationCount: newCancellationCount,
          lateCancellation: !canCancelWithRefund,
          logMessage: cancellationRecord.logMessage
        }))
        
      } catch (error) {
        console.error('Cancel booking error:', error)
        return handleCORS(NextResponse.json(
          { error: 'Failed to cancel booking' },
          { status: 500 }
        ))
      }
    }

    // PROFESSIONAL LOGIN - FIXED WITH DEBUGGING
    if (route === '/pro/auth/login' && method === 'POST') {
      const body = await request.json()
      const { proCode, password } = body

      console.log('🔐 LOGIN ATTEMPT:', { proCode, passwordProvided: !!password })

      if (!proCode || !password) {
        console.log('❌ Missing proCode or password')
        return handleCORS(NextResponse.json(
          { error: 'ProCode and password are required' },
          { status: 400 }
        ))
      }

      const professionalsCollection = database.collection('professionals')
      const professional = await professionalsCollection.findOne({ 
        proCode: proCode.toUpperCase() 
      })

      if (!professional) {
        console.log('❌ Professional not found:', proCode)
        return handleCORS(NextResponse.json(
          { error: 'Invalid ProCode or password. Please verify your credentials.' },
          { status: 401 }
        ))
      }

      console.log('✅ Professional found:', professional.proCode)

      const isValidPassword = await bcrypt.compare(password, professional.password)
      if (!isValidPassword) {
        console.log('❌ Invalid password for:', professional.proCode)
        return handleCORS(NextResponse.json(
          { error: 'Invalid ProCode or password. Please verify your credentials.' },
          { status: 401 }
        ))
      }

      console.log('✅ Password valid for:', professional.proCode)

      if (professional.status !== 'active') {
        console.log('❌ Professional not active:', professional.status)
        return handleCORS(NextResponse.json(
          { error: 'Account is not active' },
          { status: 403 }
        ))
      }

      const actualCredits = await calculateProfessionalCredits(database, professional.id)
      console.log('✅ Credits calculated:', actualCredits, 'for', professional.proCode)
      
      const token = jwt.sign(
        { professionalId: professional.id },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      )

      console.log('✅ LOGIN SUCCESS for:', professional.proCode)

      return handleCORS(NextResponse.json({
        success: true,
        token: token,
        professional: {
          id: professional.id,
          proCode: professional.proCode,
          nameFirst: professional.nameFirst,
          nameLast: professional.nameLast,
          email: professional.email,
          phone: professional.phone,
          photo: professional.photo || professional.photoUrl,
          photoUrl: professional.photoUrl || professional.photo,
          bio: professional.bio,
          status: professional.status,
          ledgerBalanceHours: actualCredits,
          credits: actualCredits
        }
      }))
    }

    // PROFESSIONAL TOKEN VERIFICATION
    if (route === '/pro/auth/verify' && method === 'POST') {
      const authHeader = request.headers.get('authorization')
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return handleCORS(NextResponse.json(
          { error: 'No token provided' },
          { status: 401 }
        ))
      }
      
      const token = authHeader.substring(7)
      
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret')
        
        const professionalsCollection = database.collection('professionals')
        const professional = await professionalsCollection.findOne({ id: decoded.professionalId })
        
        if (!professional || professional.status !== 'active') {
          return handleCORS(NextResponse.json(
            { error: 'Invalid or inactive professional' },
            { status: 401 }
          ))
        }
        
        const actualCredits = await calculateProfessionalCredits(database, professional.id)
        
        return handleCORS(NextResponse.json({
          valid: true,
          professional: {
            id: professional.id,
            proCode: professional.proCode,
            nameFirst: professional.nameFirst,
            nameLast: professional.nameLast,
            email: professional.email,
            phone: professional.phone,
            photo: professional.photo || professional.photoUrl,
            photoUrl: professional.photoUrl || professional.photo,
            bio: professional.bio,
            status: professional.status,
            ledgerBalanceHours: actualCredits,
            credits: actualCredits
          }
        }))
        
      } catch (error) {
        console.error('JWT verification error:', error)
        return handleCORS(NextResponse.json(
          { error: 'Invalid token' },
          { status: 401 }
        ))
      }
    }

    // CREATE TEST ROOMS (for demo)
    if (route === '/debug/create-test-rooms' && method === 'POST') {
      const roomsCollection = database.collection('rooms')
      
      const testRooms = [
        {
          id: 'room-wellness-' + Date.now(),
          name: 'Wellness Studio',
          capacity: 2,
          hourlyRateCHF: 50,
          isActive: true,
          photoUrl: '',
          features: ['Massage Table', 'Relaxation Music']
        },
        {
          id: 'room-emerald-' + Date.now(),
          name: 'Emerald Room',
          capacity: 1,
          hourlyRateCHF: 40,
          isActive: true,
          photoUrl: '',
          features: ['Private', 'Premium']
        }
      ]
      
      await roomsCollection.insertMany(testRooms)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Test rooms created',
        rooms: testRooms.map(r => ({ id: r.id, name: r.name }))
      }))
    }

    // ADMIN BILLING CONFIG
    if (route === '/admin/billing-config' && method === 'GET') {
      const billingConfigCollection = database.collection('billingConfig')
      const config = await billingConfigCollection.findOne({}) || {
        header: { useBusinessLogo: true, customText: 'Body Temple – Luxury Massage & Spa' },
        colors: { primary: '#1E2A38', secondary: '#4CAF50', text: '#333333' },
        fonts: { size: 12, headerSize: 16, footerSize: 10 }
      }
      return handleCORS(NextResponse.json({ config }))
    }
    
    if (route === '/admin/billing-config' && method === 'POST') {
      const body = await request.json()
      const billingConfigCollection = database.collection('billingConfig')
      await billingConfigCollection.replaceOne({}, body, { upsert: true })
      return handleCORS(NextResponse.json({ success: true }))
    }
    
    // ADMIN PRO PACKS
    if (route === '/admin/propacks' && method === 'GET') {
      const packsCollection = database.collection('proPacks')
      const packs = await packsCollection.find({}).sort({ hoursIncluded: 1 }).toArray()
      return handleCORS(NextResponse.json(packs))
    }
    
    // ADMIN SUBSCRIPTIONS
    if (route === '/admin/subscriptions' && method === 'GET') {
      const subscriptionsCollection = database.collection('subscriptions')
      const subscriptions = await subscriptionsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(subscriptions))
    }
    
    // ADMIN SUBSCRIPTION CATEGORIES
    if (route === '/admin/subscription-categories' && method === 'GET') {
      const categories = [
        { id: 'monthly', name: 'Monthly', color: '#10b981' },
        { id: 'yearly', name: 'Yearly', color: '#3b82f6' },
        { id: 'premium', name: 'Premium', color: '#8b5cf6' }
      ]
      return handleCORS(NextResponse.json(categories))
    }
    
    // ADMIN CONFIGURATION - PUT
    if (route === '/admin/configuration' && method === 'PUT') {
      const body = await request.json()
      const configCollection = database.collection('configuration')
      
      const updateData = {
        businessInfo: body.businessInfo || {},
        openingHours: body.openingHours || {},
        updatedAt: new Date()
      }
      
      await configCollection.replaceOne({}, updateData, { upsert: true })
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Configuration updated successfully'
      }))
    }

    // ADMIN SERVICES (TREATMENTS) - RESTORED ENDPOINTS
    if (route === '/admin/services' && method === 'GET') {
      const treatmentsCollection = database.collection('treatments')
      const services = await treatmentsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(services))
    }

    // ADMIN THERAPISTS  
    if (route === '/admin/therapists' && method === 'GET') {
      const therapistsCollection = database.collection('therapists')
      const therapists = await therapistsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(therapists))
    }

    // ADMIN TREATMENTS
    if (route === '/admin/treatments' && method === 'GET') {
      const treatmentsCollection = database.collection('treatments')
      const treatments = await treatmentsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(treatments))
    }

    // ADMIN ROOMS
    if (route === '/admin/rooms' && method === 'GET') {
      const roomsCollection = database.collection('rooms')
      const rooms = await roomsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(rooms))
    }

    // ADMIN BOOKINGS
    if (route === '/admin/bookings' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const bookings = await bookingsCollection.find({}).sort({ date: -1 }).toArray()
      return handleCORS(NextResponse.json(bookings))
    }

    // ADMIN CONFIGURATION
    if (route === '/admin/configuration' && method === 'GET') {
      const configCollection = database.collection('configuration')
      const config = await configCollection.findOne({}) || {}
      return handleCORS(NextResponse.json(config))
    }

    // ADMIN STATS
    if (route === '/admin/stats' && method === 'GET') {
      const stats = {
        totalBookings: await database.collection('bookings').countDocuments(),
        totalTherapists: await database.collection('therapists').countDocuments(),
        totalServices: await database.collection('services').countDocuments(),
        totalRooms: await database.collection('rooms').countDocuments()
      }
      return handleCORS(NextResponse.json(stats))
    }

    // ADMIN PROFESSIONALS
    if (route === '/admin/professionals' && method === 'GET') {
      const professionalsCollection = database.collection('professionals')
      const professionals = await professionalsCollection.find({}).sort({ nameFirst: 1 }).toArray()
      return handleCORS(NextResponse.json(professionals))
    }

    // ADMIN GIFT CARDS
    if (route === '/admin/giftcards' && method === 'GET') {
      const giftcardsCollection = database.collection('giftcards')
      const giftcards = await giftcardsCollection.find({}).sort({ createdAt: -1 }).toArray()
      return handleCORS(NextResponse.json(giftcards))
    }

    // ADMIN ADDONS
    if (route === '/addons' && method === 'GET') {
      const addonsCollection = database.collection('addons')
      const addons = await addonsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(addons))
    }

    // PUBLIC THERAPISTS
    if (route === '/therapists' && method === 'GET') {
      const therapistsCollection = database.collection('therapists')
      const therapists = await therapistsCollection.find({ isActive: true }).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(therapists))
    }

    // PUBLIC TREATMENTS
    if (route === '/treatments' && method === 'GET') {
      const treatmentsCollection = database.collection('treatments')
      const treatments = await treatmentsCollection.find({ isActive: true }).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(treatments))
    }

    // ========== ADMIN ENDPOINTS - RESTORED ==========
    
    // ADMIN CONFIGURATION - POST
    if (route === '/admin/configuration' && method === 'POST') {
      const body = await request.json()
      const configCollection = database.collection('configuration')
      
      const configData = {
        businessInfo: body.businessInfo || {},
        openingHours: body.openingHours || {},
        updatedAt: new Date()
      }
      
      await configCollection.replaceOne({}, configData, { upsert: true })
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Configuration saved successfully'
      }))
    }
    
    // ========== MANUAL BOOKING CREATION ==========
    if (route === '/admin/bookings' && method === 'POST') {
      const body = await request.json()
      const bookingsCollection = database.collection('bookings')
      
      const newBooking = {
        id: 'booking-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        clientName: body.clientName,
        clientEmail: body.clientEmail,
        clientPhone: body.clientPhone || '',
        treatmentId: body.treatmentId,
        therapistId: body.therapistId,
        date: new Date(body.date),
        time: body.time,
        duration: parseInt(body.duration) || 60,
        totalPrice: parseFloat(body.totalPrice) || 0,
        status: 'confirmed',
        paymentStatus: 'paid',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'admin'
      }
      
      await bookingsCollection.insertOne(newBooking)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Booking created successfully',
        booking: newBooking
      }))
    }
    
    // EDIT BOOKING
    if (route.startsWith('/admin/bookings/') && method === 'PUT') {
      const bookingId = route.split('/')[3]
      const body = await request.json()
      const bookingsCollection = database.collection('bookings')
      
      const updateData = {
        clientName: body.clientName,
        clientEmail: body.clientEmail,
        clientPhone: body.clientPhone || '',
        treatmentId: body.treatmentId,
        therapistId: body.therapistId,
        date: new Date(body.date),
        time: body.time,
        duration: parseInt(body.duration) || 60,
        totalPrice: parseFloat(body.totalPrice) || 0,
        status: body.status || 'confirmed',
        paymentStatus: body.paymentStatus || 'paid',
        updatedAt: new Date()
      }
      
      const result = await bookingsCollection.updateOne(
        { id: bookingId },
        { $set: updateData }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Booking not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Booking updated successfully'
      }))
    }
    
    // DELETE BOOKING
    if (route.startsWith('/admin/bookings/') && method === 'DELETE') {
      const bookingId = route.split('/')[3]
      const bookingsCollection = database.collection('bookings')
      
      const result = await bookingsCollection.deleteOne({ id: bookingId })
      
      if (result.deletedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Booking not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Booking deleted successfully'
      }))
    }
    
    // EXPORT CSV
    if (route === '/admin/bookings/export/csv' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const bookings = await bookingsCollection.find({}).sort({ date: -1 }).toArray()
      
      let csvContent = 'Date,Time,Client Name,Client Email,Treatment,Therapist,Duration,Total Price,Status\\n'
      
      for (const booking of bookings) {
        csvContent += `"${booking.date ? new Date(booking.date).toLocaleDateString() : ''}","${booking.time || ''}","${booking.clientName || ''}","${booking.clientEmail || ''}","${booking.treatmentId || ''}","${booking.therapistId || ''}","${booking.duration || ''}","${booking.totalPrice || ''}","${booking.status || ''}"\\n`
      }
      
      return new Response(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="bookings-export.csv"',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }
    
    // ========== THERAPIST MANAGEMENT ==========
    
    // ADD THERAPIST
    if (route === '/admin/therapists' && method === 'POST') {
      const body = await request.json()
      const therapistsCollection = database.collection('therapists')
      
      const newTherapist = {
        id: 'therapist-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        name: body.name,
        email: body.email || '',
        phone: body.phone || '',
        specialties: body.specialties || [],
        bio: body.bio || '',
        image: body.image || '',
        isActive: body.isActive !== false,
        rating: 0,
        totalReviews: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await therapistsCollection.insertOne(newTherapist)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Therapist created successfully',
        therapist: newTherapist
      }))
    }
    
    // EDIT THERAPIST
    if (route.startsWith('/admin/therapists/') && method === 'PUT') {
      const therapistId = route.split('/')[3]
      const body = await request.json()
      const therapistsCollection = database.collection('therapists')
      
      const updateData = {
        name: body.name,
        email: body.email || '',
        phone: body.phone || '',
        specialties: body.specialties || [],
        bio: body.bio || '',
        image: body.image || '',
        isActive: body.isActive !== false,
        updatedAt: new Date()
      }
      
      const result = await therapistsCollection.updateOne(
        { id: therapistId },
        { $set: updateData }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Therapist not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Therapist updated successfully'
      }))
    }
    
    // DELETE THERAPIST
    if (route.startsWith('/admin/therapists/') && method === 'DELETE') {
      const therapistId = route.split('/')[3]
      const therapistsCollection = database.collection('therapists')
      
      const result = await therapistsCollection.deleteOne({ id: therapistId })
      
      if (result.deletedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Therapist not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Therapist deleted successfully'
      }))
    }
    
    // ACTIVATE THERAPIST
    if (route.startsWith('/admin/therapists/') && route.endsWith('/activate') && method === 'POST') {
      const therapistId = route.split('/')[3]
      const therapistsCollection = database.collection('therapists')
      
      const result = await therapistsCollection.updateOne(
        { id: therapistId },
        { $set: { isActive: true, updatedAt: new Date() } }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Therapist not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Therapist activated successfully'
      }))
    }
    
    // DEACTIVATE THERAPIST
    if (route.startsWith('/admin/therapists/') && route.endsWith('/deactivate') && method === 'POST') {
      const therapistId = route.split('/')[3]
      const therapistsCollection = database.collection('therapists')
      
      const result = await therapistsCollection.updateOne(
        { id: therapistId },
        { $set: { isActive: false, updatedAt: new Date() } }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Therapist not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Therapist deactivated successfully'
      }))
    }

    // ========== ROOM MANAGEMENT ==========
    
    // ADD ROOM
    if (route === '/admin/rooms' && method === 'POST') {
      const body = await request.json()
      const roomsCollection = database.collection('rooms')
      
      const newRoom = {
        id: 'room-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        name: body.name,
        capacity: parseInt(body.capacity) || 1,
        description: body.description || '',
        amenities: body.amenities || [],
        hourlyRateCHF: parseFloat(body.hourlyRateCHF) || 0,
        photoUrl: body.photoUrl || '',
        isActive: body.isActive !== false,
        isPopular: body.isPopular || false,
        appearOnWebsite: body.appearOnWebsite !== false,
        displayOrder: parseInt(body.displayOrder) || 1,
        features: body.features || [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await roomsCollection.insertOne(newRoom)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Room created successfully',
        room: newRoom
      }))
    }
    
    // EDIT ROOM
    if (route.startsWith('/admin/rooms/') && method === 'PUT') {
      const roomId = route.split('/')[3]
      const body = await request.json()
      const roomsCollection = database.collection('rooms')
      
      const updateData = {
        name: body.name,
        capacity: parseInt(body.capacity) || 1,
        description: body.description || '',
        amenities: body.amenities || [],
        hourlyRateCHF: parseFloat(body.hourlyRateCHF) || 0,
        photoUrl: body.photoUrl || '',
        isActive: body.isActive !== false,
        isPopular: body.isPopular || false,
        appearOnWebsite: body.appearOnWebsite !== false,
        displayOrder: parseInt(body.displayOrder) || 1,
        features: body.features || [],
        updatedAt: new Date()
      }
      
      const result = await roomsCollection.updateOne(
        { id: roomId },
        { $set: updateData }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Room not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Room updated successfully'
      }))
    }

    // ADMIN SERVICES - POST (CREATE)
    if (route === '/admin/services' && method === 'POST') {
      const body = await request.json()
      const treatmentsCollection = database.collection('treatments')
      
      const newService = {
        id: 'service-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        name: body.name,
        description: body.description || '',
        duration: parseInt(body.duration) || 60,
        priceCHF: parseFloat(body.priceCHF) || 0,
        category: body.category || 'wellness',
        isActive: body.isActive !== false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await treatmentsCollection.insertOne(newService)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Service created successfully',
        service: newService
      }))
    }
    
    // ADMIN SERVICES - PUT (UPDATE)
    if (route.startsWith('/admin/services/') && method === 'PUT') {
      const serviceId = route.split('/')[3]
      const body = await request.json()
      const treatmentsCollection = database.collection('treatments')
      
      const updateData = {
        name: body.name,
        description: body.description || '',
        duration: parseInt(body.duration) || 60,
        priceCHF: parseFloat(body.priceCHF) || 0,
        category: body.category || 'wellness',
        isActive: body.isActive !== false,
        updatedAt: new Date()
      }
      
      const result = await treatmentsCollection.updateOne(
        { id: serviceId },
        { $set: updateData }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Service not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Service updated successfully'
      }))
    }
    
    // ADMIN PACKS
    if (route === '/admin/packs' && method === 'GET') {
      const packsCollection = database.collection('proPacks')
      const packs = await packsCollection.find({}).sort({ hoursIncluded: 1 }).toArray()
      return handleCORS(NextResponse.json(packs))
    }
    
    // ADMIN SUBSCRIPTIONS
    if (route === '/admin/subscriptions' && method === 'GET') {
      const subscriptionsCollection = database.collection('subscriptions')
      const subscriptions = await subscriptionsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(subscriptions))
    }
    
    // ADMIN BOOKINGS
    if (route === '/admin/bookings' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const bookings = await bookingsCollection.find({}).sort({ date: -1 }).limit(100).toArray()
      return handleCORS(NextResponse.json(bookings))
    }
    
    // ADMIN OVERVIEW STATS - FIXED
    if (route === '/admin/overview' && method === 'GET') {
      const stats = {
        totalBookings: await database.collection('bookings').countDocuments(),
        totalRevenue: 0, // Calculate from bookings
        totalTherapists: await database.collection('therapists').countDocuments(),
        totalServices: await database.collection('treatments').countDocuments(),
        totalRooms: await database.collection('rooms').countDocuments(),
        totalProfessionals: await database.collection('professionals').countDocuments(),
        totalGiftCards: await database.collection('giftcards').countDocuments()
      }
      
      // Calculate revenue from bookings
      const bookings = await database.collection('bookings').find({}).toArray()
      stats.totalRevenue = bookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0)
      
      return handleCORS(NextResponse.json(stats))
    }

    // CREATE DEFAULT CONFIGURATION
    if (route === '/debug/create-default-config' && method === 'POST') {
      const configCollection = database.collection('configuration')
      
      const defaultConfig = {
        businessInfo: {
          name: 'Body Temple',
          slogan: 'Massage & Spa',
          logoUrl: '',
          address: 'Chemin Louis-Hébert 2\n1213 Petit-Lancy',
          phone: '+41 22 XXX XX XX',
          email: 'info@bodytemple.ch'
        },
        openingHours: {
          monday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          tuesday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          wednesday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          thursday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          friday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          saturday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          sunday: { isOpen: false, openTime: '09:00', closeTime: '18:00' }
        }
      }
      
      await configCollection.replaceOne({}, defaultConfig, { upsert: true })
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Default configuration created'
      }))
    }

    // ROOMS AVAILABILITY - FIXED WITH OPENING HOURS
    if (route === '/pro/rooms-availability' && method === 'GET') {
      const { searchParams } = url
      const requestedDate = searchParams.get('date')
      const duration = parseFloat(searchParams.get('duration') || '1')
      
      if (!requestedDate) {
        return handleCORS(NextResponse.json(
          { error: 'Date parameter is required' },
          { status: 400 }
        ))
      }
      
      console.log('🏢 AVAILABILITY REQUEST:', { date: requestedDate, duration })
      
      try {
        // Get admin configuration for opening hours
        const configCollection = database.collection('configuration')
        const config = await configCollection.findOne({}) || {}
        const openingHours = config.openingHours || {
          monday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          tuesday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          wednesday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          thursday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          friday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          saturday: { isOpen: true, openTime: '09:00', closeTime: '18:00' },
          sunday: { isOpen: false, openTime: '09:00', closeTime: '18:00' }
        }
        
        // Check if the requested date is on a closed day
        const requestedDateObj = new Date(requestedDate)
        const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][requestedDateObj.getDay()]
        const daySchedule = openingHours[dayOfWeek]
        
        console.log('📅 DAY CHECK:', { dayOfWeek, isOpen: daySchedule?.isOpen, schedule: daySchedule })
        
        if (!daySchedule || !daySchedule.isOpen) {
          console.log('🚫 CLOSED DAY:', dayOfWeek, '- returning no availability')
          return handleCORS(NextResponse.json([]))
        }
        
        // Get active rooms
        const roomsCollection = database.collection('rooms')
        const activeRooms = await roomsCollection.find({ isActive: true }).sort({ name: 1 }).toArray()
        
        console.log('🏠 ACTIVE ROOMS:', activeRooms.length)
        
        if (activeRooms.length === 0) {
          return handleCORS(NextResponse.json([]))
        }
        
        // Get existing bookings for the date
        const bookingsCollection = database.collection('proBookings')
        const existingBookings = await bookingsCollection.find({
          date: new Date(requestedDate),
          status: { $in: ['booked', 'confirmed'] }
        }).toArray()
        
        console.log('📋 EXISTING BOOKINGS:', existingBookings.length)
        
        // Generate time slots within opening hours only
        const generateTimeSlots = (openTime, closeTime, duration) => {
          const slots = []
          const [openHour, openMinute] = openTime.split(':').map(Number)
          const [closeHour, closeMinute] = closeTime.split(':').map(Number)
          
          const openTotalMinutes = openHour * 60 + openMinute
          const closeTotalMinutes = closeHour * 60 + closeMinute
          const durationMinutes = duration * 60
          
          // Generate slots every 30 minutes within opening hours
          for (let minutes = openTotalMinutes; minutes + durationMinutes <= closeTotalMinutes; minutes += 30) {
            const hour = Math.floor(minutes / 60)
            const minute = minutes % 60
            const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
            slots.push(timeSlot)
          }
          
          return slots
        }
        
        const allPossibleSlots = generateTimeSlots(daySchedule.openTime, daySchedule.closeTime, duration)
        console.log('⏰ GENERATED SLOTS:', allPossibleSlots.length, 'within', daySchedule.openTime, '-', daySchedule.closeTime)
        
        const roomsAvailability = []
        
        for (const room of activeRooms) {
          // Get occupied slots for this room
          const roomBookings = existingBookings.filter(booking => booking.roomId === room.id)
          const occupiedSlots = []
          
          roomBookings.forEach(booking => {
            const [startHour, startMinute] = booking.startTime.split(':').map(Number)
            const startTotalMinutes = startHour * 60 + startMinute
            const endTotalMinutes = startTotalMinutes + (booking.durationHours * 60)
            
            const endHour = Math.floor(endTotalMinutes / 60)
            const endMinute = endTotalMinutes % 60
            const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`
            
            occupiedSlots.push({
              start: booking.startTime,
              end: endTime
            })
          })
          
          // Filter available slots - only those within opening hours and not occupied
          const availableSlots = allPossibleSlots.filter(slot => {
            const [slotHour, slotMinute] = slot.split(':').map(Number)
            const slotTotalMinutes = slotHour * 60 + slotMinute
            const slotEndMinutes = slotTotalMinutes + (duration * 60)
            
            // Check against all occupied slots for overlap
            return !occupiedSlots.some(occupied => {
              const [occupiedStartHour, occupiedStartMinute] = occupied.start.split(':').map(Number)
              const [occupiedEndHour, occupiedEndMinute] = occupied.end.split(':').map(Number)
              const occupiedStartMinutes = occupiedStartHour * 60 + occupiedStartMinute
              const occupiedEndMinutes = occupiedEndHour * 60 + occupiedEndMinute
              
              // Check for overlap: [start, end) intervals
              return slotTotalMinutes < occupiedEndMinutes && slotEndMinutes > occupiedStartMinutes
            })
          })
          
          roomsAvailability.push({
            id: room.id,
            name: room.name,
            capacity: room.capacity,
            hourlyRateCHF: room.hourlyRateCHF,
            photoUrl: room.photoUrl,
            features: room.features || [],
            availableSlots: availableSlots,
            occupiedSlots: occupiedSlots
          })
          
          console.log('🏠 ROOM AVAILABILITY:', room.name, '- Available:', availableSlots.length, 'Occupied:', occupiedSlots.length)
        }
        
        console.log('🏢 FINAL AVAILABILITY:', roomsAvailability.length, 'rooms with slots')
        
        return handleCORS(NextResponse.json(roomsAvailability))
        
      } catch (error) {
        console.error('Rooms availability error:', error)
        return handleCORS(NextResponse.json(
          { error: 'Failed to get room availability' },
          { status: 500 }
        ))
      }
    }

    // DEFAULT: Route not found
    return handleCORS(NextResponse.json(
      { error: 'Route not found', route: route },
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: 'Server error: ' + error.message },
      { status: 500 }
    ))
  }
}

export { handleRoute as GET, handleRoute as POST, handleRoute as PUT, handleRoute as DELETE, handleRoute as OPTIONS }