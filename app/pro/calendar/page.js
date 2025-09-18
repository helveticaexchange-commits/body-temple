'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CalendarDays, ArrowLeft, Crown, Filter, ChevronLeft, ChevronRight, Download, Calendar, Clock, User, Building2, Eye } from 'lucide-react'

export default function ProCalendar() {
  const router = useRouter()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedRooms, setSelectedRooms] = useState([])
  const [view, setView] = useState('week') // 'day' or 'week'
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (professional) {
      fetchRooms()
      fetchBookings()
    }
  }, [professional, currentDate, view, selectedRooms])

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
      console.error('Failed to fetch rooms:', error)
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
        console.error('Failed to fetch bookings')
        setBookings([])
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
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

  // Helper function to get unique bookings for day view
  const getUniqueDayBookings = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
  }

  // Helper function to calculate booking position and height for continuous blocks
  const getBookingStyle = (booking) => {
    const [startHour, startMinute] = booking.startTime.split(':').map(Number)
    const totalStartMinutes = startHour * 60 + startMinute
    const durationMinutes = booking.durationHours * 60
    
    // Calculate position from 8:00 AM (480 minutes from midnight)
    const baseMinutes = 8 * 60 // 8:00 AM
    const topOffset = ((totalStartMinutes - baseMinutes) / 30) * 60 // 60px per 30-min slot
    const height = (durationMinutes / 30) * 60 // Height based on duration
    
    return {
      position: 'absolute',
      top: `${topOffset}px`,
      left: '4px',
      right: '4px',
      height: `${height - 2}px`, // -2px for gap between bookings
      zIndex: 10
    }
  }

  // Week view helper - simplified for continuous blocks
  const getWeekBookings = (day) => {
    const dateStr = day.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
  }

  // Helper function to get unique bookings for day view
  const getUniqueDayBookings = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
  }

  // Helper function to calculate booking position and height for continuous blocks
  const getBookingStyle = (booking) => {
    const [startHour, startMinute] = booking.startTime.split(':').map(Number)
    const totalStartMinutes = startHour * 60 + startMinute
    const durationMinutes = booking.durationHours * 60
    
    // Calculate position from 8:00 AM (480 minutes from midnight)
    const baseMinutes = 8 * 60 // 8:00 AM
    const topOffset = ((totalStartMinutes - baseMinutes) / 30) * 64 // 64px per 30-min slot
    const height = (durationMinutes / 30) * 64 // Height based on duration
    
    return {
      position: 'absolute',
      top: `${topOffset}px`,
      left: '4px',
      right: '4px',
      height: `${height - 2}px`, // -2px for gap between bookings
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
      console.error('Export failed:', error)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className="text-xl font-bold text-white">Professional Calendar</h1>
                  <p className="text-emerald-300 text-sm">
                    {view === 'day' ? formatDate(currentDate) : formatWeekRange()}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-medium">
                {professional?.nameFirst} {professional?.nameLast}
              </p>
              <p className="text-emerald-300 text-sm">{professional?.proCode}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Controls - Centered and Compact */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          {/* View Toggle */}
          <div className="flex items-center space-x-1 bg-gray-800 rounded-lg p-1">
            <Button
              onClick={() => setView('day')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'day' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Day
            </Button>
            <Button
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'week' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Week
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => navigateDate('prev')}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-3 py-2 rounded-md transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              onClick={() => setCurrentDate(new Date())}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Today
            </Button>
            
            <Button
              onClick={() => navigateDate('next')}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-3 py-2 rounded-md transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Filters and Export */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {selectedRooms.length > 0 && (
                <span className="ml-2 bg-emerald-600 text-white px-2 py-1 rounded-full text-xs">
                  {selectedRooms.length}
                </span>
              )}
            </Button>
            
            <Button
              onClick={exportToICal}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              iCal
            </Button>
            
            <Button
              onClick={exportToGoogleCalendar}
              className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Google
            </Button>
          </div>
        </div>

        {/* Room Filters */}
        {showFilters && (
          <Card className="mt-4 bg-white/95 border-gray-300 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-800 font-semibold">Filter by Rooms</h3>
                {selectedRooms.length > 0 && (
                  <Button
                    onClick={clearAllFilters}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-md text-sm transition-colors"
                  >
                    Clear All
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
                    // Day View - Single column with continuous blocks
                    <div className="grid grid-cols-2">
                      {/* Time column */}
                      <div className="border-r border-gray-300">
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-16 p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-center">
                            <span className="text-gray-700 text-sm font-mono font-medium">{timeSlot}</span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Booking area */}
                      <div className="relative bg-gray-50">
                        {/* Background time slots */}
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-16 border-b border-gray-200"></div>
                        ))}
                        
                        {/* Continuous booking blocks */}
                        {getUniqueDayBookings(currentDate).map(booking => (
                          <div
                            key={booking.id}
                            style={getBookingStyle(booking)}
                            className="bg-blue-600 text-white rounded-md shadow-lg border border-blue-700 flex flex-col justify-center px-3"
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
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Week View - Simplified and readable
                    <div className="grid grid-cols-8">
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
                        <div key={dayIndex} className="border-l border-gray-300 relative">
                          {/* Background time slots */}
                          {getTimeSlots().map(timeSlot => (
                            <div key={timeSlot} className="h-16 border-b border-gray-200 bg-gray-50"></div>
                          ))}
                          
                          {/* Continuous booking blocks for this day */}
                          {getUniqueDayBookings(day).map(booking => (
                            <div
                              key={booking.id}
                              style={getBookingStyle(booking)}
                              className="bg-blue-600 text-white rounded-sm shadow-md border border-blue-700 flex flex-col justify-center px-2"
                            >
                              <div className="font-bold text-xs text-center truncate">{booking.roomName}</div>
                              <div className="text-xs text-center opacity-90 truncate">{booking.professionalCode}</div>
                              <div className="text-xs text-center opacity-90">{booking.durationHours}h</div>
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
    </div>
  )
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-4 py-2 rounded-md transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className="text-xl font-bold text-white">Professional Calendar</h1>
                  <p className="text-emerald-300 text-sm">
                    {view === 'day' ? formatDate(currentDate) : formatWeekRange()}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-medium">
                {professional?.nameFirst} {professional?.nameLast}
              </p>
              <p className="text-emerald-300 text-sm">{professional?.proCode}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          {/* View Toggle */}
          <div className="flex items-center space-x-2 bg-gray-800 rounded-lg p-1">
            <Button
              onClick={() => setView('day')}
              className={`px-4 py-2 rounded-md transition-colors ${
                view === 'day' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Day
            </Button>
            <Button
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-md transition-colors ${
                view === 'week' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Week
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => navigateDate('prev')}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-3 py-2 rounded-md transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              onClick={() => setCurrentDate(new Date())}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-4 py-2 rounded-md transition-colors"
            >
              Today
            </Button>
            
            <Button
              onClick={() => navigateDate('next')}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-3 py-2 rounded-md transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Filters and Export */}
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-4 py-2 rounded-md transition-colors flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {selectedRooms.length > 0 && (
                <span className="ml-2 bg-emerald-600 text-white px-2 py-1 rounded-full text-xs">
                  {selectedRooms.length}
                </span>
              )}
            </Button>
            
            <Button
              onClick={exportToICal}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-4 py-2 rounded-md transition-colors flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              iCal
            </Button>
            
            <Button
              onClick={exportToGoogleCalendar}
              className="bg-gray-800 hover:bg-gray-700 text-white border-gray-600 border px-4 py-2 rounded-md transition-colors flex items-center"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Google
            </Button>
          </div>
        </div>

        {/* Room Filters */}
        {showFilters && (
          <Card className="mt-4 bg-white/90 border-gray-300 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-800 font-medium">Filter by Rooms</h3>
                {selectedRooms.length > 0 && (
                  <Button
                    onClick={clearAllFilters}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded-md transition-colors"
                  >
                    Clear All
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {rooms.map(room => (
                  <Button
                    key={room.id}
                    onClick={() => handleRoomFilter(room.id)}
                    className={`px-3 py-2 rounded-md transition-colors flex items-center ${
                      selectedRooms.includes(room.id) 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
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

      {/* Calendar Grid */}
      <main className="max-w-5xl mx-auto px-4 pb-8">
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
                <div className={`grid ${view === 'day' ? 'grid-cols-2' : 'grid-cols-8'} border-b border-gray-300 bg-gray-50`}>
                  <div className="p-3 text-center border-r border-gray-300">
                    <span className="text-gray-800 font-semibold">Time</span>
                  </div>
                  {view === 'day' ? (
                    <div className="p-3 text-center">
                      <span className="text-gray-800 font-semibold">
                        {formatDate(currentDate)}
                      </span>
                    </div>
                  ) : (
                    getDaysInWeek().map((day, index) => (
                      <div key={index} className="p-3 text-center border-l border-gray-300">
                        <div className="text-gray-800 font-semibold">
                          {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-gray-600 text-sm">
                          {day.getDate()}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Calendar Body */}
                <div className="relative">
                  {view === 'day' ? (
                    // Day View - Single column with continuous blocks
                    <div>
                      {/* Time slots grid */}
                      <div className="grid grid-cols-2">
                        <div className="border-r border-gray-300">
                          {getTimeSlots().map(timeSlot => (
                            <div key={timeSlot} className="h-[60px] p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-center">
                              <span className="text-gray-700 text-sm font-mono">{timeSlot}</span>
                            </div>
                          ))}
                        </div>
                        
                        {/* Booking area */}
                        <div className="relative bg-gray-50">
                          {/* Background time slots */}
                          {getTimeSlots().map(timeSlot => (
                            <div key={timeSlot} className="h-[60px] border-b border-gray-200"></div>
                          ))}
                          
                          {/* Continuous booking blocks */}
                          {getUniqueDayBookings(currentDate).map(booking => (
                            <div
                              key={booking.id}
                              style={getBookingStyle(booking, 'day')}
                              className="bg-blue-500 text-white rounded-md shadow-md border border-blue-600 flex flex-col justify-center px-3"
                            >
                              <div className="font-semibold text-sm truncate">{booking.roomName}</div>
                              <div className="text-xs opacity-90 flex items-center gap-1">
                                <User className="h-3 w-3" />
                                <span className="truncate">{booking.professionalName}</span>
                              </div>
                              <div className="text-xs opacity-90 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{booking.startTime} - {booking.durationHours}h</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Week View
                    <div className="grid grid-cols-8">
                      {/* Time column */}
                      <div className="border-r border-gray-300">
                        {getTimeSlots().map(timeSlot => (
                          <div key={timeSlot} className="h-[60px] p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-center">
                            <span className="text-gray-700 text-sm font-mono">{timeSlot}</span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Day columns */}
                      {getDaysInWeek().map((day, dayIndex) => (
                        <div key={dayIndex} className="border-l border-gray-300 relative">
                          {/* Background time slots */}
                          {getTimeSlots().map(timeSlot => (
                            <div key={timeSlot} className="h-[60px] border-b border-gray-200 bg-gray-50"></div>
                          ))}
                          
                          {/* Booking blocks for this day */}
                          {getBookingsForTimeSlot(day, getTimeSlots()[0]).length > 0 && 
                            getUniqueDayBookings(day).map(booking => (
                              <div
                                key={booking.id}
                                style={getBookingStyle(booking, 'week')}
                                className="bg-blue-500 text-white rounded-sm shadow-sm border border-blue-600 flex flex-col justify-center px-2"
                              >
                                <div className="font-semibold text-xs truncate">{booking.roomName}</div>
                                <div className="text-xs opacity-90 truncate">{booking.professionalCode}</div>
                                <div className="text-xs opacity-90">{booking.durationHours}h</div>
                              </div>
                            ))
                          }
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compact Stats */}
        <div className="mt-6 flex justify-center">
          <div className="flex items-center space-x-6 bg-white/90 rounded-lg px-6 py-3 shadow-md">
            <div className="flex items-center space-x-2">
              <CalendarDays className="h-5 w-5 text-emerald-600" />
              <span className="text-gray-700 font-medium">{bookings.length} Bookings</span>
            </div>
            <div className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <span className="text-gray-700 font-medium">
                {selectedRooms.length > 0 ? `${selectedRooms.length} Filtered` : `${rooms.length} Rooms`}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-purple-600" />
              <span className="text-gray-700 font-medium capitalize">{view} View</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}