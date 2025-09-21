#!/usr/bin/env node

/**
 * Body Temple Spa - Subscriptions & Packs Seeding Script
 * Populates MongoDB with professional subscription and pack data
 * 
 * Usage: node lib/seed-subscriptions.js
 */

const { MongoClient } = require('mongodb')

// MongoDB connection
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017'
const DB_NAME = process.env.DB_NAME || 'body_temple_spa'

// Subscription categories data
const SUBSCRIPTION_CATEGORIES_DATA = [
  { id: 'monthly', name: 'Monthly Subscriptions', slug: 'monthly' },
  { id: 'annual', name: 'Annual Subscriptions', slug: 'annual' },
  { id: 'pack', name: 'Packs', slug: 'pack' }
]

// Professional subscriptions and packs data
const SUBSCRIPTIONS_DATA = [
  // PACKS
  {
    id: 'pack-serenite',
    title: 'Pack Sérénité',
    description: 'Pack découverte idéal pour s\'initier aux bienfaits du massage. 10 séances de massage relaxation ou thérapeutique pour retrouver sérénité et bien-être.',
    category: 'pack',
    sessions: 10,
    validityMonths: 12,
    priceOptions: [
      { sessions: 10, price: 1000, originalPrice: 1200, savings: 200 }
    ],
    image: '/images/subscriptions/pack-serenite.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'pack-vitalite',
    title: 'Pack Vitalité',
    description: 'Pack équilibre pour maintenir votre forme et votre énergie. 20 séances de massage au choix parmi notre gamme complète de soins corporels.',
    category: 'pack',
    sessions: 20,
    validityMonths: 18,
    priceOptions: [
      { sessions: 20, price: 1800, originalPrice: 2400, savings: 600 }
    ],
    image: '/images/subscriptions/pack-vitalite.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 2
  },
  {
    id: 'pack-evasion',
    title: 'Pack Évasion',
    description: 'Pack premium pour les amateurs de bien-être. 30 séances de massage incluant nos rituels signature et soins spécialisés pour une évasion totale.',
    category: 'pack',
    sessions: 30,
    validityMonths: 24,
    priceOptions: [
      { sessions: 30, price: 2600, originalPrice: 3600, savings: 1000 }
    ],
    image: '/images/subscriptions/pack-evasion.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 3
  },
  {
    id: 'pack-duo-decouverte',
    title: 'Pack Duo Découverte',
    description: 'Pack spécial pour les couples. 5 séances de massage duo dans notre cabine romantique. Parfait pour partager des moments de détente à deux.',
    category: 'pack',
    sessions: 5,
    validityMonths: 12,
    priceOptions: [
      { sessions: 5, price: 1200, originalPrice: 1500, savings: 300 }
    ],
    image: '/images/subscriptions/pack-duo.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 4
  },
  {
    id: 'pack-express',
    title: 'Pack Express',
    description: 'Pack pratique pour les actifs. 12 séances de soins express (30-45min) pour maintenir votre bien-être même avec un agenda chargé.',
    category: 'pack',
    sessions: 12,
    validityMonths: 12,
    priceOptions: [
      { sessions: 12, price: 720, originalPrice: 900, savings: 180 }
    ],
    image: '/images/subscriptions/pack-express.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 5
  },

  // MONTHLY SUBSCRIPTIONS
  {
    id: 'formule-bronze',
    title: 'Formule Bronze Mensuelle',
    description: 'Abonnement mensuel entrée de gamme. 2 séances de massage classique par mois pour maintenir votre équilibre et gérer le stress quotidien.',
    category: 'monthly',
    sessions: 2,
    validityMonths: 1,
    priceOptions: [
      { sessions: 2, price: 200, originalPrice: 240, savings: 40 }
    ],
    image: '/images/subscriptions/formule-bronze.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 1
  },
  {
    id: 'formule-gold',
    title: 'Formule Gold Mensuelle',
    description: 'Abonnement mensuel équilibré. 3 séances incluant massages classiques et thérapeutiques, plus accès prioritaire aux créneaux horaires.',
    category: 'monthly',
    sessions: 3,
    validityMonths: 1,
    priceOptions: [
      { sessions: 3, price: 320, originalPrice: 390, savings: 70 }
    ],
    image: '/images/subscriptions/formule-gold.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 2
  },
  {
    id: 'formule-emerald-vip',
    title: 'Formule Émeraude VIP Mensuelle',
    description: 'Abonnement mensuel premium. 4 séances toutes catégories incluant rituels, accès sauna illimité, et service de conciergerie bien-être personnalisé.',
    category: 'monthly',
    sessions: 4,
    validityMonths: 1,
    priceOptions: [
      { sessions: 4, price: 480, originalPrice: 600, savings: 120 }
    ],
    image: '/images/subscriptions/formule-emerald-vip.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 3
  },

  // ANNUAL SUBSCRIPTIONS
  {
    id: 'membership-platinum',
    title: 'Membership Platinum Annuel',
    description: 'Abonnement annuel exclusif. 36 séances toutes catégories, rituels illimités, accès spa privatif mensuel, et invitations aux événements VIP.',
    category: 'annual',
    sessions: 36,
    validityMonths: 12,
    priceOptions: [
      { sessions: 36, price: 4800, originalPrice: 6480, savings: 1680 }
    ],
    image: '/images/subscriptions/membership-platinum.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'membership-diamond',
    title: 'Membership Diamond VIP Annuel',
    description: 'L\'excellence absolue. 60 séances premium annuelles, accès illimité aux rituels signature, spa privatif hebdomadaire, et service de butler personnel.',
    category: 'annual',
    sessions: 60,
    validityMonths: 12,
    priceOptions: [
      { sessions: 60, price: 7200, originalPrice: 10800, savings: 3600 }
    ],
    image: '/images/subscriptions/membership-diamond.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 2
  },
  {
    id: 'membership-corporate',
    title: 'Membership Corporate',
    description: 'Formule spéciale entreprises. 24 séances annuelles répartissables entre collaborateurs, créneaux dédiés entreprise, et tarifs préférentiels pour événements.',
    category: 'annual',
    sessions: 24,
    validityMonths: 12,
    priceOptions: [
      { sessions: 24, price: 3600, originalPrice: 4320, savings: 720 }
    ],
    image: '/images/subscriptions/membership-corporate.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 3
  }
]

async function seedSubscriptions() {
  let client

  try {
    console.log('📦 BODY TEMPLE SPA - SUBSCRIPTIONS & PACKS SEEDING')
    console.log('===================================================')
    
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...')
    client = new MongoClient(MONGO_URL)
    await client.connect()
    
    const db = client.db(DB_NAME)
    console.log(`✅ Connected to database: ${DB_NAME}`)

    // Get collections
    const subscriptionsCollection = db.collection('subscriptions')
    const subscriptionCategoriesCollection = db.collection('subscription_categories')
    const offersCollection = db.collection('offers')

    // Clear existing subscription data
    console.log('\n🗑️  Clearing existing subscription data...')
    await subscriptionsCollection.deleteMany({})
    await subscriptionCategoriesCollection.deleteMany({})
    // Remove subscription-related offers
    await offersCollection.deleteMany({ 
      $or: [
        { category: 'formule_mensuelle' },
        { category: 'formule_annuelle' },
        { category: 'pack_seances' }
      ]
    })
    console.log('✅ Existing subscription data cleared')

    // Seed Subscription Categories
    console.log('\n📂 Seeding Subscription Categories...')
    const categoriesWithDates = SUBSCRIPTION_CATEGORIES_DATA.map(category => ({
      ...category,
      createdAt: new Date(),
      updatedAt: new Date()
    }))
    
    await subscriptionCategoriesCollection.insertMany(categoriesWithDates)
    console.log(`✅ ${SUBSCRIPTION_CATEGORIES_DATA.length} subscription categories added`)

    // Seed Subscriptions
    console.log('\n📦 Seeding Subscriptions & Packs...')
    const subscriptionsWithDates = SUBSCRIPTIONS_DATA.map(subscription => ({
      ...subscription,
      createdAt: new Date(),
      updatedAt: new Date()
    }))
    
    await subscriptionsCollection.insertMany(subscriptionsWithDates)
    console.log(`✅ ${SUBSCRIPTIONS_DATA.length} subscriptions added:`)
    
    // Print subscriptions by category
    const subscriptionsByCategory = {}
    SUBSCRIPTIONS_DATA.forEach(subscription => {
      if (!subscriptionsByCategory[subscription.category]) {
        subscriptionsByCategory[subscription.category] = []
      }
      subscriptionsByCategory[subscription.category].push(subscription.title)
    })
    
    Object.entries(subscriptionsByCategory).forEach(([category, subscriptions]) => {
      console.log(`   📋 ${category.toUpperCase()}: ${subscriptions.length} items`)
      subscriptions.forEach(subscription => console.log(`      • ${subscription}`))
    })

    // Create corresponding offers for frontend display
    console.log('\n🎁 Creating frontend offers...')
    let offersCreated = 0
    
    for (const subscription of SUBSCRIPTIONS_DATA) {
      for (const option of subscription.priceOptions) {
        const offerData = {
          id: subscription.id + '-' + option.sessions,
          title: subscription.title,
          description: subscription.description,
          category: subscription.category === 'monthly' ? 'formule_mensuelle' : 
                   subscription.category === 'annual' ? 'formule_annuelle' : 'pack_seances',
          type: subscription.category,
          price: option.price,
          originalPrice: option.originalPrice,
          savings: option.savings,
          sessions: option.sessions,
          validityMonths: subscription.validityMonths,
          is_active: subscription.isActive,
          featured_home: subscription.isPopular,
          order_index: offersCreated + 1,
          createdAt: new Date(),
          updatedAt: new Date()
        }
        
        await offersCollection.insertOne(offerData)
        offersCreated++
      }
    }
    
    console.log(`✅ ${offersCreated} frontend offers created`)

    // Verification
    console.log('\n🔍 Verifying seeded data...')
    const subscriptionCount = await subscriptionsCollection.countDocuments()
    const categoryCount = await subscriptionCategoriesCollection.countDocuments()
    const offerCount = await offersCollection.countDocuments({ 
      category: { $in: ['formule_mensuelle', 'formule_annuelle', 'pack_seances'] }
    })
    
    console.log(`✅ Database verification:`)
    console.log(`   📂 Subscription Categories: ${categoryCount}`)
    console.log(`   📦 Subscriptions & Packs: ${subscriptionCount}`)
    console.log(`   🎁 Frontend Offers: ${offerCount}`)

    // Summary
    console.log('\n🎉 SUBSCRIPTIONS SEEDING COMPLETED SUCCESSFULLY!')
    console.log(`✅ Total items added: ${categoryCount + subscriptionCount + offerCount}`)
    console.log('\n📋 BREAKDOWN:')
    console.log(`   • Packs: ${SUBSCRIPTIONS_DATA.filter(s => s.category === 'pack').length}`)
    console.log(`   • Monthly Subscriptions: ${SUBSCRIPTIONS_DATA.filter(s => s.category === 'monthly').length}`)
    console.log(`   • Annual Subscriptions: ${SUBSCRIPTIONS_DATA.filter(s => s.category === 'annual').length}`)
    console.log('\n🚀 Your Subscriptions & Packs admin panel is now ready!')

    // Print sample pricing
    console.log('\n💰 PRICING SAMPLES:')
    const samples = [
      'Pack Sérénité: 10 sessions - CHF 1,000 (save CHF 200)',
      'Pack Vitalité: 20 sessions - CHF 1,800 (save CHF 600)', 
      'Pack Évasion: 30 sessions - CHF 2,600 (save CHF 1,000)',
      'Formule Gold Mensuelle: 3 sessions/month - CHF 320 (save CHF 70)',
      'Formule Émeraude VIP: 4 sessions/month - CHF 480 (save CHF 120)',
      'Membership Platinum: 36 sessions/year - CHF 4,800 (save CHF 1,680)'
    ]
    samples.forEach(sample => console.log(`   • ${sample}`))

  } catch (error) {
    console.error('❌ Subscriptions seeding failed:', error)
    process.exit(1)
  } finally {
    if (client) {
      await client.close()
      console.log('\n📡 Database connection closed')
    }
  }
}

// Run the seeding
if (require.main === module) {
  seedSubscriptions()
    .then(() => {
      console.log('\n🌟 Subscriptions seeding process completed successfully!')
      process.exit(0)
    })
    .catch(error => {
      console.error('💥 Subscriptions seeding process failed:', error)
      process.exit(1)
    })
}

module.exports = { seedSubscriptions, SUBSCRIPTIONS_DATA, SUBSCRIPTION_CATEGORIES_DATA }