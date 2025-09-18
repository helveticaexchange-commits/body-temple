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
import { 
  Calendar, 
  Plus, 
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
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  
  // CORRECTED BOOKING FLOW STATE
  const [selectedDate, setSelectedDate] = useState('')
  const [durationHours, setDurationHours] = useState(1)
  const [roomsAvailability, setRoomsAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  
  // FIXED: Room-scoped selection state 
  const [roomSelections, setRoomSelections] = useState({}) 
  const [finalSelection, setFinalSelection] = useState({ roomId: null, timeSlot: null, roomData: null })
  
  const [notes, setNotes] = useState('')
  
  // UI state with INTERACTIVE step navigation
  const [step, setStep] = useState(1) // 1: Date+Duration, 2: Room+Time, 3: Confirmation, 4: Result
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
    setRoomSelections({})
    setFinalSelection({ roomId: null, timeSlot: null, roomData: null })
    
    try {
      const response = await fetch(`/api/pro/rooms-availability?date=${selectedDate}&duration=${durationHours}`)
      if (response.ok) {
        const availability = await response.json()
        setRoomsAvailability(availability)
      }
    } catch (error) {
      console.error('Error loading rooms availability:', error)
    } finally {
      setAvailabilityLoading(false)
    }
  }

  // FIXED: Auto-advance to next step when time slot selected
  const handleTimeSlotSelection = (roomId, timeSlot) => {
    setRoomSelections(prev => ({
      ...prev,
      [roomId]: {
        selectedSlot: timeSlot,
        expanded: prev[roomId]?.expanded || false
      }
    }))
    
    const roomData = roomsAvailability.find(room => room.id === roomId)
    setFinalSelection({ roomId, timeSlot, roomData })
    
    // AUTO-ADVANCE: Move to confirmation step when slot is selected
    setTimeout(() => {
      setStep(3)
    }, 500) // Small delay for visual feedback
  }

  // INTERACTIVE step navigation
  const goToStep = (stepNumber) => {
    if (stepNumber === 1) {
      setStep(1)
    } else if (stepNumber === 2 && selectedDate) {
      setStep(2)
    } else if (stepNumber === 3 && finalSelection.roomId && finalSelection.timeSlot) {
      setStep(3)
    } else if (stepNumber === 4 && bookingResult) {
      setStep(4)
    }
  }

  const handleBooking = async () => {
    // FIXED: Better validation with detailed error
    if (!finalSelection.roomId || !finalSelection.timeSlot || !finalSelection.roomData) {
      setError('Erreur de sélection : Veuillez recommencer la sélection de cabine et horaire')
      return
    }

    if (!professional?.ledgerBalanceHours || professional.ledgerBalanceHours < durationHours) {
      setError(`Crédits insuffisants. Vous avez ${professional?.ledgerBalanceHours || 0}h, mais ${durationHours}h sont nécessaires.`)
      return
    }

    setBookingLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('pro_token')
      const bookingData = {
        roomId: finalSelection.roomId,
        date: selectedDate,
        startTime: finalSelection.timeSlot,
        durationHours: parseFloat(durationHours),
        notes: notes.trim()
      }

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
        
        // Refresh professional data to show updated credits
        const verifyResponse = await fetch('/api/pro/auth/verify', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (verifyResponse.ok) {
          const verifyData = await verifyResponse.json()
          setProfessional(verifyData.professional)
        }
      } else {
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

  const resetBooking = () => {
    setSelectedDate('')
    setDurationHours(1)
    setRoomSelections({})
    setFinalSelection({ roomId: null, timeSlot: null, roomData: null })
    setNotes('')
    setError('')
    setBookingResult(null)
    setRoomsAvailability([])
    setStep(1)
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-white">Loading your booking portal...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      {/* Header with Better Contrast */}
      <header className="bg-black/50 backdrop-blur-md border-b border-emerald-300/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium border-0 shadow-lg"
              >
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className="text-xl font-bold text-white">Réserver une Cabine</h1>
                  <p className="text-emerald-300 text-sm">Système de réservation professionnel</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">
                  {professional?.nameFirst} {professional?.nameLast}
                </p>
                <p className="text-emerald-300 text-sm">{professional?.proCode}</p>
              </div>
              <div className="flex items-center bg-emerald-700/60 px-4 py-2 rounded-lg border border-emerald-300/50">
                <CreditCard className="h-4 w-4 text-emerald-200 mr-2" />
                <span className="text-white font-bold text-lg">
                  {professional?.ledgerBalanceHours || 0}h
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* INTERACTIVE Step Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-3">
            <div 
              className={`flex items-center space-x-2 cursor-pointer transition-all ${step >= 1 ? 'text-emerald-400' : 'text-gray-500'}`}
              onClick={() => goToStep(1)}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-all ${
                step >= 1 
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg' 
                  : 'bg-gray-700 text-gray-400 border-gray-600 hover:bg-gray-600'
              }`}>
                1
              </div>
              <span className="text-sm font-medium">Date & Durée</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div 
              className={`flex items-center space-x-2 cursor-pointer transition-all ${step >= 2 ? 'text-emerald-400' : 'text-gray-500'} ${selectedDate ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => selectedDate && goToStep(2)}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-all ${
                step >= 2 
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg' 
                  : selectedDate 
                    ? 'bg-gray-700 text-gray-400 border-gray-600 hover:bg-gray-600' 
                    : 'bg-gray-800 text-gray-500 border-gray-700'
              }`}>
                2
              </div>
              <span className="text-sm font-medium">Cabine & Horaire</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div 
              className={`flex items-center space-x-2 cursor-pointer transition-all ${step >= 3 ? 'text-emerald-400' : 'text-gray-500'} ${finalSelection.roomId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => finalSelection.roomId && finalSelection.timeSlot && goToStep(3)}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-all ${
                step >= 3 
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg' 
                  : finalSelection.roomId 
                    ? 'bg-gray-700 text-gray-400 border-gray-600 hover:bg-gray-600' 
                    : 'bg-gray-800 text-gray-500 border-gray-700'
              }`}>
                3
              </div>
              <span className="text-sm font-medium">Confirmation</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div 
              className={`flex items-center space-x-2 ${step >= 4 ? 'text-emerald-400' : 'text-gray-500'} ${bookingResult ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              onClick={() => bookingResult && goToStep(4)}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-all ${
                step >= 4 
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg' 
                  : 'bg-gray-800 text-gray-500 border-gray-700'
              }`}>
                4
              </div>
              <span className="text-sm font-medium">Résultat</span>
            </div>
          </div>
        </div>

        {/* IMPROVED Error Display */}
        {error && (
          <Card className="bg-red-800/40 border-red-400/70 mb-6 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-6 w-6 text-red-300" />
                <p className="text-red-100 font-medium text-lg">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Date & Duration Selection - IMPROVED CONTRAST */}
        {step === 1 && (
          <Card className="bg-white/20 border-emerald-300/60 backdrop-blur-md shadow-xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-2xl">
                <Calendar className="h-7 w-7" />
                <span>Étape 1 : Choisissez Date & Durée</span>
              </CardTitle>
              <CardDescription className="text-slate-100 text-lg">
                Sélectionnez d'abord la date et la durée de votre session
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {/* IMPROVED Date Selection with Better Contrast */}
              <div>
                <Label className="text-white mb-4 block text-lg font-semibold">Date de réservation</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="bg-white/30 border-emerald-300/70 text-black text-xl p-6 h-14 font-medium focus:bg-white/50 focus:border-emerald-200 shadow-md"
                />
              </div>

              {/* Duration Selection */}
              <div>
                <Label className="text-white mb-4 block text-lg font-semibold">Durée de la session</Label>
                <Select value={durationHours.toString()} onValueChange={(value) => setDurationHours(parseFloat(value))}>
                  <SelectTrigger className="bg-white/30 border-emerald-300/70 text-black h-14 text-lg font-medium focus:bg-white/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-emerald-400/50">
                    <SelectItem value="0.5" className="text-white hover:bg-emerald-600/30 text-base">30 minutes</SelectItem>
                    <SelectItem value="1" className="text-white hover:bg-emerald-600/30 text-base">1 heure</SelectItem>
                    <SelectItem value="1.5" className="text-white hover:bg-emerald-600/30 text-base">1h30</SelectItem>
                    <SelectItem value="2" className="text-white hover:bg-emerald-600/30 text-base">2 heures</SelectItem>
                    <SelectItem value="2.5" className="text-white hover:bg-emerald-600/30 text-base">2h30</SelectItem>
                    <SelectItem value="3" className="text-white hover:bg-emerald-600/30 text-base">3 heures</SelectItem>
                    <SelectItem value="4" className="text-white hover:bg-emerald-600/30 text-base">4 heures</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-emerald-200 text-base mt-3 font-medium">
                  💳 Coût: <span className="font-bold text-emerald-100">{durationHours}h crédit{durationHours !== 1 ? 's' : ''}</span> seront déduits après confirmation finale
                </p>
              </div>

              {/* IMPROVED Navigation with High Contrast */}
              <div className="flex justify-between pt-8">
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="bg-red-600/80 hover:bg-red-600 text-white font-bold px-6 py-3 text-base border border-red-400/50 shadow-lg"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Annuler
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedDate}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 text-base shadow-lg disabled:bg-gray-600 disabled:text-gray-300"
                >
                  Voir les Disponibilités
                  <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Room & Time Selection - FIXED Occupied Slots */}
        {step === 2 && (
          <Card className="bg-white/20 border-emerald-300/60 backdrop-blur-md shadow-xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-2xl">
                <MapPin className="h-7 w-7" />
                <span>Étape 2 : Cabines Disponibles - {formatDate(selectedDate)}</span>
              </CardTitle>
              <CardDescription className="text-slate-100 text-lg">
                Durée: <span className="font-bold text-emerald-200">{durationHours}h</span> - Sélectionnez une cabine (clic automatique vers confirmation)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {availabilityLoading ? (
                <div className="flex items-center justify-center py-16">
                  <RefreshCw className="h-10 w-10 animate-spin text-emerald-400 mr-4" />
                  <span className="text-white text-xl">Chargement des disponibilités...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {roomsAvailability.length > 0 ? (
                    roomsAvailability.map((room) => {
                      const roomSelection = roomSelections[room.id] || {}
                      const isSelected = finalSelection.roomId === room.id
                      
                      return (
                        <div
                          key={room.id}
                          className={`border-2 rounded-xl p-6 transition-all duration-300 ${
                            isSelected
                              ? 'border-emerald-300 bg-emerald-800/40 shadow-xl shadow-emerald-500/20'
                              : 'border-gray-500 bg-gray-800/40 hover:border-emerald-400/70 hover:bg-gray-700/40'
                          }`}
                        >
                          <div className="flex items-start space-x-6">
                            {/* Room Photo - FIXED with actual photos */}
                            <div className="w-24 h-24 rounded-xl overflow-hidden border-2 border-emerald-300/50 bg-emerald-800/30 flex-shrink-0">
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
                                className="w-full h-full bg-emerald-800/50 flex items-center justify-center"
                                style={{ display: room.photoUrl ? 'none' : 'flex' }}
                              >
                                <Camera className="h-8 w-8 text-emerald-300" />
                              </div>
                            </div>
                            
                            {/* Room Info & Timeline */}
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h3 className="text-white font-bold text-2xl">{room.name}</h3>
                                  <div className="flex items-center text-slate-200 text-base mt-1">
                                    <Users className="h-5 w-5 mr-2" />
                                    Capacité: {room.capacity} • {formatTime(room.hourlyRateCHF || 40)} CHF/h
                                  </div>
                                </div>
                                <Badge 
                                  className={`text-base px-4 py-2 font-semibold ${
                                    room.availableSlots.length > 0 
                                      ? 'bg-green-600 text-white border-green-400 shadow-md' 
                                      : 'bg-red-600 text-white border-red-400 shadow-md'
                                  }`}
                                >
                                  {room.availableSlots.length > 0 
                                    ? `${room.availableSlots.length} créneaux libres`
                                    : 'Complet'
                                  }
                                </Badge>
                              </div>

                              {/* FIXED: Occupied Slots - Non-clickable and Red */}
                              {room.occupiedSlots.length > 0 && (
                                <div className="mb-4">
                                  <p className="text-red-300 text-base mb-3 font-semibold">🔴 Créneaux occupés (non disponibles):</p>
                                  <div className="flex flex-wrap gap-2">
                                    {room.occupiedSlots.map((slot, index) => (
                                      <div
                                        key={index}
                                        className="text-sm bg-red-700/60 border-2 border-red-400/70 text-red-100 px-4 py-2 rounded-lg font-medium cursor-not-allowed opacity-80"
                                      >
                                        {formatTime(slot.start)} - {formatTime(slot.end)}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* FIXED: Available Time Slots - Only show truly available slots */}
                              {room.availableSlots.length > 0 ? (
                                <div>
                                  <p className="text-green-300 text-base mb-4 font-semibold">🟢 Créneaux disponibles ({durationHours}h) - Cliquez pour sélectionner:</p>
                                  <div className="grid grid-cols-6 gap-3">
                                    {room.availableSlots.map((slot, index) => (
                                      <Button
                                        key={`${room.id}-${slot}-${index}`}
                                        variant={roomSelection.selectedSlot === slot && isSelected ? "default" : "outline"}
                                        size="lg"
                                        className={`text-sm font-bold transition-all py-3 ${
                                          roomSelection.selectedSlot === slot && isSelected
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-300 shadow-lg' 
                                            : 'border-emerald-300/70 text-emerald-100 hover:bg-emerald-500/30 hover:border-emerald-200 bg-emerald-800/20'
                                        }`}
                                        onClick={() => handleTimeSlotSelection(room.id, slot)}
                                      >
                                        {formatTime(slot)}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-8">
                                  <Clock className="h-10 w-10 text-gray-500 mx-auto mb-3" />
                                  <p className="text-gray-400 text-lg">Aucun créneau libre pour cette durée</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center py-16">
                      <Calendar className="h-20 w-20 text-gray-500 mx-auto mb-6" />
                      <p className="text-gray-400 text-xl">Aucune cabine disponible pour cette date et durée</p>
                    </div>
                  )}
                </div>
              )}

              {/* IMPROVED Navigation */}
              <div className="flex justify-between pt-8">
                <Button
                  onClick={() => setStep(1)}
                  className="bg-gray-600/80 hover:bg-gray-600 text-white font-bold px-6 py-3 text-base border border-gray-400/50 shadow-lg"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Retour
                </Button>
                <div className="text-emerald-200 text-base font-medium py-3">
                  Sélectionnez un créneau pour continuer automatiquement
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirmation - FIXED with Room Photo and Complete Details */}
        {step === 3 && (
          <Card className="bg-white/20 border-emerald-300/60 backdrop-blur-md shadow-xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-2xl">
                <CheckCircle className="h-7 w-7" />
                <span>Étape 3 : Confirmer votre Réservation</span>
              </CardTitle>
              <CardDescription className="text-slate-100 text-lg">
                Vérifiez tous les détails avant validation finale
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {/* FIXED: Booking Summary with Room Photo Display */}
              <div className="bg-emerald-800/40 border border-emerald-300/50 rounded-xl p-8 space-y-6">
                <h3 className="text-emerald-100 font-bold text-xl">📋 Résumé Complet de la Réservation</h3>
                
                <div className="flex items-start space-x-6">
                  {/* FIXED: Room Photo Display (was empty placeholder) */}
                  <div className="w-32 h-32 rounded-xl overflow-hidden border-2 border-emerald-300/50 bg-emerald-800/40 flex-shrink-0">
                    {finalSelection.roomData?.photoUrl ? (
                      <img 
                        src={finalSelection.roomData.photoUrl}
                        alt={finalSelection.roomData.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-full h-full bg-emerald-800/60 flex items-center justify-center"
                      style={{ display: finalSelection.roomData?.photoUrl ? 'none' : 'flex' }}
                    >
                      <Camera className="h-10 w-10 text-emerald-300" />
                    </div>
                  </div>
                  
                  {/* FIXED: Complete Booking Details */}
                  <div className="flex-1 grid grid-cols-2 gap-6 text-lg">
                    <div>
                      <span className="text-emerald-300 font-semibold">Date:</span>
                      <p className="text-white font-bold">{formatDate(selectedDate)}</p>
                    </div>
                    <div>
                      <span className="text-emerald-300 font-semibold">Horaire:</span>
                      <p className="text-white font-bold">{formatTime(finalSelection.timeSlot)}</p>
                    </div>
                    <div>
                      <span className="text-emerald-300 font-semibold">Cabine:</span>
                      <p className="text-white font-bold">{finalSelection.roomData?.name}</p>
                    </div>
                    <div>
                      <span className="text-emerald-300 font-semibold">Durée:</span>
                      <p className="text-white font-bold">{durationHours}h</p>
                    </div>
                  </div>
                </div>

                {notes && (
                  <div className="border-t border-emerald-300/20 pt-6">
                    <span className="text-emerald-300 font-semibold">Notes:</span>
                    <p className="text-white mt-2 text-base">{notes}</p>
                  </div>
                )}
              </div>

              {/* Credit Information */}
              <div className="bg-blue-800/40 border border-blue-300/50 rounded-xl p-8 space-y-4">
                <h3 className="text-blue-100 font-bold text-xl flex items-center space-x-2">
                  <CreditCard className="h-6 w-6" />
                  <span>💳 Information Crédits</span>
                </h3>
                <div className="grid grid-cols-3 gap-8 text-lg">
                  <div>
                    <span className="text-blue-300 font-semibold">Crédits actuels:</span>
                    <p className="text-white font-bold text-2xl">{professional?.ledgerBalanceHours || 0}h</p>
                  </div>
                  <div>
                    <span className="text-blue-300 font-semibold">Coût:</span>
                    <p className="text-white font-bold text-2xl">-{durationHours}h</p>
                  </div>
                  <div>
                    <span className="text-blue-300 font-semibold">Restants après:</span>
                    <p className="text-white font-bold text-2xl">{(professional?.ledgerBalanceHours || 0) - durationHours}h</p>
                  </div>
                </div>
              </div>

              {/* Notes Input */}
              <div className="bg-slate-800/50 border border-slate-600/50 rounded-xl p-6">
                <Label className="text-white mb-4 block text-lg font-semibold">Notes (optionnel)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ajoutez des exigences particulières ou des notes..."
                  className="bg-white/20 border-slate-400/50 text-white placeholder:text-slate-300 text-base"
                  rows={4}
                />
              </div>

              {/* Anti-Abuse Warning */}
              <div className="bg-amber-800/40 border border-amber-400/50 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <Info className="h-6 w-6 text-amber-300 mt-1" />
                  <div>
                    <h3 className="text-amber-200 font-bold text-lg">⚠️ Politique d'Annulation</h3>
                    <p className="text-amber-100 text-base mt-2 leading-relaxed">
                      Les annulations fréquentes peuvent entraîner des avertissements ou une suspension temporaire. 
                      <strong> Veuillez ne réserver que si vous êtes certain de pouvoir vous présenter.</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-8">
                <Button
                  onClick={() => setStep(1)}
                  className="bg-gray-600/80 hover:bg-gray-600 text-white font-bold px-6 py-3 text-base border border-gray-400/50 shadow-lg"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Retour Date
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!finalSelection.roomId || !finalSelection.timeSlot}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 text-base shadow-lg disabled:bg-gray-600 disabled:text-gray-300"
                >
                  Étape Suivante
                  <CheckCircle className="h-5 w-5 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Result */}
        {step === 4 && bookingResult && (
          <Card className={`bg-white/20 backdrop-blur-md shadow-xl ${bookingResult.success ? 'border-green-300/60' : 'border-red-300/60'}`}>
            <CardHeader>
              <CardTitle className={`flex items-center space-x-2 text-2xl ${bookingResult.success ? 'text-green-300' : 'text-red-300'}`}>
                {bookingResult.success ? (
                  <CheckCircle className="h-7 w-7" />
                ) : (
                  <AlertTriangle className="h-7 w-7" />
                )}
                <span>{bookingResult.success ? '🎉 Réservation Confirmée !' : '❌ Réservation Échouée'}</span>
              </CardTitle>
              <CardDescription className="text-slate-100 text-lg">
                {bookingResult.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {bookingResult.success && bookingResult.booking && (
                <div className="bg-green-800/40 border border-green-300/50 rounded-xl p-8 space-y-6">
                  <h3 className="text-green-200 font-bold text-xl">✅ Détails de la Réservation</h3>
                  
                  <div className="flex items-start space-x-6">
                    {/* Room Photo in Result */}
                    <div className="w-24 h-24 rounded-xl overflow-hidden border-2 border-green-300/50">
                      {finalSelection.roomData?.photoUrl ? (
                        <img 
                          src={finalSelection.roomData.photoUrl}
                          alt={finalSelection.roomData.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-green-800/50 flex items-center justify-center">
                          <Camera className="h-8 w-8 text-green-300" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 grid grid-cols-2 gap-6 text-lg">
                      <div>
                        <span className="text-green-400 font-semibold">ID Réservation:</span>
                        <p className="text-white font-mono text-base">{bookingResult.booking.id}</p>
                      </div>
                      <div>
                        <span className="text-green-400 font-semibold">Cabine:</span>
                        <p className="text-white font-bold">{finalSelection.roomData?.name}</p>
                      </div>
                      <div>
                        <span className="text-green-400 font-semibold">Date & Heure:</span>
                        <p className="text-white font-bold">
                          {formatDate(bookingResult.booking.date)} à {formatTime(bookingResult.booking.startTime)}
                        </p>
                      </div>
                      <div>
                        <span className="text-green-400 font-semibold">Durée:</span>
                        <p className="text-white font-bold">{bookingResult.booking.durationHours}h</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-green-300/20 pt-6">
                    <span className="text-green-400 font-semibold text-lg">Crédits restants:</span>
                    <p className="text-green-200 font-bold text-3xl">{bookingResult.creditsRemaining}h</p>
                  </div>
                </div>
              )}

              {/* Anti-abuse warning if any */}
              {bookingResult.antiAbuseWarning && (
                <div className="bg-amber-800/40 border border-amber-400/50 rounded-xl p-6">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-6 w-6 text-amber-300 mt-1" />
                    <div>
                      <h3 className="text-amber-200 font-bold text-lg">⚠️ Avertissement Anti-Abus</h3>
                      <p className="text-amber-100 text-base mt-2 leading-relaxed">
                        {bookingResult.antiAbuseWarning}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-8">
                <Button
                  onClick={resetBooking}
                  className="bg-emerald-600/80 hover:bg-emerald-600 text-white font-bold px-6 py-3 text-base border border-emerald-400/50 shadow-lg"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Nouvelle Réservation
                </Button>
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 text-base shadow-lg"
                >
                  <Home className="h-5 w-5 mr-2" />
                  Retour au Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}