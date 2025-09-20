// Body Temple Massage & Spa - API FIXED AND WORKING
import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

// MongoDB Configuration
const client = new MongoClient(process.env.MONGO_URL)
let database = null

async function connectDB() {
  if (!database) {
    await client.connect()
    database = client.db('body_temple')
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