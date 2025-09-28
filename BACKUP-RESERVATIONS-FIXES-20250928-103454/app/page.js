'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, CalendarDays, Clock, Star, Gift, Users, MapPin, Phone, Mail, Menu, X, Check } from 'lucide-react'
import BookingFlow from '@/components/BookingFlow'
import MembershipFlow from '@/components/MembershipFlow'

// Luxury spa images - Using reference aesthetics
const images = {
  hero: 'https://customer-assets.emergentagent.com/job_emerald-spa/artifacts/ih69qihc_C097070F-A178-4C82-A535-0D11E50AAE21.PNG',
  spa1: 'https://customer-assets.emergentagent.com/job_emerald-spa/artifacts/9ggznmuf_A726CA04-4E5E-4B02-A000-7AD8F37FEDBC.PNG',
  spa2: 'https://customer-assets.emergentagent.com/job_emerald-spa/artifacts/215yqc71_A21D41E8-491B-4034-9921-775449F40D0A.PNG',
  spa3: 'https://images.pexels.com/photos/6629530/pexels-photo-6629530.jpeg',
  spa4: 'https://images.pexels.com/photos/3997993/pexels-photo-3997993.jpeg',
  logo: 'https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg'
}

export default function HomePage() {
  const [bookingModalOpen, setBookingModalOpen] = useState(false)
  const [membershipModalOpen, setMembershipModalOpen] = useState(false)
  const [giftCardModalOpen, setGiftCardModalOpen] = useState(false)
  const [bookingType, setBookingType] = useState('treatment')
  const [currentLanguage, setCurrentLanguage] = useState('fr')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Business Info for Dynamic Branding
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Body Temple',
    slogan: 'Massage & Spa',
    logoUrl: '',
    copyright: '© 2025 Body Temple Massage & Spa – All Rights Reserved'
  })
  
  // Sample data - in production, this would come from API
  const [classicTreatments, setClassicTreatments] = useState([])
  const [expressTreatments, setExpressTreatments] = useState([])
  const [rituals, setRituals] = useState([])
  const [memberships, setMemberships] = useState([])
  const [offers, setOffers] = useState([])

  useEffect(() => {
    loadBusinessInfo()
  }, [])

  const loadBusinessInfo = async () => {
    try {
      const response = await fetch('/api/business-info')
      if (response.ok) {
        const data = await response.json()
        setBusinessInfo(data)
      }
    } catch (error) {
      console.error('Error loading business info:', error)
    }
  }

  // Translation function
  const t = (key) => {
    const translations = {
      fr: {
        'nav.home': 'Accueil',
        'nav.treatments': 'Soins',
        'nav.express': 'Massages Express',
        'nav.rituals': 'Rituels Signature',
        'nav.offers': 'Offres & Abonnements',
        'nav.professionals': 'Espace Pro',
        'nav.contact': 'Contact',
        'hero.title': 'Body Temple',
        'hero.subtitle': 'Massage & Spa',
        'hero.slogan': 'Un sanctuaire. Une expérience. Un art.',
        'hero.description': 'Découvrez nos soins luxueux dans un cadre de 157 m² dédié au bien-être et à la sérénité.',
        'booking.cta': 'Réserver Maintenant',
        'booking.byTreatment': 'Réserver par Soin',
        'booking.byTime': 'Réserver par Créneau',
        'booking.giftCard': 'Carte Cadeau',
        'treatments.title': 'Massages Classiques & Thérapeutiques',
        'express.title': 'Massages Express & Soins Beauté',
        'rituals.title': 'Rituels Signature',
        'rituals.subtitle': 'Expériences VIP exclusives dans notre salle marbre',
        'offers.title': 'Offres & Abonnements',
        'offers.subtitle': 'Formules avantageuses pour profiter régulièrement',
        'professionals.title': 'Espace Professionnel',
        'professionals.subtitle': 'Adhésions premium pour thérapeutes certifiés',
        'contact.title': 'Contact',
        'footer.rights': 'Tous droits réservés',
      },
      en: {
        'nav.home': 'Home',
        'nav.treatments': 'Treatments',
        'nav.express': 'Express Massages',
        'nav.rituals': 'Signature Rituals',
        'nav.offers': 'Offers & Memberships',
        'nav.professionals': 'Pro Space',
        'nav.contact': 'Contact',
        'hero.title': 'Body Temple',
        'hero.subtitle': 'Massage & Spa',
        'hero.slogan': 'A sanctuary. An experience. An art.',
        'hero.description': 'Discover luxury treatments in our 157 m² space dedicated to wellness and serenity.',
        'booking.cta': 'Book Now',
        'booking.byTreatment': 'Book by Treatment',
        'booking.byTime': 'Book by Time Slot',
        'booking.giftCard': 'Gift Card',
        'treatments.title': 'Classic & Therapeutic Massages',
        'express.title': 'Express Massages & Beauty Care',
        'rituals.title': 'Signature Rituals',
        'rituals.subtitle': 'Exclusive VIP experiences in our marble room',
        'offers.title': 'Offers & Memberships',
        'offers.subtitle': 'Advantageous packages for regular treatments',
        'professionals.title': 'Professional Space',
        'professionals.subtitle': 'Premium memberships for certified therapists',
        'contact.title': 'Contact',
        'footer.rights': 'All rights reserved',
      }
    }
    
    return translations[currentLanguage]?.[key] || key
  }

  // CHARGER DONNÉES DYNAMIQUES DEPUIS API
  useEffect(() => {
    loadData()
  }, [currentLanguage])

  const loadData = async () => {
    try {
      // Charger offres dynamiques depuis l'API (SYNCHRONISATION ADMIN → FRONT)
      const offersResponse = await fetch('/api/offers', {
        headers: { 'Accept-Language': currentLanguage }
      })
      if (offersResponse.ok) {
        const offersData = await offersResponse.json()
        
        // REMPLACER LES DONNÉES STATIQUES PAR LES DONNÉES DYNAMIQUES
        const packsSeances = offersData.filter(offer => offer.category === 'pack_seances' && offer.featured_home)
        const formulesMenuelles = offersData.filter(offer => offer.category === 'formule_mensuelle' && offer.featured_home)
        const cartesCadeaux = offersData.filter(offer => 
          (offer.category === 'carte_cadeau' || offer.category === 'carte_cadeau_experience') && offer.featured_home
        )
        
        // MAPPER VERS LE FORMAT ATTENDU PAR LA HOMEPAGE
        const mappedOffers = [
          // PACKS SÉANCES
          ...packsSeances.map(pack => ({
            id: pack.id,
            type: 'seances',
            name: pack.title,
            description: pack.description,
            price: pack.price,
            originalPrice: pack.originalPrice,
            savings: pack.savings,
            benefits: pack.benefits || []
          })),
          // FORMULES MENSUELLES  
          ...formulesMenuelles.map(formule => ({
            id: formule.id,
            type: 'monthly',
            name: formule.title,
            description: formule.description,
            price: formule.price,
            originalPrice: formule.originalPrice,
            savings: formule.savings,
            benefits: formule.benefits || []
          })),
          // CARTES CADEAUX
          ...cartesCadeaux.map(carte => ({
            id: carte.id,
            type: carte.category === 'carte_cadeau_experience' ? 'gift-experience' : 'gift',
            name: carte.title,
            description: carte.description,
            price: carte.price,
            duration: carte.duration,
            benefits: carte.benefits || []
          }))
        ]
        
        setOffers(mappedOffers)
        console.log('OFFRES DYNAMIQUES CHARGÉES:', mappedOffers.length)
        console.log('- Packs Séances:', packsSeances.length)
        console.log('- Formules Mensuelles:', formulesMenuelles.length) 
        console.log('- Cartes Cadeaux:', cartesCadeaux.length)
        
        // NE PLUS CHARGER LES DONNÉES STATIQUES SI API FONCTIONNE
        loadClassicTreatments()
        loadExpressTreatments()
        loadRituals()
        loadMemberships()
        
        return
      }

      // FALLBACK: Si API offres ne fonctionne pas, charger données statiques
      console.warn('API offres indisponible, utilisation données statiques')
      loadClassicTreatments()
      loadExpressTreatments()
      loadRituals()
      loadMemberships()
      loadOffers()
      
    } catch (error) {
      console.error('Erreur chargement données:', error)
      // Fallback vers données statiques
      loadClassicTreatments()
      loadExpressTreatments()
      loadRituals()
      loadMemberships()
      loadOffers()
    }
  }

  const loadClassicTreatments = () => {
    // MASSAGES CLASSIQUES & THÉRAPEUTIQUES
    setClassicTreatments([
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Massage Relaxation' : 'Relaxation Massage',
        description: currentLanguage === 'fr' ? 'Massage complet du corps pour une détente profonde et durable' : 'Full body massage for deep and lasting relaxation',
        durations: [{ duration: 60, price: 120 }],
        image: images.spa1
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Massage Relaxation Duo' : 'Couples Relaxation Massage',
        description: currentLanguage === 'fr' ? 'Expérience relaxante à partager dans notre salle double premium' : 'Relaxing experience to share in our premium double room',
        durations: [{ duration: 60, price: 220 }],
        image: images.spa2
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Massage Oriental' : 'Oriental Massage',
        description: currentLanguage === 'fr' ? 'Rituel ancestral avec savon noir et techniques orientales, purifiant et profondément relaxant' : 'Ancestral ritual with black soap and oriental techniques, purifying and deeply relaxing',
        durations: [{ duration: 60, price: 140 }],
        image: images.spa3
      },
      {
        id: 4,
        name: currentLanguage === 'fr' ? 'Massage Balinais' : 'Balinese Massage',
        description: currentLanguage === 'fr' ? 'Pressions douces, huiles chaudes et étirements selon la tradition balinaise' : 'Gentle pressure, warm oils and stretching according to Balinese tradition',
        durations: [{ duration: 90, price: 180 }],
        image: images.spa4
      },
      {
        id: 5,
        name: currentLanguage === 'fr' ? 'Massage Thaï Traditionnel' : 'Traditional Thai Massage',
        description: currentLanguage === 'fr' ? 'Techniques ancestrales thaïlandaises authentiques avec étirements et pressions' : 'Authentic traditional Thai techniques with stretching and pressure',
        durations: [{ duration: 90, price: 180 }],
        image: images.spa1
      },
      {
        id: 6,
        name: currentLanguage === 'fr' ? 'Massage Japonais Shiatsu' : 'Japanese Shiatsu Massage',
        description: currentLanguage === 'fr' ? 'Pressions ciblées selon la médecine traditionnelle japonaise pour rééquilibrer l\'énergie' : 'Targeted pressure according to traditional Japanese medicine to rebalance energy',
        durations: [{ duration: 60, price: 150 }],
        image: images.spa2
      },
      {
        id: 7,
        name: currentLanguage === 'fr' ? 'Massage Sportif' : 'Sports Massage',
        description: currentLanguage === 'fr' ? 'Récupération musculaire et amélioration des performances sportives' : 'Muscle recovery and sports performance enhancement',
        durations: [{ duration: 60, price: 140 }],
        image: images.spa3
      },
      {
        id: 8,
        name: currentLanguage === 'fr' ? 'Massage aux Ventouses' : 'Cupping Massage',
        description: currentLanguage === 'fr' ? 'Thérapie par ventouses pour détoxification profonde et circulation sanguine' : 'Cupping therapy for deep detoxification and blood circulation',
        durations: [{ duration: 45, price: 130 }],
        image: images.spa4
      }
    ])
  }

  const loadExpressTreatments = () => {
    // MASSAGES EXPRESS & SOINS BEAUTÉ
    setExpressTreatments([
      {
        id: 9,
        name: currentLanguage === 'fr' ? 'Massage Express Épaules & Nuque' : 'Express Shoulder & Neck Massage',
        description: currentLanguage === 'fr' ? 'Détente ciblée pour soulager tensions et stress du quotidien' : 'Targeted relaxation to relieve daily tension and stress',
        durations: [{ duration: 20, price: 60 }, { duration: 30, price: 80 }],
        image: images.spa1
      },
      {
        id: 10,
        name: currentLanguage === 'fr' ? 'Massage Express Dos' : 'Express Back Massage',
        description: currentLanguage === 'fr' ? 'Soin rapide et efficace pour détendre le dos et les lombaires' : 'Quick and effective treatment to relax back and lower back',
        durations: [{ duration: 30, price: 80 }],
        image: images.spa2
      },
      {
        id: 11,
        name: currentLanguage === 'fr' ? 'Soin Visage Express' : 'Express Facial Care',
        description: currentLanguage === 'fr' ? 'Nettoyage et hydratation express pour un éclat immédiat' : 'Express cleansing and hydration for immediate radiance',
        durations: [{ duration: 30, price: 80 }],
        image: images.spa3
      },
      {
        id: 12,
        name: currentLanguage === 'fr' ? 'Soin des Mains' : 'Hand Care',
        description: currentLanguage === 'fr' ? 'Manucure express et soin hydratant pour des mains parfaites' : 'Express manicure and moisturizing treatment for perfect hands',
        durations: [{ duration: 30, price: 70 }],
        image: images.spa4
      },
      {
        id: 13,
        name: currentLanguage === 'fr' ? 'Soin des Pieds' : 'Foot Care',
        description: currentLanguage === 'fr' ? 'Pédicure express et soin réparateur pour des pieds sublimés' : 'Express pedicure and restorative treatment for beautiful feet',
        durations: [{ duration: 30, price: 80 }],
        image: images.spa1
      },
      {
        id: 14,
        name: currentLanguage === 'fr' ? 'Combo Mains & Pieds' : 'Hands & Feet Combo',
        description: currentLanguage === 'fr' ? 'Soin complet mains et pieds pour une beauté totale' : 'Complete hand and foot treatment for total beauty',
        durations: [{ duration: 60, price: 140 }],
        image: images.spa2
      }
    ])
  }

  const loadRituals = () => {
    // RITUELS SIGNATURE VIP AVEC DESCRIPTIONS ÉLÉGANTES
    setRituals([
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Rituel Émeraude' : 'Emerald Ritual',
        description: currentLanguage === 'fr' ? 'Expérience complète dans la salle VIP en marbre, avec sauna bio et massage exclusif, accompagné d\'un rituel au savon noir et d\'une cérémonie du thé persan' : 'Complete experience in the marble VIP room, with bio sauna and exclusive massage, accompanied by a black soap ritual and Persian tea ceremony',
        totalDuration: 120,
        totalPrice: 350,
        image: images.hero,
        includes: ['Sauna bio 30min', 'Massage relaxant 60min', 'Savon noir & gommage', 'Cérémonie du thé persan']
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Rituel Or' : 'Gold Ritual',
        description: currentLanguage === 'fr' ? 'Forfait prestige combinant sauna bio, massage relaxant et soins personnalisés pour une détente absolue' : 'Prestige package combining bio sauna, relaxing massage and personalized treatments for absolute relaxation',
        totalDuration: 90,
        totalPrice: 280,
        image: images.spa1,
        includes: ['Sauna bio 20min', 'Massage oriental 60min', 'Gommage savon noir', 'Thé & collations']
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Rituel Prestige' : 'Prestige Ritual',
        description: currentLanguage === 'fr' ? 'Expérience ultime pour deux personnes, incluant hammam, massage duo et cérémonie multisensorielle dans notre VIP room' : 'Ultimate experience for two people, including hammam, couples massage and multisensory ceremony in our VIP room',
        totalDuration: 150,
        totalPrice: 450,
        image: images.spa2,
        includes: ['Hammam marbre 30min', 'Massage duo 90min', 'Cérémonie multisensorielle', 'Espace lounge VIP']
      }
    ])
  }

  const loadOffers = () => {
    // OFFRES & ABONNEMENTS COMPLETS
    setOffers([
      // ABONNEMENTS SÉANCES
      {
        id: 1,
        type: 'seances',
        name: currentLanguage === 'fr' ? 'Pack Sérénité' : 'Serenity Pack',
        description: currentLanguage === 'fr' ? '10 séances massage relaxation' : '10 relaxation massage sessions',
        price: 1100,
        originalPrice: 1200,
        savings: 100,
        benefits: currentLanguage === 'fr' ? 
          ['10 massages relaxation 60min', 'Validité 12 mois', 'Réservation prioritaire', 'Économie CHF 100'] : 
          ['10 relaxation massages 60min', 'Valid 12 months', 'Priority booking', 'Save CHF 100']
      },
      {
        id: 2,
        type: 'seances',
        name: currentLanguage === 'fr' ? 'Pack Vitalité' : 'Vitality Pack',
        description: currentLanguage === 'fr' ? '20 séances massage mixte' : '20 mixed massage sessions',
        price: 2000,
        originalPrice: 2400,
        savings: 400,
        benefits: currentLanguage === 'fr' ? 
          ['20 massages au choix', 'Validité 18 mois', 'Accès rituels réduits', 'Économie CHF 400'] : 
          ['20 massages of choice', 'Valid 18 months', 'Reduced ritual access', 'Save CHF 400']
      },
      {
        id: 3,
        type: 'seances',
        name: currentLanguage === 'fr' ? 'Pack Évasion' : 'Escape Pack',
        description: currentLanguage === 'fr' ? '30 séances tous services' : '30 sessions all services',
        price: 2800,
        originalPrice: 3600,
        savings: 800,
        benefits: currentLanguage === 'fr' ? 
          ['30 séances tous soins', 'Validité 24 mois', 'Rituels inclus', 'Économie CHF 800'] : 
          ['30 sessions all treatments', 'Valid 24 months', 'Rituals included', 'Save CHF 800']
      },
      // OFFRES MENSUELLES - CORRIGÉES SELON SPECS
      {
        id: 4,
        type: 'monthly',
        name: currentLanguage === 'fr' ? 'Formule Bronze Mensuelle' : 'Monthly Bronze Formula',
        description: currentLanguage === 'fr' ? '2 séances par mois' : '2 sessions per month',
        price: 180,
        originalPrice: 240,
        savings: 60,
        benefits: currentLanguage === 'fr' ? 
          ['2 séances par mois', 'Engagement 6 mois minimum', 'Résiliation simple', 'Économie CHF 60'] : 
          ['2 sessions per month', '6-month minimum commitment', 'Easy cancellation', 'Save CHF 60']
      },
      {
        id: 5,
        type: 'monthly',
        name: currentLanguage === 'fr' ? 'Formule Gold Mensuelle' : 'Monthly Gold Formula',
        description: currentLanguage === 'fr' ? '4 séances par mois' : '4 sessions per month',
        price: 320,
        originalPrice: 480,
        savings: 160,
        benefits: currentLanguage === 'fr' ? 
          ['4 séances par mois', 'Économie importante', 'Priorité de réservation', 'Économie CHF 160'] : 
          ['4 sessions per month', 'Significant savings', 'Booking priority', 'Save CHF 160']
      },
      {
        id: 6,
        type: 'monthly',
        name: currentLanguage === 'fr' ? 'Formule Émeraude VIP Mensuelle' : 'Monthly Emerald VIP Formula',
        description: currentLanguage === 'fr' ? '6 séances par mois + sauna privé inclus' : '6 sessions per month + private sauna included',
        price: 450,
        originalPrice: 720,
        savings: 270,
        benefits: currentLanguage === 'fr' ? 
          ['6 séances par mois', 'Accès sauna privé inclus', '1 rituel spa par mois offert', 'Économie CHF 270'] : 
          ['6 sessions per month', 'Private sauna access included', '1 spa ritual per month included', 'Save CHF 270']
      },
      // CARTES CADEAUX - CORRIGÉES SELON SPECS
      {
        id: 7,
        type: 'gift',
        name: currentLanguage === 'fr' ? 'Carte Cadeau CHF 100' : 'Gift Card CHF 100',
        description: currentLanguage === 'fr' ? 'Montant fixe 100 CHF' : 'Fixed amount CHF 100',
        price: 100,
        benefits: currentLanguage === 'fr' ? 
          ['Montant CHF 100', 'Validité 24 mois', 'Tous services inclus', 'Code unique + QR'] : 
          ['Amount CHF 100', 'Valid 24 months', 'All services included', 'Unique code + QR']
      },
      {
        id: 8,
        type: 'gift',
        name: currentLanguage === 'fr' ? 'Carte Cadeau CHF 200' : 'Gift Card CHF 200',
        description: currentLanguage === 'fr' ? 'Montant fixe 200 CHF' : 'Fixed amount CHF 200',
        price: 200,
        benefits: currentLanguage === 'fr' ? 
          ['Montant CHF 200', 'Validité 24 mois', 'Tous services inclus', 'Code unique + QR'] : 
          ['Amount CHF 200', 'Valid 24 months', 'All services included', 'Unique code + QR']
      },
      {
        id: 9,
        type: 'gift',
        name: currentLanguage === 'fr' ? 'Carte Cadeau CHF 500' : 'Gift Card CHF 500',
        description: currentLanguage === 'fr' ? 'Montant fixe 500 CHF' : 'Fixed amount CHF 500',
        price: 500,
        benefits: currentLanguage === 'fr' ? 
          ['Montant CHF 500', 'Validité 24 mois', 'Tous services inclus', 'Code unique + QR'] : 
          ['Amount CHF 500', 'Valid 24 months', 'All services included', 'Unique code + QR']
      },
      // EXPÉRIENCES CADEAUX
      {
        id: 10,
        type: 'gift-experience',
        name: currentLanguage === 'fr' ? 'Massage Relaxant (60 min)' : 'Relaxing Massage (60 min)',
        description: currentLanguage === 'fr' ? 'Expérience massage relaxant' : 'Relaxing massage experience',
        price: 120,
        duration: 60,
        benefits: currentLanguage === 'fr' ? 
          ['Massage relaxant 60 minutes', 'Thérapeute au choix', 'Validité 12 mois', 'Coffret premium'] : 
          ['60-minute relaxing massage', 'Therapist of choice', 'Valid 12 months', 'Premium gift box']
      },
      {
        id: 11,
        type: 'gift-experience',
        name: currentLanguage === 'fr' ? 'Massage Relaxant (90 min)' : 'Relaxing Massage (90 min)',
        description: currentLanguage === 'fr' ? 'Expérience massage relaxant prolongé' : 'Extended relaxing massage experience',
        price: 160,
        duration: 90,
        benefits: currentLanguage === 'fr' ? 
          ['Massage relaxant 90 minutes', 'Thérapeute au choix', 'Validité 12 mois', 'Coffret premium'] : 
          ['90-minute relaxing massage', 'Therapist of choice', 'Valid 12 months', 'Premium gift box']
      },
      {
        id: 12,
        type: 'gift-experience',
        name: currentLanguage === 'fr' ? 'Massage Thérapeutique (90 min)' : 'Therapeutic Massage (90 min)',
        description: currentLanguage === 'fr' ? 'Expérience massage thérapeutique' : 'Therapeutic massage experience',
        price: 180,
        duration: 90,
        benefits: currentLanguage === 'fr' ? 
          ['Massage thérapeutique 90 minutes', 'Techniques spécialisées', 'Validité 12 mois', 'Consultation incluse'] : 
          ['90-minute therapeutic massage', 'Specialized techniques', 'Valid 12 months', 'Consultation included']
      },
      {
        id: 13,
        type: 'gift-experience',
        name: currentLanguage === 'fr' ? 'Rituel Émeraude Duo (120 min)' : 'Emerald Duo Ritual (120 min)',
        description: currentLanguage === 'fr' ? 'Expérience VIP pour deux personnes' : 'VIP experience for two people',
        price: 350,
        duration: 120,
        benefits: currentLanguage === 'fr' ? 
          ['Rituel duo 120 minutes', 'Sauna privé inclus', 'Cérémonie du thé', 'Salle VIP exclusive'] : 
          ['120-minute duo ritual', 'Private sauna included', 'Tea ceremony', 'Exclusive VIP room']
      }
    ])
  }

  const loadMemberships = () => {
    // ADHÉSIONS PROFESSIONNELLES UNIQUEMENT
    setMemberships([
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Adhésion Argent Pro' : 'Silver Pro Membership',
        description: currentLanguage === 'fr' ? 'Location flexible par heure' : 'Flexible hourly rental',
        price: 280,
        benefits: currentLanguage === 'fr' ? 
          ['Location max 10h/mois', 'Accès cabines standard', 'Support technique', 'Validation Body Temple'] : 
          ['Max 10h/month rental', 'Standard cabin access', 'Technical support', 'Body Temple validation']
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Adhésion Or Pro' : 'Gold Pro Membership',
        description: currentLanguage === 'fr' ? 'Créneaux réservés hebdomadaires' : 'Weekly reserved slots',
        price: 450,
        benefits: currentLanguage === 'fr' ? 
          ['Accès illimité cabines premium', 'Fiche profil sur notre site', 'Marketing Body Temple', 'Réseau exclusif'] : 
          ['Unlimited premium cabin access', 'Profile on our site', 'Body Temple marketing', 'Exclusive network'],
        popular: true
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Adhésion Émeraude Pro' : 'Emerald Pro Membership',
        description: currentLanguage === 'fr' ? 'Forfait mensuel VIP avec visibilité accrue' : 'VIP monthly package with increased visibility',
        price: 680,
        benefits: currentLanguage === 'fr' ? 
          ['Accès illimité + cabines VIP', 'Co-création rituels signature', 'Visibilité Instagram & newsletter', 'Events exclusifs'] : 
          ['Unlimited access + VIP cabins', 'Co-created signature rituals', 'Instagram & newsletter visibility', 'Exclusive events']
      }
    ])
  }

  const openMembershipFlow = (offer) => {
    // Ouvrir le modal d'abonnement dédié
    sessionStorage.setItem('selectedMembership', JSON.stringify(offer))
    setMembershipModalOpen(true)
  }

  const openGiftCardFlow = (offer) => {
    // Pre-select gift card in booking flow
    setBookingType('gift')
    setBookingModalOpen(true)
    
    setTimeout(() => {
      // Transform gift card to treatment-like structure for booking flow
      const giftCardAsTreatment = {
        id: offer.id,
        name: offer.name,
        description: offer.description,
        durations: [{ duration: offer.duration || 60, price: offer.price }],
        category: 'gift-card',
        isGiftCard: true
      }
      
      window.dispatchEvent(new CustomEvent('preselectTreatment', { 
        detail: { 
          treatment: giftCardAsTreatment,
          skipToStep2: false, // Stay at step 1 to show pre-selected choice
          isGiftCard: true
        } 
      }))
    }, 100)
  }

  const openBookingModal = (type, treatmentId = null, ritualId = null) => {
    setBookingType(type)
    setBookingModalOpen(true)
    
    // Présélectionner selon le type de service
    if (treatmentId && type === 'treatment') {
      const selectedTreat = [...classicTreatments, ...expressTreatments].find(t => t.id === treatmentId)
      if (selectedTreat) {
        setTimeout(() => {
          // DIFFÉRENCIATION SELON CATÉGORIE
          if (selectedTreat.category === 'classique' || selectedTreat.category === 'therapeutique') {
            // CLASSIQUES/THÉRAPEUTIQUES : Rester étape 1 pour choix durée
            window.dispatchEvent(new CustomEvent('preselectTreatment', { 
              detail: { 
                treatment: selectedTreat,
                skipToStep2: false // RESTER ÉTAPE 1 POUR CHOISIR DURÉE
              } 
            }))
          } else {
            // EXPRESS/BEAUTÉ : Passage direct étape 2 comme rituels
            window.dispatchEvent(new CustomEvent('preselectTreatment', { 
              detail: { 
                treatment: selectedTreat,
                skipToStep2: true // PASSAGE DIRECT ÉTAPE 2
              } 
            }))
          }
        }, 100)
      }
    } else if (ritualId && type === 'ritual') {
      const selectedRitual = rituals.find(r => r.id === ritualId)
      if (selectedRitual) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('preselectRitual', { 
            detail: { ritual: selectedRitual } 
          }))
        }, 100)
      }
    }
  }

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* NAVIGATION AVEC BODY TEMPLE + MASSAGE & SPA LISIBLES */}
      <nav className="nav-luxury">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo avec slogan - ONLY DYNAMIC, NO STATIC */}
            <div className="flex items-center space-x-2 md:space-x-4">
              {businessInfo.logoUrl ? (
                <img 
                  src={businessInfo.logoUrl}
                  alt={businessInfo.name}
                  className="h-14 w-14 md:h-18 md:w-18 object-contain"
                />
              ) : (
                <div className="h-14 w-14 md:h-18 md:w-18 bg-emerald-800 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">BT</span>
                </div>
              )}
              <div className="flex flex-col">
                <span className="logo-luxury text-xl md:text-2xl tracking-wide">
                  {businessInfo.name}
                </span>
                <span className="logo-luxury text-xs md:text-sm font-prestige tracking-wide opacity-90">
                  {businessInfo.slogan}
                </span>
              </div>
            </div>
            
            {/* Desktop Navigation - Luxury Menu with proper spacing */}
            <div className="hidden xl:flex items-center space-x-8">
              <a href="#treatments" className="nav-link tracking-wide text-sm">Nos soins</a>
              <a href="#express" className="nav-link tracking-wide text-sm">Soins express</a>
              <a href="#rituals" className="nav-link tracking-wide text-sm">Nos rituels</a>
              <a href="#offers" className="nav-link tracking-wide text-sm">Nos offres & abonnements</a>
              <a href="#giftcards" className="nav-link tracking-wide text-sm">Cartes cadeaux</a>
              <a href="#contact" className="nav-link tracking-wide text-sm">Contact</a>
            </div>

            {/* Navigation for medium screens */}
            <div className="hidden lg:flex xl:hidden items-center space-x-4">
              <a href="#treatments" className="nav-link text-sm">Soins</a>
              <a href="#express" className="nav-link text-sm">Express</a>
              <a href="#rituals" className="nav-link text-sm">Rituels</a>
              <a href="#offers" className="nav-link text-sm">Offres</a>
              <a href="#giftcards" className="nav-link text-sm">Cadeaux</a>
              <a href="#contact" className="nav-link text-sm">Contact</a>
            </div>

            {/* CTA & Language Buttons + Login Button */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')}
                className="nav-link text-xs px-2 py-1.5 min-w-[32px]"
              >
                {currentLanguage === 'fr' ? 'EN' : 'FR'}
              </Button>
              <Button 
                className="btn-spa-refined text-xs px-3 py-1.5"
                onClick={() => openBookingModal('treatment')}
              >
                {t('booking.cta')}
              </Button>
              <Button 
                onClick={() => window.location.href = '/login'}
                className="btn-spa-refined-emerald text-xs px-3 py-1.5"
              >
                Login
              </Button>
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden text-gold-prestige p-1 ml-2"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu - Lisibilité Assurée */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-gold-prestige/20 pt-4">
              <div className="flex flex-col space-y-3">
                <a href="#treatments" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.treatments')}</a>
                <a href="#express" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.express')}</a>
                <a href="#rituals" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.rituals')}</a>
                <a href="#offers" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.offers')}</a>
                <a href="/pro/login" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.professionals')}</a>
                <a href="#contact" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.contact')}</a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* HERO SECTION - TITRES RAPPROCHÉS */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-luxury absolute inset-0 z-10"></div>
        <img 
          src={images.hero} 
          alt="Luxury spa interior"
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        <div className="relative z-20 text-center text-white max-w-6xl mx-auto px-4 py-8">
          {/* Titre principal + sous-titre TRÈS PROCHES */}
          <div className="mb-6 md:mb-8">
            <h1 className="text-4xl md:text-7xl lg:text-9xl font-luxury font-light mb-1 md:mb-2 tracking-wider hero-text-shadow">
              {t('hero.title')}
            </h1>
            
            {/* Sous-titre RAPPROCHÉ avec même couleur or */}
            <p className="text-xl md:text-3xl lg:text-4xl font-luxury font-light text-gold-prestige hero-text-shadow -mt-2 md:-mt-4">
              {t('hero.subtitle')}
            </p>
          </div>
          
          {/* Slogan avec style arabesque */}
          <div className="arabesque-border mb-6 md:mb-8">
            <p className="text-base md:text-xl lg:text-2xl font-light max-w-3xl mx-auto leading-relaxed hero-text-shadow opacity-95">
              {t('hero.slogan')}
            </p>
          </div>
          
          {/* Description luxury */}
          <p className="text-sm md:text-lg mb-8 md:mb-16 max-w-2xl mx-auto text-gray-200 hero-text-shadow opacity-90 leading-relaxed">
            {t('hero.description')}
          </p>
          
          {/* Boutons CTA - Raffinés */}
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 justify-center items-center">
            <Button 
              size="lg" 
              className="btn-spa-refined text-xs px-5 py-2 w-full sm:w-auto shadow-lg transform hover:scale-105 transition-transform duration-300"
              onClick={() => openBookingModal('treatment')}
            >
              <CalendarDays className="mr-2 h-3 w-3" />
              {t('booking.byTreatment')}
            </Button>
            
            <Button 
              size="lg" 
              className="btn-spa-refined-outline text-xs px-5 py-2 w-full sm:w-auto shadow-lg transform hover:scale-105 transition-transform duration-300"
              onClick={() => openBookingModal('time')}
            >
              <Clock className="mr-2 h-3 w-3" />
              {t('booking.byTime')}
            </Button>
            
            <Button 
              size="lg" 
              className="btn-spa-refined-emerald text-xs px-5 py-2 w-full sm:w-auto shadow-lg transform hover:scale-105 transition-transform duration-300"
            >
              <Gift className="mr-2 h-3 w-3" />
              {t('booking.giftCard')}
            </Button>
          </div>
        </div>
      </section>

      {/* MASSAGES CLASSIQUES & THÉRAPEUTIQUES */}
      <section id="treatments" className="py-12 md:py-20 bg-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-gold mb-4">{t('treatments.title')}</h2>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-gold-prestige to-emerald-rich mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {classicTreatments.map(treatment => (
              <Card key={treatment.id} className="card-luxury card-aligned overflow-hidden">
                <div className="aspect-video relative">
                  <img 
                    src={treatment.image || images.spa1} 
                    alt={treatment.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4 md:p-6 card-body">
                  <CardTitle className="text-lg md:text-xl mb-2 heading-gold">{treatment.name}</CardTitle>
                  <CardDescription className="mb-4 text-luxury text-sm md:text-base">{treatment.description}</CardDescription>
                  
                  {/* PRICING DISPLAY ÉLÉGANT */}
                  <div className="treatment-pricing mb-4">
                    {treatment.durations?.map(d => (
                      <div key={d.duration} className="price-badge">
                        {d.duration}min - CHF {d.price}
                      </div>
                    ))}
                  </div>
                  
                  <div className="card-footer">
                    <Button 
                      className="btn w-full btn-spa-refined text-xs mt-auto"
                      onClick={() => openBookingModal('treatment', treatment.id)}
                    >
                      Réserver ce soin
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* MASSAGES EXPRESS & SOINS BEAUTÉ */}
      <section id="express" className="py-12 md:py-20 bg-gradient-to-br from-charcoal/50 to-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-emerald mb-4">{t('express.title')}</h2>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-emerald-rich to-gold-prestige mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {expressTreatments.map(treatment => (
              <Card key={treatment.id} className="card-luxury card-aligned overflow-hidden">
                <div className="aspect-video relative">
                  <img 
                    src={treatment.image || images.spa1} 
                    alt={treatment.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4 md:p-6 card-body">
                  <CardTitle className="text-lg md:text-xl mb-2 heading-gold">{treatment.name}</CardTitle>
                  <CardDescription className="mb-4 text-luxury text-sm md:text-base">{treatment.description}</CardDescription>
                  
                  <div className="treatment-pricing mb-4">
                    {treatment.durations?.map(d => (
                      <div key={d.duration} className="price-badge">
                        {d.duration}min - CHF {d.price}
                      </div>
                    ))}
                  </div>
                  
                  <div className="card-footer">
                    <Button 
                      className="btn w-full btn-spa-refined text-xs mt-auto"
                      onClick={() => openBookingModal('treatment', treatment.id)}
                    >
                      Réserver ce soin
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* RITUELS SIGNATURE VIP - DESCRIPTIONS ÉLÉGANTES */}
      <section id="rituals" className="py-12 md:py-20 bg-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-emerald mb-4">{t('rituals.title')}</h2>
            <p className="text-base md:text-lg text-luxury max-w-3xl mx-auto mb-6">{t('rituals.subtitle')}</p>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-emerald-rich to-gold-prestige mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            {rituals.map(ritual => (
              <Card key={ritual.id} className="card-luxury card-aligned overflow-hidden">
                <div className="aspect-[4/3] relative">
                  <img 
                    src={ritual.image || images.hero} 
                    alt={ritual.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <Badge className="bg-gold-prestige text-deep-black mb-2 font-medium text-xs">VIP</Badge>
                    <h3 className="text-lg md:text-xl font-luxury">{ritual.name}</h3>
                  </div>
                </div>
                <CardContent className="p-4 md:p-6 card-body">
                  <CardDescription className="mb-4 text-luxury text-sm">{ritual.description}</CardDescription>
                  
                  {/* INCLUSIONS */}
                  <ul className="space-y-1 text-luxury text-xs mb-4">
                    {ritual.includes?.map((item, idx) => (
                      <li key={idx} className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-gold-prestige rounded-full mr-2 flex-shrink-0"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-luxury">
                      <Clock className="h-4 w-4 mr-1" />
                      <span className="text-sm">{ritual.totalDuration} min</span>
                    </div>
                    <div className="text-xl font-bold heading-gold">
                      CHF {ritual.totalPrice}
                    </div>
                  </div>
                  
                  <div className="card-footer">
                    <Button 
                      className="btn w-full btn-spa-refined-emerald text-xs"
                      onClick={() => openBookingModal('ritual', null, ritual.id)}
                    >
                      Réserver ce Rituel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* OFFRES & ABONNEMENTS - FLUX COMPLET */}
      <section id="offers" className="py-12 md:py-20 bg-gradient-to-br from-charcoal/50 to-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-gold mb-4">{t('offers.title')}</h2>
            <p className="text-base md:text-lg text-luxury max-w-2xl mx-auto mb-6">{t('offers.subtitle')}</p>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-gold-prestige to-emerald-rich mx-auto"></div>
          </div>
          
          {/* ABONNEMENTS SÉANCES */}
          <div className="mb-16">
            <h3 className="text-xl md:text-2xl font-luxury heading-emerald mb-8 text-center">Abonnements Séances</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
              {offers.filter(offer => offer.type === 'seances').map((offer, index) => (
                <Card key={offer.id} className={`card-luxury card-aligned relative ${index === 1 ? 'border-2 border-gold-prestige/50' : ''}`}>
                  {index === 1 && (
                    <div className="badge-populaire">
                      <Star className="h-3 w-3 mr-1 inline" />
                      POPULAIRE
                    </div>
                  )}
                  <CardContent className="p-6 text-center card-body">
                    <CardTitle className="text-xl heading-gold mb-2">{offer.name}</CardTitle>
                    <CardDescription className="mb-4 text-luxury text-sm">{offer.description}</CardDescription>
                    <div className="mb-2">
                      <div className="text-2xl heading-gold font-bold">CHF {offer.price.toLocaleString()}</div>
                      {offer.originalPrice && (
                        <div className="text-sm text-visible opacity-75 line-through">CHF {offer.originalPrice.toLocaleString()}</div>
                      )}
                      {offer.savings && (
                        <div className="text-economy mt-2">✨ Économie CHF {offer.savings}</div>
                      )}
                    </div>
                    <ul className="space-y-1 text-luxury text-xs mb-6">
                      {offer.benefits?.map((benefit, idx) => (
                        <li key={idx} className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-emerald-rich rounded-full mr-2 flex-shrink-0"></div>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                    <div className="card-footer">
                      <Button 
                        className={`btn w-full text-xs ${index === 1 ? 'btn-spa-refined' : 'btn-spa-refined-emerald'}`}
                        onClick={() => openMembershipFlow(offer)}
                      >
                        Souscrire
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* FORMULES MENSUELLES */}
          <div className="mb-16">
            <h3 className="text-xl md:text-2xl font-luxury heading-emerald mb-8 text-center">Formules Mensuelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
              {offers.filter(offer => offer.type === 'monthly').map(offer => (
                <Card key={offer.id} className="card-luxury card-aligned">
                  <CardContent className="p-6 card-body">
                    <CardTitle className="text-xl heading-gold mb-2">{offer.name}</CardTitle>
                    <CardDescription className="mb-4 text-luxury text-sm">{offer.description}</CardDescription>
                    <div className="text-2xl heading-gold mb-4">CHF {offer.price}/mois</div>
                    <ul className="space-y-2 text-luxury text-xs mb-6">
                      {offer.benefits?.map((benefit, idx) => (
                        <li key={idx} className="flex items-center">
                          <div className="w-1.5 h-1.5 bg-emerald-rich rounded-full mr-2 flex-shrink-0"></div>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                    <div className="card-footer">
                      <Button 
                        className="btn w-full btn-spa-refined-outline text-xs"
                        onClick={() => openMembershipFlow(offer)}
                      >
                        S'abonner
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CARTES CADEAUX - SECTION AMÉLIORÉE */}
          <div id="giftcards">
            <h3 className="text-xl md:text-2xl font-luxury heading-emerald mb-4 text-center">Choisissez votre carte cadeau</h3>
            
            {/* MONTANTS FIXES */}
            <div className="mb-8">
              <h4 className="text-lg heading-gold mb-6 text-center">Montants Fixes</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
                {offers.filter(offer => offer.type === 'gift' && [100, 200, 500].includes(offer.price)).map(offer => (
                  <Card key={offer.id} className="card-luxury card-aligned hover:scale-105 transition-transform">
                    <CardContent className="p-6 text-center card-body">
                      <div className="mb-4">
                        <Gift className="h-10 w-10 text-gold-prestige mx-auto mb-3" />
                        <CardTitle className="text-xl heading-gold mb-2">CHF {offer.price}</CardTitle>
                        <CardDescription className="text-luxury text-sm">{offer.description}</CardDescription>
                      </div>
                      
                      <ul className="space-y-2 text-luxury text-xs mb-6 text-left">
                        {offer.benefits?.map((benefit, idx) => (
                          <li key={idx} className="flex items-center">
                            <Check className="h-3 w-3 text-emerald-400 mr-2 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <div className="card-footer">
                        <Button 
                          className="btn w-full btn-spa-refined text-xs"
                          onClick={() => openGiftCardFlow(offer)}
                        >
                          Choisir CHF {offer.price}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* CARTES EXPÉRIENCES */}
            <div>
              <h4 className="text-lg heading-gold mb-6 text-center">Cartes Expériences</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                {offers.filter(offer => offer.type === 'gift-experience').map(offer => (
                  <Card key={offer.id} className="card-luxury card-aligned hover:scale-105 transition-transform">
                    <CardContent className="p-6 card-body">
                      <div className="flex items-start gap-4">
                        <Gift className="h-8 w-8 text-gold-prestige flex-shrink-0 mt-2" />
                        <div className="flex-1">
                          <CardTitle className="text-lg heading-gold mb-2">{offer.name}</CardTitle>
                          <CardDescription className="text-luxury text-sm mb-4">{offer.description}</CardDescription>
                          
                          <div className="flex justify-between items-center mb-4">
                            <div className="text-xl heading-gold font-bold">CHF {offer.price}</div>
                            {offer.duration && (
                              <div className="text-sm text-gold-prestige">{offer.duration} min</div>
                            )}
                          </div>
                          
                          <ul className="space-y-1 text-luxury text-xs mb-6">
                            {offer.benefits?.map((benefit, idx) => (
                              <li key={idx} className="flex items-center">
                                <Check className="h-3 w-3 text-emerald-400 mr-2 flex-shrink-0" />
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                          
                          <div className="card-footer">
                            <Button 
                              className="btn w-full btn-spa-refined-emerald text-xs"
                              onClick={() => openGiftCardFlow(offer)}
                            >
                              Offrir cette expérience
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ESPACE PROFESSIONNEL - UNIQUEMENT PROS */}
      <section id="professionals" className="py-12 md:py-20 bg-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-emerald mb-4">{t('professionals.title')}</h2>
            <p className="text-base md:text-lg text-luxury max-w-3xl mx-auto mb-6">{t('professionals.subtitle')}</p>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-emerald-rich to-gold-prestige mx-auto"></div>
          </div>
          
          {/* ADHÉSIONS PRO UNIQUEMENT */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto mb-12">
            {memberships.map((membership, index) => (
              <Card key={membership.id} className={`card-luxury card-aligned relative ${membership.popular ? 'border-2 border-gold-prestige/50' : ''}`}>
                {membership.popular && (
                  <div className="badge-populaire">
                    <Star className="h-3 w-3 mr-1 inline" />
                    POPULAIRE
                  </div>
                )}
                <CardContent className="p-6 text-center card-body">
                  <div className="mb-4">
                    <Star className="h-8 w-8 text-gold-prestige mx-auto mb-2" />
                    <h3 className="text-xl heading-gold mb-2">{membership.name}</h3>
                    <p className="text-luxury text-sm">{membership.description}</p>
                  </div>
                  <div className="text-2xl heading-gold mb-4">CHF {membership.price}/mois</div>
                  <ul className="space-y-2 text-luxury text-xs mb-6">
                    {membership.benefits?.map((benefit, idx) => (
                      <li key={idx} className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-emerald-rich rounded-full mr-2 flex-shrink-0"></div>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <div className="card-footer">
                    <Button className={`btn w-full text-xs ${membership.popular ? 'btn-spa-refined' : 'btn-spa-refined-outline'}`}>
                      Demander l'accès
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* DEMANDE D'ACCÈS PRO */}
          <div className="max-w-2xl mx-auto">
            <Card className="card-luxury">
              <CardContent className="p-6 md:p-8">
                <div className="text-center mb-6">
                  <h3 className="text-xl md:text-2xl font-luxury heading-gold mb-2">Candidature Professionnelle</h3>
                  <p className="text-luxury text-sm">
                    Accès réservé aux thérapeutes certifiés. Candidature soumise à validation.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      placeholder="Nom & Prénom *"
                      className="form-field-spa text-xs"
                    />
                    <input 
                      type="text" 
                      placeholder="Certification/Diplôme *"
                      className="form-field-spa text-xs"
                    />
                  </div>
                  <input 
                    type="email" 
                    placeholder="Email professionnel *"
                    className="form-field-spa w-full text-xs"
                  />
                  <textarea 
                    placeholder="Présentez votre approche, vos valeurs et pourquoi rejoindre Body Temple *"
                    rows="4"
                    className="form-field-spa w-full resize-none no-scrollbar text-xs"
                  ></textarea>
                  <Button className="w-full btn-spa-refined-emerald text-xs">
                    Soumettre ma candidature
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-12 md:py-20 bg-gradient-to-br from-charcoal/60 to-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-gold mb-4">{t('contact.title')}</h2>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-gold-prestige to-emerald-rich mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 max-w-6xl mx-auto">
            <div>
              <h3 className="text-xl md:text-2xl font-luxury heading-emerald mb-6">Informations</h3>
              <div className="space-y-8">
                <div className="flex items-start contact-spacing">
                  <MapPin className="h-5 w-5 md:h-6 md:w-6 contact-icon mr-4 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="contact-label text-sm md:text-base mb-2">Adresse</p>
                    <div className="contact-text text-sm md:text-base mb-3 leading-relaxed">
                      {businessInfo.address ? (
                        businessInfo.address.split(/[\n,]+/).map((line, index) => (
                          <div key={index} className="mb-1">{line.trim()}</div>
                        ))
                      ) : (
                        <>
                          <div>Chemin Louis-Hébert 2</div>
                          <div>1213 Petit-Lancy</div>
                          <div>au 4ème étage</div>
                        </>
                      )}
                    </div>
                    
                    {/* MAP INTÉGRÉE */}
                    <div className="mb-4 rounded-lg overflow-hidden border border-gold-prestige/20">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2762.8234!2d6.1063!3d46.1734!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x478c7b0c0c0c0c0c%3A0x0!2sChemin%20Louis-H%C3%A9bert%202%2C%201213%20Petit-Lancy%2C%20Switzerland!5e0!3m2!1sen!2sch!4v1234567890"
                        width="100%"
                        height="150"
                        style={{border: 0}}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                    
                    {/* LIENS TRANSPORT CORRIGÉS */}
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=Chemin%20Louis-H%C3%A9bert%202%2C%201213%20Petit-Lancy%2C%20Switzerland"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-spa-refined-outline text-xs px-3 py-1.5 inline-flex items-center"
                      >
                        🚗 Uber
                      </a>
                      <a
                        href="https://www.google.com/maps/dir//Chemin+Louis-H%C3%A9bert+2,+1213+Petit-Lancy,+Switzerland"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-spa-refined-outline text-xs px-3 py-1.5 inline-flex items-center"
                      >
                        🚌 TPG
                      </a>
                      <a
                        href="tel:+41223431234"
                        className="btn-spa-refined-outline text-xs px-3 py-1.5 inline-flex items-center"
                      >
                        🚕 Taxi
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-start contact-spacing">
                  <Phone className="h-5 w-5 md:h-6 md:w-6 contact-icon mr-4 mt-1 flex-shrink-0" />
                  <div>
                    <p className="contact-label text-sm md:text-base mb-2">Téléphone</p>
                    <p className="contact-text text-sm md:text-base">{businessInfo.phone || '+41 XX XXX XX XX'}</p>
                  </div>
                </div>
                <div className="flex items-start contact-spacing">
                  <Mail className="h-5 w-5 md:h-6 md:w-6 contact-icon mr-4 mt-1 flex-shrink-0" />
                  <div>
                    <p className="contact-label text-sm md:text-base mb-2">Email</p>
                    <p className="contact-text text-sm md:text-base">{businessInfo.email || 'info@bodytemple.com'}</p>
                  </div>
                </div>
                <div className="flex items-start contact-spacing">
                  <Clock className="h-5 w-5 md:h-6 md:w-6 contact-icon mr-4 mt-1 flex-shrink-0" />
                  <div>
                    <p className="contact-label text-sm md:text-base mb-2">Horaires</p>
                    <p className="contact-text text-sm md:text-base">
                      Lun-Ven: 9h00-19h00<br />
                      Sam: 9h00-17h00<br />
                      Dim: Fermé ou uniquement sous réservation
                    </p>
                  </div>
                </div>
              </div>
              
              <Button className="mt-6 md:mt-8 btn-spa-refined-emerald text-xs">
                <Phone className="h-3 w-3 mr-2" />
                WhatsApp
              </Button>
            </div>
            
            <div className="card-luxury p-6 md:p-8">
              <h3 className="text-xl md:text-2xl font-luxury heading-gold mb-6">Nous Contacter</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Prénom"
                    className="form-field-spa"
                  />
                  <input 
                    type="text" 
                    placeholder="Nom"
                    className="form-field-spa"
                  />
                </div>
                <input 
                  type="email" 
                  placeholder="Email"
                  className="form-field-spa w-full"
                />
                <input 
                  type="tel" 
                  placeholder="Téléphone"
                  className="form-field-spa w-full"
                />
                <textarea 
                  placeholder="Message"
                  rows="4"
                  className="form-field-spa w-full resize-none no-scrollbar"
                ></textarea>
                <Button className="w-full btn-spa-refined text-xs">
                  Envoyer le Message
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-deep-black py-8 md:py-12 border-t border-gold-prestige/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-6 md:mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center space-x-3 mb-4">
                {businessInfo.logoUrl ? (
                  <img 
                    src={businessInfo.logoUrl}
                    alt={businessInfo.name}
                    className="h-10 w-10 md:h-14 md:w-14 object-contain"
                  />
                ) : (
                  <div className="h-10 w-10 md:h-14 md:w-14 bg-emerald-800 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">BT</span>
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-lg md:text-xl font-luxury heading-gold">{businessInfo.name}</span>
                  <span className="text-xs md:text-sm font-prestige heading-gold opacity-80">{businessInfo.slogan}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Contact</h4>
              <div className="space-y-2 text-luxury text-xs md:text-sm">
                <p>{businessInfo.phone || '+41 XX XXX XX XX'}</p>
                <p>{businessInfo.email || 'info@bodytemple.com'}</p>
                <div className="leading-relaxed">
                  {businessInfo.address ? (
                    businessInfo.address.split(/[\n,]+/).map((line, index) => (
                      <div key={index} className="mb-1">{line.trim()}</div>
                    ))
                  ) : (
                    <>
                      <div>Chemin Louis-Hébert 2</div>
                      <div>1213 Petit-Lancy</div>
                      <div>4ème étage</div>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Services</h4>
              <ul className="space-y-2 text-luxury text-xs md:text-sm">
                <li><a href="#treatments" className="hover:text-gold-prestige transition-colors">{t('nav.treatments')}</a></li>
                <li><a href="#express" className="hover:text-gold-prestige transition-colors">{t('nav.express')}</a></li>
                <li><a href="#rituals" className="hover:text-gold-prestige transition-colors">{t('nav.rituals')}</a></li>
                <li><a href="#offers" className="hover:text-gold-prestige transition-colors">{t('nav.offers')}</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Informations</h4>
              <ul className="space-y-2 text-luxury text-xs md:text-sm">
                <li><a href="/pro/login" className="hover:text-gold-prestige transition-colors">{t('nav.professionals')}</a></li>
                <li><a href="#contact" className="hover:text-gold-prestige transition-colors">{t('nav.contact')}</a></li>
                <li><a href="#" className="hover:text-gold-prestige transition-colors">Politique de confidentialité</a></li>
                <li><a href="#" className="hover:text-gold-prestige transition-colors">Conditions générales</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gold-prestige/20 pt-6 md:pt-8 text-center text-luxury text-xs md:text-sm">
            <p>{businessInfo.copyright}</p>
          </div>
        </div>
      </footer>

      {/* BOOKING MODAL */}
      <BookingFlow 
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialType={bookingType}
        locale={currentLanguage}
      />

      {/* MEMBERSHIP MODAL SÉPARÉ */}
      <MembershipFlow 
        isOpen={membershipModalOpen}
        onClose={() => setMembershipModalOpen(false)}
        locale={currentLanguage}
      />
    </div>
  )
}