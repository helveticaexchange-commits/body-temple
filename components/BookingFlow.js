'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CalendarDays, Clock, Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

export default function BookingFlow({ isOpen, onClose, initialType = 'treatment', locale = 'fr' }) {
  // Booking flow state
  const [currentStep, setCurrentStep] = useState(1)
  const [bookingType, setBookingType] = useState(initialType)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Booking data state
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const [selectedDuration, setSelectedDuration] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedAddOns, setSelectedAddOns] = useState([])
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: ''
  })

  // Data from API
  const [treatments, setTreatments] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [addOns, setAddOns] = useState([])

  // Reset function when modal opens - Clean slate approach
  useEffect(() => {
    if (isOpen) {
      resetBookingFlow()
      loadTreatments()
      loadAddOns()
    }
  }, [isOpen])

  const resetBookingFlow = () => {
    setCurrentStep(1)
    setSelectedTreatment(null)
    setSelectedDuration(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSelectedAddOns([])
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

  // Translation helper
  const t = (key) => {
    const translations = {
      fr: {
        'booking.title': 'Réservation',
        'booking.subtitle': 'Un moment d\'exception vous attend',
        'booking.step1': 'Sélection du soin',
        'booking.step2': 'Date et heure',
        'booking.step3': 'Options',
        'booking.step4': 'Vos informations',
        'booking.step5': 'Confirmation',
        'booking.selectTreatment': 'Choisissez votre soin',
        'booking.selectDuration': 'Choisissez la durée',
        'booking.selectDate': 'Choisissez une date',
        'booking.selectTime': 'Choisissez un créneau',
        'booking.addOns': 'Options supplémentaires',
        'booking.customerInfo': 'Vos informations',
        'booking.confirmation': 'Confirmation',
        'booking.summary': 'Récapitulatif de votre réservation',
        'booking.total': 'Total',
        'booking.book': 'Confirmer la réservation',
        'common.next': 'Suivant',
        'common.back': 'Retour',
        'common.loading': 'Chargement...',
        'common.error': 'Erreur',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Notes (optionnel)',
        'time.noSlots': 'Aucun créneau disponible pour cette date',
        'treatment.minutes': 'min',
        'treatment.chf': 'CHF',
      },
      en: {
        'booking.title': 'Booking',
        'booking.subtitle': 'An exceptional moment awaits you',
        'booking.step1': 'Select treatment',
        'booking.step2': 'Date and time',
        'booking.step3': 'Options',
        'booking.step4': 'Your information',
        'booking.step5': 'Confirmation',
        'booking.selectTreatment': 'Choose your treatment',
        'booking.selectDuration': 'Choose duration',
        'booking.selectDate': 'Choose a date',
        'booking.selectTime': 'Choose a time slot',
        'booking.addOns': 'Additional options',
        'booking.customerInfo': 'Your information',
        'booking.confirmation': 'Confirmation',
        'booking.summary': 'Your booking summary',
        'booking.total': 'Total',
        'booking.book': 'Confirm booking',
        'common.next': 'Next',
        'common.back': 'Back',  
        'common.loading': 'Loading...',
        'common.error': 'Error',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Notes (optional)',
        'time.noSlots': 'No available slots for this date',
        'treatment.minutes': 'min',
        'treatment.chf': 'CHF',
      }
    }
    return translations[locale]?.[key] || key
  }

  // Load available slots when date and treatment are selected
  useEffect(() => {
    if (selectedDate && selectedTreatment && selectedDuration) {
      loadAvailableSlots()
    }
  }, [selectedDate, selectedTreatment, selectedDuration])

  const loadTreatments = async () => {
    setLoading(true)
    
    // High-end luxury treatments with proper pricing
    const luxuryTreatments = [
      {
        id: 1,
        name: locale === 'fr' ? 'Massage de Relaxation' : 'Relaxation Massage',
        description: locale === 'fr' ? 'Massage complet du corps apaisant pour une relaxation ultime avec huiles essentielles premium' : 'Full body relaxing massage with premium essential oils for ultimate relaxation',
        durations: [{ duration: 60, price: 120 }, { duration: 90, price: 180 }],
        category: 'massage'
      },
      {
        id: 2,
        name: locale === 'fr' ? 'Massage en Duo' : 'Couples Massage',
        description: locale === 'fr' ? 'Expérience de massage relaxante à partager dans notre suite privée' : 'Relaxing massage experience to share in our private suite',
        durations: [{ duration: 60, price: 240 }, { duration: 90, price: 360 }],
        category: 'massage'
      },
      {
        id: 3,
        name: locale === 'fr' ? 'Soin du Visage Signature' : 'Signature Facial Treatment',
        description: locale === 'fr' ? 'Soin du visage luxueux avec des ingrédients premium et techniques avancées' : 'Luxury facial treatment with premium ingredients and advanced techniques',
        durations: [{ duration: 75, price: 180 }, { duration: 90, price: 220 }],
        category: 'facial'
      },
      {
        id: 4,
        name: locale === 'fr' ? 'Massage Express Revitalisant' : 'Revitalizing Express Massage',
        description: locale === 'fr' ? 'Massage de relaxation ciblé et revitalisant pour une pause bien-être' : 'Targeted and revitalizing relaxation massage for a wellness break',
        durations: [{ duration: 30, price: 85 }],
        category: 'express'
      },
      {
        id: 5,
        name: locale === 'fr' ? 'Rituel Body Temple Signature' : 'Body Temple Signature Ritual',
        description: locale === 'fr' ? 'Notre soin exclusif combinant massage, aromathérapie et soins personnalisés' : 'Our exclusive treatment combining massage, aromatherapy and personalized care',
        durations: [{ duration: 90, price: 250 }, { duration: 120, price: 350 }],
        category: 'signature'
      }
    ]
    
    setTreatments(luxuryTreatments)
    setLoading(false)
    setError(null)
  }

  const loadAddOns = async () => {
    const luxuryAddOns = [
      {
        id: 'addon-1',
        name: locale === 'fr' ? 'Sauna Privé (30min)' : 'Private Sauna (30min)',
        description: locale === 'fr' ? 'Séance de sauna privé dans notre espace wellness' : 'Private sauna session in our wellness area',
        price: 35,
        duration: 30
      },
      {
        id: 'addon-2', 
        name: locale === 'fr' ? 'Cérémonie du Thé' : 'Tea Ceremony',
        description: locale === 'fr' ? 'Moment de détente avec thés premium et collations saines' : 'Relaxation moment with premium teas and healthy snacks',
        price: 25,
        duration: 20
      },
      {
        id: 'addon-3',
        name: locale === 'fr' ? 'Aromathérapie Premium' : 'Premium Aromatherapy',
        description: locale === 'fr' ? 'Thérapie aux huiles essentielles rares et précieuses' : 'Therapy with rare and precious essential oils',
        price: 20,
        duration: 0
      }
    ]
    
    setAddOns(luxuryAddOns)
  }

  const loadAvailableSlots = async () => {
    setLoading(true)
    
    try {
      // Generate luxury time slots with therapist names
      const sampleSlots = []
      const baseDate = new Date(selectedDate)
      const therapists = [
        'Sarah Martinez',
        'Emma Dubois', 
        'Aria Chen',
        'Luna Rosetti'
      ]
      
      // Generate slots from 9:00 to 18:00
      for (let hour = 9; hour <= 18; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          if (hour === 18 && minute > 0) break // Don't go past 18:00
          
          const slotTime = new Date(baseDate)
          slotTime.setHours(hour, minute, 0, 0)
          
          const therapist = therapists[Math.floor(Math.random() * therapists.length)]
          
          sampleSlots.push({
            therapistId: `therapist-${hour}-${minute}`,
            therapistName: therapist,
            startTime: slotTime.toISOString(),
            endTime: new Date(slotTime.getTime() + selectedDuration.duration * 60000).toISOString()
          })
        }
      }
      
      setAvailableSlots(sampleSlots.slice(0, 15)) // Limit to 15 slots for better UX
      setError(null)
      
    } catch (err) {
      setError('Error loading availability')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment)
    setSelectedDuration(null)
    setSelectedSlot(null)
    setAvailableSlots([])
  }

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration)
    setSelectedSlot(null)
    setAvailableSlots([])
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
    setAvailableSlots([])
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
  }

  const handleAddOnToggle = (addOn) => {
    setSelectedAddOns(prev => {
      const exists = prev.find(item => item.id === addOn.id)
      if (exists) {
        return prev.filter(item => item.id !== addOn.id)
      } else {
        return [...prev, addOn]
      }
    })
  }

  const calculateTotal = () => {
    let total = 0
    
    if (selectedDuration) {
      total += selectedDuration.price
    }
    
    selectedAddOns.forEach(addOn => {
      total += addOn.price
    })
    
    return total
  }

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      
      // Simulate booking creation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      alert(locale === 'fr' ? 
        '✨ Réservation confirmée avec succès! Nous avons hâte de vous accueillir.' : 
        '✨ Booking confirmed successfully! We look forward to welcoming you.'
      )
      
      resetBookingFlow()
      onClose()
      
    } catch (err) {
      setError(err.message || 'Error creating booking')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'HH:mm', { locale: locale === 'fr' ? fr : enUS })
  }

  const formatDate = (date) => {
    return format(date, 'EEEE, MMMM d, yyyy', { locale: locale === 'fr' ? fr : enUS })
  }

  const isDateDisabled = (date) => {
    const today = startOfDay(new Date())
    const maxDate = addDays(today, 60)
    return isBefore(date, today) || isBefore(maxDate, date)
  }

  const getStepClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-completed-luxury'
    if (stepNumber === currentStep) return 'step-active-luxury'
    return 'step-inactive-luxury'
  }

  const getConnectorClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-connector-active-luxury'
    return 'step-connector-inactive-luxury'
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="booking-modal-luxury">
        {/* Luxury Header */}
        <DialogHeader className="text-center py-6 border-b border-gold/20">
          <DialogTitle className="text-3xl heading-luxury text-emerald-deep flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-gold" />
            {t('booking.title')}
            <Sparkles className="h-8 w-8 text-gold" />
          </DialogTitle>
          <DialogDescription className="text-charcoal mt-2 font-medium">
            {t('booking.subtitle')}
          </DialogDescription>
        </DialogHeader>

        {/* Luxury Progress Steps */}
        <div className="booking-progress-luxury">
          {[1, 2, 3, 4, 5].map((step, index) => (
            <>
              <div key={step} className={`step-indicator-luxury ${getStepClass(step)}`}>
                {step < currentStep ? <Check className="h-4 w-4" /> : step}
              </div>
              {index < 4 && (
                <div className={`step-connector-luxury ${getConnectorClass(step)}`} />
              )}
            </>
          ))}
        </div>

        <div className="booking-content-luxury luxury-scroll">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-4 rounded-lg mb-6 animate-fadeInUp">
              <div className="flex items-center">
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}

          {/* Step 1: Treatment Selection */}
          {currentStep === 1 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center arabesque-border pb-4">
                <h3 className="text-2xl heading-luxury text-emerald-deep mb-2">{t('booking.selectTreatment')}</h3>
                <p className="text-charcoal opacity-80">Découvrez nos soins d'exception</p>
              </div>
              
              {loading ? (
                <div className="text-center py-16">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-gold border-t-transparent mx-auto"></div>
                  <p className="mt-6 text-charcoal font-medium">{t('common.loading')}</p>
                </div>
              ) : (
                <div className="treatment-grid-luxury luxury-scroll">
                  {treatments.map((treatment, index) => (
                    <div 
                      key={treatment.id}
                      className={`treatment-card-luxury ${
                        selectedTreatment?.id === treatment.id ? 'selected' : ''
                      } animate-fadeInUp stagger-${Math.min(index + 1, 3)}`}
                      onClick={() => handleTreatmentSelect(treatment)}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-xl heading-gold mb-2">{treatment.name}</h4>
                          <p className="text-luxury leading-relaxed mb-4">{treatment.description}</p>
                          <span className="badge-luxury">{treatment.category}</span>
                        </div>
                        {selectedTreatment?.id === treatment.id && (
                          <Check className="h-6 w-6 text-gold flex-shrink-0 ml-4" />
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {treatment.durations?.map(d => (
                          <span key={d.duration} className="badge-gold text-sm">
                            {d.duration} {t('treatment.minutes')} - {t('treatment.chf')} {d.price}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Duration Selection */}
              {selectedTreatment && (
                <div className="animate-fadeInUp stagger-2">
                  <div className="text-center arabesque-border pb-4 mb-6">
                    <h3 className="text-xl heading-luxury text-emerald-deep">{t('booking.selectDuration')}</h3>
                  </div>
                  <div className="duration-grid-luxury">
                    {selectedTreatment.durations?.map(duration => (
                      <div 
                        key={duration.duration}
                        className={`duration-card-luxury ${
                          selectedDuration?.duration === duration.duration ? 'selected' : ''
                        }`}
                        onClick={() => handleDurationSelect(duration)}
                      >
                        <div className="text-3xl heading-luxury text-emerald-deep mb-2">
                          {duration.duration} {t('treatment.minutes')}
                        </div>
                        <div className="text-2xl heading-gold font-medium">
                          {t('treatment.chf')} {duration.price}
                        </div>
                        {selectedDuration?.duration === duration.duration && (
                          <Check className="h-5 w-5 text-gold mx-auto mt-2" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Date & Time Selection */}
          {currentStep === 2 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center arabesque-border pb-4">
                <h3 className="text-2xl heading-luxury text-emerald-deep mb-2">{t('booking.selectDate')}</h3>
                <p className="text-charcoal opacity-80">Choisissez le moment parfait</p>
              </div>
              
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={isDateDisabled}
                  locale={locale === 'fr' ? fr : enUS}
                  className="rounded-xl border-2 border-gold/20 bg-ivory shadow-xl"
                />
              </div>

              {selectedDate && (
                <div className="animate-fadeInUp stagger-2">
                  <div className="text-center arabesque-border pb-4 mb-6">
                    <h3 className="text-xl heading-luxury text-emerald-deep">{t('booking.selectTime')}</h3>
                    <p className="text-charcoal font-medium mt-2">
                      {formatDate(selectedDate)}
                    </p>
                  </div>
                  
                  {loading ? (
                    <div className="text-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold border-t-transparent mx-auto"></div>
                      <p className="mt-4 text-charcoal">{t('common.loading')}</p>
                    </div>
                  ) : availableSlots.length > 0 ? (
                    <div className="grid grid-cols-3 gap-4 max-h-80 overflow-y-auto luxury-scroll">
                      {availableSlots.map((slot, index) => (
                        <Card
                          key={index}
                          className={`card-luxury cursor-pointer text-center py-4 transition-all duration-300 ${
                            selectedSlot === slot ? 'card-luxury-selected' : ''
                          }`}
                          onClick={() => handleSlotSelect(slot)}
                        >
                          <CardContent className="p-4">
                            <div className="text-xl heading-gold mb-1">
                              {formatTime(slot.startTime)}
                            </div>
                            <div className="text-sm text-charcoal opacity-75">
                              {slot.therapistName}
                            </div>
                            {selectedSlot === slot && (
                              <Check className="h-4 w-4 text-gold mx-auto mt-2" />
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 text-charcoal opacity-75">
                      <Clock className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">{t('time.noSlots')}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Add-ons */}
          {currentStep === 3 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center arabesque-border pb-4">
                <h3 className="text-2xl heading-luxury text-emerald-deep mb-2">{t('booking.addOns')}</h3>
                <p className="text-charcoal opacity-80">Personnalisez votre expérience</p>
              </div>
              
              <div className="grid gap-6">
                {addOns.map((addOn, index) => (
                  <Card 
                    key={addOn.id}
                    className={`card-luxury cursor-pointer transition-all duration-300 ${
                      selectedAddOns.find(item => item.id === addOn.id) ? 'card-luxury-selected' : ''
                    } animate-fadeInUp stagger-${Math.min(index + 1, 3)}`}
                    onClick={() => handleAddOnToggle(addOn)}
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-xl heading-gold mb-2">{addOn.name}</h4>
                          <p className="text-luxury leading-relaxed mb-2">{addOn.description}</p>
                          {addOn.duration > 0 && (
                            <p className="text-sm text-charcoal opacity-75">
                              {addOn.duration} {t('treatment.minutes')}
                            </p>
                          )}
                        </div>
                        <div className="text-right ml-6">
                          <div className="text-2xl heading-gold font-medium">
                            {t('treatment.chf')} {addOn.price}
                          </div>
                          {selectedAddOns.find(item => item.id === addOn.id) && (
                            <Check className="h-6 w-6 text-gold ml-auto mt-2" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Customer Information */}
          {currentStep === 4 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center arabesque-border pb-4">
                <h3 className="text-2xl heading-luxury text-emerald-deep mb-2">{t('booking.customerInfo')}</h3>
                <p className="text-charcoal opacity-80">Quelques informations pour finaliser</p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="firstName" className="text-charcoal font-medium mb-2 block">
                    {t('form.firstName')}
                  </Label>
                  <Input
                    id="firstName"
                    value={customerInfo.firstName}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName" className="text-charcoal font-medium mb-2 block">
                    {t('form.lastName')}
                  </Label>
                  <Input
                    id="lastName"
                    value={customerInfo.lastName}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                    className="input-luxury"
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email" className="text-charcoal font-medium mb-2 block">
                  {t('form.email')}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                  className="input-luxury"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="phone" className="text-charcoal font-medium mb-2 block">
                  {t('form.phone')}
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                  className="input-luxury"
                />
              </div>
              
              <div>
                <Label htmlFor="notes" className="text-charcoal font-medium mb-2 block">
                  {t('form.notes')}
                </Label>
                <Textarea
                  id="notes"
                  value={customerInfo.notes}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                  className="input-luxury resize-none"
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Step 5: Confirmation */}
          {currentStep === 5 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center arabesque-border pb-4">
                <h3 className="text-2xl heading-luxury text-emerald-deep mb-2">{t('booking.confirmation')}</h3>
                <p className="text-charcoal opacity-80">Vérifiez les détails de votre réservation</p>
              </div>
              
              <Card className="card-luxury-selected">
                <CardContent className="p-8">
                  <h4 className="text-xl heading-gold mb-6 text-center">{t('booking.summary')}</h4>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between py-3 border-b border-gold/20">
                      <span className="font-medium text-charcoal">Soin:</span>
                      <span className="text-emerald-deep font-medium">{selectedTreatment?.name}</span>
                    </div>
                    
                    <div className="flex justify-between py-3 border-b border-gold/20">
                      <span className="font-medium text-charcoal">Durée:</span>
                      <span className="text-emerald-deep font-medium">
                        {selectedDuration?.duration} {t('treatment.minutes')}
                      </span>
                    </div>
                    
                    <div className="flex justify-between py-3 border-b border-gold/20">
                      <span className="font-medium text-charcoal">Date:</span>
                      <span className="text-emerald-deep font-medium">
                        {selectedDate && formatDate(selectedDate)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between py-3 border-b border-gold/20">
                      <span className="font-medium text-charcoal">Heure:</span>
                      <span className="text-emerald-deep font-medium">
                        {selectedSlot && formatTime(selectedSlot.startTime)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between py-3 border-b border-gold/20">
                      <span className="font-medium text-charcoal">Thérapeute:</span>
                      <span className="text-emerald-deep font-medium">{selectedSlot?.therapistName}</span>
                    </div>
                    
                    {selectedAddOns.length > 0 && (
                      <div className="py-3 border-b border-gold/20">
                        <span className="font-medium text-charcoal block mb-2">Options:</span>
                        {selectedAddOns.map(addOn => (
                          <div key={addOn.id} className="flex justify-between ml-4 mb-1">
                            <span className="text-charcoal opacity-80">• {addOn.name}</span>
                            <span className="text-emerald-deep font-medium">
                              {t('treatment.chf')} {addOn.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex justify-between text-2xl font-medium pt-6 border-t-2 border-gold">
                      <span className="heading-luxury text-emerald-deep">{t('booking.total')}:</span>
                      <span className="heading-gold">{t('treatment.chf')} {calculateTotal()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Luxury Footer */}
        <div className="booking-footer-luxury">
          <Button 
            onClick={handleBack}
            disabled={currentStep === 1 || loading}
            className="btn-luxury-outline border-emerald text-emerald hover:bg-emerald hover:text-white"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            {t('common.back')}
          </Button>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-charcoal opacity-75 font-medium">
              Étape {currentStep} sur 5
            </span>
            
            <Button 
              onClick={currentStep === 5 ? handleSubmit : handleNext}
              disabled={
                loading || 
                (currentStep === 1 && (!selectedTreatment || !selectedDuration)) ||
                (currentStep === 2 && (!selectedDate || !selectedSlot)) ||
                (currentStep === 4 && (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email))
              }
              className={currentStep === 5 ? "btn-luxury-gold" : "btn-luxury-primary"}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  {t('common.loading')}
                </>
              ) : (
                <>
                  {currentStep === 5 ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      {t('booking.book')}
                    </>
                  ) : (
                    <>
                      {t('common.next')}
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}