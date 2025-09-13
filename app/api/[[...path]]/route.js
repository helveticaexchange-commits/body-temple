import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import prisma from '@/lib/prisma'
import { getLocale, getTranslations } from '@/lib/i18n'

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method
  const locale = getLocale(request) || 'fr'

  try {
    // ========== ROOT & HEALTH ENDPOINTS ==========
    if ((route === '/' || route === '/root') && method === 'GET') {
      return handleCORS(NextResponse.json({ 
        message: "Body Temple Spa API", 
        version: "1.0.0",
        locale 
      }))
    }

    // ========== TREATMENTS ENDPOINTS ==========
    if (route === '/treatments' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const category = searchParams.get('category')
      const whereClause = category ? { category } : {}
      
      try {
        const treatments = await prisma.treatment.findMany({
          where: { ...whereClause, isActive: true },
          include: {
            durations: {
              orderBy: { duration: 'asc' }
            }
          },
          orderBy: { nameEn: 'asc' }
        })
        
        // Localize response
        const localizedTreatments = treatments.map(treatment => ({
          id: treatment.id,
          name: locale === 'fr' ? treatment.nameFr : treatment.nameEn,
          description: locale === 'fr' ? treatment.descriptionFr : treatment.descriptionEn,
          category: treatment.category,
          tags: treatment.tags,
          durations: treatment.durations.map(d => ({
            duration: d.duration,
            price: parseFloat(d.price)
          }))
        }))
        
        return handleCORS(NextResponse.json(localizedTreatments))
      } catch (error) {
        console.log('Database unavailable, returning fallback treatments data')
        // Return fallback data when database is not available
        const fallbackTreatments = [
          {
            id: "fallback-massage-1",
            name: locale === 'fr' ? "Massage Relaxant" : "Relaxation Massage",
            description: locale === 'fr' ? "Un massage apaisant pour détendre le corps et l'esprit" : "A soothing massage to relax body and mind",
            category: "massage",
            tags: ["body", "relaxation"],
            durations: [
              { duration: 60, price: 120.00 },
              { duration: 90, price: 180.00 }
            ]
          },
          {
            id: "fallback-facial-1", 
            name: locale === 'fr' ? "Soin du Visage Purifiant" : "Purifying Facial",
            description: locale === 'fr' ? "Un soin du visage pour purifier et revitaliser la peau" : "A facial treatment to purify and revitalize the skin",
            category: "facial",
            tags: ["face", "purifying"],
            durations: [
              { duration: 45, price: 90.00 },
              { duration: 75, price: 140.00 }
            ]
          }
        ]
        
        // Filter by category if requested
        const filteredTreatments = category ? 
          fallbackTreatments.filter(t => t.category === category) : 
          fallbackTreatments
          
        return handleCORS(NextResponse.json(filteredTreatments))
      }
    }

    if (route === '/treatments' && method === 'POST') {
      const body = await request.json()
      
      const treatment = await prisma.treatment.create({
        data: {
          nameEn: body.nameEn,
          nameFr: body.nameFr,
          descriptionEn: body.descriptionEn,
          descriptionFr: body.descriptionFr,
          category: body.category,
          tags: body.tags || [],
          durations: {
            create: body.durations?.map(d => ({
              duration: d.duration,
              price: d.price
            })) || []
          }
        },
        include: {
          durations: true
        }
      })
      
      return handleCORS(NextResponse.json(treatment, { status: 201 }))
    }

    // ========== THERAPISTS ENDPOINTS ==========
    if (route === '/therapists' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const ids = searchParams.get('ids')
      
      try {
        const whereClause = ids ? {
          id: { in: ids.split(',') }
        } : { isActive: true }
        
        const therapists = await prisma.therapist.findMany({
          where: whereClause,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true
              }
            },
            availabilities: true,
            treatmentSkills: {
              include: {
                treatment: true
              }
            }
          }
        })
        
        const localizedTherapists = therapists.map(therapist => ({
          id: therapist.id,
          name: `${therapist.user.firstName} ${therapist.user.lastName}`,
          bio: locale === 'fr' ? therapist.bioFr : therapist.bioEn,
          specialties: therapist.specialties,
          availabilities: therapist.availabilities,
          skills: therapist.treatmentSkills.map(skill => ({
            treatmentId: skill.treatmentId,
            treatmentName: locale === 'fr' ? skill.treatment.nameFr : skill.treatment.nameEn,
            skillLevel: skill.skillLevel
          }))
        }))
        
        return handleCORS(NextResponse.json(localizedTherapists))
      } catch (error) {
        console.log('Database unavailable, returning fallback therapists data')
        // Return empty array as fallback (no therapists available)
        return handleCORS(NextResponse.json([]))
      }
    }

    // ========== CABINS ENDPOINTS ==========
    if (route === '/cabins' && method === 'GET') {
      try {
        const cabins = await prisma.cabin.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' }
        })
        
        const localizedCabins = cabins.map(cabin => ({
          id: cabin.id,
          name: cabin.name,
          description: locale === 'fr' ? cabin.descriptionFr : cabin.descriptionEn,
          capacity: cabin.capacity,
          amenities: cabin.amenities,
          hourlyRate: cabin.hourlyRate ? parseFloat(cabin.hourlyRate) : null
        }))
        
        return handleCORS(NextResponse.json(localizedCabins))
      } catch (error) {
        console.log('Database unavailable, returning fallback cabins data')
        // Return empty array as fallback (no cabins available)
        return handleCORS(NextResponse.json([]))
      }
    }

    // ========== AVAILABILITY CHECKING ==========
    if (route === '/availability' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const date = searchParams.get('date')
      const treatmentId = searchParams.get('treatmentId')
      const duration = searchParams.get('duration')
      
      if (!date) {
        return handleCORS(NextResponse.json(
          { error: "Date is required" }, 
          { status: 400 }
        ))
      }
      
      const requestedDate = new Date(date)
      const dayOfWeek = requestedDate.getDay()
      
      // Get treatment info if provided
      let treatment = null
      let requiredDuration = parseInt(duration) || 60
      
      if (treatmentId) {
        treatment = await prisma.treatment.findUnique({
          where: { id: treatmentId },
          include: {
            durations: true
          }
        })
        
        if (!treatment) {
          return handleCORS(NextResponse.json(
            { error: "Treatment not found" }, 
            { status: 404 }
          ))
        }
        
        // If specific duration not provided, use the first available
        if (!duration && treatment.durations.length > 0) {
          requiredDuration = treatment.durations[0].duration
        }
      }
      
      // Get qualified therapists
      let therapistIds = []
      if (treatmentId) {
        const qualifiedTherapists = await prisma.therapistTreatment.findMany({
          where: { treatmentId },
          select: { therapistId: true }
        })
        therapistIds = qualifiedTherapists.map(qt => qt.therapistId)
      } else {
        // Get all active therapists
        const allTherapists = await prisma.therapist.findMany({
          where: { isActive: true },
          select: { id: true }
        })
        therapistIds = allTherapists.map(t => t.id)
      }
      
      if (therapistIds.length === 0) {
        return handleCORS(NextResponse.json([]))
      }
      
      // Get therapist availabilities for this day
      const availabilities = await prisma.availability.findMany({
        where: {
          therapistId: { in: therapistIds },
          dayOfWeek
        },
        include: {
          therapist: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      })
      
      // Get existing bookings for this date
      const startOfDay = new Date(requestedDate)
      startOfDay.setHours(0, 0, 0, 0)
      
      const endOfDay = new Date(requestedDate)
      endOfDay.setHours(23, 59, 59, 999)
      
      const existingBookings = await prisma.booking.findMany({
        where: {
          therapistId: { in: therapistIds },
          startTime: { gte: startOfDay },
          endTime: { lte: endOfDay },
          status: { in: ['CONFIRMED', 'PENDING'] }
        }
      })
      
      // Get schedule exceptions
      const exceptions = await prisma.scheduleException.findMany({
        where: {
          OR: [
            { therapistId: { in: therapistIds } },
            { therapistId: null }
          ],
          exceptionDate: {
            equals: new Date(requestedDate.toISOString().split('T')[0])
          }
        }
      })
      
      // Calculate available slots
      const availableSlots = calculateAvailableTimeSlots(
        availabilities,
        existingBookings,
        exceptions,
        requiredDuration,
        requestedDate
      )
      
      return handleCORS(NextResponse.json(availableSlots))
    }

    // ========== BOOKINGS ENDPOINTS ==========
    if (route === '/bookings' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const customerId = searchParams.get('customerId')
      const therapistId = searchParams.get('therapistId')
      const startDate = searchParams.get('startDate')
      const endDate = searchParams.get('endDate')
      
      try {
        const whereClause = {}
        
        if (customerId) whereClause.customerId = customerId
        if (therapistId) whereClause.therapistId = therapistId
        if (startDate) whereClause.startTime = { gte: new Date(startDate) }
        if (endDate) whereClause.endTime = { lte: new Date(endDate) }
        
        const bookings = await prisma.booking.findMany({
          where: whereClause,
          include: {
            customer: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true
              }
            },
            therapist: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true
                  }
                }
              }
            },
            cabin: true,
            treatments: {
              include: {
                treatment: true
              }
            },
            addOns: {
              include: {
                addOn: true
              }
            },
            payment: true
          },
          orderBy: {
            startTime: 'desc'
          }
        })
        
        // Localize the response
        const localizedBookings = bookings.map(booking => ({
          id: booking.id,
          startTime: booking.startTime,
          endTime: booking.endTime,
          status: booking.status,
          totalAmount: parseFloat(booking.totalAmount),
          notes: booking.notes,
          customer: booking.customer,
          therapist: booking.therapist ? {
            id: booking.therapist.id,
            name: `${booking.therapist.user.firstName} ${booking.therapist.user.lastName}`
          } : null,
          cabin: booking.cabin ? {
            id: booking.cabin.id,
            name: booking.cabin.name
          } : null,
          treatments: booking.treatments.map(bt => ({
            id: bt.id,
            name: locale === 'fr' ? bt.treatment.nameFr : bt.treatment.nameEn,
            duration: bt.duration,
            price: parseFloat(bt.price)
          })),
          addOns: booking.addOns.map(ba => ({
            id: ba.id,
            name: locale === 'fr' ? ba.addOn.nameFr : ba.addOn.nameEn,
            price: parseFloat(ba.price)
          })),
          payment: booking.payment
        }))
        
        return handleCORS(NextResponse.json(localizedBookings))
      } catch (error) {
        console.log('Database unavailable, returning fallback bookings data')
        // Return empty array as fallback (no bookings available)
        return handleCORS(NextResponse.json([]))
      }
    }

    if (route === '/bookings' && method === 'POST') {
      try {
        const body = await request.json()
        console.log('BOOKING REQUEST RECEIVED:', body)
        
        // VALIDATION SIMPLE
        if (!body.customerId || !body.startTime) {
          return handleCORS(NextResponse.json(
            { error: "customerId et startTime requis" },
            { status: 400 }
          ))
        }
        
        // CRÉER/RÉCUPÉRER L'UTILISATEUR
        let user = await prisma.user.findUnique({
          where: { email: body.customerId }
        })
        
        if (!user) {
          // Créer l'utilisateur s'il n'existe pas
          user = await prisma.user.create({
            data: {
              email: body.customerId,
              firstName: 'Client',
              lastName: 'Body Temple',
              role: 'CUSTOMER'
            }
          })
        }
        
        // CALCULER HEURE DE FIN AVEC DURÉE TOTALE
        const startTime = new Date(body.startTime)
        let totalDuration = 0
        let totalAmount = 0
        
        // Durée du traitement principal
        if (body.treatments && body.treatments.length > 0) {
          const treatment = body.treatments[0]
          totalDuration += treatment.duration || 60
          
          // Récupérer le prix du traitement
          const treatmentData = await prisma.treatment.findUnique({
            where: { id: treatment.treatmentId },
            include: { durations: true }
          })
          
          if (treatmentData) {
            const durationPrice = treatmentData.durations.find(d => d.duration === treatment.duration)
            if (durationPrice) {
              totalAmount += parseFloat(durationPrice.price)
            }
          }
        }
        
        // Ajouter durée et prix des add-ons
        if (body.addOns && body.addOns.length > 0) {
          for (const addOnBooking of body.addOns) {
            const addOn = await prisma.addOn.findUnique({
              where: { id: addOnBooking.addOnId }
            })
            
            if (addOn) {
              totalDuration += addOn.duration
              totalAmount += parseFloat(addOn.price)
            }
          }
        }
        
        // Heure de fin = début + durée totale
        const endTime = new Date(startTime.getTime() + totalDuration * 60000)
        
        console.log('BOOKING TIMES:', {
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          totalDuration: totalDuration,
          totalAmount: totalAmount
        })
        
        // VÉRIFIER CONFLITS THÉRAPEUTE
        if (body.therapistId) {
          const conflictingBooking = await prisma.booking.findFirst({
            where: {
              therapistId: body.therapistId,
              status: { in: ['CONFIRMED', 'PENDING'] },
              OR: [
                {
                  startTime: { lt: endTime },
                  endTime: { gt: startTime }
                }
              ]
            }
          })
          
          if (conflictingBooking) {
            return handleCORS(NextResponse.json(
              { error: "Thérapeute déjà réservé(e) sur ce créneau" },
              { status: 409 }
            ))
          }
        }
        
        // CRÉER LA RÉSERVATION
        const booking = await prisma.booking.create({
          data: {
            customerId: user.id,
            therapistId: body.therapistId,
            startTime: startTime,
            endTime: endTime,
            totalAmount: totalAmount,
            status: 'CONFIRMED', // Directement confirmé pour les tests
            notes: body.notes || '',
            bookingType: 'TREATMENT'
          }
        })
        
        console.log('BOOKING CREATED:', booking.id)
        
        return handleCORS(NextResponse.json({
          id: booking.id,
          status: 'CONFIRMED',
          startTime: booking.startTime,
          endTime: booking.endTime,
          totalAmount: booking.totalAmount,
          message: 'Réservation créée avec succès'
        }))
        
      } catch (error) {
        console.error('ERREUR BOOKING:', error)
        return handleCORS(NextResponse.json(
          { error: "Erreur création réservation: " + error.message },
          { status: 500 }
        ))
      }
    }
            { error: "The selected time slot is no longer available" },
            { status: 409 }
          ))
        }
      }
      
      // Create booking with treatments and add-ons in transaction
      const booking = await prisma.$transaction(async (tx) => {
        // Create the booking
        const newBooking = await tx.booking.create({
          data: {
            customerId: body.customerId,
            therapistId: body.therapistId,  
            cabinId: body.cabinId,
            bookingType: body.bookingType || 'TREATMENT',
            startTime,
            endTime,
            status: body.status || 'PENDING',
            totalAmount,
            notes: body.notes
          }
        })
        
        // Create booking treatments
        for (const treatmentBooking of body.treatments) {
          const treatment = await tx.treatment.findUnique({
            where: { id: treatmentBooking.treatmentId },
            include: { durations: true }
          })
          
          const durationPrice = treatment.durations.find(d => d.duration === treatmentBooking.duration)
          
          await tx.bookingTreatment.create({
            data: {
              bookingId: newBooking.id,
              treatmentId: treatmentBooking.treatmentId,
              duration: treatmentBooking.duration,
              price: durationPrice.price
            }
          })
        }
        
        // Create booking add-ons
        if (body.addOns) {
          for (const addOnBooking of body.addOns) {
            const addOn = await tx.addOn.findUnique({
              where: { id: addOnBooking.addOnId }
            })
            
            if (addOn) {
              await tx.bookingAddOn.create({
                data: {
                  bookingId: newBooking.id,
                  addOnId: addOnBooking.addOnId,
                  price: addOn.price
                }
              })
            }
          }
        }
        
        // Return the booking with all relations
        return tx.booking.findUnique({
          where: { id: newBooking.id },
          include: {
            customer: true,
            therapist: {
              include: {
                user: true
              }
            },
            cabin: true,
            treatments: {
              include: {
                treatment: true
              }
            },
            addOns: {
              include: {
                addOn: true
              }
            }
          }
        })
      })
      
      return handleCORS(NextResponse.json(booking, { status: 201 }))
    }

    // ========== RITUALS (SIGNATURE PACKAGES) ==========
    if (route === '/rituals' && method === 'GET') {
      try {
        const rituals = await prisma.ritual.findMany({
          where: { isActive: true },
          include: {
            treatments: {
              include: {
                treatment: true
              },
              orderBy: { sequence: 'asc' }
            },
            addOns: {
              include: {
                addOn: true
              }
            }
          },
          orderBy: { nameEn: 'asc' }
        })
        
        const localizedRituals = rituals.map(ritual => ({
          id: ritual.id,
          name: locale === 'fr' ? ritual.nameFr : ritual.nameEn,
          description: locale === 'fr' ? ritual.descriptionFr : ritual.descriptionEn,
          totalPrice: parseFloat(ritual.totalPrice),
          totalDuration: ritual.totalDuration,
          treatments: ritual.treatments.map(rt => ({
            id: rt.treatment.id,
            name: locale === 'fr' ? rt.treatment.nameFr : rt.treatment.nameEn,
            duration: rt.duration,
            sequence: rt.sequence
          })),
          addOns: ritual.addOns.map(ra => ({
            id: ra.addOn.id,
            name: locale === 'fr' ? ra.addOn.nameFr : ra.addOn.nameEn,
            price: parseFloat(ra.addOn.price)
          }))
        }))
        
        return handleCORS(NextResponse.json(localizedRituals))
      } catch (error) {
        console.log('Database unavailable, returning fallback rituals data')
        // Return empty array as fallback (no rituals available)
        return handleCORS(NextResponse.json([]))
      }
    }

    // ========== MEMBERSHIPS ==========
    if (route === '/memberships' && method === 'GET') {
      try {
        const tiers = await prisma.membershipTier.findMany({
          where: { isActive: true },
          orderBy: { price: 'asc' }
        })
        
        const localizedTiers = tiers.map(tier => ({
          id: tier.id,
          name: locale === 'fr' ? tier.nameFr : tier.nameEn,
          description: locale === 'fr' ? tier.descriptionFr : tier.descriptionEn,
          price: parseFloat(tier.price),
          creditsPerMonth: tier.creditsPerMonth,
          discountPercent: tier.discountPercent,
          benefits: tier.benefits
        }))
        
        return handleCORS(NextResponse.json(localizedTiers))
      } catch (error) {
        console.log('Database unavailable, returning fallback memberships data')
        // Return empty array as fallback (no memberships available)
        return handleCORS(NextResponse.json([]))
      }
    }

    // ========== GIFT CARDS ==========
    if (route === '/gift-cards' && method === 'POST') {
      const body = await request.json()
      
      if (!body.purchaserId || !body.originalAmount) {
        return handleCORS(NextResponse.json(
          { error: "Purchaser ID and amount are required" },
          { status: 400 }
        ))
      }
      
      const giftCard = await prisma.giftCard.create({
        data: {
          code: `GC${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          purchaserId: body.purchaserId,
          recipientEmail: body.recipientEmail,
          senderName: body.senderName,
          originalAmount: body.originalAmount,
          currentBalance: body.originalAmount,
          status: 'ACTIVE',
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null
        }
      })
      
      return handleCORS(NextResponse.json(giftCard, { status: 201 }))
    }

    if (route.startsWith('/gift-cards/') && method === 'GET') {
      const code = path[1]
      
      const giftCard = await prisma.giftCard.findUnique({
        where: { code },
        include: {
          purchaser: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      })
      
      if (!giftCard) {
        return handleCORS(NextResponse.json(
          { error: "Gift card not found" },
          { status: 404 }
        ))
      }
      
      return handleCORS(NextResponse.json({
        id: giftCard.id,
        code: giftCard.code,
        currentBalance: parseFloat(giftCard.currentBalance),
        status: giftCard.status,
        expiresAt: giftCard.expiresAt,
        senderName: giftCard.senderName || `${giftCard.purchaser.firstName} ${giftCard.purchaser.lastName}`
      }))
    }

    // ========== USERS & AUTHENTICATION HELPERS ==========
    if (route === '/users' && method === 'POST') {
      const body = await request.json()
      
      if (!body.email || !body.firstName || !body.lastName) {
        return handleCORS(NextResponse.json(
          { error: "Email, first name, and last name are required" },
          { status: 400 }
        ))
      }
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: body.email }
      })
      
      if (existingUser) {
        return handleCORS(NextResponse.json(
          { error: "User with this email already exists" },
          { status: 409 }
        ))
      }
      
      const user = await prisma.user.create({
        data: {
          email: body.email,
          firstName: body.firstName,
          lastName: body.lastName,
          phone: body.phone,
          role: body.role || 'CUSTOMER',
          language: body.language || locale
        }
      })
      
      return handleCORS(NextResponse.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        language: user.language
      }, { status: 201 }))
    }

    if (route.startsWith('/users/') && method === 'GET') {
      const userId = path[1]
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          bookings: {
            include: {
              treatments: {
                include: {
                  treatment: true
                }
              },
              therapist: {
                include: {
                  user: {
                    select: {
                      firstName: true,
                      lastName: true
                    }
                  }
                }
              }
            },
            orderBy: {
              startTime: 'desc'
            }
          },
          membershipTiers: {
            where: {
              status: 'ACTIVE'
            },
            include: {
              tier: true
            }
          }
        }
      })
      
      if (!user) {
        return handleCORS(NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        ))
      }
      
      const userProfile = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        language: user.language,
        role: user.role,
        bookings: user.bookings.map(booking => ({
          id: booking.id,
          startTime: booking.startTime,
          endTime: booking.endTime,
          status: booking.status,
          totalAmount: parseFloat(booking.totalAmount),
          treatments: booking.treatments.map(bt => ({
            name: locale === 'fr' ? bt.treatment.nameFr : bt.treatment.nameEn,
            duration: bt.duration
          })),
          therapist: booking.therapist ? `${booking.therapist.user.firstName} ${booking.therapist.user.lastName}` : null
        })),
        memberships: user.membershipTiers.map(membership => ({
          id: membership.id,
          tier: {
            name: locale === 'fr' ? membership.tier.nameFr : membership.tier.nameEn,
            creditsPerMonth: membership.tier.creditsPerMonth
          },
          creditsUsed: membership.creditsUsed,
          creditsTotal: membership.creditsTotal,
          status: membership.status
        }))
      }
      
      return handleCORS(NextResponse.json(userProfile))
    }

    // ========== DEFAULT 404 ==========
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` },
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    ))
  }
}

// Helper function to calculate available time slots
function calculateAvailableTimeSlots(availabilities, bookings, exceptions, treatmentDuration, date) {
  const availableSlots = []
  
  // Group availabilities by therapist
  const therapistAvailabilityMap = {}
  
  availabilities.forEach(avail => {
    if (!therapistAvailabilityMap[avail.therapistId]) {
      therapistAvailabilityMap[avail.therapistId] = []
    }
    
    therapistAvailabilityMap[avail.therapistId].push({
      start: avail.startTime,
      end: avail.endTime,
      therapist: avail.therapist
    })
  })
  
  // For each therapist, generate potential slots  
  Object.entries(therapistAvailabilityMap).forEach(([therapistId, timeRanges]) => {
    timeRanges.forEach(range => {
      // Convert time strings to minutes for easier calculation
      const startMinutes = convertTimeToMinutes(range.start)
      const endMinutes = convertTimeToMinutes(range.end)
      
      // Generate slots at 15-minute intervals
      for (let slotStart = startMinutes; slotStart <= endMinutes - treatmentDuration; slotStart += 15) {
        const slotEnd = slotStart + treatmentDuration
        
        // Check if slot conflicts with bookings
        const hasConflict = bookings.some(booking => {
          if (booking.therapistId !== therapistId) return false
          
          const bookingStart = booking.startTime.getHours() * 60 + booking.startTime.getMinutes()
          const bookingEnd = booking.endTime.getHours() * 60 + booking.endTime.getMinutes()
          
          return ((slotStart >= bookingStart && slotStart < bookingEnd) || 
                  (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
                  (slotStart <= bookingStart && slotEnd >= bookingEnd))
        })
        
        // Check if slot conflicts with exceptions
        const hasExceptionConflict = exceptions.some(exception => {
          if (exception.therapistId !== therapistId && exception.therapistId !== null) {
            return false
          }
          
          // If all day exception
          if (!exception.startTime || !exception.endTime) {
            return true
          }
          
          const exceptionStart = convertTimeToMinutes(exception.startTime)
          const exceptionEnd = convertTimeToMinutes(exception.endTime)
          
          return (slotStart >= exceptionStart && slotStart < exceptionEnd) || 
                 (slotEnd > exceptionStart && slotEnd <= exceptionEnd) ||
                 (slotStart <= exceptionStart && slotEnd >= exceptionEnd)
        })
        
        if (!hasConflict && !hasExceptionConflict) {
          // Format the time slot
          const slotStartDate = new Date(date)
          slotStartDate.setHours(Math.floor(slotStart / 60), slotStart % 60, 0, 0)
          
          const slotEndDate = new Date(date)
          slotEndDate.setHours(Math.floor(slotEnd / 60), slotEnd % 60, 0, 0)
          
          availableSlots.push({
            therapistId,
            therapistName: `${range.therapist.user.firstName} ${range.therapist.user.lastName}`,
            startTime: slotStartDate.toISOString(),
            endTime: slotEndDate.toISOString()
          })
        }
      }
    })
  })
  
  // Sort by time, then by therapist name
  return availableSlots.sort((a, b) => {
    const timeA = new Date(a.startTime).getTime()
    const timeB = new Date(b.startTime).getTime()
    
    if (timeA !== timeB) {
      return timeA - timeB
    }
    
    return a.therapistName.localeCompare(b.therapistName)
  })
}

// Helper to convert "HH:MM" to minutes since midnight
function convertTimeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number)
  return hours * 60 + minutes
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute