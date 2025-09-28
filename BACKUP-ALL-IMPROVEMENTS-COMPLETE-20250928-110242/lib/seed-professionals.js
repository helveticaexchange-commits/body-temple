// Body Temple - Professional Module Seeding Script
// Populates the database with initial rooms, pro packs, and sample professionals

import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGO_URL)

async function seedProfessionalModule() {
  try {
    await client.connect()
    const db = client.db(process.env.DB_NAME)
    
    console.log('🏗️ Starting Professional Module seeding...')
    
    // === ROOMS COLLECTION ===
    const roomsCollection = db.collection('rooms')
    await roomsCollection.deleteMany({})
    
    const rooms = [
      {
        id: 'room-emerald-1',
        name: 'Emerald Room 1',
        capacity: 1,
        features: ['Massage Table', 'Aromatherapy', 'Sound System', 'Adjustable Lighting'],
        description: 'Premium single therapy room with luxury amenities',
        hourlyRateCHF: 40,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'room-emerald-2',
        name: 'Emerald Room 2',
        capacity: 1,
        features: ['Massage Table', 'Hot Stone Setup', 'Essential Oils', 'Bluetooth Audio'],
        description: 'Specialized room for therapeutic treatments',
        hourlyRateCHF: 40,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'room-gold-duo',
        name: 'Gold Duo Suite',
        capacity: 2,
        features: ['2 Massage Tables', 'Couples Setup', 'Luxury Amenities', 'Private Bathroom'],
        description: 'Exclusive suite for couples treatments and duo sessions',
        hourlyRateCHF: 60,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'room-therapy-1',
        name: 'Therapy Room 1',
        capacity: 1,
        features: ['Physiotherapy Bed', 'Exercise Equipment', 'Medical Setup'],
        description: 'Specialized room for physiotherapy and medical treatments',
        hourlyRateCHF: 45,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'room-wellness',
        name: 'Wellness Studio',
        capacity: 2,
        features: ['Yoga Mats', 'Meditation Setup', 'Sound Bath Equipment', 'Natural Light'],
        description: 'Multi-purpose wellness room for group sessions',
        hourlyRateCHF: 35,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    await roomsCollection.insertMany(rooms)
    console.log(`✅ Created ${rooms.length} rooms`)
    
    // === PRO PACKS COLLECTION ===
    const proPacksCollection = db.collection('proPacks')
    await proPacksCollection.deleteMany({})
    
    const proPacks = [
      {
        id: 'propack-starter-10',
        title: '10 Hours Starter Pack',
        description: 'Perfect for new professionals getting started',
        type: 'HOUR_PACK',
        hoursIncluded: 10,
        hoursPerPeriod: 0,
        validityDays: 90,
        priceCHF: 380,
        discountLabel: 'CHF 20 savings',
        autoRenew: false,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'propack-professional-25',
        title: '25 Hours Professional Pack',
        description: 'Ideal for established professionals with regular bookings',
        type: 'HOUR_PACK',
        hoursIncluded: 25,
        hoursPerPeriod: 0,
        validityDays: 120,
        priceCHF: 900,
        discountLabel: 'CHF 100 savings',
        autoRenew: false,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'propack-premium-50',
        title: '50 Hours Premium Pack',
        description: 'Best value for busy professionals',
        type: 'HOUR_PACK',
        hoursIncluded: 50,
        hoursPerPeriod: 0,
        validityDays: 180,
        priceCHF: 1700,
        discountLabel: 'CHF 300 savings',
        autoRenew: false,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'propack-monthly-20',
        title: 'Monthly 20 Hours',
        description: '20 hours per month with automatic renewal',
        type: 'MONTHLY',
        hoursIncluded: 0,
        hoursPerPeriod: 20,
        validityDays: 30,
        priceCHF: 720,
        discountLabel: 'CHF 80 monthly savings',
        autoRenew: true,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'propack-monthly-40',
        title: 'Monthly 40 Hours',
        description: '40 hours per month for high-volume professionals',
        type: 'MONTHLY',
        hoursIncluded: 0,
        hoursPerPeriod: 40,
        validityDays: 30,
        priceCHF: 1360,
        discountLabel: 'CHF 240 monthly savings',
        autoRenew: true,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'propack-annual-premium',
        title: 'Annual Premium 300 Hours',
        description: 'Full year access with maximum savings',
        type: 'ANNUAL',
        hoursIncluded: 0,
        hoursPerPeriod: 300,
        validityDays: 365,
        priceCHF: 9000,
        discountLabel: 'CHF 3000 annual savings',
        autoRenew: true,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    await proPacksCollection.insertMany(proPacks)
    console.log(`✅ Created ${proPacks.length} pro packs`)
    
    // === SAMPLE PROFESSIONALS ===
    const professionalsCollection = db.collection('professionals')
    await professionalsCollection.deleteMany({})
    
    // Get existing services for expertise assignment
    const treatmentsCollection = db.collection('treatments')
    const treatments = await treatmentsCollection.find({ isActive: { $ne: false } }).toArray()
    
    const massageServices = treatments.filter(t => t.category === 'classique').map(t => t.id)
    const therapeuticServices = treatments.filter(t => t.category === 'therapeutique').map(t => t.id)
    const beautyServices = treatments.filter(t => t.category === 'beaute').map(t => t.id)
    const ritualServices = treatments.filter(t => t.category === 'ritual').map(t => t.id)
    
    const sampleProfessionals = [
      {
        id: 'pro-marie-dubois',
        proCode: 'BODY-MD78AB12',
        status: 'active',
        visibilityPublic: true,
        nameFirst: 'Marie',
        nameLast: 'Dubois',
        photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face',
        bio: 'Massothérapeute diplômée avec 8 ans d\'expérience en techniques de relaxation et thérapeutiques.',
        expertiseServiceIds: [...massageServices, ...therapeuticServices.slice(0, 2)],
        allowedServiceIds: [...massageServices, ...therapeuticServices.slice(0, 2)],
        weeklySchedule: {
          monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          wednesday: { isOpen: true, openTime: '10:00', closeTime: '18:00' },
          thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          friday: { isOpen: true, openTime: '09:00', closeTime: '16:00' },
          saturday: { isOpen: true, openTime: '10:00', closeTime: '15:00' },
          sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
        },
        exceptions: [],
        hourlyRateCHF: 42,
        ledgerBalanceHours: 0,
        strikes: 0,
        notesInternal: 'Excellent professional, very reliable',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pro-luc-martin',
        proCode: 'BODY-LM34CD56',
        status: 'active',
        visibilityPublic: true,
        nameFirst: 'Luc',
        nameLast: 'Martin',
        photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face',
        bio: 'Physiothérapeute spécialisé en thérapies manuelles et récupération sportive.',
        expertiseServiceIds: [...therapeuticServices],
        allowedServiceIds: [...therapeuticServices],
        weeklySchedule: {
          monday: { isOpen: true, openTime: '08:00', closeTime: '16:00' },
          tuesday: { isOpen: true, openTime: '08:00', closeTime: '16:00' },
          wednesday: { isOpen: true, openTime: '08:00', closeTime: '16:00' },
          thursday: { isOpen: true, openTime: '08:00', closeTime: '16:00' },
          friday: { isOpen: true, openTime: '08:00', closeTime: '14:00' },
          saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
          sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
        },
        exceptions: [],
        hourlyRateCHF: 45,
        ledgerBalanceHours: 0,
        strikes: 0,
        notesInternal: 'Specialized in sports therapy',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pro-sarah-chen',
        proCode: 'BODY-SC90EF78',
        status: 'active',
        visibilityPublic: false,
        nameFirst: 'Sarah',
        nameLast: 'Chen',
        photoUrl: 'https://images.unsplash.com/photo-1594824204353-58b9a739c78d?w=400&h=400&fit=crop&crop=face',
        bio: 'Esthéticienne et spécialiste en soins du visage avec certification internationale.',
        expertiseServiceIds: [...beautyServices],
        allowedServiceIds: [...beautyServices],
        weeklySchedule: {
          monday: { isOpen: true, openTime: '10:00', closeTime: '19:00' },
          tuesday: { isOpen: true, openTime: '10:00', closeTime: '19:00' },
          wednesday: { isOpen: false, openTime: '10:00', closeTime: '19:00' },
          thursday: { isOpen: true, openTime: '10:00', closeTime: '19:00' },
          friday: { isOpen: true, openTime: '10:00', closeTime: '19:00' },
          saturday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          sunday: { isOpen: true, openTime: '11:00', closeTime: '16:00' }
        },
        exceptions: [],
        hourlyRateCHF: 38,
        ledgerBalanceHours: 0,
        strikes: 0,
        notesInternal: 'New professional, good potential',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'pro-alex-rivera',
        proCode: 'BODY-AR12GH34',
        status: 'suspended',
        visibilityPublic: false,
        nameFirst: 'Alex',
        nameLast: 'Rivera',
        photoUrl: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=400&h=400&fit=crop&crop=face',
        bio: 'Spécialiste en rituels de bien-être et massages holistiques.',
        expertiseServiceIds: [...ritualServices, ...massageServices.slice(0, 3)],
        allowedServiceIds: [...ritualServices, ...massageServices.slice(0, 3)],
        weeklySchedule: {
          monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          wednesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          friday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
          saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
          sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
        },
        exceptions: [],
        hourlyRateCHF: 40,
        ledgerBalanceHours: 0,
        strikes: 2,
        notesInternal: 'Suspended for repeated no-shows',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    await professionalsCollection.insertMany(sampleProfessionals)
    console.log(`✅ Created ${sampleProfessionals.length} sample professionals`)
    
    // === SAMPLE PURCHASES FOR ACTIVE PROFESSIONALS ===
    const purchasesCollection = db.collection('proPurchases')
    const ledgerCollection = db.collection('proCreditLedger')
    
    await purchasesCollection.deleteMany({})
    await ledgerCollection.deleteMany({})
    
    // Give Marie Dubois a 25-hour pack
    const mariePurchase = {
      id: 'purchase-marie-25h',
      professionalId: 'pro-marie-dubois',
      proPackId: 'propack-professional-25',
      packTitle: '25 Hours Professional Pack',
      packType: 'HOUR_PACK',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      creditsTotalHours: 25,
      creditsUsedHours: 8,
      creditsRemainingHours: 17,
      status: 'active',
      autoRenew: false,
      paymentRef: 'stripe_1234567890',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }
    
    await purchasesCollection.insertOne(mariePurchase)
    
    // Create ledger entries for Marie
    const marieLedger = [
      {
        id: 'ledger-marie-purchase',
        professionalId: 'pro-marie-dubois',
        purchaseId: 'purchase-marie-25h',
        bookingId: null,
        deltaHours: 25,
        reason: 'PURCHASE',
        note: 'Pack purchased: 25 Hours Professional Pack',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'ledger-marie-booking1',
        professionalId: 'pro-marie-dubois',
        purchaseId: 'purchase-marie-25h',
        bookingId: 'booking-sample-1',
        deltaHours: -3,
        reason: 'BOOKING',
        note: 'Room booking: Emerald Room 1',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'ledger-marie-booking2',
        professionalId: 'pro-marie-dubois',
        purchaseId: 'purchase-marie-25h',
        bookingId: 'booking-sample-2',
        deltaHours: -5,
        reason: 'BOOKING',
        note: 'Room booking: Gold Duo Suite',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
      }
    ]
    
    await ledgerCollection.insertMany(marieLedger)
    
    // Give Luc Martin a monthly subscription
    const lucPurchase = {
      id: 'purchase-luc-monthly',
      professionalId: 'pro-luc-martin',
      proPackId: 'propack-monthly-20',
      packTitle: 'Monthly 20 Hours',
      packType: 'MONTHLY',
      startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      creditsTotalHours: 20,
      creditsUsedHours: 12,
      creditsRemainingHours: 8,
      status: 'active',
      autoRenew: true,
      paymentRef: 'stripe_0987654321',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }
    
    await purchasesCollection.insertOne(lucPurchase)
    
    // Create ledger entry for Luc
    const lucLedgerEntry = {
      id: 'ledger-luc-purchase',
      professionalId: 'pro-luc-martin',
      purchaseId: 'purchase-luc-monthly',
      bookingId: null,
      deltaHours: 20,
      reason: 'PURCHASE',
      note: 'Monthly subscription: 20 Hours',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
    }
    
    await ledgerCollection.insertOne(lucLedgerEntry)
    
    console.log(`✅ Created sample purchases and ledger entries`)
    
    console.log('\n🏆 Professional Module seeding completed successfully!')
    console.log(`   - ${rooms.length} rooms created`)
    console.log(`   - ${proPacks.length} pro packs created`)
    console.log(`   - ${sampleProfessionals.length} sample professionals created`)
    console.log(`   - Sample purchases and credit ledger entries created`)
    
  } catch (error) {
    console.error('❌ Error seeding professional module:', error)
  } finally {
    await client.close()
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedProfessionalModule()
}

export { seedProfessionalModule }