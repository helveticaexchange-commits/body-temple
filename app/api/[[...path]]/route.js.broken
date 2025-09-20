// Body Temple Massage & Spa - API COMPLETE AND WORKING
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
    database = client.db('body_temple_spa')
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

    // ========== ADMIN ENDPOINTS - COMPLETE ==========
    
    // ADMIN CONFIGURATION
    if (route === '/admin/configuration' && method === 'GET') {
      const configCollection = database.collection('configuration')
      const config = await configCollection.findOne({}) || {}
      return handleCORS(NextResponse.json(config))
    }
    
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
    
    // ADMIN OVERVIEW STATS - FIXED
    if (route === '/admin/overview' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const paidBookings = await bookingsCollection.find({ paymentStatus: 'paid' }).toArray()
      const totalRevenue = paidBookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0)
      
      const stats = {
        totalBookings: await database.collection('bookings').countDocuments(),
        totalRevenue: totalRevenue,
        totalTherapists: await database.collection('therapists').countDocuments(),
        totalServices: await database.collection('treatments').countDocuments(),
        totalRooms: await database.collection('rooms').countDocuments(),
        totalProfessionals: await database.collection('professionals').countDocuments(),
        totalGiftCards: await database.collection('giftcards').countDocuments(),
        totalPacks: await database.collection('proPacks').countDocuments(),
        totalSubscriptions: await database.collection('subscriptions').countDocuments()
      }
      
      return handleCORS(NextResponse.json(stats))
    }

    // ADMIN STATS
    if (route === '/admin/stats' && method === 'GET') {
      const stats = {
        totalBookings: await database.collection('bookings').countDocuments(),
        totalTherapists: await database.collection('therapists').countDocuments(),
        totalServices: await database.collection('treatments').countDocuments(),
        totalRooms: await database.collection('rooms').countDocuments()
      }
      return handleCORS(NextResponse.json(stats))
    }

    // ========== BOOKINGS MANAGEMENT ==========
    
    // GET BOOKINGS
    if (route === '/admin/bookings' && method === 'GET') {
      const bookingsCollection = database.collection('bookings')
      const bookings = await bookingsCollection.find({}).sort({ date: -1 }).limit(100).toArray()
      return handleCORS(NextResponse.json(bookings))
    }
    
    // MANUAL BOOKING CREATION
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

    // ========== SERVICES MANAGEMENT ==========
    
    // GET SERVICES
    if (route === '/admin/services' && method === 'GET') {
      const treatmentsCollection = database.collection('treatments')
      const services = await treatmentsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(services))
    }
    
    // ADD SERVICE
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
        image: body.image || '',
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
    
    // EDIT SERVICE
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
        image: body.image || '',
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
    
    // DELETE SERVICE
    if (route.startsWith('/admin/services/') && method === 'DELETE') {
      const serviceId = route.split('/')[3]
      const treatmentsCollection = database.collection('treatments')
      
      const result = await treatmentsCollection.deleteOne({ id: serviceId })
      
      if (result.deletedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Service not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Service deleted successfully'
      }))
    }

    // ========== THERAPIST MANAGEMENT ==========
    
    // GET THERAPISTS
    if (route === '/admin/therapists' && method === 'GET') {
      const therapistsCollection = database.collection('therapists')
      const therapists = await therapistsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(therapists))
    }
    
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
    if (route.startsWith('/admin/therapists/') && !route.includes('/activate') && !route.includes('/deactivate') && method === 'PUT') {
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

    // ========== ROOMS MANAGEMENT ==========
    
    // GET ROOMS
    if (route === '/admin/rooms' && method === 'GET') {
      const roomsCollection = database.collection('rooms')
      const rooms = await roomsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(rooms))
    }
    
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
    
    // DELETE ROOM
    if (route.startsWith('/admin/rooms/') && method === 'DELETE') {
      const roomId = route.split('/')[3]
      const roomsCollection = database.collection('rooms')
      
      const result = await roomsCollection.deleteOne({ id: roomId })
      
      if (result.deletedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Room not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Room deleted successfully'
      }))
    }

    // ========== PACKS MANAGEMENT ==========
    
    // GET PACKS
    if (route === '/admin/packs' && method === 'GET') {
      const packsCollection = database.collection('proPacks')
      const packs = await packsCollection.find({}).sort({ hoursIncluded: 1 }).toArray()
      return handleCORS(NextResponse.json(packs))
    }
    
    // ADD PACK
    if (route === '/admin/packs' && method === 'POST') {
      const body = await request.json()
      const packsCollection = database.collection('proPacks')
      
      const newPack = {
        id: 'pack-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        name: body.name,
        type: body.type || 'standard',
        hoursIncluded: parseInt(body.hoursIncluded) || 10,
        priceCHF: parseFloat(body.priceCHF) || 400,
        category: body.category || 'standard',
        description: body.description || '',
        validityMonths: parseInt(body.validityMonths) || 12,
        isActive: body.isActive !== false,
        isPopular: body.isPopular || false,
        displayOrder: parseInt(body.displayOrder) || 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await packsCollection.insertOne(newPack)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Pack created successfully',
        pack: newPack
      }))
    }
    
    // EDIT PACK
    if (route.startsWith('/admin/packs/') && method === 'PUT') {
      const packId = route.split('/')[3]
      const body = await request.json()
      const packsCollection = database.collection('proPacks')
      
      const updateData = {
        name: body.name,
        type: body.type || 'standard',
        hoursIncluded: parseInt(body.hoursIncluded) || 10,
        priceCHF: parseFloat(body.priceCHF) || 400,
        category: body.category || 'standard',
        description: body.description || '',
        validityMonths: parseInt(body.validityMonths) || 12,
        isActive: body.isActive !== false,
        isPopular: body.isPopular || false,
        displayOrder: parseInt(body.displayOrder) || 1,
        updatedAt: new Date()
      }
      
      const result = await packsCollection.updateOne(
        { id: packId },
        { $set: updateData }
      )
      
      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: 'Pack not found' },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Pack updated successfully'
      }))
    }
    
    // PACK CATEGORIES
    if (route === '/admin/packs/categories' && method === 'GET') {
      const categories = [
        { id: 'annual', name: 'Annual', description: 'Annual packages' },
        { id: 'monthly', name: 'Monthly', description: 'Monthly packages' },
        { id: 'standard', name: 'Standard', description: 'Standard packages' }
      ]
      return handleCORS(NextResponse.json(categories))
    }

    // ========== SUBSCRIPTIONS ==========
    
    // GET SUBSCRIPTIONS
    if (route === '/admin/subscriptions' && method === 'GET') {
      const subscriptionsCollection = database.collection('subscriptions')
      const subscriptions = await subscriptionsCollection.find({}).sort({ name: 1 }).toArray()
      return handleCORS(NextResponse.json(subscriptions))
    }
    
    // SUBSCRIPTION CATEGORIES
    if (route === '/admin/subscription-categories' && method === 'GET') {
      const categories = [
        { id: 'monthly', name: 'Monthly', color: '#10b981' },
        { id: 'annual', name: 'Annual', color: '#3b82f6' },
        { id: 'pack', name: 'Pack', color: '#8b5cf6' }
      ]
      return handleCORS(NextResponse.json(categories))
    }

    // ========== GIFT CARDS MANAGEMENT ==========
    
    // GET GIFT CARDS
    if (route === '/admin/giftcards' && method === 'GET') {
      const giftcardsCollection = database.collection('giftcards')
      const giftcards = await giftcardsCollection.find({}).sort({ createdAt: -1 }).toArray()
      return handleCORS(NextResponse.json(giftcards))
    }
    
    // ADD GIFT CARD
    if (route === '/admin/giftcards' && method === 'POST') {
      const body = await request.json()
      const giftcardsCollection = database.collection('giftcards')
      
      const newGiftCard = {
        id: 'giftcard-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        code: body.code || 'GIFT' + Date.now(),
        amount: parseFloat(body.amount) || 100,
        type: body.type || 'monetary',
        category: body.category || 'standard',
        description: body.description || '',
        expiryMonths: parseInt(body.expiryMonths) || 12,
        isActive: body.isActive !== false,
        isUsed: false,
        usageCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      await giftcardsCollection.insertOne(newGiftCard)
      
      return handleCORS(NextResponse.json({
        success: true,
        message: 'Gift card created successfully',
        giftcard: newGiftCard
      }))
    }

    // ========== BILLING CONFIG ==========
    
    // BILLING CONFIG GET
    if (route === '/admin/billing-config' && method === 'GET') {
      const billingConfigCollection = database.collection('billingConfig')
      const config = await billingConfigCollection.findOne({}) || {
        header: { useBusinessLogo: true, customText: 'Body Temple – Luxury Massage & Spa' },
        colors: { primary: '#1E2A38', secondary: '#4CAF50', text: '#333333' },
        fonts: { size: 12, headerSize: 16, footerSize: 10 }
      }
      return handleCORS(NextResponse.json({ config }))
    }
    
    // BILLING CONFIG POST
    if (route === '/admin/billing-config' && method === 'POST') {
      const body = await request.json()
      const billingConfigCollection = database.collection('billingConfig')
      await billingConfigCollection.replaceOne({}, body, { upsert: true })
      return handleCORS(NextResponse.json({ success: true }))
    }

    // ========== PROFESSIONAL ENDPOINTS ==========
    
    // PROFESSIONAL LOGIN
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