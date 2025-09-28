'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useTranslation } from '@/hooks/useTranslation'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  ArrowLeft, 
  Crown, 
  CreditCard,
  Users,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
  Home,
  Camera
} from 'lucide-react'

export default function ProBookings() {
  const router = useRouter()
  const { t, language, theme } = useTranslation()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  
  // Booking flow state
  const [selectedDate, setSelectedDate] = useState('')
  const [durationHours, setDurationHours] = useState(1)
  const [roomsAvailability, setRoomsAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  
  // Room-scoped selection state
  const [finalSelection, setFinalSelection] = useState({ roomId: null, timeSlot: null, roomData: null })
  const [notes, setNotes] = useState('')
  
  // UI state
  const [step, setStep] = useState(1)
  const [bookingResult, setBookingResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (selectedDate && durationHours && step >= 2) {
      loadRoomsAvailability()
    }
  }, [selectedDate, durationHours, step])

  const checkAuth = async () => {
    const token = localStorage.getItem('pro_token')
    if (!token) {
      router.push('/pro/login')
      return
    }

    try {
      const response = await fetch('/api/pro/auth/verify', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setProfessional(data.professional)
      } else {
        router.push('/pro/login')
        return
      }
    } catch (error) {
      router.push('/pro/login')
      return
    }

    setLoading(false)
  }

  const loadRoomsAvailability = async () => {
    if (!selectedDate || !durationHours) return
    
    setAvailabilityLoading(true)
    // FIXED: Don't reset finalSelection when reloading rooms
    // setFinalSelection({ roomId: null, timeSlot: null, roomData: null }) // REMOVED - This was causing the bug!
    
    try {
      const response = await fetch(`/api/pro/rooms-availability?date=${selectedDate}&duration=${durationHours}`)
      if (response.ok) {
        const availability = await response.json()
        setRoomsAvailability(availability)
        
        // FIXED: If we have a previous selection, restore the roomData from new availability
        const savedSelection = localStorage.getItem('booking_selection')
        if (savedSelection) {
          try {
            const selection = JSON.parse(savedSelection)
            if (selection.roomId && selection.timeSlot) {
              const updatedRoomData = availability.find(room => room.id === selection.roomId)
              if (updatedRoomData) {
                setFinalSelection({
                  roomId: selection.roomId,
                  timeSlot: selection.timeSlot,
                  roomData: updatedRoomData
                })
                console.log('Restored and updated finalSelection:', {
                  roomId: selection.roomId,
                  timeSlot: selection.timeSlot,
                  roomData: updatedRoomData
                })
              }
            }
          } catch (error) {
            console.error('Error restoring selection:', error)
          }
        }
      }
    } catch (error) {
      console.error('Error loading rooms availability:', error)
    } finally {
      setAvailabilityLoading(false)
    }
  }

  // ENHANCED: Store selection in localStorage for persistence
  const handleTimeSlotSelection = (roomId, timeSlot) => {
    const roomData = roomsAvailability.find(room => room.id === roomId)
    
    // FIXED: Ensure all required data is properly stored
    const completeSelection = { 
      roomId, 
      timeSlot, 
      roomData: roomData || null 
    }
    
    console.log('Setting finalSelection:', completeSelection)
    setFinalSelection(completeSelection)
    
    // FIXED: Store in localStorage for persistence across re-renders
    localStorage.setItem('booking_selection', JSON.stringify(completeSelection))
    localStorage.setItem('booking_date', selectedDate)
    localStorage.setItem('booking_duration', durationHours.toString())
    
    // FIXED: Add validation before auto-advance
    if (roomId && timeSlot && roomData) {
      // Auto-advance to confirmation
      setTimeout(() => {
        console.log('Auto-advancing to step 3 with selection:', completeSelection)
        setStep(3)
      }, 300)
    } else {
      console.error('Incomplete selection data:', { roomId, timeSlot, roomData })
    }
  }

  // ENHANCED: Load selection from localStorage if available
  useEffect(() => {
    const savedSelection = localStorage.getItem('booking_selection')
    const savedDate = localStorage.getItem('booking_date')
    const savedDuration = localStorage.getItem('booking_duration')
    
    if (savedSelection && savedDate && savedDuration) {
      try {
        const selection = JSON.parse(savedSelection)
        if (selection.roomId && selection.timeSlot && selection.roomData) {
          setFinalSelection(selection)
          setSelectedDate(savedDate)
          setDurationHours(parseFloat(savedDuration))
          console.log('Restored selection from localStorage:', selection)
        }
      } catch (error) {
        console.error('Error restoring selection:', error)
      }
    }
  }, [])

  // FIXED: Clear localStorage on reset
  const resetBooking = () => {
    setSelectedDate('')
    setDurationHours(1)
    setFinalSelection({ roomId: null, timeSlot: null, roomData: null })
    setNotes('')
    setError('')
    setBookingResult(null)
    setRoomsAvailability([])
    setStep(1)
    
    // Clear localStorage
    localStorage.removeItem('booking_selection')
    localStorage.removeItem('booking_date')
    localStorage.removeItem('booking_duration')
  }

  // Apply theme and language consistently
  useEffect(() => {
    if (!theme || !language) return
    
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', language)
    
    console.log('🎨 Bookings theme applied:', theme)
    console.log('🌍 Bookings language applied:', language)
  }, [theme, language])

  const goToStep = (stepNumber) => {
    if (stepNumber === 1) {
      setStep(1)
    } else if (stepNumber === 2 && selectedDate) {
      setStep(2)
    } else if (stepNumber === 3 && finalSelection.roomId && finalSelection.timeSlot) {
      setStep(3)
    }
  }

  const handleBooking = async () => {
    // Show confirmation dialog first
    setShowConfirmation(true)
  }

  const confirmBooking = async () => {
    // ENHANCED validation with debugging
    console.log('Booking validation check:', {
      finalSelection,
      selectedDate,
      durationHours,
      professional: professional?.ledgerBalanceHours
    })
    
    if (!finalSelection.roomId || !finalSelection.timeSlot || !finalSelection.roomData) {
      console.error('Missing selection data:', finalSelection)
      setError('Erreur de sélection : Données manquantes. Veuillez recommencer la sélection.')
      setShowConfirmation(false)
      return
    }

    if (!selectedDate) {
      setError('Date manquante. Veuillez retourner à l\'étape 1.')
      setShowConfirmation(false)
      return
    }

    if (!professional?.ledgerBalanceHours || professional.ledgerBalanceHours < durationHours) {
      setError(`Crédits insuffisants. Vous avez ${professional?.ledgerBalanceHours || 0}h, mais ${durationHours}h sont nécessaires.`)
      setShowConfirmation(false)
      return
    }

    setBookingLoading(true)
    setError('')
    setShowConfirmation(false)

    try {
      const token = localStorage.getItem('pro_token')
      const bookingData = {
        roomId: finalSelection.roomId,
        date: selectedDate,
        startTime: finalSelection.timeSlot,
        durationHours: parseFloat(durationHours),
        notes: notes.trim()
      }

      console.log('Sending booking data:', bookingData)

      const response = await fetch('/api/pro/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      })

      const result = await response.json()

      if (response.ok) {
        setBookingResult({
          success: true,
          booking: result.booking,
          message: result.message,
          creditsRemaining: result.creditsRemaining,
          antiAbuseWarning: result.antiAbuseWarning
        })
        setStep(4)
        
        // Refresh professional data
        const verifyResponse = await fetch('/api/pro/auth/verify', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (verifyResponse.ok) {
          const verifyData = await verifyResponse.json()
          setProfessional(verifyData.professional)
        }
      } else {
        console.error('Booking API error:', result)
        setError(result.error || 'Erreur lors de la réservation')
        setBookingResult({
          success: false,
          message: result.error
        })
      }
    } catch (error) {
      console.error('Error creating booking:', error)
      setError('Erreur de connexion lors de la réservation')
    } finally {
      setBookingLoading(false)
    }
  }

  const formatTime = (timeString) => {
    return timeString ? timeString.substring(0, 5) : ''
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen transition-colors ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Clean, Minimal Header */}
      <header className={`border-b shadow-sm transition-colors ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.push('/pro/dashboard')}
                className={`transition-colors ${
                  theme === 'dark' 
                    ? 'border-gray-600 text-white hover:bg-gray-700' 
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('dashboard')}
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-500" />
                <div>
                  <h1 className={`text-xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {language === 'fr' ? 'Réserver une Salle' : 'Book a Room'}
                  </h1>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    {t('professionalPortal')}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-medium ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {professional?.nameFirst} {professional?.nameLast}
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {professional?.proCode} • {professional?.ledgerBalanceHours || 0}h {language === 'fr' ? 'disponibles' : 'available'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        
        {/* Elegant Step Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-6">
            <div 
              className={`flex items-center space-x-3 cursor-pointer transition-all ${step >= 1 ? 'text-emerald-600' : 'text-gray-400'}`}
              onClick={() => goToStep(1)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                step >= 1 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              }`}>
                1
              </div>
              <span className="text-sm font-medium">Date & Durée</span>
            </div>
            <div className="h-px w-8 bg-gray-300"></div>
            <div 
              className={`flex items-center space-x-3 cursor-pointer transition-all ${step >= 2 ? 'text-emerald-600' : 'text-gray-400'} ${selectedDate ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => selectedDate && goToStep(2)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                step >= 2 
                  ? 'bg-emerald-600 text-white' 
                  : selectedDate 
                    ? 'bg-gray-200 text-gray-500 hover:bg-gray-300' 
                    : 'bg-gray-100 text-gray-400'
              }`}>
                2
              </div>
              <span className="text-sm font-medium">Cabines</span>
            </div>
            <div className="h-px w-8 bg-gray-300"></div>
            <div 
              className={`flex items-center space-x-3 cursor-pointer transition-all ${step >= 3 ? 'text-emerald-600' : 'text-gray-400'} ${finalSelection.roomId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => finalSelection.roomId && finalSelection.timeSlot && goToStep(3)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                step >= 3 
                  ? 'bg-emerald-600 text-white' 
                  : finalSelection.roomId 
                    ? 'bg-gray-200 text-gray-500 hover:bg-gray-300' 
                    : 'bg-gray-100 text-gray-400'
              }`}>
                3
              </div>
              <span className="text-sm font-medium">Confirmation</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Step 1: Date & Duration - Elegant & Minimal */}
        {step === 1 && (
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-emerald-600" />
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Choisissez votre créneau</CardTitle>
                  <CardDescription className="text-gray-600">Date et durée de votre session</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Date Selection - Clean Style */}
              <div>
                <Label className="text-gray-700 font-medium mb-2 block">Date</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="h-11 text-gray-900 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              {/* Duration Selection - Neutral Style */}
              <div>
                <Label className="text-gray-700 font-medium mb-2 block">Durée</Label>
                <Select value={durationHours.toString()} onValueChange={(value) => setDurationHours(parseFloat(value))}>
                  <SelectTrigger className="h-11 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200">
                    <SelectItem value="0.5">30 minutes</SelectItem>
                    <SelectItem value="1">1 heure</SelectItem>
                    <SelectItem value="1.5">1h30</SelectItem>
                    <SelectItem value="2">2 heures</SelectItem>
                    <SelectItem value="2.5">2h30</SelectItem>
                    <SelectItem value="3">3 heures</SelectItem>
                    <SelectItem value="4">4 heures</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-600 mt-2">
                  Coût : <span className="font-semibold text-lg text-gray-900">{durationHours}h</span> de vos crédits
                </p>
              </div>

              {/* Clean Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/pro/dashboard')}
                  className="text-gray-700 border-gray-300 hover:bg-gray-50"
                >
                  Annuler
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedDate}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-gray-300"
                >
                  Voir les disponibilités
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Room Selection - Elegant Timeline */}
        {step === 2 && (
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-emerald-600" />
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900">Cabines disponibles</CardTitle>
                    <CardDescription className="text-gray-600">
                      {formatDate(selectedDate)} • {durationHours}h
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="text-gray-700">
                  {availabilityLoading ? 'Chargement...' : `${roomsAvailability.length} cabines`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              
              {availabilityLoading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="h-5 w-5 animate-spin text-emerald-600 mr-2" />
                  <span className="text-gray-600">Chargement des disponibilités...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {roomsAvailability.length > 0 ? (
                    roomsAvailability.map((room) => (
                      <div
                        key={room.id}
                        className="border border-gray-200 rounded-lg p-5 hover:border-gray-300 transition-all"
                      >
                        <div className="flex items-start space-x-4">
                          {/* Room Photo - Small & Elegant */}
                          <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex-shrink-0">
                            {room.photoUrl ? (
                              <img 
                                src={room.photoUrl}
                                alt={room.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none'
                                  e.target.nextSibling.style.display = 'flex'
                                }}
                              />
                            ) : null}
                            <div 
                              className="w-full h-full bg-gray-100 flex items-center justify-center"
                              style={{ display: room.photoUrl ? 'none' : 'flex' }}
                            >
                              <Camera className="h-6 w-6 text-gray-400" />
                            </div>
                          </div>
                          
                          {/* Room Info & Availability */}
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="font-semibold text-gray-900">{room.name}</h3>
                                <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                                  <span className="flex items-center">
                                    <Users className="h-4 w-4 mr-1" />
                                    {room.capacity} pers.
                                  </span>
                                  <span>{room.hourlyRateCHF || 40} CHF/h</span>
                                </div>
                              </div>
                              <Badge 
                                className={room.availableSlots.length > 0 
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                                  : 'bg-red-100 text-red-800 border-red-200'
                                }
                              >
                                {room.availableSlots.length > 0 
                                  ? `${room.availableSlots.length} créneaux`
                                  : 'Complet'
                                }
                              </Badge>
                            </div>

                            {/* Occupied Periods - Subtle Display */}
                            {room.occupiedSlots.length > 0 && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-500 mb-2">Occupé :</p>
                                <div className="flex flex-wrap gap-1">
                                  {room.occupiedSlots.map((slot, index) => (
                                    <span
                                      key={index}
                                      className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded border border-red-200"
                                    >
                                      {formatTime(slot.start)}-{formatTime(slot.end)}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Available Time Slots - Clean & Readable */}
                            {room.availableSlots.length > 0 ? (
                              <div>
                                <p className="text-xs text-gray-500 mb-2">Disponible :</p>
                                <div className="grid grid-cols-6 gap-2">
                                  {room.availableSlots.map((slot, index) => (
                                    <Button
                                      key={`${room.id}-${slot}-${index}`}
                                      variant="outline"
                                      size="sm"
                                      className={`text-sm h-8 transition-all ${
                                        finalSelection.timeSlot === slot && finalSelection.roomId === room.id
                                          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700' 
                                          : 'border-gray-300 text-gray-700 hover:bg-emerald-50 hover:border-emerald-300'
                                      }`}
                                      onClick={() => handleTimeSlotSelection(room.id, slot)}
                                    >
                                      {formatTime(slot)}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-sm text-gray-500">Aucun créneau disponible</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Aucune cabine disponible pour cette date et durée</p>
                    </div>
                  )}
                </div>
              )}

              {/* Clean Navigation */}
              <div className="flex justify-between pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="text-gray-700 border-gray-300 hover:bg-gray-50"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <div className="text-sm text-gray-500 flex items-center">
                  Sélectionnez un créneau pour continuer
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirmation - Clean & Complete */}
        {step === 3 && (
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Confirmer la réservation</CardTitle>
                  <CardDescription className="text-gray-600">Vérifiez les détails avant confirmation</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Booking Summary - Clean Layout */}
              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <div className="flex items-start space-x-4">
                  {/* Room Photo - FIXED */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
                    {finalSelection.roomData?.photoUrl ? (
                      <img 
                        src={finalSelection.roomData.photoUrl}
                        alt={finalSelection.roomData.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.log('Photo failed to load:', finalSelection.roomData.photoUrl)
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-full h-full bg-gray-100 flex items-center justify-center"
                      style={{ display: finalSelection.roomData?.photoUrl ? 'none' : 'flex' }}
                    >
                      <Camera className="h-6 w-6 text-gray-400" />
                    </div>
                  </div>
                  
                  {/* FIXED: Booking Details with fallback values */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-3">Détails de la réservation</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Date :</span>
                        <p className="font-medium text-gray-900">
                          {selectedDate ? formatDate(selectedDate) : 'Date non sélectionnée'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Heure :</span>
                        <p className="font-medium text-gray-900">
                          {finalSelection.timeSlot ? formatTime(finalSelection.timeSlot) : 'Heure non sélectionnée'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Cabine :</span>
                        <p className="font-medium text-gray-900">
                          {finalSelection.roomData?.name || 'Cabine non sélectionnée'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Durée :</span>
                        <p className="font-medium text-gray-900">{durationHours}h</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Credit Information - Clean & Readable */}
              <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <CreditCard className="h-4 w-4 mr-2 text-blue-600" />
                  Vos crédits
                </h3>
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Actuels</p>
                    <p className="text-2xl font-bold text-gray-900">{professional?.ledgerBalanceHours || 0}h</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Coût</p>
                    <p className="text-2xl font-bold text-red-600">-{durationHours}h</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Restants</p>
                    <p className="text-2xl font-bold text-emerald-600">{(professional?.ledgerBalanceHours || 0) - durationHours}h</p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label className="text-gray-700 font-medium mb-2 block">Notes (optionnel)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ajoutez des informations particulières..."
                  className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  rows={3}
                />
              </div>

              {/* Anti-Abuse Warning - Subtle */}
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <div className="flex items-start space-x-2">
                  <Info className="h-4 w-4 text-amber-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-amber-800">
                      <span className="font-medium">Politique d'annulation :</span> Les annulations fréquentes peuvent entraîner des restrictions temporaires.
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean Navigation */}
              <div className="flex justify-between pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="text-gray-700 border-gray-300 hover:bg-gray-50"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-gray-300"
                >
                  {bookingLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Confirmation...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirmer la réservation
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Result - Clean Success */}
        {step === 4 && bookingResult && (
          <Card className={`shadow-sm ${bookingResult.success ? 'border-emerald-200' : 'border-red-200'}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                {bookingResult.success ? (
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                )}
                <div>
                  <CardTitle className={`text-lg font-semibold ${bookingResult.success ? 'text-gray-900' : 'text-red-900'}`}>
                    {bookingResult.success ? 'Réservation confirmée' : 'Erreur de réservation'}
                  </CardTitle>
                  <CardDescription className={bookingResult.success ? 'text-gray-600' : 'text-red-600'}>
                    {bookingResult.message}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {bookingResult.success && bookingResult.booking && (
                <div className="bg-emerald-50 rounded-lg p-5 border border-emerald-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Détails de la réservation</h3>
                  
                  <div className="flex items-start space-x-4">
                    {/* Room Photo */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-emerald-200">
                      {finalSelection.roomData?.photoUrl ? (
                        <img 
                          src={finalSelection.roomData.photoUrl}
                          alt={finalSelection.roomData.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-emerald-100 flex items-center justify-center">
                          <Camera className="h-5 w-5 text-emerald-600" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">ID :</span>
                        <p className="font-mono text-gray-900">{bookingResult.booking.id}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Cabine :</span>
                        <p className="font-medium text-gray-900">{finalSelection.roomData?.name}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Date :</span>
                        <p className="font-medium text-gray-900">
                          {formatDate(bookingResult.booking.date)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Heure :</span>
                        <p className="font-medium text-gray-900">{formatTime(bookingResult.booking.startTime)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-emerald-200 pt-4 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Crédits restants :</span>
                      <span className="text-xl font-bold text-emerald-600">{bookingResult.creditsRemaining}h</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Anti-abuse warning */}
              {bookingResult.antiAbuseWarning && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <p className="text-sm text-amber-800">{bookingResult.antiAbuseWarning}</p>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={resetBooking}
                  className="text-gray-700 border-gray-300 hover:bg-gray-50"
                >
                  Nouvelle réservation
                </Button>
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Retour au dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`max-w-md mx-4 rounded-lg shadow-xl border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-200'
          }`}>
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {language === 'fr' ? 'Confirmer la réservation' : 'Confirm Booking'}
                </h3>
              </div>
              
              <p className={`text-sm mb-6 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {language === 'fr' 
                  ? 'Êtes-vous sûr de vouloir confirmer cette réservation ?'
                  : 'Are you sure you want to confirm this booking?'
                }
              </p>
              
              {/* Booking Summary */}
              <div className={`rounded-lg p-4 mb-6 border ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Salle' : 'Room'}:
                    </span>
                    <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {finalSelection.roomData?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Date' : 'Date'}:
                    </span>
                    <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {formatDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Heure' : 'Time'}:
                    </span>
                    <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {finalSelection.timeSlot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Durée' : 'Duration'}:
                    </span>
                    <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {durationHours}h
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Coût' : 'Cost'}:
                    </span>
                    <span className="font-bold text-red-600">-{durationHours}h</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmation(false)}
                  className={`flex-1 transition-colors ${
                    theme === 'dark' 
                      ? 'border-gray-600 text-white hover:bg-gray-700' 
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {language === 'fr' ? 'Annuler' : 'Cancel'}
                </Button>
                <Button
                  onClick={confirmBooking}
                  disabled={bookingLoading}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {bookingLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      {language === 'fr' ? 'Confirmation...' : 'Confirming...'}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {language === 'fr' ? 'Confirmer' : 'Confirm'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}