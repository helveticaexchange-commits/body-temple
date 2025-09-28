// CLEAN DATABASE & GENERATE CLEAN TEST DATA
// Script pour nettoyer et repeupler avec 50 réservations propres

import { MongoClient } from 'mongodb'

// Génération de données test propres
function generateCleanBookings() {
  const bookings = []
  
  // Services disponibles
  const services = [
    { id: 'massage-relaxation', name: 'Massage Relaxation', duration: 60, price: 120 },
    { id: 'massage-oriental', name: 'Massage Oriental', duration: 60, price: 130 },
    { id: 'massage-thai', name: 'Massage Thaï', duration: 90, price: 180 },
    { id: 'massage-balinais', name: 'Massage Balinais', duration: 60, price: 140 },
    { id: 'shiatsu-massage', name: 'Shiatsu Japonais', duration: 80, price: 160 },
    { id: 'emerald-ritual', name: 'Rituel Émeraude', duration: 150, price: 350 },
    { id: 'gold-ritual', name: 'Rituel Or', duration: 120, price: 280 }
  ]
  
  // Thérapeutes disponibles
  const therapists = [
    { id: 'therapist-sarah', name: 'Sarah Martin' },
    { id: 'therapist-emma', name: 'Emma Dubois' },
    { id: 'therapist-aria', name: 'Aria Chen' },
    { id: 'no_preference', name: 'No preference' }
  ]
  
  // Clients réalistes
  const clients = [
    { name: 'Marie Dubois', email: 'marie.dubois@example.com', phone: '+41 22 123 45 67' },
    { name: 'Jean Dupont', email: 'jean.dupont@example.com', phone: '+41 22 234 56 78' },
    { name: 'Sarah Martin', email: 'sarah.martin@example.com', phone: '+41 22 345 67 89' },
    { name: 'Pierre Moreau', email: 'pierre.moreau@example.com', phone: '+41 22 456 78 90' },
    { name: 'Sophie Laurent', email: 'sophie.laurent@example.com', phone: '+41 22 567 89 01' },
    { name: 'Michel Bernard', email: 'michel.bernard@example.com', phone: '+41 22 678 90 12' },
    { name: 'Catherine Roux', email: 'catherine.roux@example.com', phone: '+41 22 789 01 23' },
    { name: 'David Favre', email: 'david.favre@example.com', phone: '+41 22 890 12 34' },
    { name: 'Isabelle Vaud', email: 'isabelle.vaud@example.com', phone: '+41 22 901 23 45' },
    { name: 'Antoine Blanc', email: 'antoine.blanc@example.com', phone: '+41 22 012 34 56' }
  ]
  
  // Statuts avec répartition réaliste
  const statusOptions = ['pending', 'confirmed', 'completed', 'cancelled']
  
  // Générer 50 réservations du 20/09 au 30/10/2025
  const startDate = new Date('2025-09-20')
  const endDate = new Date('2025-10-30')
  const currentDate = new Date() // Pour déterminer les statuts
  
  for (let i = 0; i < 50; i++) {
    // Date aléatoire dans la période
    const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime())
    const bookingDate = new Date(randomTime)
    
    // Heure précise (9h à 19h, créneaux de 30 min)
    const hours = 9 + Math.floor(Math.random() * 10) // 9h à 18h
    const minutes = Math.random() > 0.5 ? 0 : 30
    bookingDate.setHours(hours, minutes, 0, 0)
    
    // Service aléatoire
    const service = services[Math.floor(Math.random() * services.length)]
    
    // Thérapeute aléatoire
    const therapist = therapists[Math.floor(Math.random() * therapists.length)]
    
    // Client aléatoire
    const client = clients[Math.floor(Math.random() * clients.length)]
    
    // Calcul endTime précis
    const endTime = new Date(bookingDate.getTime() + service.duration * 60000)
    
    // Statut intelligent basé sur la date
    let status
    if (endTime < currentDate) {
      // Passé → automatiquement completed ou cancelled (90% completed)
      status = Math.random() > 0.1 ? 'completed' : 'cancelled'
    } else {
      // Futur → confirmed ou pending (80% confirmed)
      status = Math.random() > 0.2 ? 'confirmed' : 'pending'
    }
    
    // ID uniforme
    const bookingId = `BT${(100000 + i).toString().substring(1)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`
    
    const booking = {
      id: bookingId,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      treatmentId: service.id,
      therapistId: therapist.id,
      date: bookingDate,
      time: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
      duration: service.duration,
      startTime: bookingDate,
      endTime: endTime,
      totalPrice: service.price,
      totalAmount: service.price,
      price: service.price,
      status: status.toUpperCase(),
      paymentStatus: status === 'completed' ? 'paid' : status === 'confirmed' ? 'paid' : 'pending',
      notes: `Booking généré - Test ${i + 1}`,
      source: 'data_generation',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'data_generator',
      
      // Display fields
      displayDate: bookingDate.toLocaleDateString('fr-FR'),
      displayTime: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
      displayPrice: `CHF ${service.price.toFixed(2)}`,
      displayStatus: status,
      displayPaymentStatus: status === 'completed' ? 'paid' : status === 'confirmed' ? 'paid' : 'pending',
      clientDisplayName: client.name,
      serviceName: service.name,
      therapistName: therapist.name
    }
    
    bookings.push(booking)
  }
  
  return bookings
}

// Export pour utilisation dans l'API
export { generateCleanBookings }

console.log('📋 Clean booking generator ready')
console.log('✅ Will generate 50 bookings with:')
console.log('   📅 Period: 20/09/2025 to 30/10/2025')
console.log('   🕒 Precise times: 9h-19h (30min slots)')
console.log('   ✂️ Real services with names')
console.log('   👥 Real therapists')
console.log('   📞 Real clients (10 different)')
console.log('   📊 Smart statuses based on date')
console.log('   💰 Correct prices')
console.log('   🆔 Uniform IDs (BT12345-AB)')