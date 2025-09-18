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
  
  // NEW CORRECTED BOOKING FLOW STATE
  const [selectedDate, setSelectedDate] = useState('')
  const [durationHours, setDurationHours] = useState(1)
  const [roomsAvailability, setRoomsAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  
  // ROOM-SCOPED SELECTION STATE (FIX FOR CONTAMINATION BUG)
  const [roomSelections, setRoomSelections] = useState({}) // { roomId: { selectedSlot: "10:00", expanded: false } }
  const [finalSelection, setFinalSelection] = useState({ roomId: null, timeSlot: null })
  
  const [notes, setNotes] = useState('')
  
  // UI state
  const [step, setStep] = useState(1) // 1: Date+Duration, 2: Room+Time selection, 3: Confirmation, 4: Result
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
    setRoomSelections({}) // Reset selections when reloading
    setFinalSelection({ roomId: null, timeSlot: null })
    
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

  // FIX: Room-scoped selection (prevents contamination)
  const handleTimeSlotSelection = (roomId, timeSlot) => {
    setRoomSelections(prev => ({
      ...prev,
      [roomId]: {
        selectedSlot: timeSlot,
        expanded: prev[roomId]?.expanded || false
      }
    }))
    
    setFinalSelection({ roomId, timeSlot })
  }

  const toggleRoomExpanded = (roomId) => {
    setRoomSelections(prev => ({
      ...prev,
      [roomId]: {
        ...prev[roomId],
        expanded: !prev[roomId]?.expanded
      }
    }))
  }

  const handleBooking = async () => {
    if (!finalSelection.roomId || !finalSelection.timeSlot) {
      setError('Veuillez sélectionner une cabine et un horaire')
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
    setFinalSelection({ roomId: null, timeSlot: null })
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

  const getRoomById = (roomId) => {
    return roomsAvailability.find(room => room.id === roomId)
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
      {/* IMPROVED Header with Better Contrast */}
      <header className="bg-black/40 backdrop-blur-md border-b border-emerald-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium border-0"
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
              <div className="flex items-center bg-emerald-800/40 px-3 py-2 rounded-lg border border-emerald-400/30">
                <CreditCard className="h-4 w-4 text-emerald-300 mr-2" />
                <span className="text-white font-semibold">
                  {professional?.ledgerBalanceHours || 0}h
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Step Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${step >= 1 ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                1
              </div>
              <span className="text-sm font-medium">Date & Durée</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${step >= 2 ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                2
              </div>
              <span className="text-sm font-medium">Cabine & Horaire</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${step >= 3 ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                3
              </div>
              <span className="text-sm font-medium">Confirmation</span>
            </div>
            <div className="h-px w-8 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 4 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${step >= 4 ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                4
              </div>
              <span className="text-sm font-medium">Résultat</span>
            </div>
          </div>
        </div>

        {/* Error Display with Better Contrast */}
        {error && (
          <Card className="bg-red-900/30 border-red-400 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-300" />
                <p className="text-red-100 font-medium">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 1: Date & Duration Selection */}
        {step === 1 && (
          <Card className="bg-white/15 border-emerald-400/40 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-xl">
                <Calendar className="h-6 w-6" />
                <span>Étape 1 : Choisissez Date & Durée</span>
              </CardTitle>
              <CardDescription className="text-slate-200 text-base">
                Sélectionnez d'abord la date et la durée de votre session
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              {/* Date Selection with Better Contrast */}
              <div>
                <Label className="text-white mb-3 block text-base font-medium">Date de réservation</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="bg-white/20 border-emerald-400/50 text-white text-lg p-4 h-12 focus:bg-white/30 focus:border-emerald-300"
                />
              </div>

              {/* Duration Selection */}
              <div>
                <Label className="text-white mb-3 block text-base font-medium">Durée de la session</Label>
                <Select value={durationHours.toString()} onValueChange={(value) => setDurationHours(parseFloat(value))}>
                  <SelectTrigger className="bg-white/20 border-emerald-400/50 text-white h-12 text-base focus:bg-white/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-emerald-400/50">
                    <SelectItem value="0.5" className="text-white hover:bg-emerald-600/20">30 minutes</SelectItem>
                    <SelectItem value="1" className="text-white hover:bg-emerald-600/20">1 heure</SelectItem>
                    <SelectItem value="1.5" className="text-white hover:bg-emerald-600/20">1h30</SelectItem>
                    <SelectItem value="2" className="text-white hover:bg-emerald-600/20">2 heures</SelectItem>
                    <SelectItem value="2.5" className="text-white hover:bg-emerald-600/20">2h30</SelectItem>
                    <SelectItem value="3" className="text-white hover:bg-emerald-600/20">3 heures</SelectItem>
                    <SelectItem value="4" className="text-white hover:bg-emerald-600/20">4 heures</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-slate-300 text-sm mt-2">
                  💳 Coût: <span className="font-semibold text-emerald-300">{durationHours}h crédit{durationHours !== 1 ? 's' : ''}</span> seront déduits après confirmation
                </p>
              </div>

              {/* Navigation with Improved Contrast */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={() => router.push('/pro/dashboard')}
                  className="border-red-400 text-red-200 hover:bg-red-600/20 hover:text-red-100 bg-red-900/20"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedDate}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 disabled:bg-gray-600 disabled:text-gray-400"
                >
                  Voir les Disponibilités
                  <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Room & Time Selection with Timeline */}
        {step === 2 && (
          <Card className="bg-white/15 border-emerald-400/40 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-xl">
                <MapPin className="h-6 w-6" />
                <span>Étape 2 : Cabines Disponibles - {formatDate(selectedDate)}</span>
              </CardTitle>
              <CardDescription className="text-slate-200 text-base">
                Durée: <span className="font-semibold text-emerald-300">{durationHours}h</span> - Choisissez une cabine et un horaire
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {availabilityLoading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-emerald-400 mr-3" />
                  <span className="text-white text-lg">Chargement des disponibilités...</span>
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
                          className={`border-2 rounded-xl p-6 transition-all duration-200 ${
                            isSelected
                              ? 'border-emerald-400 bg-emerald-900/30 shadow-lg shadow-emerald-500/20'
                              : 'border-gray-600 bg-gray-800/30 hover:border-emerald-500/50 hover:bg-gray-700/30'
                          }`}
                        >
                          <div className="flex items-start space-x-4">
                            {/* Room Photo */}
                            <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-emerald-400/30 bg-emerald-900/20 flex-shrink-0">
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
                                className="w-full h-full bg-emerald-800/40 flex items-center justify-center"
                                style={{ display: room.photoUrl ? 'none' : 'flex' }}
                              >
                                <Camera className="h-8 w-8 text-emerald-400" />
                              </div>
                            </div>
                            
                            {/* Room Info & Timeline */}
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h3 className="text-white font-bold text-xl">{room.name}</h3>
                                  <div className="flex items-center text-slate-300 text-sm">
                                    <Users className="h-4 w-4 mr-1" />
                                    Capacité: {room.capacity} personne{room.capacity > 1 ? 's' : ''}
                                  </div>
                                </div>
                                <Badge 
                                  className={`text-sm px-3 py-1 ${
                                    room.availableSlots.length > 0 
                                      ? 'bg-green-600 text-white border-green-400' 
                                      : 'bg-red-600 text-white border-red-400'
                                  }`}
                                >
                                  {room.availableSlots.length > 0 
                                    ? `${room.availableSlots.length} créneaux libres`
                                    : 'Complet'
                                  }
                                </Badge>
                              </div>

                              {/* TIMELINE: Occupied Slots Display */}
                              {room.occupiedSlots.length > 0 && (
                                <div className="mb-4">
                                  <p className="text-red-300 text-sm mb-2 font-medium">🔴 Créneaux occupés aujourd'hui:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {room.occupiedSlots.map((slot, index) => (
                                      <div
                                        key={index}
                                        className="text-xs bg-red-600/30 border border-red-400/50 text-red-200 px-3 py-1 rounded-full"
                                      >
                                        {formatTime(slot.start)} - {formatTime(slot.end)}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Available Time Slots (FIXED: Room-scoped selection) */}
                              {room.availableSlots.length > 0 ? (
                                <div>
                                  <p className="text-green-300 text-sm mb-3 font-medium">🟢 Créneaux disponibles ({durationHours}h):</p>
                                  <div className="grid grid-cols-6 gap-3">
                                    {room.availableSlots.map((slot, index) => (
                                      <Button
                                        key={`${room.id}-${slot}-${index}`}
                                        variant={roomSelection.selectedSlot === slot && isSelected ? "default" : "outline"}
                                        size="sm"
                                        className={`text-sm font-medium transition-all ${
                                          roomSelection.selectedSlot === slot && isSelected
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-400' 
                                            : 'border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/20 hover:border-emerald-300 bg-emerald-900/10'
                                        }`}
                                        onClick={() => handleTimeSlotSelection(room.id, slot)}
                                      >
                                        {formatTime(slot)}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-6">
                                  <Clock className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                                  <p className="text-gray-400">Aucun créneau libre pour cette durée</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">Aucune cabine disponible pour cette date et durée</p>
                    </div>
                  )}
                </div>
              )}

              {/* Notes Section (if room and time selected) */}
              {finalSelection.roomId && finalSelection.timeSlot && (
                <div className="bg-blue-900/20 border border-blue-400/30 rounded-lg p-4">
                  <Label className="text-white mb-3 block text-base font-medium">Notes (optionnel)</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ajoutez des exigences particulières ou des notes..."
                    className="bg-white/20 border-blue-400/50 text-white placeholder:text-slate-400 focus:bg-white/30"
                    rows={3}
                  />
                </div>
              )}

              {/* Navigation with Improved Contrast */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="border-gray-400 text-gray-200 hover:bg-gray-600/30 hover:text-white bg-gray-800/30"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!finalSelection.roomId || !finalSelection.timeSlot}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 disabled:bg-gray-600 disabled:text-gray-400"
                >
                  Confirmer cette Réservation
                  <CheckCircle className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <Card className="bg-white/15 border-emerald-400/40 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2 text-xl">
                <CheckCircle className="h-6 w-6" />
                <span>Étape 3 : Confirmer votre Réservation</span>
              </CardTitle>
              <CardDescription className="text-slate-200 text-base">
                Vérifiez les détails avant validation finale
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Booking Summary with Room Photo */}
              <div className="bg-emerald-900/30 border border-emerald-400/30 rounded-xl p-6 space-y-4">
                <h3 className="text-emerald-200 font-bold text-lg">📋 Résumé de la Réservation</h3>
                
                <div className="flex items-start space-x-4">
                  {/* Room Photo */}
                  <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-emerald-400/50 bg-emerald-900/40 flex-shrink-0">
                    {getRoomById(finalSelection.roomId)?.photoUrl ? (
                      <img 
                        src={getRoomById(finalSelection.roomId)?.photoUrl}
                        alt={getRoomById(finalSelection.roomId)?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-800/50 flex items-center justify-center">
                        <Camera className="h-8 w-8 text-emerald-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* Booking Details */}
                  <div className="flex-1 grid grid-cols-2 gap-4 text-base">
                    <div>
                      <span className="text-emerald-400 font-medium">Date:</span>
                      <p className="text-white font-semibold">{formatDate(selectedDate)}</p>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-medium">Horaire:</span>
                      <p className="text-white font-semibold">{formatTime(finalSelection.timeSlot)}</p>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-medium">Cabine:</span>
                      <p className="text-white font-semibold">{getRoomById(finalSelection.roomId)?.name}</p>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-medium">Durée:</span>
                      <p className="text-white font-semibold">{durationHours}h</p>
                    </div>
                  </div>
                </div>

                {notes && (
                  <div className="border-t border-emerald-400/20 pt-4">
                    <span className="text-emerald-400 font-medium">Notes:</span>
                    <p className="text-white mt-1">{notes}</p>
                  </div>
                )}
              </div>

              {/* Credit Information */}
              <div className="bg-blue-900/30 border border-blue-400/30 rounded-xl p-6 space-y-3">
                <h3 className="text-blue-200 font-bold text-lg flex items-center space-x-2">
                  <CreditCard className="h-5 w-5" />
                  <span>💳 Information Crédits</span>
                </h3>
                <div className="grid grid-cols-3 gap-6 text-base">
                  <div>
                    <span className="text-blue-400 font-medium">Crédits actuels:</span>
                    <p className="text-white font-bold text-xl">{professional?.ledgerBalanceHours || 0}h</p>
                  </div>
                  <div>
                    <span className="text-blue-400 font-medium">Coût:</span>
                    <p className="text-white font-bold text-xl">-{durationHours}h</p>
                  </div>
                  <div>
                    <span className="text-blue-400 font-medium">Restants après:</span>
                    <p className="text-white font-bold text-xl">{(professional?.ledgerBalanceHours || 0) - durationHours}h</p>
                  </div>
                </div>
              </div>

              {/* Anti-Abuse Warning */}
              <div className="bg-amber-900/30 border border-amber-400/40 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <Info className="h-6 w-6 text-amber-300 mt-1" />
                  <div>
                    <h3 className="text-amber-200 font-bold text-base">⚠️ Politique d'Annulation</h3>
                    <p className="text-amber-100 text-sm mt-2 leading-relaxed">
                      Les annulations fréquentes peuvent entraîner des avertissements ou une suspension temporaire. 
                      <strong> Veuillez ne réserver que si vous êtes certain de pouvoir vous présenter.</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation with High Contrast */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="border-gray-400 text-gray-200 hover:bg-gray-600/30 hover:text-white bg-gray-800/30"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Modifier
                </Button>
                <Button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 text-base"
                >
                  {bookingLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Réservation en cours...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      CONFIRMER LA RÉSERVATION
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Result */}
        {step === 4 && bookingResult && (
          <Card className={`bg-white/15 backdrop-blur-md ${bookingResult.success ? 'border-green-400/50' : 'border-red-400/50'}`}>
            <CardHeader>
              <CardTitle className={`flex items-center space-x-2 text-xl ${bookingResult.success ? 'text-green-300' : 'text-red-300'}`}>
                {bookingResult.success ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <AlertTriangle className="h-6 w-6" />
                )}
                <span>{bookingResult.success ? '🎉 Réservation Confirmée !' : '❌ Réservation Échouée'}</span>
              </CardTitle>
              <CardDescription className="text-slate-200 text-base">
                {bookingResult.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {bookingResult.success && bookingResult.booking && (
                <div className="bg-green-900/30 border border-green-400/30 rounded-xl p-6 space-y-4">
                  <h3 className="text-green-200 font-bold text-lg">✅ Détails de la Réservation</h3>
                  <div className="grid grid-cols-2 gap-6 text-base">
                    <div>
                      <span className="text-green-400 font-medium">ID Réservation:</span>
                      <p className="text-white font-mono text-lg">{bookingResult.booking.id}</p>
                    </div>
                    <div>
                      <span className="text-green-400 font-medium">Cabine:</span>
                      <p className="text-white font-semibold">{getRoomById(finalSelection.roomId)?.name}</p>
                    </div>
                    <div>
                      <span className="text-green-400 font-medium">Date & Heure:</span>
                      <p className="text-white font-semibold">
                        {formatDate(bookingResult.booking.date)} à {formatTime(bookingResult.booking.startTime)}
                      </p>
                    </div>
                    <div>
                      <span className="text-green-400 font-medium">Durée:</span>
                      <p className="text-white font-semibold">{bookingResult.booking.durationHours}h</p>
                    </div>
                  </div>
                  <div className="border-t border-green-400/20 pt-4">
                    <span className="text-green-400 font-medium">Crédits restants:</span>
                    <p className="text-green-200 font-bold text-xl">{bookingResult.creditsRemaining}h</p>
                  </div>
                </div>
              )}

              {/* Anti-abuse warning if any */}
              {bookingResult.antiAbuseWarning && (
                <div className="bg-amber-900/30 border border-amber-400/40 rounded-xl p-6">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-6 w-6 text-amber-300 mt-1" />
                    <div>
                      <h3 className="text-amber-200 font-bold text-base">⚠️ Avertissement Anti-Abus</h3>
                      <p className="text-amber-100 text-sm mt-2 leading-relaxed">
                        {bookingResult.antiAbuseWarning}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={resetBooking}
                  className="border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/20 bg-emerald-900/20"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle Réservation
                </Button>
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6"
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