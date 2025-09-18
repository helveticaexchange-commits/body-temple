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
  Home
} from 'lucide-react'

export default function ProBookings() {
  const router = useRouter()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  
  // NEW BOOKING FLOW STATE
  const [selectedDate, setSelectedDate] = useState('')
  const [roomsAvailability, setRoomsAvailability] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null)
  const [durationHours, setDurationHours] = useState(1)
  const [notes, setNotes] = useState('')
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  
  // UI state
  const [step, setStep] = useState(1) // 1: Date selection, 2: Room & Time selection, 3: Confirmation, 4: Result
  const [bookingResult, setBookingResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (selectedDate) {
      loadRoomsAvailability()
    }
  }, [selectedDate, durationHours])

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
    if (!selectedDate) return
    
    setAvailabilityLoading(true)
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

  const handleBooking = async () => {
    if (!selectedRoom || !selectedDate || !selectedTimeSlot) {
      setError('Veuillez sélectionner une date, une cabine et un horaire')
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
        roomId: selectedRoom.id,
        date: selectedDate,
        startTime: selectedTimeSlot,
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
    setSelectedRoom(null)
    setSelectedTimeSlot(null)
    setDurationHours(1)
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
      {/* Simplified Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="default"
                size="sm"
                onClick={() => router.push('/pro/dashboard')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
              >
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className="text-lg font-bold text-white">Réserver une Cabine</h1>
                  <p className="text-emerald-300 text-sm">Professional Portal</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-medium">
                {professional?.nameFirst} {professional?.nameLast}
              </p>
              <div className="flex items-center space-x-2">
                <CreditCard className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300 text-sm font-medium">
                  {professional?.ledgerBalanceHours || 0}h crédits
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Step Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                1
              </div>
              <span className="text-sm font-medium">Date</span>
            </div>
            <div className="h-px w-12 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                2
              </div>
              <span className="text-sm font-medium">Cabine & Horaire</span>
            </div>
            <div className="h-px w-12 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                3
              </div>
              <span className="text-sm font-medium">Confirmation</span>
            </div>
            <div className="h-px w-12 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 4 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 4 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                4
              </div>
              <span className="text-sm font-medium">Résultat</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="bg-red-900/20 border-red-500/50 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                <p className="text-red-300">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Date Selection */}
        {step === 1 && (
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Choisissez une Date</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                Sélectionnez la date pour laquelle vous souhaitez réserver une cabine
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Date Selection */}
              <div>
                <Label className="text-white mb-2 block">Date de réservation</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="bg-white/10 border-emerald-500/30 text-white text-lg p-4"
                />
              </div>

              {/* Duration Selection */}
              <div>
                <Label className="text-white mb-2 block">Durée souhaitée</Label>
                <Select value={durationHours.toString()} onValueChange={(value) => setDurationHours(parseFloat(value))}>
                  <SelectTrigger className="bg-white/10 border-emerald-500/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.5">30 minutes</SelectItem>
                    <SelectItem value="1">1 heure</SelectItem>
                    <SelectItem value="1.5">1h30</SelectItem>
                    <SelectItem value="2">2 heures</SelectItem>
                    <SelectItem value="2.5">2h30</SelectItem>
                    <SelectItem value="3">3 heures</SelectItem>
                    <SelectItem value="4">4 heures</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-400 mt-1">
                  Coût: {durationHours}h crédit{durationHours !== 1 ? 's' : ''} seront déduits
                </p>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/pro/dashboard')}
                  className="border-gray-500 text-gray-300 hover:bg-gray-700"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedDate}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Voir les Disponibilités
                  <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Room & Time Selection */}
        {step === 2 && (
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Cabines Disponibles - {formatDate(selectedDate)}</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                Sélectionnez une cabine et un horaire pour votre réservation de {durationHours}h
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {availabilityLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin text-emerald-400 mr-2" />
                  <span className="text-white">Chargement des disponibilités...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {roomsAvailability.length > 0 ? (
                    roomsAvailability.map((room) => (
                      <div
                        key={room.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-all ${
                          selectedRoom?.id === room.id
                            ? 'border-emerald-400 bg-emerald-900/20'
                            : 'border-gray-600 bg-gray-800/20 hover:border-emerald-500/50'
                        }`}
                        onClick={() => {
                          setSelectedRoom(room)
                          setSelectedTimeSlot(null)
                        }}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-white font-semibold text-lg">{room.name}</h3>
                            <div className="flex items-center text-slate-400 text-sm">
                              <Users className="h-4 w-4 mr-1" />
                              Capacité: {room.capacity}
                            </div>
                          </div>
                          <Badge 
                            className={`${
                              room.availableSlots.length > 0 
                                ? 'bg-green-600 text-white' 
                                : 'bg-red-600 text-white'
                            }`}
                          >
                            {room.availableSlots.length > 0 
                              ? `${room.availableSlots.length} créneaux libres`
                              : 'Complet'
                            }
                          </Badge>
                        </div>

                        {/* Time Slots Display */}
                        {room.availableSlots.length > 0 ? (
                          <div>
                            <p className="text-emerald-300 text-sm mb-2">Créneaux disponibles:</p>
                            <div className="grid grid-cols-4 gap-2">
                              {room.availableSlots.map((slot, index) => (
                                <Button
                                  key={index}
                                  variant={selectedTimeSlot === slot ? "default" : "outline"}
                                  size="sm"
                                  className={`text-xs ${
                                    selectedTimeSlot === slot 
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                                      : 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedRoom(room)
                                    setSelectedTimeSlot(slot)
                                  }}
                                >
                                  {formatTime(slot)}
                                </Button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-2">
                            <p className="text-red-300 text-sm">Aucun créneau libre pour cette durée</p>
                          </div>
                        )}

                        {/* Occupancy Display */}
                        {room.occupiedSlots.length > 0 && (
                          <div className="mt-3">
                            <p className="text-red-300 text-sm mb-2">Créneaux occupés:</p>
                            <div className="grid grid-cols-4 gap-2">
                              {room.occupiedSlots.map((slot, index) => (
                                <div
                                  key={index}
                                  className="text-xs bg-red-600/20 border border-red-500/30 text-red-300 px-2 py-1 rounded text-center"
                                >
                                  {formatTime(slot.start)} - {formatTime(slot.end)}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400">Aucune cabine disponible pour cette date et durée</p>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              {selectedRoom && selectedTimeSlot && (
                <div>
                  <Label className="text-white mb-2 block">Notes (optionnel)</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ajoutez des exigences particulières ou des notes..."
                    className="bg-white/10 border-emerald-500/30 text-white placeholder:text-slate-400"
                    rows={3}
                  />
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="border-gray-500 text-gray-300 hover:bg-gray-700"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!selectedRoom || !selectedTimeSlot}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Confirmer la Réservation
                  <CheckCircle className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span>Confirmer votre Réservation</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                Veuillez vérifier les détails de votre réservation avant confirmation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Booking Summary */}
              <div className="bg-emerald-900/20 rounded-lg p-4 space-y-3">
                <h3 className="text-emerald-300 font-semibold">Résumé de la Réservation</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Date:</span>
                    <p className="text-white font-medium">{formatDate(selectedDate)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Horaire:</span>
                    <p className="text-white font-medium">{formatTime(selectedTimeSlot)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Cabine:</span>
                    <p className="text-white font-medium">{selectedRoom?.name}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Durée:</span>
                    <p className="text-white font-medium">{durationHours}h</p>
                  </div>
                </div>

                {notes && (
                  <div>
                    <span className="text-slate-400">Notes:</span>
                    <p className="text-white text-sm mt-1">{notes}</p>
                  </div>
                )}
              </div>

              {/* Credit Information */}
              <div className="bg-blue-900/20 rounded-lg p-4 space-y-2">
                <h3 className="text-blue-300 font-semibold flex items-center space-x-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Information Crédits</span>
                </h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Crédits actuels:</span>
                    <p className="text-white font-medium">{professional?.ledgerBalanceHours || 0}h</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Coût:</span>
                    <p className="text-white font-medium">-{durationHours}h</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Restants après:</span>
                    <p className="text-white font-medium">{(professional?.ledgerBalanceHours || 0) - durationHours}h</p>
                  </div>
                </div>
              </div>

              {/* Anti-Abuse Warning */}
              <div className="bg-amber-900/20 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Info className="h-5 w-5 text-amber-400 mt-0.5" />
                  <div>
                    <h3 className="text-amber-300 font-semibold text-sm">Politique d'Annulation</h3>
                    <p className="text-amber-200 text-xs mt-1">
                      Les annulations fréquentes peuvent entraîner des avertissements ou une suspension temporaire. 
                      Veuillez ne réserver que si vous êtes certain de pouvoir vous présenter.
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="border-gray-500 text-gray-300 hover:bg-gray-700"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {bookingLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Réservation...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirmer la Réservation
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Result */}
        {step === 4 && bookingResult && (
          <Card className={`bg-white/10 backdrop-blur-sm ${bookingResult.success ? 'border-green-500/30' : 'border-red-500/30'}`}>
            <CardHeader>
              <CardTitle className={`flex items-center space-x-2 ${bookingResult.success ? 'text-green-400' : 'text-red-400'}`}>
                {bookingResult.success ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
                <span>{bookingResult.success ? 'Réservation Confirmée !' : 'Réservation Échouée'}</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                {bookingResult.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {bookingResult.success && bookingResult.booking && (
                <div className="bg-green-900/20 rounded-lg p-4 space-y-3">
                  <h3 className="text-green-300 font-semibold">Détails de la Réservation</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">ID Réservation:</span>
                      <p className="text-white font-mono">{bookingResult.booking.id}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Cabine:</span>
                      <p className="text-white">{selectedRoom?.name}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Date & Heure:</span>
                      <p className="text-white">
                        {formatDate(bookingResult.booking.date)} à {formatTime(bookingResult.booking.startTime)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Durée:</span>
                      <p className="text-white">{bookingResult.booking.durationHours}h</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Crédits restants:</span>
                    <p className="text-green-300 font-medium">{bookingResult.creditsRemaining}h</p>
                  </div>
                </div>
              )}

              {/* Anti-abuse warning if any */}
              {bookingResult.antiAbuseWarning && (
                <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5" />
                    <div>
                      <h3 className="text-amber-300 font-semibold text-sm">Avertissement</h3>
                      <p className="text-amber-200 text-sm mt-1">
                        {bookingResult.antiAbuseWarning}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={resetBooking}
                  className="border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle Réservation
                </Button>
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Home className="h-4 w-4 mr-2" />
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