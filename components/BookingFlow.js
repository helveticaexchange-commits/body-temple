'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CalendarDays, Clock, Check, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

export default function BookingFlow({ isOpen, onClose, initialType = 'treatment', locale = 'fr' }) {
  // État du flow de réservation
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Données de réservation
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const [selectedDuration, setSelectedDuration] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedTherapist, setSelectedTherapist] = useState(null)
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

  // RESET COMPLET à chaque ouverture - COMME DEMANDÉ
  useEffect(() => {
    if (isOpen) {
      resetFlow()
      loadTreatments()
      loadTherapists()
    }
  }, [isOpen])

  const resetFlow = () => {
    setCurrentStep(1)
    setSelectedTreatment(null)
    setSelectedDuration(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSelectedTherapist(null)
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
        'booking.step1': 'Sélection',
        'booking.step2': 'Disponibilités', 
        'booking.step3': 'Thérapeute',
        'booking.step4': 'Finalisation',
        'booking.selectTreatment': 'Choisissez votre soin',
        'booking.selectDate': 'Choisissez une date',
        'booking.selectTime': 'Horaires disponibles',
        'booking.selectTherapist': 'Choisissez votre thérapeute',
        'booking.noPreference': 'Aucune préférence',
        'booking.customerInfo': 'Vos informations',
        'booking.summary': 'Récapitulatif',
        'booking.total': 'Total',
        'booking.confirm': 'Confirmer la réservation',
        'common.back': 'Retour',
        'common.next': 'Suivant',
        'common.loading': 'Chargement...',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Notes spéciales',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'Aucun créneau disponible',
      },
      en: {
        'booking.title': 'Booking',
        'booking.subtitle': 'An exceptional moment awaits you',
        'booking.step1': 'Selection',
        'booking.step2': 'Availability',
        'booking.step3': 'Therapist', 
        'booking.step4': 'Finalization',
        'booking.selectTreatment': 'Choose your treatment',
        'booking.selectDate': 'Choose a date',
        'booking.selectTime': 'Available times',
        'booking.selectTherapist': 'Choose your therapist',
        'booking.noPreference': 'No preference',
        'booking.customerInfo': 'Your information',
        'booking.summary': 'Summary',
        'booking.total': 'Total',
        'booking.confirm': 'Confirm booking',
        'common.back': 'Back',
        'common.next': 'Next',
        'common.loading': 'Loading...',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Special notes',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'No available slots',
      }
    }
    return translations[locale]?.[key] || key
  }

  // FLOW AUTOMATIQUE - Comme demandé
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
        description: locale === 'fr' ? 'Massage complet du corps apaisant avec huiles essentielles premium' : 'Full body relaxing massage with premium essential oils',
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
        experience: '8 ans'
      },
      {
        id: 'therapist-2', 
        name: 'Emma Dubois',
        specialty: locale === 'fr' ? 'Soins du visage' : 'Facial treatments',
        experience: '6 ans'
      },
      {
        id: 'therapist-3',
        name: 'Aria Chen',
        specialty: locale === 'fr' ? 'Massage thérapeutique' : 'Therapeutic massage',
        experience: '10 ans'
      }
    ]
    
    setTherapists(spaTherapists)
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

  // FLOW FLUIDE - EXACTEMENT comme demandé
  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment)
    setSelectedDuration(null) // Reset pour permettre la sélection
  }

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration)
    // AUTOMATIQUEMENT passer à l'étape 2 - COMME DEMANDÉ
    setCurrentStep(2)
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
    // Les horaires s'affichent automatiquement via useEffect
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
    // AUTOMATIQUEMENT passer à l'étape 3
    setCurrentStep(3)
  }

  const handleTherapistSelect = (therapist) => {
    setSelectedTherapist(therapist)
    // AUTOMATIQUEMENT passer à l'étape 4 (finalisation)
    setCurrentStep(4)
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    
    try {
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
    return selectedDuration ? selectedDuration.price : 0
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
    if (stepNumber < currentStep) return 'step-spa-completed'
    if (stepNumber === currentStep) return 'step-spa-active'
    return 'step-spa-inactive'
  }

  const getConnectorClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-connector-active'
    return 'step-connector-inactive'
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="modal-spa">
        <div className="modal-content">
          {/* HEADER SPA 5 ÉTOILES */}
          <DialogHeader className="text-center py-8 border-b border-gold/30">
            <DialogTitle className="text-4xl heading-spa flex items-center justify-center gap-4">
              <Sparkles className="h-10 w-10 text-gold" />
              {t('booking.title')}
              <Sparkles className="h-10 w-10 text-gold" />
            </DialogTitle>
            <DialogDescription className="text-spa text-lg mt-3">
              {t('booking.subtitle')}
            </DialogDescription>
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gold hover:text-gold-light transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </DialogHeader>

          {/* ÉTAPES TOUJOURS VISIBLES - COMME DEMANDÉ */}
          <div className="booking-steps">
            {[1, 2, 3, 4].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`step-spa ${getStepClass(step)}`}>
                  {step < currentStep ? <Check className="h-6 w-6" /> : step}
                </div>
                {index < 3 && (
                  <div className={`step-connector ${getConnectorClass(step)}`} />
                )}
              </div>
            ))}
          </div>

          {/* CONTENU PRINCIPAL */}
          <div className="treatment-selection spa-scroll">
            {error && (
              <div className="bg-red-900/20 border border-red-500/50 text-red-300 p-4 rounded-lg mb-6">
                {error}
              </div>
            )}

            {/* ÉTAPE 1: SÉLECTION SOIN + DURÉE */}
            {currentStep === 1 && (
              <div className="space-y-8 animate-spa">
                <div className="text-center">
                  <h3 className="text-3xl heading-emerald mb-4">{t('booking.selectTreatment')}</h3>
                  <p className="text-spa">Nos soins d'exception</p>
                </div>
                
                <div className="space-y-6">
                  {treatments.map((treatment) => (
                    <div key={treatment.id} className="space-y-4">
                      <div 
                        className={`treatment-card ${
                          selectedTreatment?.id === treatment.id ? 'treatment-card-selected' : ''
                        }`}
                        onClick={() => handleTreatmentSelect(treatment)}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h4 className="text-2xl heading-spa mb-3">{treatment.name}</h4>
                            <p className="text-spa leading-relaxed mb-4">{treatment.description}</p>
                            <Badge className="bg-emerald text-ivory px-3 py-1 text-sm">
                              {treatment.category}
                            </Badge>
                          </div>
                          {selectedTreatment?.id === treatment.id && (
                            <Check className="h-8 w-8 text-gold ml-4" />
                          )}
                        </div>
                        
                        {/* DURÉES APPARAISSENT IMMÉDIATEMENT - COMME DEMANDÉ */}
                        {selectedTreatment?.id === treatment.id && (
                          <div className="duration-options animate-spa">
                            {treatment.durations.map((duration) => (
                              <div
                                key={duration.duration}
                                className={`duration-card ${
                                  selectedDuration?.duration === duration.duration ? 'duration-card-selected' : ''
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDurationSelect(duration)
                                }}
                              >
                                <div className="text-lg font-bold">
                                  {duration.duration} {t('treatment.min')}
                                </div>
                                <div className="text-xl font-bold mt-1">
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

            {/* ÉTAPE 2: DISPONIBILITÉS */}
            {currentStep === 2 && (
              <div className="space-y-8 animate-spa">
                <div className="text-center">
                  <h3 className="text-3xl heading-emerald mb-4">{t('booking.selectDate')}</h3>
                  <p className="text-spa">
                    {selectedTreatment?.name} - {selectedDuration?.duration} {t('treatment.min')}
                  </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                  {/* CALENDRIER */}
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={isDateDisabled}
                      locale={locale === 'fr' ? fr : enUS}
                      className="bg-charcoal/50 border-2 border-gold/30 rounded-xl p-4"
                    />
                  </div>

                  {/* HORAIRES - APPARAISSENT IMMÉDIATEMENT */}
                  <div>
                    <h4 className="text-xl heading-spa mb-4">
                      {selectedDate ? formatDate(selectedDate) : t('booking.selectTime')}
                    </h4>
                    
                    {selectedDate && (
                      <>
                        {loading ? (
                          <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold border-t-transparent mx-auto"></div>
                            <p className="text-spa mt-4">{t('common.loading')}</p>
                          </div>
                        ) : availableSlots.length > 0 ? (
                          <div className="grid grid-cols-3 gap-3 max-h-80 overflow-y-auto spa-scroll">
                            {availableSlots.map((slot) => (
                              <Card
                                key={slot.id}
                                className="card-spa cursor-pointer text-center py-4 hover:scale-105 transition-transform"
                                onClick={() => handleSlotSelect(slot)}
                              >
                                <CardContent className="p-4">
                                  <div className="text-lg heading-spa">
                                    {formatTime(slot.startTime)}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12 text-spa">
                            <Clock className="h-16 w-16 mx-auto mb-4 opacity-50" />
                            <p>{t('time.noSlots')}</p>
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
              <div className="space-y-8 animate-spa">
                <div className="text-center">
                  <h3 className="text-3xl heading-emerald mb-4">{t('booking.selectTherapist')}</h3>
                </div>

                <div className="space-y-4">
                  {/* AUCUNE PRÉFÉRENCE */}
                  <div 
                    className={`card-spa cursor-pointer p-6 ${
                      selectedTherapist?.id === 'no-preference' ? 'card-spa-selected' : ''
                    }`}
                    onClick={() => handleTherapistSelect({ id: 'no-preference', name: t('booking.noPreference') })}
                  >
                    <div className="text-center">
                      <h4 className="text-xl heading-spa mb-2">{t('booking.noPreference')}</h4>
                      <p className="text-spa">Notre équipe choisira pour vous</p>
                    </div>
                  </div>

                  {/* THÉRAPEUTES */}
                  {therapists.map((therapist) => (
                    <div 
                      key={therapist.id}
                      className={`card-spa cursor-pointer p-6 ${
                        selectedTherapist?.id === therapist.id ? 'card-spa-selected' : ''
                      }`}
                      onClick={() => handleTherapistSelect(therapist)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-xl heading-spa mb-2">{therapist.name}</h4>
                          <p className="text-spa mb-1">{therapist.specialty}</p>
                          <p className="text-spa opacity-75">{therapist.experience} d'expérience</p>
                        </div>
                        {selectedTherapist?.id === therapist.id && (
                          <Check className="h-6 w-6 text-gold" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ÉTAPE 4: FINALISATION */}
            {currentStep === 4 && (
              <div className="space-y-8 animate-spa">
                <div className="text-center">
                  <h3 className="text-3xl heading-emerald mb-4">{t('booking.customerInfo')}</h3>
                </div>

                {/* RÉCAPITULATIF */}
                <div className="card-spa p-6 mb-8">
                  <h4 className="text-xl heading-spa mb-4">{t('booking.summary')}</h4>
                  <div className="space-y-3 text-spa">
                    <div className="flex justify-between">
                      <span>Soin:</span>
                      <span className="text-gold">{selectedTreatment?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Durée:</span>
                      <span className="text-gold">{selectedDuration?.duration} {t('treatment.min')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date:</span>
                      <span className="text-gold">{selectedDate && formatDate(selectedDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Heure:</span>
                      <span className="text-gold">{selectedSlot && formatTime(selectedSlot.startTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thérapeute:</span>
                      <span className="text-gold">{selectedTherapist?.name}</span>
                    </div>
                    <div className="flex justify-between text-xl pt-4 border-t border-gold/30">
                      <span className="heading-spa">{t('booking.total')}:</span>
                      <span className="heading-spa">{t('treatment.chf')} {calculateTotal()}</span>
                    </div>
                  </div>
                </div>

                {/* INFORMATIONS CLIENT */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-spa mb-2 block">{t('form.firstName')}</Label>
                    <Input
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className="bg-charcoal/50 border-gold/30 text-ivory"
                    />
                  </div>
                  <div>
                    <Label className="text-spa mb-2 block">{t('form.lastName')}</Label>
                    <Input
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className="bg-charcoal/50 border-gold/30 text-ivory"
                    />
                  </div>
                  <div>
                    <Label className="text-spa mb-2 block">{t('form.email')}</Label>
                    <Input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-charcoal/50 border-gold/30 text-ivory"
                    />
                  </div>
                  <div>
                    <Label className="text-spa mb-2 block">{t('form.phone')}</Label>
                    <Input
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-charcoal/50 border-gold/30 text-ivory"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-spa mb-2 block">{t('form.notes')}</Label>
                    <Textarea
                      value={customerInfo.notes}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                      className="bg-charcoal/50 border-gold/30 text-ivory"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER AVEC BOUTONS TOUJOURS VISIBLES */}
          <div className="booking-footer">
            <Button 
              onClick={handleBack}
              disabled={currentStep === 1 || loading}
              className="btn-spa-black"
            >
              <ChevronLeft className="h-5 w-5 mr-2" />
              {t('common.back')}
            </Button>
            
            <div className="flex items-center space-x-4">
              <span className="text-spa">
                Étape {currentStep} sur 4
              </span>
              
              {currentStep === 4 ? (
                <Button 
                  onClick={handleSubmit}
                  disabled={loading || !customerInfo.firstName || !customerInfo.lastName || !customerInfo.email}
                  className="btn-spa-gold"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent mr-2"></div>
                      {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      {t('booking.confirm')}
                    </>
                  )}
                </Button>
              ) : (
                <Button 
                  disabled={
                    (currentStep === 1 && !selectedDuration) ||
                    (currentStep === 2 && !selectedSlot) ||
                    (currentStep === 3 && !selectedTherapist)
                  }
                  className="btn-spa-emerald"
                  onClick={() => setCurrentStep(currentStep + 1)}
                >
                  {t('common.next')}
                  <ChevronRight className="h-5 w-5 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}