// Body Temple - Gift Cards Seeding Script
// Populates the database with initial gift card offerings

import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGO_URL)

async function seedGiftCards() {
  try {
    await client.connect()
    const db = client.db(process.env.DB_NAME)
    const giftCardsCollection = db.collection('giftcards')
    const offersCollection = db.collection('offers')
    
    console.log('🎁 Starting Gift Cards seeding...')
    
    // Clear existing gift cards
    await giftCardsCollection.deleteMany({})
    await offersCollection.deleteMany({ type: { $in: ['gift', 'gift-experience'] } })
    
    // Fixed Amount Gift Cards
    const fixedAmountCards = [
      {
        id: 'giftcard-fixed-100',
        title: 'Carte Cadeau CHF 100',
        description: 'Carte cadeau d\'une valeur de CHF 100 à utiliser pour tous nos soins',
        category: 'fixed-amount',
        amount: 100,
        linkedServiceId: null,
        linkedService: null,
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'TEMPLE100',
        qrCode: 'https://spa.bodytemple.com/validate/TEMPLE100',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'giftcard-fixed-200',
        title: 'Carte Cadeau CHF 200',
        description: 'Carte cadeau d\'une valeur de CHF 200 à utiliser pour tous nos soins',
        category: 'fixed-amount',
        amount: 200,
        linkedServiceId: null,
        linkedService: null,
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'TEMPLE200',
        qrCode: 'https://spa.bodytemple.com/validate/TEMPLE200',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 2,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'giftcard-fixed-500',
        title: 'Carte Cadeau CHF 500',
        description: 'Carte cadeau d\'une valeur de CHF 500 à utiliser pour tous nos soins',
        category: 'fixed-amount',
        amount: 500,
        linkedServiceId: null,
        linkedService: null,
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'TEMPLE500',
        qrCode: 'https://spa.bodytemple.com/validate/TEMPLE500',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 3,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    // Experience Gift Cards (linked to specific services)
    const experienceCards = [
      {
        id: 'giftcard-exp-massage-60',
        title: 'Expérience Massage Relaxation 60min',
        description: 'Une séance de massage relaxation de 60 minutes avec thérapeute au choix',
        category: 'experience',
        amount: 120,
        linkedServiceId: 'treatment-1',
        linkedService: {
          id: 'treatment-1',
          name: 'Massage Relaxation',
          durations: [{ duration: 60, price: 120 }]
        },
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'RELAX60',
        qrCode: 'https://spa.bodytemple.com/validate/RELAX60',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 4,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'giftcard-exp-massage-90',
        title: 'Expérience Massage Relaxation 90min',
        description: 'Une séance de massage relaxation de 90 minutes avec thérapeute au choix',
        category: 'experience',
        amount: 170,
        linkedServiceId: 'treatment-1',
        linkedService: {
          id: 'treatment-1',
          name: 'Massage Relaxation',
          durations: [{ duration: 90, price: 170 }]
        },
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'RELAX90',
        qrCode: 'https://spa.bodytemple.com/validate/RELAX90',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 5,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'giftcard-exp-therapeutic',
        title: 'Expérience Massage Thérapeutique',
        description: 'Une séance de massage thérapeutique de 90 minutes avec thérapeute spécialisé',
        category: 'experience',
        amount: 180,
        linkedServiceId: 'treatment-7',
        linkedService: {
          id: 'treatment-7',
          name: 'Massage Thérapeutique',
          durations: [{ duration: 90, price: 180 }]
        },
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'THERAP90',
        qrCode: 'https://spa.bodytemple.com/validate/THERAP90',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 6,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'giftcard-exp-duo',
        title: 'Expérience Rituel Duo',
        description: 'Rituel Émeraude en duo - 120 minutes d\'exception pour deux personnes',
        category: 'experience',
        amount: 480,
        linkedServiceId: 'ritual-emerald-duo',
        linkedService: {
          id: 'ritual-emerald-duo',
          name: 'Rituel Émeraude Duo',
          durations: [{ duration: 120, price: 480 }]
        },
        totalSessions: 1,
        usedSessions: 0,
        remainingSessions: 1,
        giftCode: 'DUOEMERALD',
        qrCode: 'https://spa.bodytemple.com/validate/DUOEMERALD',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        holderName: '',
        holderEmail: '',
        personalMessage: '',
        status: 'active',
        image: '',
        isActive: true,
        displayOrder: 7,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    // Insert all gift cards
    const allGiftCards = [...fixedAmountCards, ...experienceCards]
    await giftCardsCollection.insertMany(allGiftCards)
    
    // Create corresponding offers for frontend display
    const giftCardOffers = allGiftCards.map((card, index) => ({
      id: card.id,
      title: card.title,
      description: card.description,
      category: card.category === 'fixed-amount' ? 'carte_cadeau' : 'carte_cadeau_experience',
      type: card.category === 'fixed-amount' ? 'gift' : 'gift-experience',
      price: card.amount,
      duration: card.linkedService?.durations?.[0]?.duration || 0,
      validityMonths: 12,
      is_active: true,
      featured_home: true,
      order_index: index + 50, // Start after other offers
      slug: card.id,
      benefits: card.category === 'fixed-amount' 
        ? [`Valeur CHF ${card.amount}`, 'Valable sur tous les soins', 'Validité 12 mois', 'Transferable']
        : [card.linkedService?.name || 'Service expérience', `${card.linkedService?.durations?.[0]?.duration || 60} minutes`, 'Thérapeute au choix', 'Validité 12 mois'],
      createdAt: new Date()
    }))
    
    await offersCollection.insertMany(giftCardOffers)
    
    console.log(`✅ Successfully seeded ${allGiftCards.length} gift cards:`)
    console.log(`   - ${fixedAmountCards.length} Fixed Amount Cards (CHF 100, 200, 500)`)
    console.log(`   - ${experienceCards.length} Experience Cards (linked to services)`)
    console.log(`   - All cards added to offers collection for frontend display`)
    
  } catch (error) {
    console.error('❌ Error seeding gift cards:', error)
  } finally {
    await client.close()
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedGiftCards()
}

export { seedGiftCards }