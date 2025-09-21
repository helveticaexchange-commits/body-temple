'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  User,
  MapPin,
  Eye,
  Edit,
  Trash2,
  Plus
} from 'lucide-react'

export default function CalendarView({ bookings = [], onDateSelect, onBookingClick, onCreateBooking }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState('month') // 'month' or 'week'
  const [selectedDate, setSelectedDate] = useState(null)
  const [draggedBooking, setDraggedBooking] = useState(null)

  // Get calendar navigation functions
  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(currentDate.getMonth() + direction)
    setCurrentDate(newDate)
  }

  const navigateWeek = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + (direction * 7))
    setCurrentDate(newDate)
  }

  // Get status color for bookings
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-emerald-500 text-white border-emerald-600'
      case 'PENDING': return 'bg-amber-500 text-white border-amber-600'
      case 'COMPLETED': return 'bg-gray-500 text-white border-gray-600'
      case 'CANCELLED': return 'bg-red-500 text-white border-red-600'
      default: return 'bg-blue-500 text-white border-blue-600'
    }
  }

  // Format booking for display
  const formatBookingDisplay = (booking) => {
    const time = booking.displayTime || booking.time || '00:00'
    const client = booking.clientDisplayName || booking.clientName || 'Client'
    const service = booking.serviceName || booking.treatmentId || 'Service'
    const price = booking.displayPrice || `CHF ${(booking.totalPrice || 0).toFixed(2)}`
    
    return {
      time,
      client: client.length > 15 ? client.substring(0, 15) + '...' : client,
      service: service.length > 20 ? service.substring(0, 20) + '...' : service,
      price,
      duration: booking.duration || 60
    }
  }

  // Get bookings for a specific date
  const getBookingsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date || booking.createdAt).toISOString().split('T')[0]
      return bookingDate === dateStr
    }).sort((a, b) => {
      const timeA = a.time || '00:00'
      const timeB = b.time || '00:00'
      return timeA.localeCompare(timeB)
    })
  }

  // Generate calendar days for month view
  const generateMonthDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    
    // Start from Monday of the week containing the first day
    startDate.setDate(startDate.getDate() - ((startDate.getDay() + 6) % 7))
    
    const days = []
    const currentDay = new Date(startDate)
    
    // Generate 42 days (6 weeks)
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay))
      currentDay.setDate(currentDay.getDate() + 1)
    }
    
    return days
  }

  // Generate week days for week view
  const generateWeekDays = () => {
    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(currentDate.getDate() - ((currentDate.getDay() + 6) % 7))
    
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      days.push(day)
    }
    
    return days
  }

  // Handle drag and drop
  const handleDragStart = (e, booking) => {
    setDraggedBooking(booking)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetDate) => {
    e.preventDefault()
    if (draggedBooking && targetDate) {
      // Call parent function to handle the booking move
      onDateSelect && onDateSelect(targetDate, draggedBooking)
      setDraggedBooking(null)
    }
  }

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  if (viewMode === 'month') {
    const days = generateMonthDays()
    const currentMonth = currentDate.getMonth()

    return (
      <div className="space-y-4">
        {/* Calendar Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h3 className="text-xl font-bold">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewMode('week')}
                className={viewMode === 'week' ? 'bg-blue-100' : ''}
              >
                Semaine
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewMode('month')}
                className={viewMode === 'month' ? 'bg-blue-100' : ''}
              >
                Mois
              </Button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => navigateMonth(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentDate(new Date())}
            >
              Aujourd'hui
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateMonth(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 text-sm">
          <span className="font-medium">Légende:</span>
          <Badge className="bg-emerald-500 text-white">Confirmée</Badge>
          <Badge className="bg-amber-500 text-white">En Attente</Badge>
          <Badge className="bg-gray-500 text-white">Terminée</Badge>
          <Badge className="bg-red-500 text-white">Annulée</Badge>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-lg border shadow-sm">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b">
            {dayNames.map(day => (
              <div key={day} className="p-3 text-center font-medium text-gray-700 bg-gray-50">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {days.map((day, index) => {
              const isCurrentMonth = day.getMonth() === currentMonth
              const isToday = day.toDateString() === new Date().toDateString()
              const dayBookings = getBookingsForDate(day)
              
              return (
                <div
                  key={index}
                  className={`min-h-[120px] p-2 border-r border-b cursor-pointer transition-colors hover:bg-gray-50 ${
                    !isCurrentMonth ? 'bg-gray-100 text-gray-400' : ''
                  } ${isToday ? 'bg-blue-50 border-blue-200' : ''}`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, day)}
                  onClick={() => {
                    setSelectedDate(day)
                    onDateSelect && onDateSelect(day)
                  }}
                >
                  {/* Day Number */}
                  <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : ''}`}>
                    {day.getDate()}
                    {isToday && <span className="ml-1 text-xs bg-blue-500 text-white px-1 rounded">Aujourd'hui</span>}
                  </div>

                  {/* Bookings for this day */}
                  <div className="space-y-1">
                    {dayBookings.slice(0, 3).map((booking) => {
                      const formatted = formatBookingDisplay(booking)
                      
                      return (
                        <div
                          key={booking.id}
                          className={`text-xs p-1 rounded cursor-pointer border ${getStatusColor(booking.status)} hover:opacity-80 transition-opacity`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, booking)}
                          onClick={(e) => {
                            e.stopPropagation()
                            onBookingClick && onBookingClick(booking)
                          }}
                          title={`${formatted.client} - ${formatted.service} - ${formatted.time}`}
                        >
                          <div className="font-medium">{formatted.time}</div>
                          <div className="truncate">{formatted.client}</div>
                        </div>
                      )
                    })}
                    
                    {/* Show overflow indicator */}
                    {dayBookings.length > 3 && (
                      <div className="text-xs text-gray-500 bg-gray-100 p-1 rounded text-center">
                        +{dayBookings.length - 3} autres
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // Week View
  if (viewMode === 'week') {
    const weekDays = generateWeekDays()
    const timeSlots = []
    
    // Generate hourly time slots from 8 AM to 8 PM
    for (let hour = 8; hour <= 20; hour++) {
      timeSlots.push(`${hour.toString().padStart(2, '0')}:00`)
    }

    return (
      <div className="space-y-4">
        {/* Week Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h3 className="text-xl font-bold">
              Semaine du {weekDays[0].toLocaleDateString('fr-FR')} au {weekDays[6].toLocaleDateString('fr-FR')}
            </h3>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewMode('week')}
                className={viewMode === 'week' ? 'bg-blue-100' : ''}
              >
                Semaine
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setViewMode('month')}
                className={viewMode === 'month' ? 'bg-blue-100' : ''}
              >
                Mois
              </Button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => navigateWeek(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentDate(new Date())}
            >
              Cette Semaine
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateWeek(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Week Grid */}
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="grid grid-cols-8">
            {/* Time Column Header */}
            <div className="bg-gray-50 border-r border-b p-3 text-center font-medium">
              Heure
            </div>
            
            {/* Day Headers */}
            {weekDays.map((day) => {
              const isToday = day.toDateString() === new Date().toDateString()
              return (
                <div 
                  key={day.toISOString()} 
                  className={`border-r border-b p-3 text-center font-medium ${
                    isToday ? 'bg-blue-100 text-blue-700' : 'bg-gray-50'
                  }`}
                >
                  <div className="text-sm">{dayNames[day.getDay() === 0 ? 6 : day.getDay() - 1]}</div>
                  <div className={`text-lg ${isToday ? 'font-bold' : ''}`}>
                    {day.getDate()}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Time Slots Grid */}
          {timeSlots.map((timeSlot) => (
            <div key={timeSlot} className="grid grid-cols-8 border-b">
              {/* Time Label */}
              <div className="border-r p-2 text-center text-sm text-gray-600 bg-gray-50">
                {timeSlot}
              </div>
              
              {/* Day Columns */}
              {weekDays.map((day) => {
                const dayBookings = getBookingsForDate(day)
                const slotBookings = dayBookings.filter(booking => {
                  const bookingTime = booking.time || '00:00'
                  const bookingHour = parseInt(bookingTime.split(':')[0])
                  const slotHour = parseInt(timeSlot.split(':')[0])
                  return bookingHour === slotHour
                })
                
                return (
                  <div
                    key={`${day.toISOString()}-${timeSlot}`}
                    className="border-r min-h-[60px] p-1 relative hover:bg-gray-50 cursor-pointer"
                    onDragOver={handleDragOver}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (draggedBooking) {
                        const newDateTime = new Date(day)
                        newDateTime.setHours(parseInt(timeSlot.split(':')[0]), 0, 0, 0)
                        onDateSelect && onDateSelect(newDateTime, draggedBooking)
                      }
                    }}
                    onClick={() => {
                      const selectedDateTime = new Date(day)
                      selectedDateTime.setHours(parseInt(timeSlot.split(':')[0]), 0, 0, 0)
                      setSelectedDate(selectedDateTime)
                      onCreateBooking && onCreateBooking(selectedDateTime)
                    }}
                  >
                    {slotBookings.map((booking) => {
                      const formatted = formatBookingDisplay(booking)
                      
                      return (
                        <div
                          key={booking.id}
                          className={`text-xs p-1 mb-1 rounded cursor-move border ${getStatusColor(booking.status)} hover:opacity-80`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, booking)}
                          onClick={(e) => {
                            e.stopPropagation()
                            onBookingClick && onBookingClick(booking)
                          }}
                          title={`${formatted.client} - ${formatted.service}\n${formatted.time} - ${formatted.duration}min\n${formatted.price}`}
                        >
                          <div className="font-medium truncate">{formatted.client}</div>
                          <div className="truncate opacity-90">{formatted.service}</div>
                          <div className="text-xs opacity-75">{formatted.duration}min</div>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* Weekly Stats */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                {bookings.filter(b => {
                  const bookingDate = new Date(b.date || b.createdAt)
                  return weekDays.some(day => 
                    day.toDateString() === bookingDate.toDateString()
                  )
                }).length}
              </div>
              <p className="text-sm text-gray-600">Réservations cette semaine</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold" style={{ color: '#D4AF37' }}>
                {bookings.filter(b => {
                  const bookingDate = new Date(b.date || b.createdAt)
                  return weekDays.some(day => 
                    day.toDateString() === bookingDate.toDateString()
                  ) && b.status === 'confirmed'
                }).length}
              </div>
              <p className="text-sm text-gray-600">Confirmées</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-amber-600">
                {bookings.filter(b => {
                  const bookingDate = new Date(b.date || b.createdAt)
                  return weekDays.some(day => 
                    day.toDateString() === bookingDate.toDateString()
                  ) && b.status === 'pending'
                }).length}
              </div>
              <p className="text-sm text-gray-600">En Attente</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-gray-600">
                CHF {bookings.filter(b => {
                  const bookingDate = new Date(b.date || b.createdAt)
                  return weekDays.some(day => 
                    day.toDateString() === bookingDate.toDateString()
                  ) && (b.status === 'confirmed' || b.status === 'completed')
                }).reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0).toFixed(2)}
              </div>
              <p className="text-sm text-gray-600">Revenus semaine</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return null
}

export default CalendarView