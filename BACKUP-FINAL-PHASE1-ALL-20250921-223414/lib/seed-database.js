#!/usr/bin/env node

/**
 * Body Temple Spa - Database Seeding Script
 * Populates MongoDB with professional spa services and add-ons
 * 
 * Usage: node lib/seed-database.js
 */

const { MongoClient } = require('mongodb')

// MongoDB connection
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017'
const DB_NAME = process.env.DB_NAME || 'body_temple_spa'

// Professional spa services data
const SERVICES_DATA = [
  // CLASSIC TREATMENTS
  {
    id: 'relaxation-massage-solo',
    name: 'Massage Relaxation Solo',
    description: 'Un massage doux et apaisant qui libère les tensions musculaires et procure une profonde détente. Techniques suédoises et californienne pour une relaxation complète du corps et de l\'esprit.',
    category: 'classique',
    durations: [
      { duration: 60, price: 120 },
      { duration: 90, price: 160 }
    ],
    image: '/images/services/relaxation-massage.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'relaxation-massage-duo',
    name: 'Massage Relaxation Duo',
    description: 'Partagez un moment de détente à deux dans notre cabine duo. Même technique de massage relaxant, dans une ambiance intimiste et apaisante.',
    category: 'classique',
    durations: [
      { duration: 60, price: 220 },
      { duration: 90, price: 300 }
    ],
    image: '/images/services/duo-massage.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 2
  },
  {
    id: 'oriental-massage',
    name: 'Massage Oriental',
    description: 'Inspiré des traditions ancestrales orientales, ce massage combine des techniques de digitopression et des mouvements fluides pour harmoniser l\'énergie vitale et détendre les muscles profonds.',
    category: 'classique',
    durations: [
      { duration: 75, price: 140 },
      { duration: 90, price: 170 }
    ],
    image: '/images/services/oriental-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 3
  },
  {
    id: 'balinese-massage',
    name: 'Massage Balinais',
    description: 'Massage traditionnel indonésien utilisant des huiles essentielles et des techniques de pétrissage profond. Stimule la circulation sanguine et lymphatique pour une détente complète.',
    category: 'classique',
    durations: [
      { duration: 75, price: 145 },
      { duration: 90, price: 175 }
    ],
    image: '/images/services/balinese-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 4
  },
  {
    id: 'cupping-massage',
    name: 'Massage aux Ventouses',
    description: 'Technique ancestrale chinoise utilisant des ventouses pour créer un effet de succion. Améliore la circulation, décontracte les muscles et élimine les toxines.',
    category: 'classique',
    durations: [
      { duration: 60, price: 130 },
      { duration: 75, price: 155 }
    ],
    image: '/images/services/cupping-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 5
  },
  {
    id: 'sports-massage',
    name: 'Massage Sportif',
    description: 'Massage thérapeutique spécialement conçu pour les sportifs. Techniques de friction et d\'étirement pour améliorer la récupération musculaire et prévenir les blessures.',
    category: 'classique',
    durations: [
      { duration: 60, price: 135 },
      { duration: 90, price: 185 }
    ],
    image: '/images/services/sports-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 6
  },
  {
    id: 'shiatsu-massage',
    name: 'Shiatsu Japonais',
    description: 'Art thérapeutique japonais basé sur les pressions digitales exercées sur les points d\'acupuncture. Rééquilibre l\'énergie vitale et procure une profonde relaxation.',
    category: 'classique',
    durations: [
      { duration: 60, price: 140 },
      { duration: 90, price: 190 }
    ],
    image: '/images/services/shiatsu-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 7
  },
  {
    id: 'thai-massage',
    name: 'Massage Thaï Traditionnel',
    description: 'Massage traditionnel thaïlandais combinant étirements, pressions et mobilisations articulaires. Améliore la flexibilité et libère les blocages énergétiques.',
    category: 'classique',
    durations: [
      { duration: 75, price: 150 },
      { duration: 90, price: 180 }
    ],
    image: '/images/services/thai-massage.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 8
  },

  // EXPRESS TREATMENTS
  {
    id: 'express-shoulder-neck',
    name: 'Massage Express Nuque & Épaules',
    description: 'Soin express ciblé pour décontracter rapidement les tensions de la nuque et des épaules. Parfait pour une pause détente en milieu de journée.',
    category: 'express',
    durations: [
      { duration: 30, price: 65 },
      { duration: 45, price: 85 }
    ],
    image: '/images/services/express-shoulder.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'express-back',
    name: 'Massage Express du Dos',
    description: 'Massage concentré sur la zone dorsale pour soulager les tensions et améliorer la posture. Techniques de pétrissage et de lissage pour un soulagement immédiat.',
    category: 'express',
    durations: [
      { duration: 30, price: 70 },
      { duration: 45, price: 90 }
    ],
    image: '/images/services/express-back.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 2
  },
  {
    id: 'express-facial',
    name: 'Soin Visage Express',
    description: 'Soin du visage rapide et efficace incluant nettoyage, gommage doux et hydratation. Redonne éclat et fraîcheur à votre peau en un temps record.',
    category: 'express',
    durations: [
      { duration: 30, price: 75 },
      { duration: 45, price: 95 }
    ],
    image: '/images/services/express-facial.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 3
  },

  // BEAUTY TREATMENTS
  {
    id: 'hand-treatment',
    name: 'Soin des Mains',
    description: 'Soin complet des mains incluant gommage, massage nourrissant et hydratation intensive. Vos mains retrouvent douceur et jeunesse.',
    category: 'beaute',
    durations: [
      { duration: 45, price: 65 },
      { duration: 60, price: 80 }
    ],
    image: '/images/services/hand-treatment.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 1
  },
  {
    id: 'foot-treatment',
    name: 'Soin des Pieds',
    description: 'Soin relaxant des pieds avec bain, gommage, massage et hydratation. Soulage les tensions et redonne légèreté à vos pieds.',
    category: 'beaute',
    durations: [
      { duration: 45, price: 70 },
      { duration: 60, price: 85 }
    ],
    image: '/images/services/foot-treatment.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 2
  },
  {
    id: 'hands-feet-combo',
    name: 'Soin Mains & Pieds',
    description: 'Formule complète combinant le soin des mains et des pieds. Un moment de pure détente pour chouchouter vos extrémités.',
    category: 'beaute',
    durations: [
      { duration: 75, price: 120 },
      { duration: 90, price: 140 }
    ],
    image: '/images/services/hands-feet-combo.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 3
  },
  {
    id: 'manicure',
    name: 'Manucure Professionnelle',
    description: 'Manucure complète avec mise en forme des ongles, soin des cuticules et application de vernis. Finition parfaite pour des mains élégantes.',
    category: 'beaute',
    durations: [
      { duration: 45, price: 55 },
      { duration: 60, price: 70 }
    ],
    image: '/images/services/manicure.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 4
  },
  {
    id: 'pedicure',
    name: 'Pédicure Professionnelle',
    description: 'Pédicure complète avec soin des ongles, élimination des peaux mortes et massage relaxant. Vos pieds retrouvent beauté et confort.',
    category: 'beaute',
    durations: [
      { duration: 60, price: 75 },
      { duration: 75, price: 90 }
    ],
    image: '/images/services/pedicure.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 5
  },

  // RITUALS
  {
    id: 'emerald-ritual',
    name: 'Rituel Émeraude',
    description: 'Notre rituel signature inspiré de la précieuse émeraude. Combinaison unique de massage aux pierres chaudes, gommage corporel et enveloppement hydratant. Une expérience sensorielle inoubliable.',
    category: 'ritual',
    durations: [
      { duration: 120, price: 280 },
      { duration: 150, price: 350 }
    ],
    image: '/images/services/emerald-ritual.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'gold-ritual',
    name: 'Rituel d\'Or',
    description: 'Rituel luxueux aux propriétés régénérantes de l\'or. Massage corporel complet suivi d\'un soin visage à l\'or 24 carats pour une peau éclatante de jeunesse.',
    category: 'ritual',
    durations: [
      { duration: 135, price: 320 },
      { duration: 165, price: 400 }
    ],
    image: '/images/services/gold-ritual.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 2
  },
  {
    id: 'couples-ritual',
    name: 'Rituel en Couple',
    description: 'Expérience romantique à partager à deux. Massage synchronisé aux huiles essentielles dans notre suite couple, suivi d\'une dégustation de champagne et mignardises.',
    category: 'ritual',
    durations: [
      { duration: 90, price: 480 },
      { duration: 120, price: 580 }
    ],
    image: '/images/services/couples-ritual.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 3
  }
]

// Professional add-ons data
const ADDONS_DATA = [
  {
    id: 'tea-service',
    name: 'Service de Thé Premium',
    description: 'Sélection de thés bio premium servis dans notre espace détente. Moment de sérénité pour prolonger votre expérience bien-être.',
    duration: 15,
    price: 25,
    image: '/images/addons/tea-service.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 1
  },
  {
    id: 'black-soap-treatment',
    name: 'Gommage au Savon Noir',
    description: 'Gommage traditionnel au savon noir d\'Alep pour une peau douce et purifiée. Rituel ancestral aux vertus détoxifiantes.',
    duration: 20,
    price: 40,
    image: '/images/addons/black-soap.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 2
  },
  {
    id: 'sauna-access',
    name: 'Accès Sauna Privé',
    description: 'Accès à notre sauna finlandais privé pour une détoxification en profondeur. Complément parfait à votre soin pour une relaxation totale.',
    duration: 30,
    price: 50,
    image: '/images/addons/sauna-access.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 3
  },
  {
    id: 'facial-scrub',
    name: 'Gommage Visage aux Cristaux',
    description: 'Gommage délicat du visage aux micro-cristaux pour révéler l\'éclat naturel de votre peau. Technique douce et efficace.',
    duration: 15,
    price: 35,
    image: '/images/addons/facial-scrub.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 4
  },
  {
    id: 'candle-massage-oil',
    name: 'Huile de Massage aux Bougies',
    description: 'Supplément d\'huile de massage premium aux extraits de bougies parfumées. Hydratation intense et parfum envoûtant pour une expérience sensorielle unique.',
    duration: 5,
    price: 30,
    image: '/images/addons/candle-oil.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 5
  },
  {
    id: 'hot-stones',
    name: 'Pierres Chaudes Thérapeutiques',
    description: 'Complément de pierres chaudes volcaniques pour approfondir la détente musculaire et améliorer la circulation sanguine.',
    duration: 20,
    price: 45,
    image: '/images/addons/hot-stones.jpg',
    isActive: true,
    isPopular: true,
    displayOrder: 6
  },
  {
    id: 'aromatherapy-boost',
    name: 'Boost Aromathérapie',
    description: 'Supplément d\'huiles essentielles biologiques personnalisées selon vos besoins : relaxation, énergie, ou purification.',
    duration: 10,
    price: 20,
    image: '/images/addons/aromatherapy.jpg',
    isActive: true,
    isPopular: false,
    displayOrder: 7
  }
]

// Categories data
const CATEGORIES_DATA = [
  { id: 'classique', name: 'Classic Treatment', slug: 'classique' },
  { id: 'therapeutique', name: 'Therapeutic Treatment', slug: 'therapeutique' },
  { id: 'sport', name: 'Sport Treatment', slug: 'sport' },
  { id: 'beaute', name: 'Beauty Treatment', slug: 'beaute' },
  { id: 'express', name: 'Express Treatment', slug: 'express' },
  { id: 'ritual', name: 'Ritual', slug: 'ritual' }
]

async function seedDatabase() {
  let client

  try {
    console.log('🌱 BODY TEMPLE SPA - DATABASE SEEDING')
    console.log('=====================================')
    
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...')
    client = new MongoClient(MONGO_URL)
    await client.connect()
    
    const db = client.db(DB_NAME)
    console.log(`✅ Connected to database: ${DB_NAME}`)

    // Get collections
    const treatmentsCollection = db.collection('treatments')
    const addonsCollection = db.collection('addons')
    const categoriesCollection = db.collection('categories')

    // Clear existing data (optional - comment out to keep existing data)
    console.log('\n🗑️  Clearing existing data...')
    await treatmentsCollection.deleteMany({})
    await addonsCollection.deleteMany({})
    await categoriesCollection.deleteMany({})
    console.log('✅ Existing data cleared')

    // Seed Categories
    console.log('\n📂 Seeding Categories...')
    const categoriesWithDates = CATEGORIES_DATA.map(category => ({
      ...category,
      createdAt: new Date(),
      updatedAt: new Date()
    }))
    
    await categoriesCollection.insertMany(categoriesWithDates)
    console.log(`✅ ${CATEGORIES_DATA.length} categories added`)

    // Seed Services/Treatments
    console.log('\n💆‍♀️ Seeding Services/Treatments...')
    const servicesWithDates = SERVICES_DATA.map(service => ({
      ...service,
      createdAt: new Date(),
      updatedAt: new Date()
    }))
    
    await treatmentsCollection.insertMany(servicesWithDates)
    console.log(`✅ ${SERVICES_DATA.length} services added:`)
    
    // Print services by category
    const servicesByCategory = {}
    SERVICES_DATA.forEach(service => {
      if (!servicesByCategory[service.category]) {
        servicesByCategory[service.category] = []
      }
      servicesByCategory[service.category].push(service.name)
    })
    
    Object.entries(servicesByCategory).forEach(([category, services]) => {
      console.log(`   📋 ${category.toUpperCase()}: ${services.length} services`)
      services.forEach(service => console.log(`      • ${service}`))
    })

    // Seed Add-ons
    console.log('\n➕ Seeding Add-ons...')
    const addonsWithDates = ADDONS_DATA.map(addon => ({
      ...addon,
      createdAt: new Date(),
      updatedAt: new Date()
    }))
    
    await addonsCollection.insertMany(addonsWithDates)
    console.log(`✅ ${ADDONS_DATA.length} add-ons added:`)
    ADDONS_DATA.forEach(addon => {
      console.log(`   • ${addon.name} - ${addon.duration}min - CHF ${addon.price}`)
    })

    // Verification
    console.log('\n🔍 Verifying seeded data...')
    const treatmentCount = await treatmentsCollection.countDocuments()
    const addonCount = await addonsCollection.countDocuments()
    const categoryCount = await categoriesCollection.countDocuments()
    
    console.log(`✅ Database verification:`)
    console.log(`   📋 Categories: ${categoryCount}`)
    console.log(`   💆‍♀️ Treatments: ${treatmentCount}`)
    console.log(`   ➕ Add-ons: ${addonCount}`)

    // Summary
    console.log('\n🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!')
    console.log(`✅ Total items added: ${categoryCount + treatmentCount + addonCount}`)
    console.log('\n📋 BREAKDOWN:')
    console.log(`   • Classic Treatments: ${SERVICES_DATA.filter(s => s.category === 'classique').length}`)
    console.log(`   • Express Treatments: ${SERVICES_DATA.filter(s => s.category === 'express').length}`)
    console.log(`   • Beauty Treatments: ${SERVICES_DATA.filter(s => s.category === 'beaute').length}`)
    console.log(`   • Rituals: ${SERVICES_DATA.filter(s => s.category === 'ritual').length}`)
    console.log(`   • Add-ons: ${ADDONS_DATA.length}`)
    console.log('\n🚀 Your admin panel is now ready with professional spa data!')

  } catch (error) {
    console.error('❌ Database seeding failed:', error)
    process.exit(1)
  } finally {
    if (client) {
      await client.close()
      console.log('📡 Database connection closed')
    }
  }
}

// Run the seeding
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('\n🌟 Seeding process completed successfully!')
      process.exit(0)
    })
    .catch(error => {
      console.error('💥 Seeding process failed:', error)
      process.exit(1)
    })
}

module.exports = { seedDatabase, SERVICES_DATA, ADDONS_DATA, CATEGORIES_DATA }