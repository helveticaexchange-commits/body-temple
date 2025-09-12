import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import BodyTempleAssistant from '@/lib/llm-assistant'

// Helper function to get current user from token
async function getCurrentUser(request) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) return null
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        memberships: {
          include: { tier: true }
        },
        professionalProfile: true
      }
    })
    return user
  } catch (error) {
    return null
  }
}

// Helper function to generate JWT token
function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

// API Route Handler
export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || ''
  
  try {
    // Root endpoint
    if (!path || path === '') {
      return NextResponse.json({ 
        message: 'Body Temple Spa API - A sanctuary. An experience. An art.',
        version: '1.0.0',
        endpoints: {
          auth: '/api?path=auth/login',
          treatments: '/api?path=treatments',
          bookings: '/api?path=bookings',
          memberships: '/api?path=memberships',
          chat: '/api?path=chat',
          admin: '/api?path=admin'
        }
      })
    }
    
    // Authentication endpoints
    if (path === 'auth/login') {
      return NextResponse.json({ 
        message: 'Use POST for login',
        fields: ['email', 'password']
      })
    }
    
    if (path === 'auth/me') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.json({ user })
    }
    
    // Body Temple Assistant Chat
    if (path === 'chat/history') {
      const sessionId = searchParams.get('sessionId')
      if (!sessionId) {
        return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
      }
      
      // In a real implementation, you'd store chat history in the database
      // For now, returning empty history
      return NextResponse.json({ 
        history: [],
        sessionId 
      })
    }
    
    // Treatment endpoints
    if (path === 'treatments') {
      const treatments = await prisma.treatment.findMany({
        where: { isActive: true },
        include: {
          category: true,
          durations: true
        },
        orderBy: { order: 'asc' }
      })
      return NextResponse.json({ treatments })
    }
    
    if (path.startsWith('treatments/')) {
      const treatmentId = path.split('/')[1]
      const treatment = await prisma.treatment.findUnique({
        where: { id: treatmentId },
        include: {
          category: true,
          durations: true
        }
      })
      
      if (!treatment) {
        return NextResponse.json({ error: 'Treatment not found' }, { status: 404 })
      }
      
      return NextResponse.json({ treatment })
    }
    
    // Treatment categories
    if (path === 'treatment-categories') {
      const categories = await prisma.treatmentCategory.findMany({
        where: { isActive: true },
        include: {
          treatments: {
            where: { isActive: true },
            include: { durations: true }
          }
        },
        orderBy: { order: 'asc' }
      })
      return NextResponse.json({ categories })
    }
    
    // Booking endpoints
    if (path === 'bookings') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const bookings = await prisma.booking.findMany({
        where: { userId: user.id },
        include: {
          treatment: true,
          ritual: true,
          therapist: true,
          cabin: true,
          paymentTransactions: true
        },
        orderBy: { bookingDate: 'desc' }
      })
      
      return NextResponse.json({ bookings })
    }
    
    // Available time slots
    if (path === 'available-slots') {
      const date = searchParams.get('date')
      const treatmentId = searchParams.get('treatmentId')
      const duration = parseInt(searchParams.get('duration') || '60')
      
      if (!date) {
        return NextResponse.json({ error: 'Date is required' }, { status: 400 })
      }
      
      // Get available cabins and therapists
      const cabins = await prisma.cabin.findMany({
        where: { isActive: true },
        include: { availability: true }
      })
      
      const therapists = await prisma.therapist.findMany({
        where: { isActive: true },
        include: { availability: true }
      })
      
      // Get existing bookings for the date
      const existingBookings = await prisma.booking.findMany({
        where: {
          bookingDate: new Date(date),
          status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
      })
      
      // Generate available slots (simplified logic)
      const timeSlots = []
      for (let hour = 9; hour <= 18; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
          const isAvailable = !existingBookings.some(booking => 
            booking.startTime === time
          )
          
          if (isAvailable) {
            timeSlots.push({
              time,
              availableCabins: cabins.length,
              availableTherapists: therapists.length
            })
          }
        }
      }
      
      return NextResponse.json({ timeSlots, date })
    }
    
    // Membership endpoints
    if (path === 'memberships') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const memberships = await prisma.membership.findMany({
        where: { 
          userId: user.id,
          isActive: true
        },
        include: { tier: true }
      })
      
      return NextResponse.json({ memberships })
    }
    
    if (path === 'membership-tiers') {
      const tiers = await prisma.membershipTier.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      })
      return NextResponse.json({ tiers })
    }
    
    // Gift card endpoints
    if (path === 'gift-cards') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const giftCards = await prisma.giftCard.findMany({
        where: { purchasedBy: user.id },
        include: { usages: true }
      })
      
      return NextResponse.json({ giftCards })
    }
    
    // Professional endpoints
    if (path === 'professional/profile') {
      const user = await getCurrentUser(request)
      if (!user || user.role !== 'PROFESSIONAL') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: user.id },
        include: { cabinBookings: true }
      })
      
      return NextResponse.json({ profile })
    }
    
    if (path === 'professional/cabin-availability') {
      const date = searchParams.get('date')
      if (!date) {
        return NextResponse.json({ error: 'Date is required' }, { status: 400 })
      }
      
      const availableCabins = await prisma.cabin.findMany({
        where: { 
          isActive: true,
          cabinBookings: {
            none: {
              OR: [
                {
                  bookingType: 'HOURLY',
                  bookingDate: new Date(date)
                },
                {
                  bookingType: 'MONTHLY',
                  recurringStartDate: { lte: new Date(date) },
                  recurringEndDate: { gte: new Date(date) }
                }
              ]
            }
          }
        },
        include: { availability: true }
      })
      
      return NextResponse.json({ availableCabins, date })
    }
    
    // Admin endpoints
    if (path.startsWith('admin/')) {
      const user = await getCurrentUser(request)
      if (!user || !['ADMIN', 'STAFF'].includes(user.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
      
      const adminPath = path.replace('admin/', '')
      
      if (adminPath === 'dashboard') {
        const stats = await Promise.all([
          prisma.booking.count({ where: { status: 'CONFIRMED' } }),
          prisma.user.count({ where: { role: 'CLIENT' } }),
          prisma.membership.count({ where: { isActive: true } }),
          prisma.giftCard.count({ where: { isActive: true } })
        ])
        
        return NextResponse.json({
          totalBookings: stats[0],
          totalClients: stats[1],
          activeMemberships: stats[2],
          activeGiftCards: stats[3]
        })
      }
      
      if (adminPath === 'bookings') {
        const bookings = await prisma.booking.findMany({
          include: {
            user: true,
            treatment: true,
            therapist: true,
            cabin: true,
            paymentTransactions: true
          },
          orderBy: { createdAt: 'desc' },
          take: 50
        })
        
        return NextResponse.json({ bookings })
      }
      
      if (adminPath === 'users') {
        const users = await prisma.user.findMany({
          include: {
            bookings: { take: 5 },
            memberships: { include: { tier: true } },
            professionalProfile: true
          },
          orderBy: { createdAt: 'desc' }
        })
        
        return NextResponse.json({ users })
      }
    }
    
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || ''
  
  try {
    const body = await request.json()
    
    // Body Temple Assistant Chat
    if (path === 'chat') {
      const { message, sessionId } = body
      
      if (!message) {
        return NextResponse.json({ error: 'Message is required' }, { status: 400 })
      }
      
      const assistant = new BodyTempleAssistant()
      const result = await assistant.sendMessage(message, sessionId || `session_${Date.now()}`)
      
      return NextResponse.json({
        response: result.response,
        sessionId: result.sessionId,
        success: result.success,
        error: result.error
      })
    }
    
    // Authentication
    if (path === 'auth/register') {
      const { email, firstName, lastName, phone, password } = body
      
      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })
      
      if (existingUser) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 })
      }
      
      // Hash password (though we're using magic links, kept for completeness)
      const hashedPassword = await bcryptjs.hash(password || 'temp', 12)
      
      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          phone,
          // Note: Not storing password in this schema, using magic links
        }
      })
      
      const token = generateToken(user.id)
      
      return NextResponse.json({
        user: { ...user },
        token
      })
    }
    
    if (path === 'auth/login') {
      const { email } = body
      
      // Find or create user (magic link approach)
      let user = await prisma.user.findUnique({
        where: { email },
        include: {
          memberships: { include: { tier: true } },
          professionalProfile: true
        }
      })
      
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
      }
      
      const token = generateToken(user.id)
      
      // In production, send magic link email instead
      return NextResponse.json({
        user,
        token,
        message: 'Login successful'
      })
    }
    
    // Create booking
    if (path === 'bookings') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const { 
        treatmentId, 
        ritualId, 
        therapistId, 
        cabinId, 
        bookingDate, 
        startTime, 
        duration, 
        addOns = [],
        notes 
      } = body
      
      // Calculate pricing
      let basePrice = 0
      if (treatmentId) {
        const treatment = await prisma.treatment.findUnique({
          where: { id: treatmentId },
          include: { durations: true }
        })
        
        const treatmentDuration = treatment?.durations.find(d => d.duration === duration)
        basePrice = treatmentDuration?.price || 0
      }
      
      if (ritualId) {
        const ritual = await prisma.signatureRitual.findUnique({
          where: { id: ritualId }
        })
        basePrice = ritual?.totalPrice || 0
      }
      
      // Calculate end time
      const [hours, minutes] = startTime.split(':').map(Number)
      const endDate = new Date()
      endDate.setHours(hours, minutes + duration, 0, 0)
      const endTime = endDate.toTimeString().slice(0, 5)
      
      const addOnsPrice = addOns.reduce((total, addon) => total + (addon.price || 0), 0)
      const totalPrice = basePrice + addOnsPrice
      
      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          treatmentId,
          ritualId,
          therapistId,
          cabinId,
          bookingDate: new Date(bookingDate),
          startTime,
          duration,
          endTime,
          basePrice,
          addOnsPrice,
          totalPrice,
          notes,
          addOns,
          status: 'CONFIRMED'
        },
        include: {
          treatment: true,
          ritual: true,
          therapist: true,
          cabin: true
        }
      })
      
      return NextResponse.json({ booking })
    }
    
    // Purchase membership
    if (path === 'memberships/purchase') {
      const user = await getCurrentUser(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const { tierId } = body
      
      const tier = await prisma.membershipTier.findUnique({
        where: { id: tierId }
      })
      
      if (!tier) {
        return NextResponse.json({ error: 'Membership tier not found' }, { status: 404 })
      }
      
      // Calculate expiry date
      const expiryDate = new Date()
      expiryDate.setDate(expiryDate.getDate() + tier.validityDays)
      
      const membership = await prisma.membership.create({
        data: {
          userId: user.id,
          tierId: tier.id,
          sessionsRemaining: tier.sessions,
          expiryDate,
          qrCode: `MEMBER_${user.id}_${Date.now()}` // Generate proper QR code
        },
        include: { tier: true }
      })
      
      return NextResponse.json({ membership })
    }
    
    // Professional cabin booking
    if (path === 'professional/book-cabin') {
      const user = await getCurrentUser(request)
      if (!user || user.role !== 'PROFESSIONAL') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: user.id }
      })
      
      if (!profile?.isApproved) {
        return NextResponse.json({ error: 'Professional profile not approved' }, { status: 403 })
      }
      
      const { 
        cabinId, 
        bookingType, 
        bookingDate, 
        startTime, 
        duration,
        recurringStartDate,
        recurringEndDate
      } = body
      
      let price = 0
      if (bookingType === 'HOURLY') {
        price = profile.hourlyRate * (duration / 60)
      } else if (bookingType === 'MONTHLY') {
        price = profile.monthlyRate
      }
      
      const cabinBooking = await prisma.cabinBooking.create({
        data: {
          professionalId: profile.id,
          cabinId,
          bookingType,
          bookingDate: bookingDate ? new Date(bookingDate) : null,
          startTime,
          duration,
          recurringStartDate: recurringStartDate ? new Date(recurringStartDate) : null,
          recurringEndDate: recurringEndDate ? new Date(recurringEndDate) : null,
          price,
          status: 'CONFIRMED'
        },
        include: {
          cabin: true,
          professional: { include: { user: true } }
        }
      })
      
      return NextResponse.json({ cabinBooking })
    }
    
    // Admin endpoints
    if (path.startsWith('admin/')) {
      const user = await getCurrentUser(request)
      if (!user || !['ADMIN', 'STAFF'].includes(user.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
      
      const adminPath = path.replace('admin/', '')
      
      if (adminPath === 'treatments') {
        const { name, nameEn, nameFr, description, categoryId, durations, tags } = body
        
        const treatment = await prisma.treatment.create({
          data: {
            name,
            nameEn,
            nameFr,
            description,
            categoryId,
            tags: tags || [],
            durations: {
              create: durations || []
            }
          },
          include: {
            category: true,
            durations: true
          }
        })
        
        return NextResponse.json({ treatment })
      }
      
      if (adminPath === 'users/approve-professional') {
        const { userId } = body
        
        const professionalProfile = await prisma.professionalProfile.update({
          where: { userId },
          data: { isApproved: true },
          include: { user: true }
        })
        
        return NextResponse.json({ professionalProfile })
      }
    }
    
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    
  } catch (error) {
    console.error('POST API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || ''
  
  try {
    const body = await request.json()
    const user = await getCurrentUser(request)
    
    // Update booking
    if (path.startsWith('bookings/')) {
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      
      const bookingId = path.split('/')[1]
      const { status, notes } = body
      
      const booking = await prisma.booking.update({
        where: { 
          id: bookingId,
          userId: user.id // Ensure user can only update their own bookings
        },
        data: { status, notes },
        include: {
          treatment: true,
          therapist: true,
          cabin: true
        }
      })
      
      return NextResponse.json({ booking })
    }
    
    // Admin updates
    if (path.startsWith('admin/')) {
      if (!user || !['ADMIN', 'STAFF'].includes(user.role)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
      
      // Admin can update any booking
      if (path.startsWith('admin/bookings/')) {
        const bookingId = path.split('/')[2]
        
        const booking = await prisma.booking.update({
          where: { id: bookingId },
          data: body,
          include: {
            user: true,
            treatment: true,
            therapist: true,
            cabin: true
          }
        })
        
        return NextResponse.json({ booking })
      }
    }
    
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    
  } catch (error) {
    console.error('PUT API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || ''
  
  try {
    const user = await getCurrentUser(request)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Cancel booking
    if (path.startsWith('bookings/')) {
      const bookingId = path.split('/')[1]
      
      const booking = await prisma.booking.update({
        where: { 
          id: bookingId,
          userId: user.id
        },
        data: { status: 'CANCELLED' }
      })
      
      return NextResponse.json({ booking, message: 'Booking cancelled successfully' })
    }
    
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    
  } catch (error) {
    console.error('DELETE API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}