'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  Eye
} from 'lucide-react'

export default function CalendarViewSimple({ bookings = [], onDateSelect, onBookingClick }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState('month')

  // Handle drag and drop functions
  const handleDragStart = (e, booking) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(booking))
    e.dataTransfer.effectAllowed = 'move'
    console.log('🎯 DRAG STARTED:', booking.id)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = async (e, targetDate) => {
    e.preventDefault()
    try {
      const bookingData = JSON.parse(e.dataTransfer.getData('text/plain'))
      console.log('📅 DROP DETECTED:', bookingData.id, 'to', targetDate.toLocaleDateString('fr-FR'))
      
      // Call API to move booking
      const response = await fetch('/api/admin/bookings/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: bookingData.id,
          newDate: targetDate.toISOString().split('T')[0],
          newTime: bookingData.time, // Keep same time initially
          forceMove: false
        })
      })
      
      if (response.ok) {
        const result = await response.json()
        console.log('✅ BOOKING MOVED:', result)
        alert(`✅ Réservation déplacée avec succès !\n\n${bookingData.clientDisplayName}\nDe: ${new Date(bookingData.date).toLocaleDateString('fr-FR')}\nVers: ${targetDate.toLocaleDateString('fr-FR')}`)
        
        // Trigger refresh of bookings
        onDateSelect && onDateSelect(targetDate, bookingData)
      } else {
        const errorData = await response.json()
        if (errorData.canForce && errorData.conflict) {
          const confirmMove = confirm(`⚠️ Conflit détecté !\n\n${errorData.conflict.message}\n\nVoulez-vous forcer le déplacement ?`)
          if (confirmMove) {
            // Force move
            const forceResponse = await fetch('/api/admin/bookings/move', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingId: bookingData.id,
                newDate: targetDate.toISOString().split('T')[0],
                newTime: bookingData.time,
                forceMove: true
              })
            })
            
            if (forceResponse.ok) {
              alert('✅ Réservation déplacée (forcée)')
              onDateSelect && onDateSelect(targetDate, bookingData)
            }
          }
        } else {
          alert(`❌ Impossible de déplacer :\n${errorData.error || 'Erreur inconnue'}`)
        }
      }
    } catch (error) {
      console.error('❌ DROP ERROR:', error)
      alert('Erreur lors du déplacement')
    }
  }
  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(currentDate.getMonth() + direction)
    setCurrentDate(newDate)
  }

  // Get status color
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-emerald-500 text-white'
      case 'PENDING': return 'bg-amber-500 text-white'
      case 'COMPLETED': return 'bg-gray-500 text-white'
      case 'CANCELLED': return 'bg-red-500 text-white'
      default: return 'bg-blue-500 text-white'
    }
  }

  // Get bookings for a date
  const getBookingsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.date || booking.createdAt).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
  }

  // Generate calendar days
  const generateMonthDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    const firstDay = new Date(year, month, 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - ((startDate.getDay() + 6) % 7))
    
    const days = []
    const currentDay = new Date(startDate)
    
    for (let i = 0; i < 35; i++) {
      days.push(new Date(currentDay))
      currentDay.setDate(currentDay.getDate() + 1)
    }
    
    return days
  }

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
  const days = generateMonthDays()
  const currentMonth = currentDate.getMonth()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => navigateMonth(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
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
                className={`min-h-[100px] p-2 border-r border-b cursor-pointer hover:bg-gray-50 ${
                  !isCurrentMonth ? 'bg-gray-100 text-gray-400' : ''
                } ${isToday ? 'bg-blue-50 border-blue-200' : ''}`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, day)}
                onClick={() => onDateSelect && onDateSelect(day)}
              >
                <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : ''}`}>
                  {day.getDate()}
                  {isToday && <span className="ml-1 text-xs bg-blue-500 text-white px-1 rounded">Auj.</span>}
                </div>

                <div className="space-y-1">
                  {dayBookings.slice(0, 2).map((booking) => (
                    <div
                      key={booking.id}
                      className={`text-xs p-1 rounded cursor-move ${getStatusColor(booking.status)} hover:opacity-80 transition-opacity border-l-4`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, booking)}
                      onClick={(e) => {
                        e.stopPropagation()
                        onBookingClick && onBookingClick(booking)
                      }}
                      title={`${booking.clientDisplayName} - ${booking.time} - Drag pour déplacer`}
                    >
                      <div className="font-medium">{booking.time || '00:00'}</div>
                      <div className="truncate">{booking.clientDisplayName || 'Client'}</div>
                    </div>
                  ))}
                  
                  {dayBookings.length > 2 && (
                    <div className="text-xs text-gray-500 bg-gray-100 p-1 rounded text-center">
                      +{dayBookings.length - 2}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
              {bookings.length}
            </div>
            <p className="text-sm text-gray-600">Total Réservations</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">
              {bookings.filter(b => b.status === 'confirmed').length}
            </div>
            <p className="text-sm text-gray-600">Confirmées</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-amber-600">
              {bookings.filter(b => b.status === 'pending').length}
            </div>
            <p className="text-sm text-gray-600">En Attente</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold" style={{ color: '#D4AF37' }}>
              CHF {bookings
                .filter(b => b.status === 'confirmed' || b.status === 'completed')
                .reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0)
                .toFixed(2)}
            </div>
            <p className="text-sm text-gray-600">Revenus</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}