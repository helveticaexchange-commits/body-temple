'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CalendarDays, ArrowLeft, Crown, Filter, ChevronLeft, ChevronRight, Download, Calendar, Clock, User, Building2, Eye } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

  const getBookingsForTimeSlot = (date, timeSlot) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date).toISOString().split('T')[0]
      const startTime = booking.startTime
      const [startHour, startMinute] = startTime.split(':').map(Number)
      const [slotHour, slotMinute] = timeSlot.split(':').map(Number)
      
      const bookingStartMinutes = startHour * 60 + startMinute
      const bookingEndMinutes = bookingStartMinutes + (booking.durationHours * 60)
      const slotMinutes = slotHour * 60 + slotMinute
      
      return bookingDate === dateStr && slotMinutes >= bookingStartMinutes && slotMinutes < bookingEndMinutes
    })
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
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
                  <h1 className="text-lg font-bold text-white">Professional Calendar</h1>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* View Toggle */}
          <div className="flex items-center space-x-2">
            <Button
              variant={view === 'day' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setView('day')}
              className={view === 'day' ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-emerald-500/50 text-white hover:bg-emerald-500/10'}
            >
              Day
            </Button>
            <Button
              variant={view === 'week' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setView('week')}
              className={view === 'week' ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-emerald-500/50 text-white hover:bg-emerald-500/10'}
            >
              Week
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDate('prev')}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              Today
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDate('next')}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Filters and Export */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {selectedRooms.length > 0 && (
                <Badge className="ml-2 bg-emerald-600 text-white">{selectedRooms.length}</Badge>
              )}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={exportToICal}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              <Download className="h-4 w-4 mr-2" />
              iCal
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={exportToGoogleCalendar}
              className="border-emerald-500/50 text-white hover:bg-emerald-500/10"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Google
            </Button>
          </div>
        </div>

        {/* Room Filters */}
        {showFilters && (
          <Card className="mt-4 bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-medium">Filter by Rooms</h3>
                {selectedRooms.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="text-emerald-400 hover:text-emerald-300"
                  >
                    Clear All
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {rooms.map(room => (
                  <Button
                    key={room.id}
                    variant={selectedRooms.includes(room.id) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleRoomFilter(room.id)}
                    className={selectedRooms.includes(room.id) 
                      ? 'bg-emerald-600 hover:bg-emerald-700' 
                      : 'border-emerald-500/50 text-white hover:bg-emerald-500/10'
                    }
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
          <CardContent className="p-0">
            {loadingBookings ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400 mx-auto mb-4"></div>
                <p className="text-white">Loading calendar...</p>
              </div>
            ) : (
              <div className="overflow-auto">
                {/* Calendar Header */}
                <div className="grid grid-cols-8 border-b border-emerald-500/20">
                  <div className="p-3 text-center">
                    <span className="text-white font-medium">Time</span>
                  </div>
                  {view === 'day' ? (
                    <div className="col-span-7 p-3 text-center border-l border-emerald-500/20">
                      <span className="text-white font-medium">
                        {formatDate(currentDate)}
                      </span>
                    </div>
                  ) : (
                    getDaysInWeek().map((day, index) => (
                      <div key={index} className="p-3 text-center border-l border-emerald-500/20">
                        <div className="text-white font-medium">
                          {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-emerald-300 text-sm">
                          {day.getDate()}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Calendar Body */}
                <div className="min-h-[600px]">
                  {getTimeSlots().map(timeSlot => (
                    <div key={timeSlot} className="grid grid-cols-8 border-b border-emerald-500/10 min-h-[60px]">
                      <div className="p-2 text-center border-r border-emerald-500/20 bg-black/20">
                        <span className="text-emerald-300 text-sm font-mono">{timeSlot}</span>
                      </div>
                      {view === 'day' ? (
                        <div className="col-span-7 p-1 border-l border-emerald-500/10 relative">
                          {getBookingsForTimeSlot(currentDate, timeSlot).map(booking => (
                            <div
                              key={booking.id}
                              className="mb-1 p-2 bg-emerald-600/80 rounded border-l-4 border-emerald-400 backdrop-blur-sm"
                            >
                              <div className="text-white text-sm font-medium">{booking.roomName}</div>
                              <div className="text-emerald-100 text-xs flex items-center gap-2">
                                <User className="h-3 w-3" />
                                {booking.professionalName}
                                <Clock className="h-3 w-3 ml-2" />
                                {booking.durationHours}h
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        getDaysInWeek().map((day, dayIndex) => (
                          <div key={dayIndex} className="p-1 border-l border-emerald-500/10 relative min-h-[58px]">
                            {getBookingsForTimeSlot(day, timeSlot).map(booking => (
                              <div
                                key={booking.id}
                                className="mb-1 p-1 bg-emerald-600/80 rounded text-xs border-l-2 border-emerald-400 backdrop-blur-sm"
                              >
                                <div className="text-white font-medium truncate">{booking.roomName}</div>
                                <div className="text-emerald-100 truncate">{booking.professionalCode}</div>
                                <div className="text-emerald-200 text-xs">{booking.durationHours}h</div>
                              </div>
                            ))}
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center">
                <CalendarDays className="h-8 w-8 text-emerald-400" />
                <div className="ml-3">
                  <p className="text-white font-medium">{bookings.length}</p>
                  <p className="text-emerald-300 text-sm">Total Bookings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center">
                <Building2 className="h-8 w-8 text-emerald-400" />
                <div className="ml-3">
                  <p className="text-white font-medium">
                    {selectedRooms.length > 0 ? selectedRooms.length : rooms.length}
                  </p>
                  <p className="text-emerald-300 text-sm">
                    {selectedRooms.length > 0 ? 'Filtered Rooms' : 'Total Rooms'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-emerald-400" />
                <div className="ml-3">
                  <p className="text-white font-medium capitalize">{view} View</p>
                  <p className="text-emerald-300 text-sm">Calendar Mode</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}