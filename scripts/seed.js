import { prisma } from '../lib/prisma.js'
import bcryptjs from 'bcryptjs'

async function seedDatabase() {
  console.log('🌱 Starting database seeding...')

  try {
    // Clean up existing data (be careful in production)
    console.log('🧹 Cleaning existing data...')
    await prisma.paymentTransaction.deleteMany()
    await prisma.cabinBooking.deleteMany()
    await prisma.booking.deleteMany()
    await prisma.giftCardUsage.deleteMany()
    await prisma.giftCard.deleteMany()
    await prisma.membership.deleteMany()
    await prisma.membershipTier.deleteMany()
    await prisma.referral.deleteMany()
    await prisma.loyaltyPoint.deleteMany()
    await prisma.notification.deleteMany()
    await prisma.blogPost.deleteMany()
    await prisma.systemSetting.deleteMany()
    await prisma.treatmentDuration.deleteMany()
    await prisma.treatment.deleteMany()
    await prisma.signatureRitual.deleteMany()
    await prisma.treatmentCategory.deleteMany()
    await prisma.therapistAvailability.deleteMany()
    await prisma.therapist.deleteMany()
    await prisma.cabinAvailability.deleteMany()
    await prisma.cabin.deleteMany()
    await prisma.professionalProfile.deleteMany()
    await prisma.user.deleteMany()

    // 1. Create Treatment Categories
    console.log('📝 Creating treatment categories...')
    const bodyCategory = await prisma.treatmentCategory.create({
      data: {
        name: 'Body Treatments',
        nameEn: 'Body Treatments',
        nameFr: 'Soins du Corps',
        icon: '💆‍♀️',
        order: 1
      }
    })

    const faceCategory = await prisma.treatmentCategory.create({
      data: {
        name: 'Facial Treatments',
        nameEn: 'Facial Treatments', 
        nameFr: 'Soins du Visage',
        icon: '✨',
        order: 2
      }
    })

    const coupleCategory = await prisma.treatmentCategory.create({
      data: {
        name: 'Couples Treatments',
        nameEn: 'Couples Treatments',
        nameFr: 'Soins en Couple',
        icon: '💕',
        order: 3
      }
    })

    // 2. Create Treatments with Durations
    console.log('💆 Creating treatments...')
    const persianRose = await prisma.treatment.create({
      data: {
        name: 'Persian Rose Ritual',
        nameEn: 'Persian Rose Ritual',
        nameFr: 'Rituel de Rose Persane',
        description: 'A transformative journey with rose oil and healing stones',
        descriptionEn: 'A transformative journey with rose oil and healing stones',
        descriptionFr: 'Un voyage transformateur avec huile de rose et pierres de guérison',
        categoryId: bodyCategory.id,
        tags: ['luxury', 'persian', 'aromatherapy'],
        isSignature: true,
        order: 1,
        durations: {
          create: [
            { duration: 90, price: 180.00 },
            { duration: 120, price: 220.00 }
          ]
        }
      }
    })

    const deepTissue = await prisma.treatment.create({
      data: {
        name: 'Deep Tissue Therapy',
        nameEn: 'Deep Tissue Therapy',
        nameFr: 'Thérapie des Tissus Profonds',
        description: 'Professional therapeutic massage for muscle recovery',
        descriptionEn: 'Professional therapeutic massage for muscle recovery',
        descriptionFr: 'Massage thérapeutique professionnel pour la récupération musculaire',
        categoryId: bodyCategory.id,
        tags: ['therapeutic', 'deep-tissue', 'recovery'],
        order: 2,
        durations: {
          create: [
            { duration: 60, price: 120.00 },
            { duration: 90, price: 160.00 }
          ]
        }
      }
    })

    const couplesSanctuary = await prisma.treatment.create({
      data: {
        name: 'Couples Sanctuary',
        nameEn: 'Couples Sanctuary',
        nameFr: 'Sanctuaire des Couples',
        description: 'Intimate couples experience in our private suite',
        descriptionEn: 'Intimate couples experience in our private suite',
        descriptionFr: 'Expérience intime en couple dans notre suite privée',
        categoryId: coupleCategory.id,
        tags: ['couples', 'romance', 'luxury'],
        order: 1,
        durations: {
          create: [
            { duration: 120, price: 320.00 }
          ]
        }
      }
    })

    const facialRadiance = await prisma.treatment.create({
      data: {
        name: 'Radiance Facial',
        nameEn: 'Radiance Facial',
        nameFr: 'Soin Visage Éclat',
        description: 'Revitalizing facial treatment for glowing skin',
        descriptionEn: 'Revitalizing facial treatment for glowing skin',
        descriptionFr: 'Soin du visage revitalisant pour une peau éclatante',
        categoryId: faceCategory.id,
        tags: ['facial', 'anti-aging', 'hydrating'],
        order: 1,
        durations: {
          create: [
            { duration: 60, price: 150.00 },
            { duration: 90, price: 190.00 }
          ]
        }
      }
    })

    // 3. Create Signature Ritual
    console.log('✨ Creating signature rituals...')
    const ultimateRelaxation = await prisma.signatureRitual.create({
      data: {
        name: 'Ultimate Persian Journey',
        nameEn: 'Ultimate Persian Journey',
        nameFr: 'Voyage Persan Ultime',
        description: 'Complete wellness journey combining massage, facial, and tea ceremony',
        descriptionEn: 'Complete wellness journey combining massage, facial, and tea ceremony',
        descriptionFr: 'Voyage de bien-être complet combinant massage, soin du visage et cérémonie du thé',
        totalPrice: 350.00,
        duration: 180,
        treatments: {
          connect: [
            { id: persianRose.id },
            { id: facialRadiance.id }
          ]
        }
      }
    })

    // 4. Create Cabins
    console.log('🏠 Creating cabins...')
    const cabin1 = await prisma.cabin.create({
      data: {
        name: 'Serenity Suite',
        nameEn: 'Serenity Suite',
        nameFr: 'Suite Sérénité',
        capacity: 1,
        amenities: ['Private bathroom', 'Sound system', 'Essential oil diffuser', 'Heated bed'],
        availability: {
          create: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }, // Monday
            { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' }, // Tuesday
            { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' }, // Wednesday
            { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' }, // Thursday
            { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' }, // Friday
            { dayOfWeek: 6, startTime: '10:00', endTime: '17:00' }  // Saturday
          ]
        }
      }
    })

    const cabin2 = await prisma.cabin.create({
      data: {
        name: 'Harmony Chamber',
        nameEn: 'Harmony Chamber',
        nameFr: 'Chambre Harmonie',
        capacity: 1,
        amenities: ['Private bathroom', 'Sound system', 'Essential oil diffuser', 'Heated bed'],
        availability: {
          create: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' },
            { dayOfWeek: 6, startTime: '10:00', endTime: '17:00' }
          ]
        }
      }
    })

    const couplesCabin = await prisma.cabin.create({
      data: {
        name: 'Love Sanctuary',
        nameEn: 'Love Sanctuary',
        nameFr: 'Sanctuaire d\'Amour',
        capacity: 2,
        amenities: ['Two massage beds', 'Private bathroom', 'Champagne service', 'Fireplace', 'Sound system'],
        availability: {
          create: [
            { dayOfWeek: 1, startTime: '10:00', endTime: '17:00' },
            { dayOfWeek: 2, startTime: '10:00', endTime: '17:00' },
            { dayOfWeek: 3, startTime: '10:00', endTime: '17:00' },
            { dayOfWeek: 4, startTime: '10:00', endTime: '17:00' },
            { dayOfWeek: 5, startTime: '10:00', endTime: '17:00' },
            { dayOfWeek: 6, startTime: '10:00', endTime: '16:00' },
            { dayOfWeek: 0, startTime: '11:00', endTime: '15:00' }  // Sunday
          ]
        }
      }
    })

    // 5. Create Therapists
    console.log('👩‍⚕️ Creating therapists...')
    const therapist1 = await prisma.therapist.create({
      data: {
        firstName: 'Sarah',
        lastName: 'Dubois',
        email: 'sarah.dubois@bodytemple.ch',
        phone: '+41 79 123 4567',
        specializations: ['Deep tissue', 'Swedish massage', 'Aromatherapy'],
        bio: 'Experienced therapist specializing in Persian-inspired treatments',
        bioEn: 'Experienced therapist specializing in Persian-inspired treatments',
        bioFr: 'Thérapeute expérimentée spécialisée dans les soins d\'inspiration persane',
        availability: {
          create: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' }
          ]
        }
      }
    })

    const therapist2 = await prisma.therapist.create({
      data: {
        firstName: 'Marie',
        lastName: 'Laurent',
        email: 'marie.laurent@bodytemple.ch',
        phone: '+41 79 234 5678',
        specializations: ['Hot stone', 'Couples therapy', 'Facial treatments'],
        bio: 'Certified wellness therapist with 10 years of experience',
        bioEn: 'Certified wellness therapist with 10 years of experience',
        bioFr: 'Thérapeute de bien-être certifiée avec 10 ans d\'expérience',
        availability: {
          create: [
            { dayOfWeek: 2, startTime: '10:00', endTime: '18:00' },
            { dayOfWeek: 3, startTime: '10:00', endTime: '18:00' },
            { dayOfWeek: 4, startTime: '10:00', endTime: '18:00' },
            { dayOfWeek: 5, startTime: '10:00', endTime: '18:00' },
            { dayOfWeek: 6, startTime: '10:00', endTime: '16:00' }
          ]
        }
      }
    })

    // 6. Create Membership Tiers
    console.log('🎫 Creating membership tiers...')
    const silverTier = await prisma.membershipTier.create({
      data: {
        name: 'Silver Serenity',
        nameEn: 'Silver Serenity',
        nameFr: 'Sérénité Argent',
        description: 'Perfect for regular wellness enthusiasts',
        descriptionEn: 'Perfect for regular wellness enthusiasts',
        descriptionFr: 'Parfait pour les amateurs de bien-être réguliers',
        price: 450.00,
        sessions: 5,
        validityDays: 365,
        benefits: [
          '5 massage sessions',
          'Priority booking',
          '15% product discount',
          'Complimentary tea ceremony'
        ],
        order: 1
      }
    })

    const goldTier = await prisma.membershipTier.create({
      data: {
        name: 'Gold Harmony',
        nameEn: 'Gold Harmony',
        nameFr: 'Harmonie Or',
        description: 'Enhanced wellness experience with exclusive perks',
        descriptionEn: 'Enhanced wellness experience with exclusive perks',
        descriptionFr: 'Expérience de bien-être améliorée avec des avantages exclusifs',
        price: 800.00,
        sessions: 10,
        validityDays: 365,
        benefits: [
          '10 massage sessions',
          'Free add-ons',
          'VIP lounge access',
          '25% product discount',
          'Monthly complimentary facial'
        ],
        order: 2
      }
    })

    const platinumTier = await prisma.membershipTier.create({
      data: {
        name: 'Platinum Bliss',
        nameEn: 'Platinum Bliss',
        nameFr: 'Bonheur Platine',
        description: 'Ultimate luxury wellness membership',
        descriptionEn: 'Ultimate luxury wellness membership',
        descriptionFr: 'Abonnement de bien-être de luxe ultime',
        price: 1050.00,
        sessions: 15,
        validityDays: 365,
        benefits: [
          '15 massage sessions',
          'Monthly free facial',
          'Concierge service',
          '35% product discount',
          'Exclusive events access',
          'Personal wellness consultant'
        ],
        order: 3
      }
    })

    // 7. Create Users (Admin, Clients, Professionals)
    console.log('👥 Creating users...')
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@bodytemple.ch',
        firstName: 'Admin',
        lastName: 'User',
        phone: '+41 22 123 4567',
        role: 'ADMIN',
        emailVerified: true,
        status: 'ACTIVE'
      }
    })

    const clientUser1 = await prisma.user.create({
      data: {
        email: 'client1@example.com',
        firstName: 'Emma',
        lastName: 'Martin',
        phone: '+41 79 345 6789',
        role: 'CLIENT',
        status: 'ACTIVE',
        dateOfBirth: new Date('1990-05-15')
      }
    })

    const clientUser2 = await prisma.user.create({
      data: {
        email: 'client2@example.com',
        firstName: 'Pierre',
        lastName: 'Leblanc',
        phone: '+41 79 456 7890',
        role: 'CLIENT',
        status: 'ACTIVE',
        language: 'fr',
        dateOfBirth: new Date('1985-12-20')
      }
    })

    const professionalUser = await prisma.user.create({
      data: {
        email: 'professional@example.com',
        firstName: 'Dr. Anna',
        lastName: 'Wellness',
        phone: '+41 79 567 8901',
        role: 'PROFESSIONAL',
        status: 'ACTIVE'
      }
    })

    // 8. Create Professional Profile
    console.log('💼 Creating professional profile...')
    const professionalProfile = await prisma.professionalProfile.create({
      data: {
        userId: professionalUser.id,
        businessName: 'Wellness by Anna',
        description: 'Certified holistic therapist specializing in stress relief and wellness coaching',
        specializations: ['Stress relief', 'Wellness coaching', 'Holistic therapy'],
        certifications: ['Certified Massage Therapist', 'Wellness Coach Certification', 'Aromatherapy Specialist'],
        hourlyRate: 30.00,
        monthlyRate: 450.00,
        isApproved: true,
        profileVisible: true
      }
    })

    // 9. Create Sample Memberships
    console.log('🎟️ Creating sample memberships...')
    const membership1 = await prisma.membership.create({
      data: {
        userId: clientUser1.id,
        tierId: goldTier.id,
        sessionsRemaining: 8,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        qrCode: `MEMBER_${clientUser1.id}_${Date.now()}`
      }
    })

    // 10. Create Sample Bookings
    console.log('📅 Creating sample bookings...')
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const booking1 = await prisma.booking.create({
      data: {
        userId: clientUser1.id,
        treatmentId: persianRose.id,
        therapistId: therapist1.id,
        cabinId: cabin1.id,
        bookingDate: tomorrow,
        startTime: '14:00',
        duration: 90,
        endTime: '15:30',
        basePrice: 180.00,
        addOnsPrice: 0,
        totalPrice: 180.00,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        notes: 'First time client, focus on relaxation'
      }
    })

    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)
    
    const booking2 = await prisma.booking.create({
      data: {
        userId: clientUser2.id,
        treatmentId: couplesSanctuary.id,
        therapistId: therapist2.id,
        cabinId: couplesCabin.id,
        bookingDate: nextWeek,
        startTime: '16:00',
        duration: 120,
        endTime: '18:00',
        basePrice: 320.00,
        addOnsPrice: 50.00,
        totalPrice: 370.00,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        addOns: [
          { name: 'Champagne service', price: 50.00 }
        ]
      }
    })

    // 11. Create Gift Cards
    console.log('🎁 Creating gift cards...')
    const giftCard1 = await prisma.giftCard.create({
      data: {
        code: 'GIFT2024001',
        qrCode: 'QR_GIFT2024001',
        purchasedBy: clientUser1.id,
        amount: 200.00,
        balance: 200.00,
        recipientEmail: 'friend@example.com',
        recipientName: 'Best Friend',
        message: 'Happy Birthday! Enjoy a relaxing spa day.',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
    })

    // 12. Create Loyalty Points
    console.log('⭐ Creating loyalty points...')
    await prisma.loyaltyPoint.create({
      data: {
        userId: clientUser1.id,
        points: 180,
        reason: 'Booking completed',
        bookingId: booking1.id
      }
    })

    await prisma.loyaltyPoint.create({
      data: {
        userId: clientUser1.id,
        points: 50,
        reason: 'Referral bonus'
      }
    })

    // 13. Create System Settings
    console.log('⚙️ Creating system settings...')
    await prisma.systemSetting.createMany({
      data: [
        {
          key: 'spa_hours',
          value: {
            monday: { open: '09:00', close: '18:00' },
            tuesday: { open: '09:00', close: '18:00' },
            wednesday: { open: '09:00', close: '18:00' },
            thursday: { open: '09:00', close: '18:00' },
            friday: { open: '09:00', close: '18:00' },
            saturday: { open: '10:00', close: '17:00' },
            sunday: { closed: true }
          }
        },
        {
          key: 'booking_settings',
          value: {
            advance_booking_days: 60,
            cancellation_hours: 24,
            no_show_fee: 50.00,
            deposit_percentage: 20
          }
        },
        {
          key: 'professional_rates',
          value: {
            default_hourly_rate: 30.00,
            default_monthly_rate: 450.00,
            commission_percentage: 15
          }
        },
        {
          key: 'temple_journal_enabled',
          value: false
        }
      ]
    })

    console.log('✅ Database seeding completed successfully!')
    console.log(`
📊 Summary:
- Treatment Categories: 3
- Treatments: 4 
- Signature Rituals: 1
- Cabins: 3
- Therapists: 2
- Membership Tiers: 3
- Users: 4 (1 Admin, 2 Clients, 1 Professional)
- Bookings: 2
- Gift Cards: 1
- System Settings: 4

🎯 Test Accounts:
- Admin: admin@bodytemple.ch
- Client 1: client1@example.com (Emma Martin) - Has Gold membership
- Client 2: client2@example.com (Pierre Leblanc) - French language preference
- Professional: professional@example.com (Dr. Anna Wellness) - Approved profile

🚀 Your Body Temple spa is ready for business!
    `)

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run the seeder
if (process.argv.includes('--run')) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}

export default seedDatabase