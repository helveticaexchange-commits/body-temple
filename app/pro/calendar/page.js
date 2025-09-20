'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/hooks/useTranslation'
import { CalendarDays, ArrowLeft, Crown, Filter, ChevronLeft, ChevronRight, Download, Calendar, Clock, User, Building2, Eye } from 'lucide-react'

export default function ProCalendar() {
  const router = useRouter()
  const { t, language, theme } = useTranslation()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedRooms, setSelectedRooms] = useState([])
  const [view, setView] = useState('week') // 'day' or 'week'
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [editingBooking, setEditingBooking] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editForm, setEditForm] = useState({
    newDate: '',
    newStartTime: '',
    newRoomId: '',
    newDurationHours: 1
  })

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (professional) {
      fetchRooms()
      fetchBookings()
    }
  }, [professional, currentDate, view, selectedRooms])

  // Apply theme and language from useTranslation hook consistently
  useEffect(() => {
    if (!theme || !language) return
    
    // Apply theme and language globally to this page
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', language)
    
    console.log('🎨 Calendar theme applied:', theme)
    console.log('🌍 Calendar language applied:', language)
  }, [theme, language])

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

  const fetchRooms = async () => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch('/api/pro/calendar/rooms', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setRooms(data)
      }
    } catch (error) {
      // Handle error silently
    }
  }

  const fetchBookings = async () => {
    setLoadingBookings(true)
    const token = localStorage.getItem('pro_token')
    
    try {
      const { startDate, endDate } = getDateRange()
      const roomFilter = selectedRooms.length > 0 ? `&roomId=${selectedRooms.join(',')}` : ''
      
      const response = await fetch(`/api/pro/calendar/bookings?startDate=${startDate}&endDate=${endDate}${roomFilter}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        setBookings(data)
      } else {
        setBookings([])
      }
    } catch (error) {
      setBookings([])
    }
    
    setLoadingBookings(false)
  }

  const getDateRange = () => {
    const start = new Date(currentDate)
    const end = new Date(currentDate)
    
    if (view === 'day') {
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
    } else {
      // Week view - start from Monday
      const day = start.getDay()
      const diff = start.getDate() - day + (day === 0 ? -6 : 1)
      start.setDate(diff)
      start.setHours(0, 0, 0, 0)
      
      end.setDate(start.getDate() + 6)
      end.setHours(23, 59, 59, 999)
    }
    
    return {
      startDate: start.toISOString(),
      endDate: end.toISOString()
    }
  }

  const navigateDate = (direction) => {
    const newDate = new Date(currentDate)
    if (view === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1))
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    }
    setCurrentDate(newDate)
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const formatWeekRange = () => {
    const { startDate, endDate } = getDateRange()
    const start = new Date(startDate)
    const end = new Date(endDate)
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  }

  const getTimeSlots = () => {
    const slots = []
    for (let hour = 8; hour <= 20; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`)
      if (hour < 20) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`)
      }
    }
    return slots
  }

  const getDaysInWeek = () => {
    const { startDate } = getDateRange()
    const start = new Date(startDate)
    const days = []
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      days.push(day)
    }
    
    return days
  }

  // Helper function to get bookings for a specific day
  const getDayBookings = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    const dayBookings = bookings.filter(booking => {
      const bookingDate = new Date(booking.date).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
    return dayBookings
  }

  // Helper function to calculate booking position and height for continuous blocks
  const getBookingStyle = (booking) => {
    const [startHour, startMinute] = booking.startTime.split(':').map(Number)
    const totalStartMinutes = startHour * 60 + startMinute
    const durationMinutes = booking.durationHours * 60
    
    const baseMinutes = 8 * 60 // 8:00 AM
    const topOffset = ((totalStartMinutes - baseMinutes) / 30) * 64 // 64px per 30-min slot
    const height = (durationMinutes / 30) * 64 // Height based on duration
    
    return {
      position: 'absolute',
      top: `${topOffset}px`,
      left: '4px',
      right: '4px',
      height: `${height - 2}px`,
      zIndex: 10
    }
  }

  const handleRoomFilter = (roomId) => {
    setSelectedRooms(prev => {
      if (prev.includes(roomId)) {
        return prev.filter(id => id !== roomId)
      } else {
        return [...prev, roomId]
      }
    })
  }

  const clearAllFilters = () => {
    setSelectedRooms([])
  }

  const exportToICal = async () => {
    const token = localStorage.getItem('pro_token')
    const { startDate, endDate } = getDateRange()
    const roomFilter = selectedRooms.length > 0 ? `&roomId=${selectedRooms.join(',')}` : ''
    
    try {
      const response = await fetch(`/api/pro/calendar/export/ical?startDate=${startDate}&endDate=${endDate}${roomFilter}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `body-temple-calendar-${view}-${currentDate.toISOString().split('T')[0]}.ics`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      // Handle error silently
    }
  }

  const exportToGoogleCalendar = () => {
    const { startDate, endDate } = getDateRange()
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    
    // For simplicity, we'll create a single event for the calendar view range
    const start = new Date(startDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const end = new Date(endDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    
    const params = new URLSearchParams({
      text: `Body Temple - ${view === 'day' ? 'Daily' : 'Weekly'} Calendar View`,
      dates: `${start}/${end}`,
      details: `${bookings.length} bookings scheduled for this ${view === 'day' ? 'day' : 'week'}`,
      location: 'Body Temple Spa'
    })
    
    window.open(`${baseUrl}&${params.toString()}`, '_blank')
  }

  const handleEditBooking = (booking) => {
    // Check 24h rule first
    const bookingDateTime = new Date(`${booking.date.split('T')[0]}T${booking.startTime}`)
    const now = new Date()
    const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60)
    
    if (hoursUntilBooking < 24) {
      alert(language === 'fr' 
        ? 'Les réservations ne peuvent pas être modifiées moins de 24h avant. Veuillez contacter l\'Admin.'
        : 'Bookings cannot be modified less than 24h before. Please contact Admin.'
      )
      return
    }
    
    // Show reschedule popup
    if (confirm(language === 'fr' 
      ? 'Voulez-vous reprogrammer cette réservation ?'
      : 'Do you want to reschedule this booking?'
    )) {
      setEditingBooking(booking)
      setEditForm({
        newDate: booking.date.split('T')[0],
        newStartTime: booking.startTime,
        newRoomId: booking.roomId,
        newDurationHours: booking.durationHours
      })
      setShowEditModal(true)
    }
  }

  const confirmEdit = async () => {
    if (!editingBooking) return
    
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch(`/api/pro/bookings/${editingBooking.id}/edit`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      })

      if (response.ok) {
        const result = await response.json()
        alert(language === 'fr' 
          ? `Réservation modifiée avec succès ! ${result.creditDifference ? `Différence de crédit: ${result.creditDifference}h` : ''}`
          : `Booking modified successfully! ${result.creditDifference ? `Credit difference: ${result.creditDifference}h` : ''}`
        )
        
        setShowEditModal(false)
        setEditingBooking(null)
        
        // Refresh bookings
        fetchBookings()
      } else {
        const error = await response.json()
        alert(language === 'fr' 
          ? `Erreur lors de la modification : ${error.error}`
          : `Edit error: ${error.error}`
        )
      }
    } catch (error) {
      alert(language === 'fr' 
        ? 'Erreur lors de la modification de la réservation'
        : 'Error editing booking'
      )
    }
  }

  const handleCancelBooking = async (booking) => {
    // Check 24h rule first
    const bookingDateTime = new Date(`${booking.date.split('T')[0]}T${booking.startTime}`)
    const now = new Date()
    const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60)
    
    let confirmMessage = ''
    if (hoursUntilBooking >= 24) {
      confirmMessage = language === 'fr' 
        ? 'Êtes-vous sûr de vouloir annuler cette réservation ? Vos crédits seront remboursés.'
        : 'Are you sure you want to cancel this booking? Your credits will be refunded.'
    } else {
      confirmMessage = language === 'fr'
        ? 'Attention : Vous ne pouvez pas annuler moins de 24h avant. Vos crédits seront tout de même déduits et une annulation sera comptée. Continuer ?'
        : 'Warning: You cannot cancel less than 24h before. Your credit will still be deducted and a cancellation will be counted. Continue?'
    }
    
    if (!confirm(confirmMessage)) {
      return
    }

    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch(`/api/pro/calendar/bookings/${booking.id}/cancel`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const result = await response.json()
        
        // Show appropriate success message
        let successMessage = ''
        if (result.lateCardCancellation) {
          successMessage = language === 'fr'
            ? 'Réservation annulée. Aucun remboursement pour annulation tardive (<24h).'
            : 'Booking cancelled. No refund for late cancellation (<24h).'
        } else {
          successMessage = language === 'fr'
            ? `Réservation annulée avec succès. ${result.refundedCredits}h remboursés.`
            : `Booking cancelled successfully. ${result.refundedCredits}h refunded.`
        }
        
        if (result.warning) {
          successMessage += '\n\n' + result.warning
        }
        
        alert(successMessage)
        
        // Refresh bookings after successful cancellation
        fetchBookings()
      } else {
        const error = await response.json()
        alert(language === 'fr' 
          ? `Erreur lors de l'annulation : ${error.error}`
          : `Cancellation error: ${error.error}`
        )
      }
    } catch (error) {
      alert(language === 'fr' 
        ? 'Erreur lors de l\'annulation de la réservation'
        : 'Error cancelling booking'
      )
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-white">Loading Calendar...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen transition-colors ${
      theme === 'dark' 
        ? 'bg-gray-900' 
        : 'bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900'
    }`}>
      {/* Header */}
      <header className={`backdrop-blur-sm border-b transition-colors ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-black/30 border-emerald-500/20'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className={`border px-4 py-2 rounded-md transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                    : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
                }`}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('dashboard')}
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
                    {t('calendar')}
                  </h1>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-emerald-300'}`}>
                    {view === 'day' ? formatDate(currentDate) : formatWeekRange()}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
                {professional?.nameFirst} {professional?.nameLast}
              </p>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-emerald-300'}`}>
                {professional?.proCode}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Controls - Centered and Compact */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          {/* View Toggle */}
          <div className={`flex items-center space-x-1 rounded-lg p-1 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-800'
          }`}>
            <Button
              onClick={() => setView('day')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'day' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('day')}
            </Button>
            <Button
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'week' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('week')}
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => navigateDate('prev')}
              className={`border px-3 py-2 rounded-md transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              onClick={() => setCurrentDate(new Date())}
              className={`border px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              {language === 'fr' ? 'Aujourd\'hui' : 'Today'}
            </Button>
            
            <Button
              onClick={() => navigateDate('next')}
              className={`border px-3 py-2 rounded-md transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Filters and Export */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              className={`border px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              <Filter className="h-4 w-4 mr-2" />
              {t('filters')}
              {selectedRooms.length > 0 && (
                <span className="ml-2 bg-emerald-600 text-white px-2 py-1 rounded-full text-xs">
                  {selectedRooms.length}
                </span>
              )}
            </Button>
            
            <Button
              onClick={exportToICal}
              className={`border px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              <Download className="h-4 w-4 mr-2" />
              iCal
            </Button>
            
            <Button
              onClick={exportToGoogleCalendar}
              className={`border px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
                theme === 'dark' 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                  : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
              }`}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Google
            </Button>
          </div>
        </div>

        {/* Room Filters */}
        {showFilters && (
          <Card className={`mt-4 shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-gray-300'
          }`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  {t('filterByRooms')}
                </h3>
                {selectedRooms.length > 0 && (
                  <Button
                    onClick={clearAllFilters}
                    className={`px-3 py-1 rounded-md text-sm transition-colors ${
                      theme === 'dark'
                        ? 'bg-gray-600 hover:bg-gray-500 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                    }`}
                  >
                    {t('clearAll')}
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {rooms.map(room => (
                  <Button
                    key={room.id}
                    onClick={() => handleRoomFilter(room.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
                      selectedRooms.includes(room.id) 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : theme === 'dark'
                          ? 'bg-gray-600 hover:bg-gray-500 text-white border border-gray-500'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700 border border-gray-300'
                    }`}
                  >
                    <Building2 className="h-4 w-4 mr-2" />
                    {room.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Calendar Grid - Improved Layout and Readability */}
      <main className="max-w-4xl mx-auto px-4 pb-8">
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardContent className="p-0">
            {loadingBookings ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading calendar...</p>
              </div>
            ) : (
              <div className="overflow-auto">
                {/* Calendar Header */}
                <div className={`grid ${view === 'day' ? 'grid-cols-2' : 'grid-cols-8'} border-b-2 border-gray-300 bg-gray-100`}>
                  <div className="p-3 text-center border-r border-gray-300">
                    <span className="text-gray-800 font-bold text-sm">Time</span>
                  </div>
                  {view === 'day' ? (
                    <div className="p-3 text-center">
                      <span className="text-gray-800 font-bold text-sm">
                        {formatDate(currentDate)}
                      </span>
                    </div>
                  ) : (
                    getDaysInWeek().map((day, index) => (
                      <div key={index} className="p-3 text-center border-l border-gray-300">
                        <div className="text-gray-800 font-bold text-xs">
                          {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-gray-600 text-xs font-medium">
                          {day.getDate()}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Calendar Body */}
                <div className="relative">
                  {view === 'day' ? (
                    // Day View - Use same logic as Week view but for single day
                    <div className="grid grid-cols-2 min-h-[800px]">
                      {/* Time column */}
                      <div className="border-r border-gray-300">
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-16 p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-center">
                            <span className="text-gray-700 text-sm font-mono font-medium">{timeSlot}</span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Single day column - using exact same logic as Week view */}
                      <div className="border-l border-gray-300 relative min-h-[800px]">
                        {/* Background time slots */}
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-16 border-b border-gray-200 bg-gray-50"></div>
                        ))}
                        
                        {/* Booking blocks - using exact same logic as Week view */}
                        {getDayBookings(currentDate).map(booking => (
                          <div
                            key={booking.id}
                            style={getBookingStyle(booking)}
                            className="bg-blue-600 text-white rounded-md shadow-lg border border-blue-700 flex flex-col justify-center px-3 relative group"
                          >
                            <div className="font-bold text-sm text-center truncate">{booking.roomName}</div>
                            <div className="text-xs text-center opacity-90 flex items-center justify-center gap-1">
                              <User className="h-3 w-3" />
                              <span className="truncate">{booking.professionalName}</span>
                            </div>
                            <div className="text-xs text-center opacity-90 flex items-center justify-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{booking.startTime} ({booking.durationHours}h)</span>
                            </div>
                            
                            {/* Edit/Cancel buttons - show on hover */}
                            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex space-x-1">
                                <button
                                  onClick={() => handleEditBooking(booking)}
                                  className="bg-yellow-500 hover:bg-yellow-600 text-white rounded px-2 py-1 text-xs"
                                  title={language === 'fr' ? 'Modifier' : 'Edit'}
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => handleCancelBooking(booking)}
                                  className="bg-red-500 hover:bg-red-600 text-white rounded px-2 py-1 text-xs"
                                  title={language === 'fr' ? 'Annuler' : 'Cancel'}
                                >
                                  ❌
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Week View - Simplified and readable
                    <div className="grid grid-cols-8 min-h-[800px]">
                      {/* Time column */}
                      <div className="border-r border-gray-300">
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-16 p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-center">
                            <span className="text-gray-700 text-xs font-mono font-medium">{timeSlot}</span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Day columns */}
                      {getDaysInWeek().map((day, dayIndex) => (
                        <div key={dayIndex} className="border-l border-gray-300 relative min-h-[800px]">
                          {/* Background time slots */}
                          {getTimeSlots().map(timeSlot => (
                            <div key={timeSlot} className="h-16 border-b border-gray-200 bg-gray-50"></div>
                          ))}
                          
                          {/* Continuous booking blocks for this day */}
                          {getDayBookings(day).map(booking => (
                            <div
                              key={booking.id}
                              style={getBookingStyle(booking)}
                              className="bg-blue-600 text-white rounded-sm shadow-md border border-blue-700 flex flex-col justify-center px-2 relative group"
                            >
                              <div className="font-bold text-xs text-center truncate">{booking.roomName}</div>
                              <div className="text-xs text-center opacity-90 truncate">{booking.professionalCode}</div>
                              <div className="text-xs text-center opacity-90">{booking.durationHours}h</div>
                              
                              {/* Edit/Cancel buttons - show on hover */}
                              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="flex space-x-1">
                                  <button
                                    onClick={() => handleEditBooking(booking)}
                                    className="bg-yellow-500 hover:bg-yellow-600 text-white rounded px-1 py-0.5 text-xs"
                                    title={language === 'fr' ? 'Modifier' : 'Edit'}
                                  >
                                    ✏️
                                  </button>
                                  <button
                                    onClick={() => handleCancelBooking(booking)}
                                    className="bg-red-500 hover:bg-red-600 text-white rounded px-1 py-0.5 text-xs"
                                    title={language === 'fr' ? 'Annuler' : 'Cancel'}
                                  >
                                    ❌
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compact Stats Bar */}
        <div className="mt-6 flex justify-center">
          <div className="flex items-center space-x-6 bg-white/95 rounded-lg px-6 py-3 shadow-md border border-gray-200">
            <div className="flex items-center space-x-2">
              <CalendarDays className="h-5 w-5 text-emerald-600" />
              <span className="text-gray-800 font-medium text-sm">{bookings.length} Bookings</span>
            </div>
            <div className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <span className="text-gray-800 font-medium text-sm">
                {selectedRooms.length > 0 ? `${selectedRooms.length} Filtered` : `${rooms.length} Rooms`}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-purple-600" />
              <span className="text-gray-800 font-medium text-sm capitalize">{view} View</span>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Booking Modal */}
      {showEditModal && editingBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`max-w-md mx-4 rounded-lg shadow-xl border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-200'
          }`}>
            <div className="p-6">
              <h3 className={`text-lg font-semibold mb-4 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {language === 'fr' ? 'Reprogrammer la Réservation' : 'Reschedule Booking'}
              </h3>
              
              {/* Current booking info */}
              <div className={`rounded-lg p-4 mb-4 border ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <p className={`text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {language === 'fr' ? 'Réservation actuelle :' : 'Current booking:'}
                </p>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Salle' : 'Room'}:
                    </span>
                    <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>
                      {editingBooking.roomName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Date' : 'Date'}:
                    </span>
                    <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>
                      {new Date(editingBooking.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {language === 'fr' ? 'Heure' : 'Time'}:
                    </span>
                    <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>
                      {editingBooking.startTime} ({editingBooking.durationHours}h)
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Edit form */}
              <div className="space-y-4">
                <div>
                  <label className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-700'
                  }`}>
                    {language === 'fr' ? 'Nouvelle Date' : 'New Date'}
                  </label>
                  <input
                    type="date"
                    value={editForm.newDate}
                    onChange={(e) => setEditForm(prev => ({ ...prev, newDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full mt-1 rounded border p-2 ${
                      theme === 'dark' 
                        ? 'bg-gray-700 text-white border-gray-600' 
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                  />
                </div>
                
                <div>
                  <label className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-700'
                  }`}>
                    {language === 'fr' ? 'Nouvelle Heure' : 'New Time'}
                  </label>
                  <input
                    type="time"
                    value={editForm.newStartTime}
                    onChange={(e) => setEditForm(prev => ({ ...prev, newStartTime: e.target.value }))}
                    className={`w-full mt-1 rounded border p-2 ${
                      theme === 'dark' 
                        ? 'bg-gray-700 text-white border-gray-600' 
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                  />
                </div>
                
                <div>
                  <label className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-700'
                  }`}>
                    {language === 'fr' ? 'Durée' : 'Duration'}
                  </label>
                  <select
                    value={editForm.newDurationHours}
                    onChange={(e) => setEditForm(prev => ({ ...prev, newDurationHours: parseFloat(e.target.value) }))}
                    className={`w-full mt-1 rounded border p-2 ${
                      theme === 'dark' 
                        ? 'bg-gray-700 text-white border-gray-600' 
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                  >
                    <option value="0.5">30 min</option>
                    <option value="1">1h</option>
                    <option value="1.5">1h30</option>
                    <option value="2">2h</option>
                    <option value="2.5">2h30</option>
                    <option value="3">3h</option>
                    <option value="4">4h</option>
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className={`flex-1 transition-colors ${
                    theme === 'dark' 
                      ? 'border-gray-600 text-white hover:bg-gray-700' 
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {language === 'fr' ? 'Annuler' : 'Cancel'}
                </Button>
                <Button
                  onClick={confirmEdit}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {language === 'fr' ? 'Sauvegarder' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}