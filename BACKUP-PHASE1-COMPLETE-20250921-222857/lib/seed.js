import prisma from './prisma.js'

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...')

    // Clear existing data
    await prisma.bookingTreatment.deleteMany({})
    await prisma.bookingAddOn.deleteMany({})
    await prisma.booking.deleteMany({})
    await prisma.treatmentDuration.deleteMany({})
    await prisma.treatment.deleteMany({})
    await prisma.therapist.deleteMany({})
    await prisma.user.deleteMany({})
    await prisma.cabin.deleteMany({})
    await prisma.membershipTier.deleteMany({})
    await prisma.ritual.deleteMany({})
    await prisma.addOn.deleteMany({})

    console.log('🗑️  Cleared existing data')

    // Create sample users
    const user1 = await prisma.user.create({
      data: {
        email: 'therapist1@bodytemple.com',
        firstName: 'Sarah',
        lastName: 'Martinez',
        role: 'THERAPIST',
        language: 'fr'
      }
    })

    const user2 = await prisma.user.create({
      data: {
        email: 'therapist2@bodytemple.com',
        firstName: 'Emma',
        lastName: 'Dubois',
        role: 'THERAPIST', 
        language: 'fr'
      }
    })

    console.log('👥 Created sample users')

    // Create therapists
    const therapist1 = await prisma.therapist.create({
      data: {
        userId: user1.id,
        bioFr: 'Thérapeute expérimentée spécialisée en massages relaxants',
        bioEn: 'Experienced therapist specialized in relaxing massages',
        specialties: ['massage', 'relaxation'],
        isActive: true
      }
    })

    const therapist2 = await prisma.therapist.create({
      data: {
        userId: user2.id,
        bioFr: 'Experte en soins du visage et aromathérapie',
        bioEn: 'Expert in facial treatments and aromatherapy',
        specialties: ['facial', 'aromatherapy'],
        isActive: true
      }
    })

    console.log('💆‍♀️ Created therapists')

    // Create cabins
    const cabin1 = await prisma.cabin.create({
      data: {
        name: 'Cabine Sérénité',
        descriptionFr: 'Cabine spacieuse avec vue sur jardin',
        descriptionEn: 'Spacious cabin with garden view',
        capacity: 1,
        amenities: ['music', 'aromatherapy', 'shower'],
        isActive: true,
        hourlyRate: 30.00
      }
    })

    const cabin2 = await prisma.cabin.create({
      data: {
        name: 'Cabine Duo',
        descriptionFr: 'Cabine pour les massages en couple',
        descriptionEn: 'Cabin for couples massages',
        capacity: 2,
        amenities: ['music', 'aromatherapy', 'private_sauna'],
        isActive: true,
        hourlyRate: 50.00
      }
    })

    console.log('🏠 Created cabins')

    // Create treatments with durations
    const treatment1 = await prisma.treatment.create({
      data: {
        nameEn: 'Relaxation Massage',
        nameFr: 'Massage de Relaxation',
        descriptionEn: 'Full body relaxing massage with essential oils',
        descriptionFr: 'Massage complet du corps apaisant pour une relaxation ultime',
        category: 'massage',
        tags: ['body', 'relaxation'],
        isActive: true,
        durations: {
          create: [
            { duration: 60, price: 120.00 },
            { duration: 90, price: 180.00 }
          ]
        }
      }
    })

    const treatment2 = await prisma.treatment.create({
      data: {
        nameEn: 'Couples Massage',
        nameFr: 'Massage en Duo',
        descriptionEn: 'Relaxing massage experience to share',
        descriptionFr: 'Expérience de massage relaxante à partager',
        category: 'massage',
        tags: ['body', 'couples', 'relaxation'],
        isActive: true,
        durations: {
          create: [
            { duration: 60, price: 220.00 },
            { duration: 90, price: 320.00 }
          ]
        }
      }
    })

    const treatment3 = await prisma.treatment.create({
      data: {
        nameEn: 'Premium Facial',
        nameFr: 'Soin du Visage Premium',
        descriptionEn: 'Luxury facial treatment with premium ingredients',
        descriptionFr: 'Soin du visage luxueux avec des ingrédients premium',
        category: 'facial',
        tags: ['face', 'luxury'],
        isActive: true,
        durations: {
          create: [
            { duration: 75, price: 150.00 }
          ]
        }
      }
    })

    const treatment4 = await prisma.treatment.create({
      data: {
        nameEn: 'Express Massage',
        nameFr: 'Massage Express',
        descriptionEn: 'Quick targeted relaxation massage',
        descriptionFr: 'Massage de relaxation rapide et ciblé',
        category: 'express',
        tags: ['body', 'quick'],
        isActive: true,
        durations: {
          create: [
            { duration: 30, price: 70.00 }
          ]
        }
      }
    })

    console.log('💆 Created treatments')

    // Create add-ons
    const addon1 = await prisma.addOn.create({
      data: {
        nameEn: 'Private Sauna (30min)',
        nameFr: 'Sauna Privé (30min)',
        descriptionEn: 'Private sauna session',
        descriptionFr: 'Séance de sauna privé',
        price: 25.00,
        duration: 30,
        isActive: true
      }
    })

    const addon2 = await prisma.addOn.create({
      data: {
        nameEn: 'Complementary Treatments',
        nameFr: 'Soins Complémentaires',
        descriptionEn: 'Additional wellness treatments',
        descriptionFr: 'Soins de bien-être supplémentaires',
        price: 15.00,
        duration: 15,
        isActive: true
      }
    })

    const addon3 = await prisma.addOn.create({
      data: {
        nameEn: 'Premium Aromatherapy',
        nameFr: 'Aromathérapie Premium',
        descriptionEn: 'Premium essential oils therapy',
        descriptionFr: 'Thérapie aux huiles essentielles premium',
        price: 10.00,
        duration: 0,
        isActive: true
      }
    })

    console.log('🌿 Created add-ons')

    // Create rituals
    const ritual1 = await prisma.ritual.create({
      data: {
        nameEn: 'Royal Ritual',
        nameFr: 'Rituel Royal',
        descriptionEn: 'Private sauna + 90min Massage + Complementary treatments',
        descriptionFr: 'Sauna privé + Massage 90min + Soins complémentaires',
        totalPrice: 280.00,
        totalDuration: 150,
        isActive: true
      }
    })

    const ritual2 = await prisma.ritual.create({
      data: {
        nameEn: 'Relaxation Ritual',
        nameFr: 'Rituel Détente',
        descriptionEn: 'Complete treatment adapted to your needs',
        descriptionFr: 'Soin complet adapté à vos besoins',
        totalPrice: 220.00,
        totalDuration: 120,
        isActive: true
      }
    })

    console.log('✨ Created rituals')

    // Create membership tiers
    const goldTier = await prisma.membershipTier.create({
      data: {
        nameEn: 'Gold Membership',
        nameFr: 'Adhésion Gold',
        descriptionEn: '10 treatment sessions',
        descriptionFr: '10 séances de soins',
        price: 1000.00,
        creditsPerMonth: 10,
        discountPercent: 10,
        benefits: ['10% discount', 'Booking priority', 'Privileged access'],
        isActive: true
      }
    })

    const platinumTier = await prisma.membershipTier.create({
      data: {
        nameEn: 'Platinum Membership',
        nameFr: 'Adhésion Platinum',
        descriptionEn: 'VIP unlimited membership',
        descriptionFr: 'Adhésion VIP unlimited',
        price: 2500.00,
        creditsPerMonth: 999,
        discountPercent: 20,
        benefits: ['Unlimited treatments', '20% discount', 'Private sauna access', 'Exclusive services'],
        isActive: true
      }
    })

    console.log('💎 Created membership tiers')

    // Create therapist availabilities
    const daysOfWeek = [1, 2, 3, 4, 5, 6] // Monday to Saturday
    
    for (const day of daysOfWeek) {
      // Sarah Martinez availability
      await prisma.availability.create({
        data: {
          therapistId: therapist1.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00'
        }
      })

      // Emma Dubois availability  
      await prisma.availability.create({
        data: {
          therapistId: therapist2.id,
          dayOfWeek: day,
          startTime: '10:00',
          endTime: '19:00'
        }
      })
    }

    console.log('📅 Created therapist availabilities')

    console.log('✅ Database seeded successfully!')
    
    return {
      treatments: [treatment1, treatment2, treatment3, treatment4],
      therapists: [therapist1, therapist2],
      cabins: [cabin1, cabin2],
      addOns: [addon1, addon2, addon3],
      rituals: [ritual1, ritual2],
      membershipTiers: [goldTier, platinumTier]
    }

  } catch (error) {
    console.error('❌ Seeding error:', error)
    throw error
  }
}

export default seedDatabase