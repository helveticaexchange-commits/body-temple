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
  RefreshCw
} from 'lucide-react'

export default function ProBookings() {
  const router = useRouter()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  
  // Booking form state
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedStartTime, setSelectedStartTime] = useState('')
  const [durationHours, setDurationHours] = useState(1)
  const [notes, setNotes] = useState('')
  const [availableSlots, setAvailableSlots] = useState([])
  
  // UI state
  const [step, setStep] = useState(1) // 1: Room selection, 2: Date/Time, 3: Confirmation
  const [bookingResult, setBookingResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (professional) {
      loadRooms()
    }
  }, [professional])

  useEffect(() => {
    if (selectedRoom && selectedDate) {
      loadAvailableSlots()
    }
  }, [selectedRoom, selectedDate])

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

  const loadRooms = async () => {
    try {
      const response = await fetch('/api/admin/rooms')
      if (response.ok) {
        const roomsData = await response.json()
        setRooms(roomsData.filter(room => room.status === 'active'))
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
    }
  }

  const loadAvailableSlots = async () => {
    if (!selectedRoom || !selectedDate) return
    
    try {
      const response = await fetch(`/api/pro/booking-slots?roomId=${selectedRoom}&date=${selectedDate}&duration=${durationHours}`)
      if (response.ok) {
        const slots = await response.json()
        setAvailableSlots(slots)
      }
    } catch (error) {
      console.error('Error loading available slots:', error)
    }
  }

  const handleBooking = async () => {
    if (!selectedRoom || !selectedDate || !selectedStartTime) {
      setError('Veuillez remplir tous les champs requis')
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
        roomId: selectedRoom,
        date: selectedDate,
        startTime: selectedStartTime,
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
          creditsRemaining: result.creditsRemaining
        })
        setStep(3)
        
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
    setSelectedRoom('')
    setSelectedDate('')
    setSelectedStartTime('')
    setDurationHours(1)
    setNotes('')
    setError('')
    setBookingResult(null)
    setStep(1)
  }

  const formatTime = (timeString) => {
    return timeString ? timeString.substring(0, 5) : ''
  }

  const getRoomById = (roomId) => {
    return rooms.find(room => room.id === roomId)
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
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/pro/dashboard')}
                className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className="text-lg font-bold text-white">Book a Room</h1>
                  <p className="text-emerald-300 text-sm">Professional Portal</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-white font-medium">
                    {professional?.nameFirst} {professional?.nameLast}
                  </p>
                  <p className="text-emerald-300 text-sm">{professional?.proCode}</p>
                </div>
                <div className="flex items-center bg-emerald-900/30 px-3 py-1 rounded-full">
                  <CreditCard className="h-4 w-4 text-emerald-400 mr-1" />
                  <span className="text-emerald-300 text-sm font-medium">
                    {professional?.ledgerBalanceHours || 0}h
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Step Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                1
              </div>
              <span className="text-sm">Room & Time</span>
            </div>
            <div className="h-px w-12 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                2
              </div>
              <span className="text-sm">Confirmation</span>
            </div>
            <div className="h-px w-12 bg-gray-600"></div>
            <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-emerald-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-emerald-400 text-white' : 'bg-gray-600 text-gray-300'}`}>
                3
              </div>
              <span className="text-sm">Result</span>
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

        {/* Step 1: Room and Time Selection */}
        {step === 1 && (
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Select Room and Time</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                Choose your preferred room, date, and duration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Room Selection */}
              <div>
                <Label className="text-white mb-2 block">Room</Label>
                <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                  <SelectTrigger className="bg-white/10 border-emerald-500/30 text-white">
                    <SelectValue placeholder="Select a room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{room.name}</span>
                          <div className="flex items-center space-x-2 ml-4">
                            <Users className="h-3 w-3" />
                            <span className="text-xs">Capacity: {room.capacity}</span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Selection */}
              <div>
                <Label className="text-white mb-2 block">Date</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="bg-white/10 border-emerald-500/30 text-white"
                />
              </div>

              {/* Duration Selection */}
              <div>
                <Label className="text-white mb-2 block">Duration (hours)</Label>
                <Select value={durationHours.toString()} onValueChange={(value) => setDurationHours(parseFloat(value))}>
                  <SelectTrigger className="bg-white/10 border-emerald-500/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.5">30 minutes</SelectItem>
                    <SelectItem value="1">1 hour</SelectItem>
                    <SelectItem value="1.5">1.5 hours</SelectItem>
                    <SelectItem value="2">2 hours</SelectItem>
                    <SelectItem value="2.5">2.5 hours</SelectItem>
                    <SelectItem value="3">3 hours</SelectItem>
                    <SelectItem value="4">4 hours</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-400 mt-1">
                  Cost: {durationHours}h credit{durationHours !== 1 ? 's' : ''} will be deducted
                </p>
              </div>

              {/* Available Time Slots */}
              {selectedRoom && selectedDate && (
                <div>
                  <Label className="text-white mb-2 block">Available Time Slots</Label>
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                    {availableSlots.length > 0 ? (
                      availableSlots.map((slot, index) => (
                        <Button
                          key={index}
                          variant={selectedStartTime === slot.startTime ? "default" : "outline"}
                          size="sm"
                          className={`text-xs ${
                            selectedStartTime === slot.startTime 
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                              : 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                          }`}
                          onClick={() => setSelectedStartTime(slot.startTime)}
                        >
                          {formatTime(slot.startTime)}
                        </Button>
                      ))
                    ) : (
                      <div className="col-span-3 text-center py-4">
                        <p className="text-slate-400 text-sm">
                          {selectedRoom && selectedDate ? 'No available slots for selected date/duration' : 'Select room and date to see available slots'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <Label className="text-white mb-2 block">Notes (optional)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any special requirements or notes..."
                  className="bg-white/10 border-emerald-500/30 text-white placeholder:text-slate-400"
                  rows={3}
                />
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/pro/dashboard')}
                  className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedRoom || !selectedDate || !selectedStartTime}
                  className="text-white"
                  style={{ backgroundColor: '#046A38' }}
                >
                  Review Booking
                  <Clock className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Confirmation */}
        {step === 2 && (
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span>Confirm Your Booking</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                Please review your booking details before confirming
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Booking Summary */}
              <div className="bg-emerald-900/20 rounded-lg p-4 space-y-3">
                <h3 className="text-emerald-300 font-semibold">Booking Summary</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Room:</span>
                    <p className="text-white font-medium">{getRoomById(selectedRoom)?.name}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Date:</span>
                    <p className="text-white font-medium">
                      {new Date(selectedDate).toLocaleDateString('fr-FR', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Time:</span>
                    <p className="text-white font-medium">{formatTime(selectedStartTime)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Duration:</span>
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
                  <span>Credit Information</span>
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Current Credits:</span>
                    <p className="text-white font-medium">{professional?.ledgerBalanceHours || 0}h</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Cost:</span>
                    <p className="text-white font-medium">-{durationHours}h</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Remaining After:</span>
                    <p className="text-white font-medium">{(professional?.ledgerBalanceHours || 0) - durationHours}h</p>
                  </div>
                </div>
              </div>

              {/* Anti-Abuse Warning */}
              <div className="bg-amber-900/20 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Info className="h-5 w-5 text-amber-400 mt-0.5" />
                  <div>
                    <h3 className="text-amber-300 font-semibold text-sm">Cancellation Policy</h3>
                    <p className="text-amber-200 text-xs mt-1">
                      Frequent cancellations may result in warnings or temporary suspension. 
                      Please only book when you are certain you can attend.
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Edit
                </Button>
                <Button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="text-white"
                  style={{ backgroundColor: '#046A38' }}
                >
                  {bookingLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm Booking
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Result */}
        {step === 3 && bookingResult && (
          <Card className={`bg-white/10 backdrop-blur-sm ${bookingResult.success ? 'border-green-500/30' : 'border-red-500/30'}`}>
            <CardHeader>
              <CardTitle className={`flex items-center space-x-2 ${bookingResult.success ? 'text-green-400' : 'text-red-400'}`}>
                {bookingResult.success ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
                <span>{bookingResult.success ? 'Booking Confirmed!' : 'Booking Failed'}</span>
              </CardTitle>
              <CardDescription className="text-slate-300">
                {bookingResult.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {bookingResult.success && bookingResult.booking && (
                <div className="bg-green-900/20 rounded-lg p-4 space-y-3">
                  <h3 className="text-green-300 font-semibold">Booking Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Booking ID:</span>
                      <p className="text-white font-mono">{bookingResult.booking.id}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Room:</span>
                      <p className="text-white">{getRoomById(bookingResult.booking.roomId)?.name}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Date & Time:</span>
                      <p className="text-white">
                        {new Date(bookingResult.booking.date).toLocaleDateString('fr-FR')} at {formatTime(bookingResult.booking.startTime)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Duration:</span>
                      <p className="text-white">{bookingResult.booking.durationHours}h</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Credits Remaining:</span>
                    <p className="text-green-300 font-medium">{bookingResult.creditsRemaining}h</p>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={resetBooking}
                  className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Book Another Room
                </Button>
                <Button
                  onClick={() => router.push('/pro/dashboard')}
                  className="text-white"
                  style={{ backgroundColor: '#046A38' }}
                >
                  Back to Dashboard
                  <ArrowLeft className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}