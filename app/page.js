'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Calendar, Clock, Star, Gift, Users, MapPin, Phone, Mail } from 'lucide-react'

// Luxury spa images with Persian-inspired design elements
const images = {
  hero: 'https://images.stockcake.com/public/5/1/f/51f0d4fb-f9d5-4846-81c1-efce7004d07c_large/ornate-persian-bath-stockcake.jpg',
  spa1: 'https://images.pexels.com/photos/4156300/pexels-photo-4156300.jpeg',
  spa2: 'https://images.pexels.com/photos/4202325/pexels-photo-4202325.jpeg',
  spa3: 'https://images.pexels.com/photos/6629530/pexels-photo-6629530.jpeg',
  spa4: 'https://images.pexels.com/photos/3997993/pexels-photo-3997993.jpeg'
}

export default function HomePage() {
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const [bookingType, setBookingType] = useState('treatment') // 'treatment' or 'time'
  const [currentLanguage, setCurrentLanguage] = useState('fr')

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
        'hero.title': 'Temple du Corps',
        'hero.subtitle': 'Massage & Spa',
        'hero.tagline': 'Un sanctuaire de bien-être inspiré de la tradition persane',
        'hero.description': 'Découvrez nos soins luxueux dans un cadre de 157 m² aux ambiances multisensorielles persanes.',
        'booking.cta': 'Réserver un Soin',
        'booking.byTreatment': 'Réserver par Soin',
        'booking.byTime': 'Réserver par Horaire',
        'booking.giftCard': 'Offrir une Carte Cadeau',
        'treatments.title': 'Nos Soins',
        'treatments.massage': 'Massages',
        'treatments.facial': 'Soins du Visage',
        'treatments.signature': 'Soins Signature',
        'treatments.express': 'Soins Express',
        'rituals.title': 'Rituels Signature',
        'rituals.subtitle': 'Expériences luxueuses combinant soins, sauna et cérémonie du thé persan',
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
        'hero.tagline': 'A wellness sanctuary inspired by Persian tradition',
        'hero.description': 'Discover luxury treatments in our 157 m² facility with Persian multisensory ambiances.',
        'booking.cta': 'Book a Treatment',
        'booking.byTreatment': 'Book by Treatment',
        'booking.byTime': 'Book by Time',
        'booking.giftCard': 'Give a Gift Card',
        'treatments.title': 'Our Treatments',
        'treatments.massage': 'Massages',
        'treatments.facial': 'Facials',
        'treatments.signature': 'Signature Treatments',
        'treatments.express': 'Express Treatments',
        'rituals.title': 'Signature Rituals',
        'rituals.subtitle': 'Luxury experiences combining treatments, sauna and Persian tea ceremony',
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

  // Sample data for treatments
  const treatments = [
    {
      id: 1,
      name: currentLanguage === 'fr' ? 'Massage Suédois' : 'Swedish Massage',
      description: currentLanguage === 'fr' ? 'Massage relaxant classique aux huiles essentielles' : 'Classic relaxing massage with essential oils',
      durations: [{ duration: 60, price: 120 }, { duration: 90, price: 170 }],
      category: 'massage',
      image: images.spa1
    },
    {
      id: 2,
      name: currentLanguage === 'fr' ? 'Massage en Duo' : 'Couples Massage',
      description: currentLanguage === 'fr' ? 'Expérience relaxante à partager' : 'Relaxing experience to share',
      durations: [{ duration: 60, price: 220 }, { duration: 90, price: 320 }],
      category: 'massage',
      image: images.spa2
    },
    {
      id: 3,
      name: currentLanguage === 'fr' ? 'Soin du Visage Persan' : 'Persian Facial',
      description: currentLanguage === 'fr' ? 'Soin signature aux ingrédients persans traditionnels' : 'Signature treatment with traditional Persian ingredients',
      durations: [{ duration: 75, price: 150 }],
      category: 'facial',
      image: images.spa3
    },
    {
      id: 4,
      name: currentLanguage === 'fr' ? 'Massage Express' : 'Express Massage',
      description: currentLanguage === 'fr' ? 'Détente rapide ciblée' : 'Quick targeted relaxation',
      durations: [{ duration: 30, price: 70 }],
      category: 'express',
      image: images.spa4
    }
  ]

  const rituals = [
    {
      id: 1,
      name: currentLanguage === 'fr' ? 'Rituel Royal Persan' : 'Royal Persian Ritual',
      description: currentLanguage === 'fr' ? 'Sauna privé + Massage 90min + Cérémonie du thé' : 'Private sauna + 90min Massage + Tea ceremony',
      duration: 150,
      price: 280,
      image: images.hero
    },
    {
      id: 2,
      name: currentLanguage === 'fr' ? 'Rituel des Saisons' : 'Seasonal Ritual',
      description: currentLanguage === 'fr' ? 'Soin adapté aux énergies saisonnières' : 'Treatment adapted to seasonal energies',
      duration: 120,
      price: 220,
      image: images.spa1
    }
  ]

  const memberships = [
    {
      id: 1,
      name: currentLanguage === 'fr' ? 'Or Persan' : 'Persian Gold',
      description: currentLanguage === 'fr' ? '10 séances de soins' : '10 treatment sessions',
      price: 1000,
      benefits: currentLanguage === 'fr' ? ['10% de réduction', 'Priorité de réservation', 'Thé persan offert'] : ['10% discount', 'Booking priority', 'Complimentary Persian tea']
    },
    {
      id: 2,
      name: currentLanguage === 'fr' ? 'Platine Royal' : 'Royal Platinum',
      description: currentLanguage === 'fr' ? 'Adhésion VIP unlimited' : 'VIP unlimited membership',
      price: 2500,
      benefits: currentLanguage === 'fr' ? ['Soins illimités', '20% de réduction', 'Accès sauna privé', 'Cérémonie thé incluse'] : ['Unlimited treatments', '20% discount', 'Private sauna access', 'Tea ceremony included']
    }
  ]

  // Booking dialog component
  const BookingDialog = ({ trigger, type }) => (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-persian-blue">
            {type === 'treatment' ? t('booking.byTreatment') : t('booking.byTime')}
          </DialogTitle>
          <DialogDescription>
            {type === 'treatment' 
              ? 'Sélectionnez d\'abord votre soin, puis choisissez votre créneau horaire'
              : 'Choisissez d\'abord votre créneau, puis sélectionnez votre soin'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {type === 'treatment' ? (
            <div>
              <h3 className="text-lg font-semibold mb-4">Sélectionnez un soin</h3>
              <div className="grid gap-3">
                {treatments.map(treatment => (
                  <Card key={treatment.id} className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedTreatment(treatment)}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium">{treatment.name}</h4>
                          <p className="text-sm text-muted-foreground">{treatment.description}</p>
                          <div className="flex gap-2 mt-2">
                            {treatment.durations.map(d => (
                              <Badge key={d.duration} variant="outline">
                                {d.duration}min - CHF {d.price}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <img src={treatment.image} alt={treatment.name} className="w-16 h-16 rounded-lg object-cover ml-4"/>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold mb-4">Sélectionnez un créneau</h3>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'].map(time => (
                  <Button key={time} variant="outline" className="text-sm">
                    {time}
                  </Button>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex justify-between">
            <Button variant="outline">Retour</Button>
            <Button className="bg-persian-blue hover:bg-persian-blue/90">
              Continuer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-persian-blue to-persian-green rounded-full"></div>
              <span className="text-xl font-bold text-persian-blue">{t('hero.title')}</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <a href="#treatments" className="text-slate-700 hover:text-persian-blue transition-colors">{t('nav.treatments')}</a>
              <a href="#rituals" className="text-slate-700 hover:text-persian-blue transition-colors">{t('nav.rituals')}</a>
              <a href="#memberships" className="text-slate-700 hover:text-persian-blue transition-colors">{t('nav.memberships')}</a>
              <a href="#professionals" className="text-slate-700 hover:text-persian-blue transition-colors">{t('nav.professionals')}</a>
              <a href="#contact" className="text-slate-700 hover:text-persian-blue transition-colors">{t('nav.contact')}</a>
            </div>

            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')}
                className="text-xs"
              >
                {currentLanguage === 'fr' ? 'EN' : 'FR'}
              </Button>
              <Button className="bg-persian-blue hover:bg-persian-blue/90">
                {t('booking.cta')}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/30 z-10"></div>
        <img 
          src={images.hero} 
          alt="Persian bath interior"
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        <div className="relative z-20 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-6xl md:text-8xl font-light mb-4 tracking-wider">
            {t('hero.title')}
          </h1>
          <p className="text-2xl md:text-3xl font-light mb-2 text-gold-400">
            {t('hero.subtitle')}
          </p>
          <p className="text-lg md:text-xl mb-8 font-light max-w-2xl mx-auto leading-relaxed">
            {t('hero.tagline')}
          </p>
          <p className="text-base mb-12 max-w-xl mx-auto text-gray-200">
            {t('hero.description')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <BookingDialog 
              type="treatment"
              trigger={
                <Button size="lg" className="bg-persian-blue hover:bg-persian-blue/90 text-white px-8 py-4 text-lg">
                  <Calendar className="mr-2 h-5 w-5" />
                  {t('booking.byTreatment')}
                </Button>
              }
            />
            
            <BookingDialog 
              type="time"
              trigger={
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-persian-blue px-8 py-4 text-lg">
                  <Clock className="mr-2 h-5 w-5" />
                  {t('booking.byTime')}
                </Button>
              }
            />
            
            <Button size="lg" variant="outline" className="border-gold-400 text-gold-400 hover:bg-gold-400 hover:text-white px-8 py-4 text-lg">
              <Gift className="mr-2 h-5 w-5" />
              {t('booking.giftCard')}
            </Button>
          </div>
        </div>
      </section>

      {/* Treatments Section */}
      <section id="treatments" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-persian-blue mb-4">{t('treatments.title')}</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-persian-blue to-persian-green mx-auto"></div>
          </div>
          
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-12 bg-slate-100">
              <TabsTrigger value="all">Tous</TabsTrigger>
              <TabsTrigger value="massage">{t('treatments.massage')}</TabsTrigger>
              <TabsTrigger value="facial">{t('treatments.facial')}</TabsTrigger>
              <TabsTrigger value="signature">{t('treatments.signature')}</TabsTrigger>
              <TabsTrigger value="express">{t('treatments.express')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="space-y-0">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {treatments.map(treatment => (
                  <Card key={treatment.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <div className="aspect-video relative">
                      <img 
                        src={treatment.image} 
                        alt={treatment.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-persian-blue">{treatment.category}</Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <CardTitle className="text-xl mb-2 text-persian-blue">{treatment.name}</CardTitle>
                      <CardDescription className="mb-4">{treatment.description}</CardDescription>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {treatment.durations.map(d => (
                          <Badge key={d.duration} variant="outline" className="text-persian-green border-persian-green">
                            {d.duration}min - CHF {d.price}
                          </Badge>
                        ))}
                      </div>
                      <Button className="w-full bg-persian-blue hover:bg-persian-blue/90">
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
      <section id="rituals" className="py-20 bg-gradient-to-br from-slate-50 to-persian-blue/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-persian-blue mb-4">{t('rituals.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('rituals.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-persian-blue to-persian-green mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {rituals.map(ritual => (
              <Card key={ritual.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300 bg-white/80 backdrop-blur-sm">
                <div className="aspect-[4/3] relative">
                  <img 
                    src={ritual.image} 
                    alt={ritual.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <Badge className="bg-gold-500 text-black mb-2">Signature</Badge>
                    <h3 className="text-2xl font-light">{ritual.name}</h3>
                  </div>
                </div>
                <CardContent className="p-6">
                  <CardDescription className="mb-4 text-lg">{ritual.description}</CardDescription>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center text-slate-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{ritual.duration} min</span>
                    </div>
                    <div className="text-2xl font-bold text-persian-blue">
                      CHF {ritual.price}
                    </div>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-persian-blue to-persian-green hover:from-persian-blue/90 hover:to-persian-green/90">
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
            <h2 className="text-4xl font-light text-persian-blue mb-4">{t('memberships.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('memberships.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-persian-blue to-persian-green mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {memberships.map((membership, index) => (
              <Card key={membership.id} className={`relative overflow-hidden hover:shadow-xl transition-shadow duration-300 ${index === 1 ? 'border-2 border-gold-400' : ''}`}>
                {index === 1 && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gold-500 text-black">
                      <Star className="h-3 w-3 mr-1" />
                      VIP
                    </Badge>
                  </div>
                )}
                <CardContent className="p-8">
                  <CardTitle className="text-2xl mb-2 text-persian-blue">{membership.name}</CardTitle>
                  <CardDescription className="mb-6 text-lg">{membership.description}</CardDescription>
                  <div className="text-3xl font-bold text-persian-blue mb-6">
                    CHF {membership.price}
                  </div>
                  <ul className="space-y-3 mb-8">
                    {membership.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-slate-600">
                        <div className="w-2 h-2 bg-persian-green rounded-full mr-3"></div>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <Button className={`w-full ${index === 1 ? 'bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-black' : 'bg-persian-blue hover:bg-persian-blue/90'}`}>
                    Choisir cette Adhésion
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Professionals Section */}
      <section id="professionals" className="py-20 bg-gradient-to-br from-slate-50 to-persian-blue/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-light text-persian-blue mb-4">{t('professionals.title')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">{t('professionals.subtitle')}</p>
            <div className="w-24 h-1 bg-gradient-to-r from-persian-blue to-persian-green mx-auto"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <h3 className="text-2xl font-light text-persian-blue mb-4">Location de Cabines</h3>
                    <ul className="space-y-3 text-slate-600">
                      <li className="flex items-center">
                        <Users className="h-5 w-5 mr-3 text-persian-green" />
                        Tarif horaire: CHF 30/heure
                      </li>
                      <li className="flex items-center">
                        <Calendar className="h-5 w-5 mr-3 text-persian-green" />
                        Forfaits mensuels: CHF 400-500/mois
                      </li>
                      <li className="flex items-center">
                        <Star className="h-5 w-5 mr-3 text-persian-green" />
                        Accès aux équipements premium
                      </li>
                      <li className="flex items-center">
                        <Gift className="h-5 w-5 mr-3 text-persian-green" />
                        Ambiance persane authentique
                      </li>
                    </ul>
                    <Button className="mt-6 bg-persian-blue hover:bg-persian-blue/90">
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
            <h2 className="text-4xl font-light text-persian-blue mb-4">{t('contact.title')}</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-persian-blue to-persian-green mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            <div>
              <h3 className="text-2xl font-light text-persian-blue mb-6">Informations</h3>
              <div className="space-y-6">
                <div className="flex items-start">
                  <MapPin className="h-6 w-6 text-persian-green mr-4 mt-1" />
                  <div>
                    <p className="font-medium">Adresse</p>
                    <p className="text-slate-600">157 m² de bien-être<br />Emplacement à préciser</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Phone className="h-6 w-6 text-persian-green mr-4 mt-1" />
                  <div>
                    <p className="font-medium">Téléphone</p>
                    <p className="text-slate-600">+41 XX XXX XX XX</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Mail className="h-6 w-6 text-persian-green mr-4 mt-1" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-slate-600">info@bodytemple.com</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Clock className="h-6 w-6 text-persian-green mr-4 mt-1" />
                  <div>
                    <p className="font-medium">Horaires</p>
                    <p className="text-slate-600">
                      Lun-Ven: 9h00-19h00<br />
                      Sam: 9h00-17h00<br />
                      Dim: Fermé
                    </p>
                  </div>
                </div>
              </div>
              
              <Button className="mt-8 bg-persian-green hover:bg-persian-green/90">
                <Phone className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            </div>
            
            <div>
              <h3 className="text-2xl font-light text-persian-blue mb-6">Nous Contacter</h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Prénom"
                    className="px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-persian-blue/20 focus:border-persian-blue"
                  />
                  <input 
                    type="text" 
                    placeholder="Nom"
                    className="px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-persian-blue/20 focus:border-persian-blue"
                  />
                </div>
                <input 
                  type="email" 
                  placeholder="Email"
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-persian-blue/20 focus:border-persian-blue"
                />
                <input 
                  type="tel" 
                  placeholder="Téléphone"
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-persian-blue/20 focus:border-persian-blue"
                />
                <textarea 
                  placeholder="Message"
                  rows="5"
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-persian-blue/20 focus:border-persian-blue resize-none"
                ></textarea>
                <Button className="w-full bg-persian-blue hover:bg-persian-blue/90">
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
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-persian-blue to-persian-green rounded-full"></div>
                <span className="text-xl font-bold">{t('hero.title')}</span>
              </div>
              <p className="text-slate-400 text-sm">
                {t('hero.tagline')}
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
    </div>
  )
}