'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogOverlay } from '@/components/ui/dialog'
import { CalendarDays, Clock, Check, ChevronLeft, ChevronRight, Sparkles, X, Star, Users, Coffee, Flower2, Hand, Waves } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

export default function BookingFlow({ isOpen, onClose, initialType = 'treatment', locale = 'fr' }) {
  // État du flow de réservation - 5 STEPS WITH CLICKABLE NAVIGATION
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Données de réservation
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const [selectedDuration, setSelectedDuration] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedTherapist, setSelectedTherapist] = useState(null)
  const [selectedAddons, setSelectedAddons] = useState([])
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: ''
  })

  // Member data for autofill
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [memberData, setMemberData] = useState(null)

  // Données du spa
  const [treatments, setTreatments] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [therapists, setTherapists] = useState([])
  const [addons, setAddons] = useState([])

  // RESET COMPLET à chaque ouverture - NO MEMORY
  useEffect(() => {
    if (isOpen) {
      resetFlow()
      loadTreatments()
      loadTherapists()
      loadAddons()
      checkMembershipStatus() // Check if user is logged in
    }
  }, [isOpen])

  const resetFlow = () => {
    setCurrentStep(1)
    setSelectedTreatment(null)
    setSelectedDuration(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSelectedTherapist(null)
    setSelectedAddons([])
    setCustomerInfo({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      notes: ''
    })
    setError(null)
    setAvailableSlots([])
    setLoading(false)
  }

  // Check membership status and autofill
  const checkMembershipStatus = () => {
    // Simulate checking membership status
    // In production, this would check authentication state
    const mockMember = {
      firstName: 'Marie',
      lastName: 'Dubois',
      email: 'marie.dubois@example.com',
      phone: '+41 79 123 45 67'
    }
    
    // For demo: 50% chance user is logged in as member
    const isMember = Math.random() > 0.5
    setIsLoggedIn(isMember)
    
    if (isMember) {
      setMemberData(mockMember)
      setCustomerInfo({
        firstName: mockMember.firstName,
        lastName: mockMember.lastName,
        email: mockMember.email,
        phone: mockMember.phone,
        notes: ''
      })
    }
  }

  // Traductions
  const t = (key) => {
    const translations = {
      fr: {
        'booking.title': 'Réservation',
        'booking.subtitle': 'Un moment d\'exception vous attend',
        'booking.member.welcome': 'Bon retour, {name}!',
        'booking.step1': 'Soin',
        'booking.step2': 'Date', 
        'booking.step3': 'Thérapeute',
        'booking.step4': 'Options',
        'booking.step5': 'Paiement',
        'booking.selectTreatment': 'Choisissez votre soin',
        'booking.selectDate': 'Choisissez une date',
        'booking.selectTime': 'Horaires disponibles',
        'booking.selectTherapist': 'Choisissez votre thérapeute',
        'booking.selectAddons': 'Options supplémentaires',
        'booking.noPreference': 'Aucune préférence',
        'booking.customerInfo': 'Vos informations',
        'booking.summary': 'Récapitulatif',
        'booking.total': 'Total',
        'booking.confirm': 'Confirmer la réservation',
        'common.back': 'Retour',
        'common.next': 'Suivant',
        'common.skip': 'Passer',
        'common.loading': 'Chargement...',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Notes spéciales',
        'form.autofilled': 'Prérempli automatiquement',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'Aucun créneau disponible',
        'addons.sauna': 'Sauna privé',
        'addons.sauna.desc': 'Accès au sauna privé pendant 30min',
        'addons.tea': 'Cérémonie du thé',
        'addons.tea.desc': 'Rituel de dégustation avec thés premium',
        'addons.handcare': 'Soin des mains',
        'addons.handcare.desc': 'Manucure et soin hydratant',
        'addons.footcare': 'Soin des pieds',
        'addons.footcare.desc': 'Pédicure et massage relaxant',
        'addons.facial': 'Mini-facial',
        'addons.facial.desc': 'Nettoyage et hydratation express',
      },
      en: {
        'booking.title': 'Booking',
        'booking.subtitle': 'An exceptional moment awaits you',
        'booking.member.welcome': 'Welcome back, {name}!',
        'booking.step1': 'Treatment',
        'booking.step2': 'Date',
        'booking.step3': 'Therapist', 
        'booking.step4': 'Add-ons',
        'booking.step5': 'Payment',
        'booking.selectTreatment': 'Choose your treatment',
        'booking.selectDate': 'Choose a date',
        'booking.selectTime': 'Available times',
        'booking.selectTherapist': 'Choose your therapist',
        'booking.selectAddons': 'Additional options',
        'booking.noPreference': 'No preference',
        'booking.customerInfo': 'Your information',
        'booking.summary': 'Summary',
        'booking.total': 'Total',
        'booking.confirm': 'Confirm booking',
        'common.back': 'Back',
        'common.next': 'Next',
        'common.skip': 'Skip',
        'common.loading': 'Loading...',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Special notes',
        'form.autofilled': 'Auto-filled',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'No available slots',
        'addons.sauna': 'Private sauna',
        'addons.sauna.desc': 'Access to private sauna for 30min',
        'addons.tea': 'Tea ceremony',
        'addons.tea.desc': 'Tasting ritual with premium teas',
        'addons.handcare': 'Hand care',
        'addons.handcare.desc': 'Manicure and moisturizing treatment',
        'addons.footcare': 'Foot care',
        'addons.footcare.desc': 'Pedicure and relaxing massage',
        'addons.facial': 'Mini-facial',
        'addons.facial.desc': 'Express cleansing and hydration',
      }
    }
    return translations[locale]?.[key] || key
  }

  // FLOW AUTOMATIQUE
  useEffect(() => {
    if (selectedDate && selectedTreatment && selectedDuration) {
      loadAvailableSlots()
    }
  }, [selectedDate, selectedTreatment, selectedDuration])

  const loadTreatments = () => {
    const luxuryTreatments = [
      {
        id: 1,
        name: locale === 'fr' ? 'Massage de Relaxation' : 'Relaxation Massage',
        description: locale === 'fr' ? 'Massage complet du corps apaisant avec huiles essentielles' : 'Full body relaxing massage with essential oils',
        durations: [
          { duration: 45, price: 120 },
          { duration: 60, price: 150 },
          { duration: 90, price: 180 }
        ],
        category: 'massage'
      },
      {
        id: 2,
        name: locale === 'fr' ? 'Massage en Duo' : 'Couples Massage',
        description: locale === 'fr' ? 'Expérience de massage dans notre suite privée' : 'Massage experience in our private suite',
        durations: [
          { duration: 60, price: 280 },
          { duration: 90, price: 380 }
        ],
        category: 'massage'
      },
      {
        id: 3,
        name: locale === 'fr' ? 'Soin du Visage Signature' : 'Signature Facial',
        description: locale === 'fr' ? 'Soin du visage luxueux avec techniques avancées' : 'Luxury facial with advanced techniques',
        durations: [
          { duration: 60, price: 180 },
          { duration: 75, price: 220 }
        ],
        category: 'facial'
      },
      {
        id: 4,
        name: locale === 'fr' ? 'Rituel Body Temple' : 'Body Temple Ritual',
        description: locale === 'fr' ? 'Notre soin signature exclusif' : 'Our exclusive signature treatment',
        durations: [
          { duration: 90, price: 300 },
          { duration: 120, price: 420 }
        ],
        category: 'signature'
      }
    ]
    
    setTreatments(luxuryTreatments)
  }

  const loadTherapists = () => {
    const spaTherapists = [
      {
        id: 'therapist-1',
        name: 'Sarah Martinez',
        specialty: locale === 'fr' ? 'Massage relaxation' : 'Relaxation massage',
        experience: '8 ans',
        rating: 4.9
      },
      {
        id: 'therapist-2', 
        name: 'Emma Dubois',
        specialty: locale === 'fr' ? 'Soins du visage' : 'Facial treatments',
        experience: '6 ans',
        rating: 4.8
      },
      {
        id: 'therapist-3',
        name: 'Aria Chen',
        specialty: locale === 'fr' ? 'Massage thérapeutique' : 'Therapeutic massage',
        experience: '10 ans',
        rating: 5.0
      }
    ]
    
    setTherapists(spaTherapists)
  }

  const loadAddons = () => {
    const spaAddons = [
      {
        id: 'addon-sauna',
        name: t('addons.sauna'),
        description: t('addons.sauna.desc'),
        price: 50,
        duration: 30,
        icon: Waves
      },
      {
        id: 'addon-tea',
        name: t('addons.tea'),
        description: t('addons.tea.desc'),
        price: 35,
        duration: 20,
        icon: Coffee
      },
      {
        id: 'addon-handcare',
        name: t('addons.handcare'),
        description: t('addons.handcare.desc'),
        price: 45,
        duration: 30,
        icon: Hand
      },
      {
        id: 'addon-footcare',
        name: t('addons.footcare'),
        description: t('addons.footcare.desc'),
        price: 55,
        duration: 40,
        icon: Flower2
      },
      {
        id: 'addon-facial',
        name: t('addons.facial'),
        description: t('addons.facial.desc'),
        price: 40,
        duration: 25,
        icon: Sparkles
      }
    ]
    
    setAddons(spaAddons)
  }

  const loadAvailableSlots = () => {
    setLoading(true)
    
    // Génération des créneaux disponibles
    const slots = []
    const baseDate = new Date(selectedDate)
    
    for (let hour = 9; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 18 && minute > 0) break
        
        const slotTime = new Date(baseDate)
        slotTime.setHours(hour, minute, 0, 0)
        
        slots.push({
          id: `slot-${hour}-${minute}`,
          startTime: slotTime.toISOString(),
          endTime: new Date(slotTime.getTime() + selectedDuration.duration * 60000).toISOString(),
          available: Math.random() > 0.3 // 70% de chances d'être disponible
        })
      }
    }
    
    setAvailableSlots(slots.filter(slot => slot.available).slice(0, 12))
    setLoading(false)
  }

  // CLICKABLE STEP NAVIGATION - AS REQUESTED
  const handleStepClick = (stepNumber) => {
    // Only allow clicking on completed or current steps
    if (stepNumber <= currentStep || stepNumber <= getMaxAllowedStep()) {
      setCurrentStep(stepNumber)
      setError(null)
    }
  }

  const getMaxAllowedStep = () => {
    if (!selectedTreatment || !selectedDuration) return 1
    if (!selectedDate || !selectedSlot) return 2
    if (!selectedTherapist) return 3
    return 5
  }

  // INLINE DURATION SELECTION - WITHIN SAME WINDOW
  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment)
    setSelectedDuration(null) // Reset pour permettre la sélection
  }

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration)
    // AUTO-ADVANCE to step 2
    setCurrentStep(2)
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
    // Available times appear instantly below - no extra clicks
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
    // AUTO-ADVANCE to step 3 (Therapist)
    setCurrentStep(3)
  }

  const handleTherapistSelect = (therapist) => {
    setSelectedTherapist(therapist)
    // AUTO-ADVANCE to step 4 (Add-ons)
    setCurrentStep(4)
  }

  const handleAddonToggle = (addon) => {
    setSelectedAddons(prev => {
      const isSelected = prev.some(a => a.id === addon.id)
      if (isSelected) {
        return prev.filter(a => a.id !== addon.id)
      } else {
        return [...prev, addon]
      }
    })
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    
    try {
      // Validation
      if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email) {
        setError('Veuillez remplir tous les champs obligatoires')
        setLoading(false)
        return
      }
      
      // Simulation booking
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      alert(locale === 'fr' ? 
        '✨ Réservation confirmée! Nous avons hâte de vous accueillir au Body Temple.' : 
        '✨ Booking confirmed! We look forward to welcoming you to Body Temple.'
      )
      
      resetFlow()
      onClose()
      
    } catch (err) {
      setError('Erreur lors de la réservation')
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = () => {
    const treatmentPrice = selectedDuration ? selectedDuration.price : 0
    const addonsPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
    return treatmentPrice + addonsPrice
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'HH:mm', { locale: locale === 'fr' ? fr : enUS })
  }

  const formatDate = (date) => {
    return format(date, 'EEEE d MMMM yyyy', { locale: locale === 'fr' ? fr : enUS })
  }

  const isDateDisabled = (date) => {
    const today = startOfDay(new Date())
    const maxDate = addDays(today, 60)
    return isBefore(date, today) || isBefore(maxDate, date)
  }

  const getStepClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-completed'
    if (stepNumber === currentStep) return 'step-active'
    return 'step-inactive'
  }

  const getStepLabelClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-label-completed'
    if (stepNumber === currentStep) return 'step-label-active'
    return 'step-label'
  }

  const getConnectorClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-connector-active'
    return 'step-connector-inactive'
  }

  const stepLabels = [
    t('booking.step1'), t('booking.step2'), t('booking.step3'), t('booking.step4'), t('booking.step5')
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-[9998]" />
      <DialogContent className="modal-luxury z-[9999]">
        <div className="modal-content">
          {/* HEADER AVEC LOGO BODY TEMPLE - INTÉGRÉ */}
          <DialogHeader className="text-center py-3 md:py-4 border-b border-gold-prestige/20 px-3 md:px-4">
            <button 
              onClick={onClose}
              className="absolute top-2 right-2 md:top-3 md:right-3 text-gold-prestige hover:text-gold-soft transition-colors z-10"
            >
              <X className="h-4 w-4 md:h-5 md:w-5" />
            </button>
            
            {/* LOGO BODY TEMPLE DANS L'EN-TÊTE */}
            <div className="flex items-center justify-center gap-2 mb-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg" 
                alt="Body Temple Logo" 
                className="h-8 w-8 md:h-10 md:w-10 object-contain"
              />
              <DialogTitle className="text-lg md:text-xl lg:text-2xl heading-gold flex items-center gap-1">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige" />
                {t('booking.title')}
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige" />
              </DialogTitle>
            </div>
            
            <DialogDescription className="text-luxury text-xs md:text-sm">
              {isLoggedIn && memberData ? 
                t('booking.member.welcome').replace('{name}', memberData.firstName) : 
                t('booking.subtitle')
              }
            </DialogDescription>
          </DialogHeader>

          {/* 5-STEP PROGRESSION - CLICKABLE NAVIGATION */}
          <div className="booking-steps">
            <div className="step-indicators">
              {[1, 2, 3, 4, 5].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div 
                    className={`step-luxury ${getStepClass(step)}`}
                    onClick={() => handleStepClick(step)}
                  >
                    {step < currentStep ? <Check className="h-3 w-3" /> : step}
                  </div>
                  {index < 4 && (
                    <div className={`step-connector ${getConnectorClass(step)}`} />
                  )}
                </div>
              ))}
            </div>
            
            {/* STEP LABELS - CLICKABLE */}
            <div className="step-labels">
              {stepLabels.map((label, index) => (
                <div 
                  key={index} 
                  className={`step-label ${getStepLabelClass(index + 1)}`}
                  onClick={() => handleStepClick(index + 1)}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* CONTENU PRINCIPAL - AVEC PADDING-BOTTOM POUR ÉVITER CHEVAUCHEMENT */}
          <div className="booking-content luxury-scroll">
            {error && (
              <div className="bg-red-900/30 border border-red-400/60 text-red-200 p-2 rounded-lg mb-3 text-xs">
                {error}
              </div>
            )}

            {/* ÉTAPE 1: SÉLECTION SOIN + DURÉE INLINE */}
            {currentStep === 1 && (
              <div className="space-y-3 md:space-y-4 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectTreatment')}</h3>
                  <p className="text-luxury text-xs">Nos soins d'exception</p>
                </div>
                
                <div className="space-y-2 md:space-y-3">
                  {treatments.map((treatment) => (
                    <div key={treatment.id} className="space-y-2">
                      <div 
                        className={`treatment-card-luxury ${
                          selectedTreatment?.id === treatment.id ? 'treatment-card-selected' : ''
                        }`}
                        onClick={() => handleTreatmentSelect(treatment)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 pr-3">
                            <h4 className="text-sm md:text-base heading-gold mb-1">{treatment.name}</h4>
                            <p className="text-luxury leading-relaxed mb-2 text-xs">{treatment.description}</p>
                            <Badge className="bg-emerald-rich text-ivory-warm px-2 py-0.5 text-xs">
                              {treatment.category}
                            </Badge>
                          </div>
                          {selectedTreatment?.id === treatment.id && (
                            <Check className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige flex-shrink-0" />
                          )}
                        </div>
                        
                        {/* INLINE DURATION SELECTION - BOUTONS FINS */}
                        {selectedTreatment?.id === treatment.id && (
                          <div className="duration-grid animate-luxury">
                            {treatment.durations.map((duration) => (
                              <div
                                key={duration.duration}
                                className={`duration-luxury ${
                                  selectedDuration?.duration === duration.duration ? 'duration-luxury-selected' : ''
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDurationSelect(duration)
                                }}
                              >
                                <div className="text-xs font-medium">
                                  {duration.duration} {t('treatment.min')}
                                </div>
                                <div className="text-sm font-bold mt-0.5">
                                  {t('treatment.chf')} {duration.price}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ÉTAPE 2: DISPONIBILITÉS - TIMES APPEAR INSTANTLY */}
            {currentStep === 2 && (
              <div className="space-y-3 md:space-y-4 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectDate')}</h3>
                  <p className="text-luxury text-xs">
                    {selectedTreatment?.name} - {selectedDuration?.duration} {t('treatment.min')}
                  </p>
                </div>

                <div className="space-y-3 md:space-y-4">
                  {/* CALENDRIER */}
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={isDateDisabled}
                      locale={locale === 'fr' ? fr : enUS}
                      className="bg-charcoal/20 border border-gold-prestige/20 rounded-lg p-2"
                    />
                  </div>

                  {/* HORAIRES - APPEAR INSTANTLY BELOW */}
                  {selectedDate && (
                    <div>
                      <h4 className="text-sm md:text-base heading-gold mb-2 text-center">
                        {formatDate(selectedDate)}
                      </h4>
                      
                      {loading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-5 w-5 md:h-6 md:w-6 border-2 border-gold-prestige border-t-transparent mx-auto"></div>
                          <p className="text-luxury mt-2 text-xs">{t('common.loading')}</p>
                        </div>
                      ) : availableSlots.length > 0 ? (
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto luxury-scroll">
                          {availableSlots.map((slot) => (
                            <Card
                              key={slot.id}
                              className="card-luxury cursor-pointer text-center py-2 hover:scale-105 transition-transform"
                              onClick={() => handleSlotSelect(slot)}
                            >
                              <CardContent className="p-2">
                                <div className="text-xs md:text-sm heading-gold">
                                  {formatTime(slot.startTime)}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-luxury">
                          <Clock className="h-6 w-6 mx-auto mb-2 opacity-50" />
                          <p className="text-xs">{t('time.noSlots')}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ÉTAPE 3: THÉRAPEUTE */}
            {currentStep === 3 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectTherapist')}</h3>
                </div>

                <div className="space-y-2">
                  {/* AUCUNE PRÉFÉRENCE - DEFAULT */}
                  <div 
                    className={`card-luxury cursor-pointer p-3 ${
                      selectedTherapist?.id === 'no-preference' ? 'treatment-card-selected' : ''
                    }`}
                    onClick={() => handleTherapistSelect({ id: 'no-preference', name: t('booking.noPreference') })}
                  >
                    <div className="text-center">
                      <Star className="h-4 w-4 text-gold-prestige mx-auto mb-1" />
                      <h4 className="text-sm heading-gold mb-1">{t('booking.noPreference')}</h4>
                      <p className="text-luxury text-xs">Notre équipe choisira pour vous</p>
                      {selectedTherapist?.id === 'no-preference' && (
                        <div className="checkbox-luxury checkbox-luxury-checked mx-auto mt-2">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* THÉRAPEUTES */}
                  {therapists.map((therapist) => (
                    <div 
                      key={therapist.id}
                      className={`card-luxury cursor-pointer p-3 ${
                        selectedTherapist?.id === therapist.id ? 'treatment-card-selected' : ''
                      }`}
                      onClick={() => handleTherapistSelect(therapist)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <h4 className="text-sm heading-gold mb-1">{therapist.name}</h4>
                          <p className="text-luxury mb-1 text-xs">{therapist.specialty}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-luxury opacity-75 text-xs">{therapist.experience} d'expérience</p>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 text-gold-prestige fill-current" />
                              <span className="text-xs text-gold-prestige ml-1">{therapist.rating}</span>
                            </div>
                          </div>
                        </div>
                        {selectedTherapist?.id === therapist.id && (
                          <div className="checkbox-luxury checkbox-luxury-checked">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ÉTAPE 4: ADD-ONS - CHECKBOXES TRÈS VISIBLES */}
            {currentStep === 4 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectAddons')}</h3>
                  <p className="text-luxury text-xs">Optionnel - Enrichissez votre expérience</p>
                </div>

                <div className="space-y-2">
                  {addons.map((addon) => {
                    const isSelected = selectedAddons.some(a => a.id === addon.id)
                    const IconComponent = addon.icon
                    
                    return (
                      <div 
                        key={addon.id}
                        className={`addon-card ${isSelected ? 'addon-card-selected' : ''}`}
                        onClick={() => handleAddonToggle(addon)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-full bg-gold-prestige/10">
                              <IconComponent className="h-3 w-3 md:h-4 md:w-4 text-gold-prestige" />
                            </div>
                            <div className="flex-1">
                              <h5 className="text-xs md:text-sm heading-gold mb-0.5">{addon.name}</h5>
                              <p className="text-luxury text-xs opacity-80">{addon.description}</p>
                              <p className="text-xs text-gold-prestige mt-0.5">{addon.duration}min</p>
                            </div>
                          </div>
                          <div className="text-right flex items-center gap-2">
                            <span className="text-sm heading-gold">CHF {addon.price}</span>
                            {/* CHECKBOX TRÈS VISIBLE - VERT ÉMERAUDE VIF AVEC CONTOUR DORÉ */}
                            <div className={`checkbox-luxury ${isSelected ? 'checkbox-luxury-checked' : ''}`}>
                              {isSelected && <Check className="h-3 w-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ÉTAPE 5: FINALISATION - AUTOFILL MEMBRES + CONTRÔLES ERREURS */}
            {currentStep === 5 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.customerInfo')}</h3>
                  {isLoggedIn && memberData && (
                    <p className="text-gold-prestige text-xs mb-2">{t('form.autofilled')}</p>
                  )}
                </div>

                {/* RÉCAPITULATIF ÉLÉGANT */}
                <div className="card-luxury p-3">
                  <h4 className="text-sm md:text-base heading-gold mb-2">{t('booking.summary')}</h4>
                  <div className="space-y-1 text-luxury text-xs">
                    <div className="flex justify-between">
                      <span>Soin:</span>
                      <span className="text-gold-prestige">{selectedTreatment?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Durée:</span>
                      <span className="text-gold-prestige">{selectedDuration?.duration} {t('treatment.min')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date:</span>
                      <span className="text-gold-prestige">{selectedDate && formatDate(selectedDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Heure:</span>
                      <span className="text-gold-prestige">{selectedSlot && formatTime(selectedSlot.startTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thérapeute:</span>
                      <span className="text-gold-prestige">{selectedTherapist?.name}</span>
                    </div>
                    {selectedAddons.length > 0 && (
                      <div className="border-t border-gold-prestige/20 pt-1 mt-1">
                        {selectedAddons.map(addon => (
                          <div key={addon.id} className="flex justify-between">
                            <span>{addon.name}:</span>
                            <span className="text-gold-prestige">CHF {addon.price}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex justify-between text-sm pt-2 border-t border-gold-prestige/30 font-medium">
                      <span className="heading-gold">{t('booking.total')}:</span>
                      <span className="heading-gold">{t('treatment.chf')} {calculateTotal()}</span>
                    </div>
                  </div>
                </div>

                {/* FORMULAIRE - PRÉREMPLI POUR MEMBRES */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.firstName')} *</Label>
                    <Input
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className="form-field-spa"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.lastName')} *</Label>
                    <Input
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className="form-field-spa"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.email')} *</Label>
                    <Input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="form-field-spa"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.phone')}</Label>
                    <Input
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="form-field-spa"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-luxury mb-1 block text-xs">{t('form.notes')}</Label>
                    <Textarea
                      value={customerInfo.notes}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                      className="form-field-spa"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* STICKY FOOTER - BARRE FIXE TOUJOURS VISIBLE */}
          <div className="booking-footer">
            <Button 
              onClick={handleBack}
              disabled={currentStep === 1 || loading}
              className="btn-spa-refined-outline text-xs px-3 py-1.5"
            >
              <ChevronLeft className="h-3 w-3 mr-1" />
              {t('common.back')}
            </Button>
            
            <div className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2">
              <span className="text-luxury text-xs">
                Étape {currentStep} sur 5
              </span>
              
              {currentStep === 5 ? (
                <Button 
                  onClick={handleSubmit}
                  disabled={loading || !customerInfo.firstName || !customerInfo.lastName || !customerInfo.email}
                  className="btn-spa-refined text-xs px-4 py-1.5 w-full md:w-auto"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-deep-black border-t-transparent mr-1"></div>
                      {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3 mr-1" />
                      {t('booking.confirm')}
                    </>
                  )}
                </Button>
              ) : currentStep === 4 ? (
                // Add-ons step can be skipped
                <div className="flex gap-1">
                  <Button 
                    onClick={handleNext}
                    className="btn-spa-refined-outline text-xs px-3 py-1.5"
                  >
                    {t('common.skip')}
                  </Button>
                  <Button 
                    onClick={handleNext}
                    className="btn-spa-refined-emerald text-xs px-3 py-1.5"
                  >
                    {t('common.next')}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              ) : (
                <Button 
                  disabled={
                    (currentStep === 1 && !selectedDuration) ||
                    (currentStep === 2 && !selectedSlot) ||
                    (currentStep === 3 && !selectedTherapist)
                  }
                  className="btn-spa-refined-emerald text-xs px-3 py-1.5 w-full md:w-auto"
                  onClick={currentStep === 1 ? undefined : handleNext}
                >
                  {t('common.next')}
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}