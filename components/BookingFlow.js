'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarDays, Clock, User, MapPin, CreditCard, Gift, Check } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

export default function BookingFlow({ isOpen, onClose, initialType = 'treatment', locale = 'fr' }) {
  // Booking flow state
  const [currentStep, setCurrentStep] = useState(1)
  const [bookingType, setBookingType] = useState(initialType) // 'treatment' or 'time'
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

  // Translation helper
  const t = (key) => {
    const translations = {
      fr: {
        'booking.title': 'Réservation',
        'booking.byTreatment': 'Réserver par Soin',
        'booking.byTime': 'Réserver par Horaire',
        'booking.step1': 'Étape 1: Sélection',
        'booking.step2': 'Étape 2: Date & Heure',
        'booking.step3': 'Étape 3: Options',
        'booking.step4': 'Étape 4: Informations',
        'booking.step5': 'Étape 5: Confirmation',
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
        'calendar.unavailable': 'Non disponible',
        'time.noSlots': 'Aucun créneau disponible pour cette date',
      },
      en: {
        'booking.title': 'Booking',
        'booking.byTreatment': 'Book by Treatment',
        'booking.byTime': 'Book by Time',
        'booking.step1': 'Step 1: Selection',
        'booking.step2': 'Step 2: Date & Time',
        'booking.step3': 'Step 3: Options',
        'booking.step4': 'Step 4: Information',
        'booking.step5': 'Step 5: Confirmation',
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
        'calendar.unavailable': 'Unavailable',
        'time.noSlots': 'No available slots for this date',
      }
    }
    return translations[locale]?.[key] || key
  }

  // Load treatments on component mount
  useEffect(() => {
    if (isOpen) {
      loadTreatments()
      loadAddOns()
    }
  }, [isOpen])

  // Load available slots when date and treatment are selected
  useEffect(() => {
    if (selectedDate && selectedTreatment && selectedDuration) {
      loadAvailableSlots()
    }
  }, [selectedDate, selectedTreatment, selectedDuration])

  const loadTreatments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/treatments')
      if (!response.ok) throw new Error('Failed to load treatments')
      const data = await response.json()
      setTreatments(data)
    } catch (err) {
      setError('Error loading treatments')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const loadAddOns = async () => {
    try {
      // For now, create some sample add-ons
      // In a real implementation, this would be an API call
      setAddOns([
        {
          id: 'addon-1',
          name: locale === 'fr' ? 'Sauna Privé (30min)' : 'Private Sauna (30min)',
          price: 25,
          duration: 30
        },
        {
          id: 'addon-2', 
          name: locale === 'fr' ? 'Cérémonie du Thé Persan' : 'Persian Tea Ceremony',
          price: 15,
          duration: 15
        },
        {
          id: 'addon-3',
          name: locale === 'fr' ? 'Aromathérapie Premium' : 'Premium Aromatherapy',
          price: 10,
          duration: 0
        }
      ])
    } catch (err) {
      console.error('Error loading add-ons:', err)
    }
  }

  const loadAvailableSlots = async () => {
    try {
      setLoading(true)
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const url = `/api/availability?date=${dateStr}&treatmentId=${selectedTreatment.id}&duration=${selectedDuration.duration}`
      
      const response = await fetch(url)
      if (!response.ok) throw new Error('Failed to load availability')
      
      const slots = await response.json()
      setAvailableSlots(slots)
      
      if (slots.length === 0) {
        setError(t('time.noSlots'))
      } else {
        setError(null)
      }
    } catch (err) {
      setError('Error checking availability')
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
      
      // First create or get user
      const userResponse = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: customerInfo.email,
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          phone: customerInfo.phone,
          language: locale
        })
      })
      
      let userData
      if (userResponse.status === 409) {
        // User exists, we could fetch it, but for now we'll use email as identifier
        userData = { id: 'temp-' + customerInfo.email }
      } else {
        userData = await userResponse.json()
      }
      
      // Create booking
      const bookingData = {
        customerId: userData.id,
        therapistId: selectedSlot.therapistId,
        startTime: selectedSlot.startTime,
        treatments: [{
          treatmentId: selectedTreatment.id,
          duration: selectedDuration.duration
        }],
        addOns: selectedAddOns.map(addOn => ({
          addOnId: addOn.id
        })),
        notes: customerInfo.notes,
        status: 'PENDING'
      }
      
      const bookingResponse = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData)
      })
      
      if (!bookingResponse.ok) {
        const errorData = await bookingResponse.json()
        throw new Error(errorData.error || 'Failed to create booking')
      }
      
      const booking = await bookingResponse.json()
      
      // Success! Show confirmation or redirect
      alert(t('booking.success'))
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

  // Check if date is available (not in the past, not too far in future)
  const isDateDisabled = (date) => {
    const today = startOfDay(new Date())
    const maxDate = addDays(today, 60) // 60 days in advance
    return isBefore(date, today) || isBefore(maxDate, date)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-persian-blue flex items-center">
            <CalendarDays className="mr-2 h-6 w-6" />
            {t('booking.title')}
          </DialogTitle>
          <DialogDescription>
            {bookingType === 'treatment' ? t('booking.byTreatment') : t('booking.byTime')}
          </DialogDescription>
        </DialogHeader>

        {/* Progress indicator */}
        <div className="flex items-center justify-between mb-6">
          {[1, 2, 3, 4, 5].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep 
                  ? 'bg-persian-blue text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {step < currentStep ? <Check className="h-4 w-4" /> : step}
              </div>
              {step < 5 && (
                <div className={`w-12 h-1 ${
                  step < currentStep ? 'bg-persian-blue' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Step 1: Treatment Selection */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('booking.selectTreatment')}</h3>
              
              {loading ? (
                <p>{t('common.loading')}</p>
              ) : (
                <div className="grid gap-4 max-h-96 overflow-y-auto">
                  {treatments.map(treatment => (
                    <Card 
                      key={treatment.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedTreatment?.id === treatment.id ? 'ring-2 ring-persian-blue bg-persian-blue/5' : ''
                      }`}
                      onClick={() => handleTreatmentSelect(treatment)}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-medium">{treatment.name}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{treatment.description}</p>
                            <Badge variant="outline" className="mb-2">{treatment.category}</Badge>
                            <div className="flex flex-wrap gap-2">
                              {treatment.durations.map(d => (
                                <Badge key={d.duration} variant="secondary" className="text-xs">
                                  {d.duration}min - CHF {d.price}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {selectedTreatment && (
              <div>
                <h3 className="text-lg font-semibold mb-4">{t('booking.selectDuration')}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedTreatment.durations.map(duration => (
                    <Card 
                      key={duration.duration}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedDuration?.duration === duration.duration ? 'ring-2 ring-persian-blue bg-persian-blue/5' : ''
                      }`}
                      onClick={() => handleDurationSelect(duration)}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="text-lg font-bold">{duration.duration} min</div>
                        <div className="text-persian-blue font-medium">CHF {duration.price}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Date & Time Selection */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('booking.selectDate')}</h3>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                disabled={isDateDisabled}
                locale={locale === 'fr' ? fr : enUS}
                className="rounded-md border"
              />
            </div>

            {selectedDate && (
              <div>
                <h3 className="text-lg font-semibold mb-4">{t('booking.selectTime')}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {formatDate(selectedDate)}
                </p>
                
                {loading ? (
                  <p>{t('common.loading')}</p>
                ) : availableSlots.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                    {availableSlots.map((slot, index) => (
                      <Card
                        key={index}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedSlot === slot ? 'ring-2 ring-persian-blue bg-persian-blue/5' : ''
                        }`}
                        onClick={() => handleSlotSelect(slot)}
                      >
                        <CardContent className="p-3 text-center">
                          <div className="font-medium">{formatTime(slot.startTime)}</div>
                          <div className="text-xs text-muted-foreground">{slot.therapistName}</div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">{t('time.noSlots')}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Add-ons */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">{t('booking.addOns')}</h3>
            
            <div className="grid gap-4">
              {addOns.map(addOn => (
                <Card 
                  key={addOn.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedAddOns.find(item => item.id === addOn.id) ? 'ring-2 ring-persian-green bg-persian-green/5' : ''
                  }`}
                  onClick={() => handleAddOnToggle(addOn)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium">{addOn.name}</h4>
                        {addOn.duration > 0 && (
                          <p className="text-sm text-muted-foreground">{addOn.duration} min</p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-bold">CHF {addOn.price}</div>
                        {selectedAddOns.find(item => item.id === addOn.id) && (
                          <Check className="h-4 w-4 text-persian-green ml-auto" />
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
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">{t('booking.customerInfo')}</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">{t('form.firstName')}</Label>
                <Input
                  id="firstName"
                  value={customerInfo.firstName}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">{t('form.lastName')}</Label>
                <Input
                  id="lastName"
                  value={customerInfo.lastName}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                  required
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="email">{t('form.email')}</Label>
              <Input
                id="email"
                type="email"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="phone">{t('form.phone')}</Label>
              <Input
                id="phone"
                type="tel"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="notes">{t('form.notes')}</Label>
              <Textarea
                id="notes"
                value={customerInfo.notes}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Step 5: Confirmation */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">{t('booking.confirmation')}</h3>
            
            <Card className="bg-slate-50">
              <CardContent className="p-6">
                <h4 className="font-medium mb-4">{t('booking.summary')}</h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">{t('booking.treatment')}:</span>
                    <span>{selectedTreatment?.name}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="font-medium">{t('booking.duration')}:</span>
                    <span>{selectedDuration?.duration} min</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="font-medium">{t('booking.date')}:</span>
                    <span>{selectedDate && formatDate(selectedDate)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="font-medium">{t('booking.time')}:</span>
                    <span>{selectedSlot && formatTime(selectedSlot.startTime)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="font-medium">{t('booking.therapist')}:</span>
                    <span>{selectedSlot?.therapistName}</span>
                  </div>
                  
                  {selectedAddOns.length > 0 && (
                    <div>
                      <span className="font-medium">{t('booking.addOns')}:</span>
                      {selectedAddOns.map(addOn => (
                        <div key={addOn.id} className="flex justify-between ml-4">
                          <span>• {addOn.name}</span>
                          <span>CHF {addOn.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <hr className="my-4" />
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t('booking.total')}:</span>
                    <span>CHF {calculateTotal()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between pt-4">
          <Button 
            variant="outline" 
            onClick={handleBack}
            disabled={currentStep === 1 || loading}
          >
            {t('common.back')}
          </Button>
          
          <Button 
            onClick={currentStep === 5 ? handleSubmit : handleNext}
            disabled={
              loading || 
              (currentStep === 1 && (!selectedTreatment || !selectedDuration)) ||
              (currentStep === 2 && (!selectedDate || !selectedSlot)) ||
              (currentStep === 4 && (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email))
            }
            className="bg-persian-blue hover:bg-persian-blue/90"
          >
            {loading ? t('common.loading') : (currentStep === 5 ? t('booking.book') : t('common.next'))}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}