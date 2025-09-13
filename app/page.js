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
        'booking.byTime': 'Réserver par Horaire',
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
        setTreatments(data.slice(0, 6)) // Show first 6 treatments
      }
    } catch (err) {
      console.error('Error loading treatments:', err)
    }
    
    // Always use fallback data for now
    setTreatments([
      {
        id: 1,
        name: currentLanguage === 'fr' ? 'Massage de Relaxation' : 'Relaxation Massage',
        description: currentLanguage === 'fr' ? 'Massage complet du corps apaisant pour une relaxation ultime' : 'Full body relaxing massage with essential oils',
        durations: [{ duration: 60, price: 120 }, { duration: 90, price: 180 }],
        category: 'massage',
        image: images.spa1
      },
      {
        id: 2,
        name: currentLanguage === 'fr' ? 'Massage en Duo' : 'Couples Massage',
        description: currentLanguage === 'fr' ? 'Expérience de massage relaxante à partager' : 'Relaxing massage experience to share',
        durations: [{ duration: 60, price: 220 }, { duration: 90, price: 320 }],
        category: 'massage',
        image: images.spa2
      },
      {
        id: 3,
        name: currentLanguage === 'fr' ? 'Soin du Visage Premium' : 'Premium Facial',
        description: currentLanguage === 'fr' ? 'Soin du visage luxueux avec des ingrédients premium' : 'Luxury facial treatment with premium ingredients',
        durations: [{ duration: 75, price: 150 }],
        category: 'facial',
        image: images.spa3
      },
      {
        id: 4,
        name: currentLanguage === 'fr' ? 'Massage Express' : 'Express Massage',
        description: currentLanguage === 'fr' ? 'Massage de relaxation rapide et ciblé' : 'Quick targeted relaxation massage',
        durations: [{ duration: 30, price: 70 }],
        category: 'express',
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
      // Fallback to sample data
      setMemberships([
        {
          id: 1,
          name: currentLanguage === 'fr' ? 'Adhésion Gold' : 'Gold Membership',
          description: currentLanguage === 'fr' ? '10 séances de soins' : '10 treatment sessions',
          price: 1000,
          benefits: currentLanguage === 'fr' ? ['10% de réduction', 'Priorité de réservation', 'Accès privilégié'] : ['10% discount', 'Booking priority', 'Privileged access']
        },
        {
          id: 2,
          name: currentLanguage === 'fr' ? 'Adhésion Platinum' : 'Platinum Membership',
          description: currentLanguage === 'fr' ? 'Adhésion VIP unlimited' : 'VIP unlimited membership',
          price: 2500,
          benefits: currentLanguage === 'fr' ? ['Soins illimités', '20% de réduction', 'Accès sauna privé', 'Services exclusifs'] : ['Unlimited treatments', '20% discount', 'Private sauna access', 'Exclusive services']
        }
      ])
    }
  }

  const openBookingModal = (type) => {
    setBookingType(type)
    setBookingModalOpen(true)
  }

  return (
    <div className="min-h-screen spa-background">
      {/* Navigation SPA 5 ÉTOILES */}
      <nav className="sticky top-0 z-50 nav-spa">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo officiel avec nom élégant */}
            <div className="flex items-center space-x-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg" 
                alt="Body Temple Logo" 
                className="h-16 w-16 object-contain"
              />
              <span className="text-3xl font-spa font-light text-gold tracking-wide">
                {t('hero.title')}
              </span>
            </div>
            
            {/* Navigation luxury */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#treatments" className="text-ivory hover:text-gold transition-colors font-medium tracking-wide text-lg">{t('nav.treatments')}</a>
              <a href="#rituals" className="text-ivory hover:text-gold transition-colors font-medium tracking-wide text-lg">{t('nav.rituals')}</a>
              <a href="#memberships" className="text-ivory hover:text-gold transition-colors font-medium tracking-wide text-lg">{t('nav.memberships')}</a>
              <a href="#professionals" className="text-ivory hover:text-gold transition-colors font-medium tracking-wide text-lg">{t('nav.professionals')}</a>
              <a href="#contact" className="text-ivory hover:text-gold transition-colors font-medium tracking-wide text-lg">{t('nav.contact')}</a>
            </div>

            {/* Boutons avec design luxury */}
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')}
                className="text-ivory hover:text-gold transition-colors font-medium"
              >
                {currentLanguage === 'fr' ? 'EN' : 'FR'}
              </Button>
              <Button 
                className="btn-spa-gold"
                onClick={() => openBookingModal('treatment')}
              >
                {t('booking.cta')}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section Luxury */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-luxury absolute inset-0 z-10"></div>
        <img 
          src={images.hero} 
          alt="Luxury spa interior"
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        <div className="relative z-20 text-center text-white max-w-5xl mx-auto px-4">
          {/* Titre principal avec typographie luxury */}
          <h1 className="text-7xl md:text-9xl font-luxury font-light mb-6 tracking-wider hero-text-shadow">
            {t('hero.title')}
          </h1>
          
          {/* Sous-titre doré élégant */}
          <p className="text-3xl md:text-4xl font-luxury font-light mb-4 text-gold hero-text-shadow">
            {t('hero.subtitle')}
          </p>
          
          {/* Slogan avec style arabesque */}
          <div className="arabesque-border mb-8">
            <p className="text-xl md:text-2xl font-light max-w-3xl mx-auto leading-relaxed hero-text-shadow opacity-95">
              {t('hero.slogan')}
            </p>
          </div>
          
          {/* Description luxury */}
          <p className="text-lg mb-16 max-w-2xl mx-auto text-gray-200 hero-text-shadow opacity-90 leading-relaxed">
            {t('hero.description')}
          </p>
          
          {/* Boutons CTA luxury avec espacement généreux */}
          <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
            <Button 
              size="lg" 
              className="btn-luxury-primary text-lg px-12 py-5 shadow-2xl transform hover:scale-105 transition-transform duration-300"
              onClick={() => openBookingModal('treatment')}
            >
              <CalendarDays className="mr-3 h-6 w-6" />
              {t('booking.byTreatment')}
            </Button>
            
            <Button 
              size="lg" 
              className="btn-luxury-outline text-lg px-12 py-5 shadow-2xl transform hover:scale-105 transition-transform duration-300"
              onClick={() => openBookingModal('time')}
            >
              <Clock className="mr-3 h-6 w-6" />
              {t('booking.byTime')}
            </Button>
            
            <Button 
              size="lg" 
              className="btn-luxury-gold text-lg px-12 py-5 shadow-2xl transform hover:scale-105 transition-transform duration-300"
            >
              <Gift className="mr-3 h-6 w-6" />
              {t('booking.giftCard')}
            </Button>
          </div>
        </div>
      </section>

      {/* Treatments Section */}
      <section id="treatments" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light heading-luxury mb-4">{t('treatments.title')}</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-bt-persian-green to-bt-imperial-gold mx-auto"></div>
          </div>
          
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-12 bg-slate-100">
              <TabsTrigger value="all" className="data-[state=active]:bg-blue-800 data-[state=active]:text-white">Tous</TabsTrigger>
              <TabsTrigger value="massage" className="data-[state=active]:bg-blue-800 data-[state=active]:text-white">{t('treatments.massage')}</TabsTrigger>
              <TabsTrigger value="facial" className="data-[state=active]:bg-blue-800 data-[state=active]:text-white">{t('treatments.facial')}</TabsTrigger>
              <TabsTrigger value="signature" className="data-[state=active]:bg-blue-800 data-[state=active]:text-white">{t('treatments.signature')}</TabsTrigger>
              <TabsTrigger value="express" className="data-[state=active]:bg-blue-800 data-[state=active]:text-white">{t('treatments.express')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="space-y-0">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {treatments.map(treatment => (
                  <Card key={treatment.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <div className="aspect-video relative">
                      <img 
                        src={treatment.image || images.spa1} 
                        alt={treatment.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-blue-800 text-white">{treatment.category}</Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <CardTitle className="text-xl mb-2 text-blue-800">{treatment.name}</CardTitle>
                      <CardDescription className="mb-4 text-gray-600">{treatment.description}</CardDescription>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {treatment.durations?.map(d => (
                          <Badge key={d.duration} variant="outline" className="text-emerald-600 border-emerald-600">
                            {d.duration}min - CHF {d.price}
                          </Badge>
                        ))}
                      </div>
                      <Button 
                        className="w-full btn-primary"
                        onClick={() => openBookingModal('treatment')}
                      >
                        Réserver
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Signature Rituals Section */}
      <section id="rituals" className="py-20 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-blue-800 mb-4">{t('rituals.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('rituals.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-800 to-emerald-600 mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {rituals.map(ritual => (
              <Card key={ritual.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300 bg-white/80 backdrop-blur-sm">
                <div className="aspect-[4/3] relative">
                  <img 
                    src={ritual.image || images.hero} 
                    alt={ritual.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <Badge className="bg-yellow-500 text-black mb-2 font-medium">Signature</Badge>
                    <h3 className="text-2xl font-light">{ritual.name}</h3>
                  </div>
                </div>
                <CardContent className="p-6">
                  <CardDescription className="mb-4 text-lg text-gray-600">{ritual.description}</CardDescription>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center text-slate-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{ritual.totalDuration} min</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-800">
                      CHF {ritual.totalPrice}
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-800 to-emerald-600 hover:from-blue-900 hover:to-emerald-700 text-white font-semibold py-3"
                    onClick={() => openBookingModal('treatment')}
                  >
                    Réserver ce Rituel
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Memberships Section */}
      <section id="memberships" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-blue-800 mb-4">{t('memberships.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('memberships.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-800 to-emerald-600 mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {memberships.map((membership, index) => (
              <Card key={membership.id} className={`relative overflow-hidden hover:shadow-xl transition-shadow duration-300 ${index === 1 ? 'border-2 border-yellow-400' : ''}`}>
                {index === 1 && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-yellow-500 text-black font-medium">
                      <Star className="h-3 w-3 mr-1" />
                      VIP
                    </Badge>
                  </div>
                )}
                <CardContent className="p-8">
                  <CardTitle className="text-2xl mb-2 text-blue-800">{membership.name}</CardTitle>
                  <CardDescription className="mb-6 text-lg text-gray-600">{membership.description}</CardDescription>
                  <div className="text-3xl font-bold text-blue-800 mb-6">
                    CHF {membership.price}
                  </div>
                  <ul className="space-y-3 mb-8">
                    {membership.benefits?.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-slate-600">
                        <div className="w-2 h-2 bg-emerald-600 rounded-full mr-3"></div>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <Button className={`w-full font-semibold py-3 ${index === 1 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black' : 'btn-primary'}`}>
                    Choisir cette Adhésion
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Professionals Section */}
      <section id="professionals" className="py-20 bg-gradient-to-br from-slate-50 to-blue-50/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-blue-800 mb-4">{t('professionals.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('professionals.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-800 to-emerald-600 mx-auto"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-light text-blue-800 mb-4">Location de Cabines</h3>
                    <ul className="space-y-3 text-slate-600">
                      <li className="flex items-center">
                        <Users className="h-5 w-5 mr-3 text-emerald-600" />
                        <span className="font-medium">Tarif horaire: CHF 30/heure</span>
                      </li>
                      <li className="flex items-center">
                        <Calendar className="h-5 w-5 mr-3 text-emerald-600" />
                        <span className="font-medium">Forfaits mensuels: CHF 400-500/mois</span>
                      </li>
                      <li className="flex items-center">
                        <Star className="h-5 w-5 mr-3 text-emerald-600" />
                        <span className="font-medium">Accès aux équipements premium</span>
                      </li>
                      <li className="flex items-center">
                        <Gift className="h-5 w-5 mr-3 text-emerald-600" />
                        <span className="font-medium">Ambiance luxueuse et authentique</span>
                      </li>
                    </ul>
                    <Button className="mt-6 btn-primary">
                      Candidater
                    </Button>
                  </div>
                  <div className="aspect-square">
                    <img 
                      src={images.spa3} 
                      alt="Professional space"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-blue-800 mb-4">{t('contact.title')}</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-800 to-emerald-600 mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <div>
              <h3 className="text-2xl font-light text-blue-800 mb-6">Informations</h3>
              <div className="space-y-6">
                <div className="flex items-start">
                  <MapPin className="h-6 w-6 text-emerald-600 mr-4 mt-1" />
                  <div>
                    <p className="font-medium text-slate-800">Adresse</p>
                    <p className="text-slate-600">157 m² de bien-être<br />Emplacement à préciser</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Phone className="h-6 w-6 text-emerald-600 mr-4 mt-1" />
                  <div>
                    <p className="font-medium text-slate-800">Téléphone</p>
                    <p className="text-slate-600">+41 XX XXX XX XX</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Mail className="h-6 w-6 text-emerald-600 mr-4 mt-1" />
                  <div>
                    <p className="font-medium text-slate-800">Email</p>
                    <p className="text-slate-600">info@bodytemple.com</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Clock className="h-6 w-6 text-emerald-600 mr-4 mt-1" />
                  <div>
                    <p className="font-medium text-slate-800">Horaires</p>
                    <p className="text-slate-600">
                      Lun-Ven: 9h00-19h00<br />
                      Sam: 9h00-17h00<br />
                      Dim: Fermé
                    </p>
                  </div>
                </div>
              </div>
              
              <Button className="mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6">
                <Phone className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            </div>
            
            <div>
              <h3 className="text-2xl font-light text-blue-800 mb-6">Nous Contacter</h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Prénom"
                    className="px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 text-slate-800"
                  />
                  <input 
                    type="text" 
                    placeholder="Nom"
                    className="px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 text-slate-800"
                  />
                </div>
                <input 
                  type="email" 
                  placeholder="Email"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 text-slate-800"
                />
                <input 
                  type="tel" 
                  placeholder="Téléphone"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 text-slate-800"
                />
                <textarea 
                  placeholder="Message"
                  rows="5"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 resize-none text-slate-800"
                ></textarea>
                <Button className="w-full btn-primary">
                  Envoyer le Message
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-800 to-emerald-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">BT</span>
                </div>
                <span className="text-xl font-bold">{t('hero.title')}</span>
              </div>
              <p className="text-slate-400 text-sm">
                {t('hero.slogan')}
              </p>
            </div>
            
            <div>
              <h4 className="font-medium mb-4">Services</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#treatments" className="hover:text-white transition-colors">{t('nav.treatments')}</a></li>
                <li><a href="#rituals" className="hover:text-white transition-colors">{t('nav.rituals')}</a></li>
                <li><a href="#memberships" className="hover:text-white transition-colors">{t('nav.memberships')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('nav.giftCards')}</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-4">Informations</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#about" className="hover:text-white transition-colors">{t('about.title')}</a></li>
                <li><a href="#professionals" className="hover:text-white transition-colors">{t('nav.professionals')}</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">{t('nav.contact')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-4">Contact</h4>
              <div className="space-y-2 text-slate-400 text-sm">
                <p>+41 XX XXX XX XX</p>
                <p>info@bodytemple.com</p>
                <p>157 m² de bien-être</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-800 pt-8 text-center text-slate-400 text-sm">
            <p>&copy; 2024 {t('hero.title')}. {t('footer.rights')}.</p>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingFlow 
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialType={bookingType}
        locale={currentLanguage}
      />
    </div>
  )
}