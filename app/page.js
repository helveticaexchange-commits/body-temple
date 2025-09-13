'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, CalendarDays, Clock, Star, Gift, Users, MapPin, Phone, Mail, Menu, X } from 'lucide-react'
import BookingFlow from '@/components/BookingFlow'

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
  const [bookingType, setBookingType] = useState('treatment')
  const [currentLanguage, setCurrentLanguage] = useState('fr')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Sample data - in production, this would come from API
  const [treatments, setTreatments] = useState([])
  const [rituals, setRituals] = useState([])
  const [memberships, setMemberships] = useState([])

  // Translation function
  const t = (key) => {
    const translations = {
      fr: {
        'nav.home': 'Accueil',
        'nav.treatments': 'Soins',
        'nav.rituals': 'Rituels Signature',
        'nav.memberships': 'Adhésions',
        'nav.giftCards': 'Cartes Cadeaux',
        'nav.professionals': 'Professionnels',
        'nav.contact': 'Contact',
        'hero.title': 'Body Temple',
        'hero.subtitle': 'Massage & Spa',
        'hero.slogan': 'Un sanctuaire. Une expérience. Un art.',
        'hero.description': 'Découvrez nos soins luxueux dans un cadre de 157 m² dédié au bien-être et à la sérénité.',
        'booking.cta': 'Réserver Maintenant',
        'booking.byTreatment': 'Réserver par Soin',
        'booking.byTime': 'Réserver par Créneau',
        'booking.giftCard': 'Carte Cadeau',
        'treatments.title': 'Nos Soins',
        'treatments.massage': 'Massages',
        'treatments.facial': 'Soins du Visage',
        'treatments.signature': 'Soins Signature',
        'treatments.express': 'Soins Express',
        'rituals.title': 'Rituels Signature',
        'rituals.subtitle': 'Expériences luxueuses sur mesure',
        'memberships.title': 'Adhésions',
        'memberships.subtitle': 'Profitez de soins réguliers avec nos forfaits avantageux',
        'professionals.title': 'Espace Professionnel',
        'professionals.subtitle': 'Location de cabines pour thérapeutes externes',
        'about.title': 'À Propos',
        'about.subtitle': 'Notre philosophie du bien-être',
        'contact.title': 'Contact',
        'footer.rights': 'Tous droits réservés',
      },
      en: {
        'nav.home': 'Home',
        'nav.treatments': 'Treatments',
        'nav.rituals': 'Signature Rituals',
        'nav.memberships': 'Memberships',
        'nav.giftCards': 'Gift Cards',
        'nav.professionals': 'Professionals',
        'nav.contact': 'Contact',
        'hero.title': 'Body Temple',
        'hero.subtitle': 'Massage & Spa',
        'hero.slogan': 'A sanctuary. An experience. An art.',
        'hero.description': 'Discover luxury treatments in our 157 m² space dedicated to wellness and serenity.',
        'booking.cta': 'Book Now',
        'booking.byTreatment': 'Book by Treatment',
        'booking.byTime': 'Book by Time',
        'booking.giftCard': 'Gift Card',
        'treatments.title': 'Our Treatments',
        'treatments.massage': 'Massages',
        'treatments.facial': 'Facials',
        'treatments.signature': 'Signature Treatments',
        'treatments.express': 'Express Treatments',
        'rituals.title': 'Signature Rituals',
        'rituals.subtitle': 'Luxury experiences tailored for you',
        'memberships.title': 'Memberships',
        'memberships.subtitle': 'Enjoy regular treatments with our advantageous packages',
        'professionals.title': 'Professional Space',
        'professionals.subtitle': 'Cabin rental for external therapists',
        'about.title': 'About',
        'about.subtitle': 'Our wellness philosophy',
        'contact.title': 'Contact',
        'footer.rights': 'All rights reserved',
      }
    }
    
    return translations[currentLanguage]?.[key] || key
  }

  // Load data on component mount
  useEffect(() => {
    loadTreatments()
    loadRituals()
    loadMemberships()
  }, [currentLanguage])

  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data.slice(0, 12)) // Show more treatments
      }
    } catch (err) {
      console.error('Error loading treatments:', err)
    }
    
    // VRAIS SERVICES BODY TEMPLE - COMPLETS
    setTreatments([
      // MASSAGES CLASSIQUES & THÉRAPEUTIQUES
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Massage Relaxation' : 'Relaxation Massage',
        description: currentLanguage === 'fr' ? 'Massage complet du corps pour une relaxation profonde' : 'Full body massage for deep relaxation',
        durations: [{ duration: 60, price: 120 }],
        category: 'classique',
        image: images.spa1
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Massage Relaxation Duo' : 'Couples Relaxation Massage',
        description: currentLanguage === 'fr' ? 'Expérience relaxante à partager dans notre salle double' : 'Relaxing experience to share in our double room',
        durations: [{ duration: 60, price: 220 }],
        category: 'classique',
        image: images.spa2
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Massage Oriental' : 'Oriental Massage',
        description: currentLanguage === 'fr' ? 'Savon noir, hammam et étirements traditionnels' : 'Black soap, hammam and traditional stretching',
        durations: [{ duration: 60, price: 140 }],
        category: 'therapeutique',
        image: images.spa3
      },
      {
        id: 4,
        name: currentLanguage === 'fr' ? 'Massage Balinais' : 'Balinese Massage',
        description: currentLanguage === 'fr' ? 'Pressions douces, huiles chaudes et étirements balinais' : 'Gentle pressure, warm oils and Balinese stretching',
        durations: [{ duration: 90, price: 180 }],
        category: 'therapeutique',
        image: images.spa4
      },
      {
        id: 5,
        name: currentLanguage === 'fr' ? 'Massage Thaï Traditionnel' : 'Traditional Thai Massage',
        description: currentLanguage === 'fr' ? 'Techniques ancestrales thaïlandaises authentiques' : 'Authentic traditional Thai techniques',
        durations: [{ duration: 90, price: 180 }],
        category: 'therapeutique',
        image: images.spa1
      },
      {
        id: 6,
        name: currentLanguage === 'fr' ? 'Massage Japonais Shiatsu' : 'Japanese Shiatsu Massage',
        description: currentLanguage === 'fr' ? 'Pressions ciblées selon la médecine traditionnelle japonaise' : 'Targeted pressure according to traditional Japanese medicine',
        durations: [{ duration: 60, price: 150 }],
        category: 'therapeutique',
        image: images.spa2
      },
      {
        id: 7,
        name: currentLanguage === 'fr' ? 'Massage aux Ventouses' : 'Cupping Massage',
        description: currentLanguage === 'fr' ? 'Thérapie par ventouses pour détoxification profonde' : 'Cupping therapy for deep detoxification',
        durations: [{ duration: 45, price: 130 }],
        category: 'therapeutique',
        image: images.spa3
      },
      {
        id: 8,
        name: currentLanguage === 'fr' ? 'Massage Sportif' : 'Sports Massage',
        description: currentLanguage === 'fr' ? 'Récupération musculaire et performance sportive' : 'Muscle recovery and sports performance',
        durations: [{ duration: 60, price: 140 }],
        category: 'therapeutique',
        image: images.spa4
      },
      // SOINS EXPRESS & BEAUTÉ
      {
        id: 9,
        name: currentLanguage === 'fr' ? 'Massage Express Épaules' : 'Express Shoulder Massage',
        description: currentLanguage === 'fr' ? 'Détente ciblée épaules et nuque' : 'Targeted shoulder and neck relaxation',
        durations: [{ duration: 20, price: 60 }],
        category: 'express',
        image: images.spa1
      },
      {
        id: 10,
        name: currentLanguage === 'fr' ? 'Massage Express Dos' : 'Express Back Massage',
        description: currentLanguage === 'fr' ? 'Soin rapide et efficace du dos' : 'Quick and effective back treatment',
        durations: [{ duration: 30, price: 80 }],
        category: 'express',
        image: images.spa2
      },
      {
        id: 11,
        name: currentLanguage === 'fr' ? 'Soin des Mains' : 'Hand Care',
        description: currentLanguage === 'fr' ? 'Manucure express et soin hydratant' : 'Express manicure and moisturizing treatment',
        durations: [{ duration: 30, price: 70 }],
        category: 'beaute',
        image: images.spa3
      },
      {
        id: 12,
        name: currentLanguage === 'fr' ? 'Soin Complet Mains & Pieds' : 'Complete Hand & Foot Care',
        description: currentLanguage === 'fr' ? 'Manucure et pédicure complètes' : 'Complete manicure and pedicure',
        durations: [{ duration: 60, price: 140 }],
        category: 'beaute',
        image: images.spa4
      }
    ])
  }

  const loadRituals = async () => {
    try {
      const response = await fetch('/api/rituals')
      if (response.ok) {
        const data = await response.json()
        setRituals(data)
      }
    } catch (err) {
      console.error('Error loading rituals:', err)
      // Fallback to sample data
      setRituals([
        {
          id: 1,
          name: currentLanguage === 'fr' ? 'Rituel Royal' : 'Royal Ritual',
          description: currentLanguage === 'fr' ? 'Sauna privé + Massage 90min + Soins complémentaires' : 'Private sauna + 90min Massage + Complementary treatments',
          totalDuration: 150,
          totalPrice: 280,
          image: images.hero
        },
        {
          id: 2,
          name: currentLanguage === 'fr' ? 'Rituel Détente' : 'Relaxation Ritual',
          description: currentLanguage === 'fr' ? 'Soin complet adapté à vos besoins' : 'Complete treatment adapted to your needs',
          totalDuration: 120,
          totalPrice: 220,
          image: images.spa1
        }
      ])
    }
  }

  const loadMemberships = async () => {
    try {
      const response = await fetch('/api/memberships')
      if (response.ok) {
        const data = await response.json()
        setMemberships(data)
      }
    } catch (err) {
      console.error('Error loading memberships:', err)
    }
    
    // ABONNEMENTS & OFFRES SPÉCIALES BODY TEMPLE
    setMemberships([
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Carte 10 Séances' : '10 Sessions Card',
        description: currentLanguage === 'fr' ? 'Massage relaxation - Économisez CHF 100' : 'Relaxation massage - Save CHF 100',
        price: 1100,
        originalPrice: 1200,
        benefits: currentLanguage === 'fr' ? 
          ['10 massages relaxation 60min', 'Validité 12 mois', 'Réservation prioritaire', 'Économie CHF 100'] : 
          ['10 relaxation massages 60min', 'Valid 12 months', 'Priority booking', 'Save CHF 100']
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Carte 20 Séances Mixte' : '20 Mixed Sessions Card',
        description: currentLanguage === 'fr' ? 'Tous types de massages - Économisez CHF 400' : 'All types of massages - Save CHF 400',
        price: 2000,
        originalPrice: 2400,
        benefits: currentLanguage === 'fr' ? 
          ['20 massages au choix', 'Validité 18 mois', 'Accès rituels réduits', 'Économie CHF 400'] : 
          ['20 massages of choice', 'Valid 18 months', 'Reduced ritual access', 'Save CHF 400']
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Formule Duo Mensuelle' : 'Monthly Couples Formula',
        description: currentLanguage === 'fr' ? '1 massage couple par mois' : '1 couples massage per month',
        price: 200,
        benefits: currentLanguage === 'fr' ? 
          ['1 massage duo/mois', 'Salle double premium', 'Réservation flexible', 'Engagement 6 mois'] : 
          ['1 couples massage/month', 'Premium double room', 'Flexible booking', '6 month commitment']
      },
      {
        id: 4,
        name: currentLanguage === 'fr' ? 'Express Illimité' : 'Unlimited Express',
        description: currentLanguage === 'fr' ? 'Massages express 20-30min illimités' : 'Unlimited 20-30min express massages',
        price: 390,
        benefits: currentLanguage === 'fr' ? 
          ['Accès illimité 3x/semaine', 'Massages 20-30min', 'Parfait pour busy lifestyle', 'Engagement 3 mois'] : 
          ['Unlimited access 3x/week', '20-30min massages', 'Perfect for busy lifestyle', '3 month commitment']
      }
    ])
  }

  const openBookingModal = (type, treatmentId = null) => {
    setBookingType(type)
    setBookingModalOpen(true)
    
    // Présélectionner le soin si un ID est fourni
    if (treatmentId && type === 'treatment') {
      const selectedTreat = treatments.find(t => t.id === treatmentId)
      if (selectedTreat) {
        // Passer le soin présélectionné au modal
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('preselectTreatment', { 
            detail: { treatment: selectedTreat } 
          }))
        }, 100)
      }
    }
  }

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* NAVIGATION AVEC BODY TEMPLE LISIBLE */}
      <nav className="nav-luxury">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo avec slogan */}
            <div className="flex items-center space-x-2 md:space-x-4">
              <img 
                src={images.logo} 
                alt="Body Temple Logo" 
                className="h-12 w-12 md:h-16 md:w-16 object-contain"
              />
              <div className="flex flex-col">
                <span className="logo-luxury text-xl md:text-2xl tracking-wide">
                  {t('hero.title')}
                </span>
                <span className="logo-luxury text-xs md:text-sm font-prestige tracking-wide opacity-90">
                  {t('hero.subtitle')}
                </span>
              </div>
            </div>
            
            {/* Desktop Navigation - Lisibilité avec soulignement */}
            <div className="hidden lg:flex items-center space-x-6">
              <a href="#treatments" className="nav-link tracking-wide text-sm">{t('nav.treatments')}</a>
              <a href="#rituals" className="nav-link tracking-wide text-sm">{t('nav.rituals')}</a>
              <a href="#memberships" className="nav-link tracking-wide text-sm">{t('nav.memberships')}</a>
              <a href="#professionals" className="nav-link tracking-wide text-sm">{t('nav.professionals')}</a>
              <a href="#contact" className="nav-link tracking-wide text-sm">{t('nav.contact')}</a>
            </div>

            {/* CTA & Language Buttons */}
            <div className="flex items-center space-x-2 md:space-x-3">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')}
                className="nav-link text-xs md:text-sm px-2 py-1"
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
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden text-gold-prestige p-1"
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
                <a href="#rituals" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.rituals')}</a>
                <a href="#memberships" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.memberships')}</a>
                <a href="#professionals" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.professionals')}</a>
                <a href="#contact" className="nav-link text-sm py-2" onClick={() => setMobileMenuOpen(false)}>{t('nav.contact')}</a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* HERO SECTION - MOBILE-FIRST LUXURY */}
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

      {/* TREATMENTS SECTION - LUXURY CARDS */}
      <section id="treatments" className="py-12 md:py-20 bg-elegant-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-gold mb-4">{t('treatments.title')}</h2>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-gold-prestige to-emerald-rich mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {treatments.map(treatment => (
              <Card key={treatment.id} className="card-luxury overflow-hidden flex flex-col">
                <div className="aspect-video relative">
                  <img 
                    src={treatment.image || images.spa1} 
                    alt={treatment.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4 md:p-6 flex flex-col flex-1">
                  <CardTitle className="text-lg md:text-xl mb-2 heading-gold">{treatment.name}</CardTitle>
                  <CardDescription className="mb-4 text-luxury text-sm md:text-base flex-1">{treatment.description}</CardDescription>
                  
                  {/* PRICING DISPLAY WITH DURATIONS - SANS BADGE CHEAP */}
                  <div className="treatment-pricing mb-4">
                    {treatment.durations?.map(d => (
                      <div key={d.duration} className="price-badge">
                        {d.duration}min - CHF {d.price}
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    className="w-full btn-spa-refined text-xs mt-auto"
                    onClick={() => openBookingModal('treatment', treatment.id)}
                  >
                    Réserver ce soin
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* RITUELS SIGNATURE - EXPÉRIENCES VIP EXCLUSIVES */}
      <section id="rituals" className="py-12 md:py-20 bg-gradient-to-br from-charcoal/50 to-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-emerald mb-4">Rituels Signature</h2>
            <p className="text-base md:text-lg text-luxury max-w-3xl mx-auto mb-6">
              Expériences exclusives dans notre VIP room exceptionnelle avec 2 tables marbre et sauna bio privé
            </p>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-emerald-rich to-gold-prestige mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            {/* RITUEL ÉMERAUDE */}
            <Card className="card-luxury overflow-hidden">
              <div className="aspect-[4/3] relative">
                <img 
                  src={images.spa1} 
                  alt="Rituel Émeraude"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <Badge className="bg-emerald-rich text-ivory-warm mb-2 font-medium text-xs">VIP Room</Badge>
                  <h3 className="text-lg md:text-xl font-luxury">Rituel Émeraude</h3>
                </div>
              </div>
              <CardContent className="p-4 md:p-6">
                <CardDescription className="mb-4 text-luxury text-sm">
                  Duo massage synchronisé + sauna bio privé + cérémonie du thé persan dans notre VIP room
                </CardDescription>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-luxury">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">120 min</span>
                  </div>
                  <div className="text-xl font-bold heading-emerald">
                    CHF 480
                  </div>
                </div>
                <ul className="space-y-1 text-luxury text-xs mb-4">
                  <li>• 2 tables marbre chauffées</li>
                  <li>• Sauna bio exclusif 30min</li>
                  <li>• Thé persan & collations</li>
                </ul>
                <Button 
                  className="w-full btn-spa-refined-emerald text-xs"
                  onClick={() => openBookingModal('ritual')}
                >
                  Réserver ce Rituel
                </Button>
              </CardContent>
            </Card>

            {/* RITUEL MARBRE ROYAL */}
            <Card className="card-luxury overflow-hidden border-2 border-gold-prestige/50">
              <div className="absolute top-4 right-4">
                <Badge className="bg-gold-prestige text-deep-black font-medium text-xs">
                  <Star className="h-3 w-3 mr-1" />
                  SIGNATURE
                </Badge>
              </div>
              <div className="aspect-[4/3] relative">
                <img 
                  src={images.hero} 
                  alt="Rituel Marbre Royal"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <Badge className="bg-gold-prestige text-deep-black mb-2 font-medium text-xs">ROYAL</Badge>
                  <h3 className="text-lg md:text-xl font-luxury">Rituel Marbre Royal</h3>
                </div>
              </div>
              <CardContent className="p-4 md:p-6">
                <CardDescription className="mb-4 text-luxury text-sm">
                  Hammam savon noir authentique + gommage aux sels de l'Himalaya + massage relaxant royal
                </CardDescription>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-luxury">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">150 min</span>
                  </div>
                  <div className="text-xl font-bold heading-gold">
                    CHF 620
                  </div>
                </div>
                <ul className="space-y-1 text-luxury text-xs mb-4">
                  <li>• Hammam authentique & gommage</li>
                  <li>• Tables marbre chauffées</li>
                  <li>• Huiles essentielles premium</li>
                </ul>
                <Button 
                  className="w-full btn-spa-refined text-xs"
                  onClick={() => openBookingModal('ritual')}
                >
                  Réserver ce Rituel
                </Button>
              </CardContent>
            </Card>

            {/* RITUEL BODY TEMPLE PRESTIGE */}
            <Card className="card-luxury overflow-hidden">
              <div className="aspect-[4/3] relative">
                <img 
                  src={images.spa2} 
                  alt="Rituel Body Temple Prestige"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <Badge className="bg-emerald-rich text-ivory-warm mb-2 font-medium text-xs">PRESTIGE</Badge>
                  <h3 className="text-lg md:text-xl font-luxury">Body Temple Prestige</h3>
                </div>
              </div>
              <CardContent className="p-4 md:p-6">
                <CardDescription className="mb-4 text-luxury text-sm">
                  L'expérience ultime : sauna bio + massage duo + soins visage signature + dégustation exclusive
                </CardDescription>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-luxury">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">180 min</span>
                  </div>
                  <div className="text-xl font-bold heading-gold">
                    CHF 850
                  </div>
                </div>
                <ul className="space-y-1 text-luxury text-xs mb-4">
                  <li>• VIP room complète 3h</li>
                  <li>• 4 soins inclus</li>
                  <li>• Dégustation & champagne</li>
                </ul>
                <Button 
                  className="w-full btn-spa-refined text-xs"
                  onClick={() => openBookingModal('ritual')}
                >
                  Réserver ce Rituel
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ESPACE PARTENAIRES - EXCLUSIF & PREMIUM */}
      <section id="professionals" className="py-12 md:py-20 bg-gradient-to-br from-charcoal/50 to-deep-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-luxury heading-emerald mb-4">Espace Partenaires</h2>
            <p className="text-base md:text-lg text-luxury max-w-3xl mx-auto mb-6">
              Rejoignez le réseau exclusif Body Temple et proposez vos soins dans notre sanctuaire de bien-être. 
              Adhésion premium obligatoire pour garantir l'excellence.
            </p>
            <div className="w-16 md:w-24 h-0.5 md:h-1 bg-gradient-to-r from-emerald-rich to-gold-prestige mx-auto"></div>
          </div>
          
          {/* ADHÉSIONS PRO - ARGENT / OR / PLATINE */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto mb-12">
            {/* ADHÉSION ARGENT */}
            <Card className="card-luxury card-aligned relative">
              <CardContent className="p-6 text-center card-body">
                <div className="mb-4">
                  <Star className="h-8 w-8 text-gold-prestige mx-auto mb-2" />
                  <h3 className="text-xl heading-gold mb-2">Adhésion Argent</h3>
                  <p className="text-luxury text-sm">Accès limité premium</p>
                </div>
                <div className="text-2xl heading-gold mb-4">CHF 280/mois</div>
                <ul className="space-y-2 text-luxury text-xs mb-6">
                  <li>• Location max 10h/mois</li>
                  <li>• Accès cabines standard</li>
                  <li>• Support technique</li>
                  <li>• Validation Body Temple</li>
                </ul>
                <div className="card-footer">
                  <Button className="btn w-full btn-spa-refined-outline text-xs">
                    Demander l'accès
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* ADHÉSION OR - AVEC BADGE LISIBLE */}
            <Card className="card-luxury card-aligned relative border-2 border-gold-prestige/50">
              <div className="badge-populaire">
                <Star className="h-3 w-3 mr-1 inline" />
                POPULAIRE
              </div>
              <CardContent className="p-6 text-center card-body">
                <div className="mb-4">
                  <Star className="h-8 w-8 text-gold-prestige mx-auto mb-2" />
                  <h3 className="text-xl heading-gold mb-2">Adhésion Or</h3>
                  <p className="text-luxury text-sm">Accès privilégié exclusif</p>
                </div>
                <div className="text-2xl heading-gold mb-4">CHF 450/mois</div>
                <ul className="space-y-2 text-luxury text-xs mb-6">
                  <li>• Accès illimité cabines premium</li>
                  <li>• Fiche profil sur notre site</li>
                  <li>• Accès rituels signature</li>
                  <li>• Marketing Body Temple</li>
                  <li>• Réseau partenaires exclusif</li>
                </ul>
                <div className="card-footer">
                  <Button className="btn w-full btn-spa-refined text-xs">
                    Rejoindre l'élite
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* ADHÉSION ÉMERAUDE */}
            <Card className="card-luxury card-aligned relative">
              <CardContent className="p-6 text-center card-body">
                <div className="mb-4">
                  <Star className="h-8 w-8 text-emerald-rich mx-auto mb-2" />
                  <h3 className="text-xl heading-emerald mb-2">Adhésion Émeraude</h3>
                  <p className="text-luxury text-sm">Partenariat premium exclusif</p>
                </div>
                <div className="text-2xl heading-emerald mb-4">CHF 680/mois</div>
                <ul className="space-y-2 text-luxury text-xs mb-6">
                  <li>• Accès illimité + cabines VIP</li>
                  <li>• Co-création rituels signature</li>
                  <li>• Visibilité Instagram & newsletter</li>
                  <li>• Events exclusifs Body Temple</li>
                  <li>• Facturation automatique</li>
                </ul>
                <div className="card-footer">
                  <Button className="btn w-full btn-spa-refined-emerald text-xs">
                    Partenariat VIP
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* FORFAITS SUR MESURE */}
          <div className="text-center mb-8">
            <h3 className="text-xl md:text-2xl font-luxury heading-gold mb-4">Forfaits Sur Mesure</h3>
            <p className="text-luxury text-sm max-w-2xl mx-auto">
              Services intégrés exclusifs pour nos partenaires premium
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
            <Card className="card-luxury">
              <CardContent className="p-6">
                <h4 className="text-lg heading-gold mb-3">Pack Visibilité Premium</h4>
                <ul className="space-y-2 text-luxury text-sm mb-4">
                  <li>• Fiche profil détaillée sur bodytemple.com</li>
                  <li>• Stories Instagram mensuelles</li>
                  <li>• Inclusion newsletter (2000+ abonnés)</li>
                  <li>• Photos professionnelles incluses</li>
                </ul>
                <p className="text-gold-prestige text-sm font-medium">Inclus adhésions Or & Platine</p>
              </CardContent>
            </Card>

            <Card className="card-luxury">
              <CardContent className="p-6">
                <h4 className="text-lg heading-gold mb-3">Rituels Signature Co-créés</h4>
                <ul className="space-y-2 text-luxury text-sm mb-4">
                  <li>• Développement rituel personnalisé</li>
                  <li>• Validation équipe Body Temple</li>
                  <li>• Promotion sur tous nos canaux</li>
                  <li>• Partage revenus exclusif</li>
                </ul>
                <p className="text-gold-prestige text-sm font-medium">Réservé adhésion Platine</p>
              </CardContent>
            </Card>
          </div>

          {/* DEMANDE D'ACCÈS EXCLUSIVE */}
          <div className="max-w-2xl mx-auto">
            <Card className="card-luxury">
              <CardContent className="p-6 md:p-8">
                <div className="text-center mb-6">
                  <h3 className="text-xl md:text-2xl font-luxury heading-emerald mb-2">Demande d'Accès Exclusive</h3>
                  <p className="text-luxury text-sm">
                    Candidature soumise à validation par notre équipe. 
                    Seuls les professionnels alignés avec nos valeurs sont acceptés.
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
                      placeholder="Spécialité/Certification *"
                      className="form-field-spa text-xs"
                    />
                  </div>
                  <input 
                    type="email" 
                    placeholder="Email professionnel *"
                    className="form-field-spa w-full text-xs"
                  />
                  <input 
                    type="tel" 
                    placeholder="Téléphone"
                    className="form-field-spa w-full text-xs"
                  />
                  <textarea 
                    placeholder="Présentez votre approche, vos valeurs et pourquoi vous souhaitez rejoindre Body Temple *"
                    rows="4"
                    className="form-field-spa w-full resize-none no-scrollbar text-xs"
                  ></textarea>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Button className="btn-spa-refined-outline text-xs">
                      Adhésion Argent
                    </Button>
                    <Button className="btn-spa-refined text-xs">
                      Adhésion Or
                    </Button>
                    <Button className="btn-spa-refined-emerald text-xs">
                      Adhésion Platine
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION - PALETTE CORRIGÉE */}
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
                    <p className="contact-text text-sm md:text-base mb-3">Chemin Louis-Hébert 2<br />1213 Petit-Lancy<br />au 4ème étage</p>
                    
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
                    
                    {/* LIENS TRANSPORT AVEC ADRESSE PRÉREMPLIE */}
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
                        href="https://www.tpg.ch/fr/itineraires?to=Chemin%20Louis-H%C3%A9bert%202%2C%201213%20Petit-Lancy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-spa-refined-outline text-xs px-3 py-1.5 inline-flex items-center"
                      >
                        🚌 TPG
                      </a>
                      <a
                        href="https://www.taxi-phone.ch/commander?destination=Chemin%20Louis-H%C3%A9bert%202%2C%201213%20Petit-Lancy"
                        target="_blank"
                        rel="noopener noreferrer"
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
                    <p className="contact-text text-sm md:text-base">+41 XX XXX XX XX</p>
                  </div>
                </div>
                <div className="flex items-start contact-spacing">
                  <Mail className="h-5 w-5 md:h-6 md:w-6 contact-icon mr-4 mt-1 flex-shrink-0" />
                  <div>
                    <p className="contact-label text-sm md:text-base mb-2">Email</p>
                    <p className="contact-text text-sm md:text-base">info@bodytemple.com</p>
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
                <img 
                  src={images.logo} 
                  alt="Body Temple Logo" 
                  className="h-8 w-8 md:h-10 md:w-10 object-contain"
                />
                <div className="flex flex-col">
                  <span className="text-lg md:text-xl font-luxury heading-gold">{t('hero.title')}</span>
                  <span className="text-xs md:text-sm font-prestige heading-gold opacity-80">{t('hero.subtitle')}</span>
                </div>
              </div>
              <p className="text-luxury text-xs md:text-sm">
                {t('hero.slogan')}
              </p>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Services</h4>
              <ul className="space-y-2 text-luxury text-xs md:text-sm">
                <li><a href="#treatments" className="hover:text-gold-prestige transition-colors">{t('nav.treatments')}</a></li>
                <li><a href="#rituals" className="hover:text-gold-prestige transition-colors">{t('nav.rituals')}</a></li>
                <li><a href="#memberships" className="hover:text-gold-prestige transition-colors">{t('nav.memberships')}</a></li>
                <li><a href="#" className="hover:text-gold-prestige transition-colors">{t('nav.giftCards')}</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Informations</h4>
              <ul className="space-y-2 text-luxury text-xs md:text-sm">
                <li><a href="#about" className="hover:text-gold-prestige transition-colors">{t('about.title')}</a></li>
                <li><a href="#professionals" className="hover:text-gold-prestige transition-colors">{t('nav.professionals')}</a></li>
                <li><a href="#contact" className="hover:text-gold-prestige transition-colors">{t('nav.contact')}</a></li>
                <li><a href="#" className="hover:text-gold-prestige transition-colors">Politique de confidentialité</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 md:mb-4 heading-gold text-sm md:text-base">Contact</h4>
              <div className="space-y-2 text-luxury text-xs md:text-sm">
                <p>+41 XX XXX XX XX</p>
                <p>info@bodytemple.com</p>
                <p>Chemin Louis-Hébert 2<br />1213 Petit-Lancy, 4ème étage</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gold-prestige/20 pt-6 md:pt-8 text-center text-luxury text-xs md:text-sm">
            <p>&copy; 2024 {t('hero.title')} {t('hero.subtitle')}. {t('footer.rights')}.</p>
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
    </div>
  )
}