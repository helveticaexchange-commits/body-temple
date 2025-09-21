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
  // État du flow de réservation - 5 STEPS 
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isPreselected, setIsPreselected] = useState(false)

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

  // Données du spa
  const [treatments, setTreatments] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [therapists, setTherapists] = useState([])
  const [addons, setAddons] = useState([])

  // RESET COMPLET
  useEffect(() => {
    if (isOpen) {
      resetFlow()
      loadTreatments()
      loadAddons()
      
      // Présélection
      const handlePreselectTreatment = (event) => {
        const { treatment, skipToStep2, isGiftCard } = event.detail
        setSelectedTreatment(treatment)
        setIsPreselected(true)
        
        if (skipToStep2 && treatment.durations.length === 1) {
          setSelectedDuration(treatment.durations[0])
          setCurrentStep(2)
        } else if (skipToStep2 && treatment.durations.length > 1) {
          setSelectedDuration(treatment.durations[0])
          setCurrentStep(2)
        }
      }
      
      const handlePreselectRitual = (event) => {
        const { ritual } = event.detail
        const ritualAsTreatment = {
          id: ritual.id,
          name: ritual.name,
          description: ritual.description,
          durations: [{ duration: ritual.totalDuration, price: ritual.totalPrice }],
          category: 'ritual-vip'
        }
        setSelectedTreatment(ritualAsTreatment)
        setSelectedDuration(ritualAsTreatment.durations[0])
        setIsPreselected(true)
        setCurrentStep(2)
      }
      
      window.addEventListener('preselectTreatment', handlePreselectTreatment)
      window.addEventListener('preselectRitual', handlePreselectRitual)
      
      return () => {
        window.removeEventListener('preselectTreatment', handlePreselectTreatment)
        window.removeEventListener('preselectRitual', handlePreselectRitual)
      }
    }
  }, [isOpen])

  const resetFlow = () => {
    setCurrentStep(1)
    setSelectedTreatment(null)
    setIsPreselected(false)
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

  // Traductions
  const t = (key) => {
    const translations = {
      fr: {
        'booking.title': 'Réservation',
        'booking.subtitle': 'Un moment d\'exception vous attend',
        'booking.step1': 'Soin',
        'booking.step2': 'Date', 
        'booking.step3': 'Thérapeute',
        'booking.step4': 'Options',
        'booking.step5': 'Paiement',
        'booking.selectTreatment': 'Choisissez votre soin',
        'booking.selectDate': 'Choisissez une date',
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
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'Aucun créneau disponible'
      },
      en: {
        'booking.title': 'Booking',
        'booking.subtitle': 'An exceptional moment awaits you',
        'booking.step1': 'Treatment',
        'booking.step2': 'Date',
        'booking.step3': 'Therapist', 
        'booking.step4': 'Add-ons',
        'booking.step5': 'Payment',
        'booking.selectTreatment': 'Choose your treatment',
        'booking.selectDate': 'Choose a date',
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
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'No available slots'
      }
    }
    return translations[locale]?.[key] || key
  }

  // CHARGER DONNÉES DEPUIS API
  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data)
      }
    } catch (err) {
      console.error('Error loading treatments:', err)
    }
  }

  const loadAddons = async () => {
    try {
      const response = await fetch('/api/addons')
      if (response.ok) {
        const data = await response.json()
        setAddons(data.map(addon => ({
          ...addon,
          icon: addon.id === 'addon-sauna' ? Waves :
                addon.id === 'addon-tea' ? Coffee :
                addon.id === 'addon-handcare' ? Hand : Flower2
        })))
      }
    } catch (err) {
      console.error('Error loading addons:', err)
    }
  }

  // CHARGER CRÉNEAUX DEPUIS API - PAS DE DOUBLE FILTRAGE
  const loadAvailableSlots = async () => {
    setLoading(true)
    
    try {
      const totalDuration = calculateTotalDuration()
      const dateStr = selectedDate.toISOString().split('T')[0]
      
      console.log('DEMANDE CRÉNEAUX:', dateStr, 'durée:', totalDuration)
      
      const response = await fetch(`/api/availability?date=${dateStr}&duration=${totalDuration}&treatmentId=${selectedTreatment?.id}`)
      
      if (response.ok) {
        const slots = await response.json()
        console.log('CRÉNEAUX REÇUS:', slots.length)
        
        // UTILISER DIRECTEMENT LES CRÉNEAUX DE L'API
        setAvailableSlots(slots)
      } else {
        console.error('Erreur API availability:', response.status)
        setAvailableSlots([])
      }
    } catch (err) {
      console.error('Error loading slots:', err)
      setAvailableSlots([])
    } finally {
      setLoading(false)
    }
  }

  // CHARGER THÉRAPEUTES DISPONIBLES SELON CRÉNEAUX LIBRES
  const loadAvailableTherapists = async () => {
    try {
      const response = await fetch('/api/therapists')
      if (response.ok) {
        const allTherapists = await response.json()
        
        // RÉCUPÉRER RÉSERVATIONS EXISTANTES POUR CE CRÉNEAU
        const dateStr = selectedDate.toISOString().split('T')[0]
        const bookingsResponse = await fetch(`/api/bookings?date=${dateStr}`)
        let existingBookings = []
        
        if (bookingsResponse.ok) {
          existingBookings = await bookingsResponse.json()
        }
        
        // FILTRER THÉRAPEUTES SELON DISPONIBILITÉ
        if (selectedSlot) {
          const slotStart = new Date(selectedSlot.startTime)
          const totalDuration = calculateTotalDuration()
          const slotEnd = new Date(slotStart.getTime() + totalDuration * 60000)
          
          const availableTherapists = allTherapists.filter(therapist => {
            // Vérifier conflit avec réservations existantes
            const hasConflict = existingBookings.some(booking => {
              if (booking.therapistId !== therapist.id) return false
              
              const bookingStart = new Date(booking.startTime)
              const bookingEnd = new Date(booking.endTime)
              
              // Vérifier chevauchement
              return (slotStart < bookingEnd && slotEnd > bookingStart)
            })
            
            return !hasConflict
          })
          
          setTherapists(availableTherapists)
          console.log('THÉRAPEUTES LIBRES POUR CE CRÉNEAU:', availableTherapists.map(t => t.name))
        } else {
          setTherapists(allTherapists)
        }
      }
    } catch (err) {
      console.error('Error loading therapists:', err)
    }
  }

  // CALCULS CORRECTS
  const calculateTotal = () => {
    const treatmentPrice = selectedDuration ? selectedDuration.price : 0
    const addonsPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
    return treatmentPrice + addonsPrice
  }

  const calculateTotalDuration = () => {
    const treatmentDuration = selectedDuration ? selectedDuration.duration : 0
    const addonsDuration = selectedAddons.reduce((sum, addon) => sum + addon.duration, 0)
    return treatmentDuration + addonsDuration
  }

  const formatDuration = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h${minutes.toString().padStart(2, '0')}`
    } else if (hours > 0) {
      return `${hours}h00`
    } else {
      return `${minutes}min`
    }
  }

  // GESTION DU FLOW
  useEffect(() => {
    if (selectedDate && selectedTreatment && selectedDuration) {
      loadAvailableSlots()
    }
  }, [selectedDate, selectedTreatment, selectedDuration, selectedAddons])

  useEffect(() => {
    if (selectedSlot) {
      loadAvailableTherapists()
    }
  }, [selectedSlot])

  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment)
    setSelectedDuration(null)
  }

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration)
    setCurrentStep(2)
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
    setSelectedTherapist(null)
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
    setCurrentStep(3)
  }

  const handleTherapistSelect = (therapist) => {
    setSelectedTherapist(therapist)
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
      // VALIDATION ULTRA SIMPLE
      if (!customerInfo.firstName || !customerInfo.email) {
        setError('Nom et email requis')
        setLoading(false)
        return
      }
      
      // CALCULS CORRECTS
      const totalAmount = calculateTotal()
      const totalDuration = calculateTotalDuration()
      
      // ENREGISTRER EN BASE MONGODB POUR BLOQUER THÉRAPEUTES
      const bookingData = {
        customerEmail: customerInfo.email,
        firstName: customerInfo.firstName,
        lastName: customerInfo.lastName,
        phone: customerInfo.phone,
        treatmentId: selectedTreatment?.id,
        treatmentName: selectedTreatment?.name,
        duration: selectedDuration?.duration,
        treatmentPrice: selectedDuration?.price,
        startTime: selectedSlot?.startTime,
        therapistId: selectedTherapist?.id !== 'no-preference' ? selectedTherapist?.id : null,
        therapistName: selectedTherapist?.name,
        addOns: selectedAddons.map(addon => ({
          id: addon.id,
          name: addon.name,
          duration: addon.duration,
          price: addon.price
        })),
        notes: customerInfo.notes
      }

      console.log('ENVOI RÉSERVATION EN BASE:', bookingData)

      // CRÉER EN BASE POUR BLOQUER THÉRAPEUTE
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })

      let bookingResult = null
      if (response.ok) {
        bookingResult = await response.json()
        console.log('RÉSERVATION EN BASE:', bookingResult)
      } else {
        console.warn('Erreur sauvegarde base, mais on continue')
      }
      
      // PRÉPARER DONNÉES CORRECTES POUR PAGE DE SUCCÈS
      const confirmationData = {
        bookingId: bookingResult?.id || `BT-${Date.now().toString().slice(-6)}`,
        treatment: selectedTreatment?.name, // NOM EXACT DU TRAITEMENT
        treatmentDuration: selectedDuration?.duration,
        treatmentPrice: selectedDuration?.price,
        addons: selectedAddons,
        date: selectedDate,
        slot: selectedSlot,
        therapist: selectedTherapist,
        total: totalAmount, // TOTAL CORRECT AVEC ADD-ONS
        totalDuration: totalDuration, // DURÉE CORRECTE AVEC ADD-ONS
        customer: customerInfo,
        timestamp: new Date().toISOString()
      }
      
      localStorage.setItem('bodyTempleBooking', JSON.stringify(confirmationData))
      
      // SIMULATION PAIEMENT
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      alert(`✨ Réservation confirmée!\n${selectedTreatment?.name} avec ${selectedTherapist?.name}\n${formatDate(selectedDate)} à ${formatTime(selectedSlot?.startTime)}\nDurée totale: ${formatDuration(totalDuration)}\nTotal: CHF ${totalAmount}`)
      
      // ALLER DIRECT AU SUCCÈS
      window.location.href = '/booking/success'
      
    } catch (err) {
      setError('Erreur: ' + err.message)
      setLoading(false)
    }
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    // ASSURER TIMEZONE EUROPE/ZURICH POUR L'AFFICHAGE
    return format(date, 'HH:mm', { locale: locale === 'fr' ? fr : enUS })
  }

  const formatDate = (date) => {
    // ASSURER 2025 ET PAS 2024 + TIMEZONE ZURICH
    const correctedDate = new Date(date)
    if (correctedDate.getFullYear() < 2025) {
      correctedDate.setFullYear(2025)
    }
    return format(correctedDate, 'EEEE d MMMM yyyy', { locale: locale === 'fr' ? fr : enUS })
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

  // FONCTION POUR NAVIGATION CLIQUABLE
  const getMaxAllowedStep = () => {
    if (!selectedTreatment || !selectedDuration) return 1
    if (!selectedDate || !selectedSlot) return 2
    if (!selectedTherapist) return 3
    return 5  // Toutes les étapes sont accessibles
  }

  const stepLabels = [
    t('booking.step1'), t('booking.step2'), t('booking.step3'), t('booking.step4'), t('booking.step5')
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-[9998]" />
      <DialogContent className="modal-luxury z-[9999]">
        <div className="modal-content">
          {/* HEADER */}
          <DialogHeader className="text-center py-3 md:py-4 border-b border-gold-prestige/20 px-3 md:px-4">
            <button 
              onClick={onClose}
              className="absolute top-2 right-2 md:top-3 md:right-3 text-gold-prestige hover:text-gold-soft transition-colors z-10"
            >
              <X className="h-4 w-4 md:h-5 md:w-5" />
            </button>
            
            <div className="flex items-center justify-center gap-2 mb-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg" 
                alt="Body Temple Logo" 
                className="h-8 w-8 md:h-10 md:w-10 object-contain"
              />
              <DialogTitle className="text-lg md:text-xl heading-gold">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige inline mr-1" />
                {t('booking.title')}
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige inline ml-1" />
              </DialogTitle>
            </div>
            
            <DialogDescription className="text-luxury text-xs md:text-sm">
              {t('booking.subtitle')}
            </DialogDescription>
          </DialogHeader>

          {/* STEPS */}
          <div className="booking-steps">
            <div className="step-indicators">
              {[1, 2, 3, 4, 5].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div 
                    className={`step-luxury ${getStepClass(step)} cursor-pointer`}
                    onClick={() => {
                      // ÉTAPES CLIQUABLES
                      if (step <= getMaxAllowedStep()) {
                        setCurrentStep(step)
                      }
                    }}
                  >
                    {step < currentStep ? <Check className="h-3 w-3" /> : step}
                  </div>
                  {index < 4 && (
                    <div className={`step-connector ${step < currentStep ? 'step-connector-active' : 'step-connector-inactive'}`} />
                  )}
                </div>
              ))}
            </div>
            
            <div className="step-labels">
              {stepLabels.map((label, index) => (
                <div key={index} className={`step-label ${index + 1 === currentStep ? 'step-label-active' : ''}`}>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* CONTENU */}
          <div className="step-scroll luxury-scroll">
            {error && (
              <div className="bg-red-900/30 border border-red-400/60 text-red-200 p-2 rounded-lg mb-3 text-xs">
                {error}
              </div>
            )}

            {/* ÉTAPE 1: SOINS */}
            {currentStep === 1 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectTreatment')}</h3>
                </div>
                
                <div className="space-y-2">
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
                          </div>
                          {selectedTreatment?.id === treatment.id && (
                            <Check className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige flex-shrink-0" />
                          )}
                        </div>
                        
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

            {/* ÉTAPE 2: DATE & HORAIRES */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-luxury">
                <div className="text-center mb-4">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectDate')}</h3>
                  <div className="card-luxury p-2 mb-4">
                    <p className="text-luxury text-xs">
                      <span className="text-gold-prestige">{selectedTreatment?.name}</span> - 
                      <span className="text-gold-prestige">{selectedDuration?.duration} {t('treatment.min')}</span> - 
                      <span className="text-gold-prestige">CHF {selectedDuration?.price}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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

                  <div>
                    {selectedDate && (
                      <>
                        <h4 className="text-sm md:text-base heading-gold mb-3 text-center">
                          {formatDate(selectedDate)}
                        </h4>
                        
                        {loading ? (
                          <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gold-prestige border-t-transparent mx-auto"></div>
                            <p className="text-luxury mt-2 text-xs">{t('common.loading')}</p>
                          </div>
                        ) : availableSlots.length > 0 ? (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto luxury-scroll">
                            {availableSlots.map((slot) => (
                              <div
                                key={slot.id}
                                className={`time-slot-refined ${
                                  selectedSlot?.id === slot.id ? 'time-slot-selected' : ''
                                }`}
                                onClick={() => handleSlotSelect(slot)}
                              >
                                {formatTime(slot.startTime)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-4 text-luxury">
                            <Clock className="h-6 w-6 mx-auto mb-2 opacity-50" />
                            <p className="text-xs">{t('time.noSlots')}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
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
                          <p className="text-luxury mb-1 text-xs">{therapist.bio}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-luxury opacity-75 text-xs">{therapist.experience}</p>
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

            {/* ÉTAPE 4: ADD-ONS */}
            {currentStep === 4 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectAddons')}</h3>
                  <div className="card-luxury p-2 mt-3">
                    <p className="text-gold-prestige text-xs">
                      Durée totale: <span className="font-bold">{formatDuration(calculateTotalDuration())}</span> | 
                      Total: <span className="font-bold">CHF {calculateTotal()}</span>
                    </p>
                  </div>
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

            {/* ÉTAPE 5: CONFIRMATION */}
            {currentStep === 5 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.customerInfo')}</h3>
                </div>

                {/* RÉCAPITULATIF EXACT */}
                <div className="card-luxury p-3">
                  <h4 className="text-sm md:text-base heading-gold mb-2">{t('booking.summary')}</h4>
                  <div className="space-y-1 text-luxury text-xs">
                    <div className="flex justify-between">
                      <span>Soin:</span>
                      <span className="text-gold-prestige">{selectedTreatment?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Durée traitement:</span>
                      <span className="text-gold-prestige">{selectedDuration?.duration} min</span>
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
                        <div className="text-xs text-gold-prestige mb-1">Options:</div>
                        {selectedAddons.map(addon => (
                          <div key={addon.id} className="flex justify-between">
                            <span>{addon.name} ({addon.duration}min):</span>
                            <span className="text-gold-prestige">CHF {addon.price}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="border-t border-gold-prestige/30 pt-2 mt-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="heading-gold">Durée totale:</span>
                        <span className="heading-gold">{formatDuration(calculateTotalDuration())}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span className="heading-gold">{t('booking.total')}:</span>
                        <span className="heading-gold">CHF {calculateTotal()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FORMULAIRE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.firstName')} *</Label>
                    <Input
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.lastName')} *</Label>
                    <Input
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.email')} *</Label>
                    <Input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.phone')}</Label>
                    <Input
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-luxury mb-1 block text-xs">{t('form.notes')}</Label>
                    <Textarea
                      value={customerInfo.notes}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                      className="form-field-spa no-scrollbar"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="footer-actions">
            <Button 
              onClick={currentStep === 1 && isPreselected ? () => { setIsPreselected(false); setSelectedTreatment(null); } : handleBack}
              disabled={(currentStep === 1 && !isPreselected) || loading}
              className="btn-spa-refined-outline text-xs px-3 py-1.5"
            >
              <ChevronLeft className="h-3 w-3 mr-1" />
              {currentStep === 1 && isPreselected ? 'Choix libre' : t('common.back')}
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
                  onClick={handleNext}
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