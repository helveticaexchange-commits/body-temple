'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Clock,
  User,
  Building,
  Eye,
  Edit,
  Users,
  MoreHorizontal
} from 'lucide-react'

export default function UnifiedCalendarView({ 
  bookings = [], 
  rooms = [],
  therapists = [],
  onBookingClick, 
  onBookingMove,
  onDateSelect 
}) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState('month') // 'day', 'week', 'month'
  const [groupBy, setGroupBy] = useState('none') // 'none', 'room', 'therapist'
  const [draggedBooking, setDraggedBooking] = useState(null)
  
  // Use passed rooms and therapists, fallback to defaults if none
  const roomOptions = rooms.length > 0 ? rooms : [
    { id: 'room-1', name: 'Salle Émeraude' },
    { id: 'room-2', name: 'Salle Diamant' },
    { id: 'room-3', name: 'Salle Rubis' }
  ]
  
  const therapistOptions = therapists.length > 0 ? therapists : [
    { id: 'therapist-sarah', name: 'Sarah Martin' },
    { id: 'therapist-emma', name: 'Emma Dubois' },
    { id: 'therapist-aria', name: 'Aria Chen' }
  ]
  
  console.log('📅 CALENDAR PROPS:', {
    bookings: bookings.length,
    rooms: roomOptions.length,
    therapists: therapistOptions.length,
    groupBy
  })

  // Navigation functions
  const navigate = (direction) => {
    const newDate = new Date(currentDate)
    
    switch (viewMode) {
      case 'day':
        newDate.setDate(currentDate.getDate() + direction)
        break
      case 'week':
        newDate.setDate(currentDate.getDate() + (direction * 7))
        break
      case 'month':
        newDate.setMonth(currentDate.getMonth() + direction)
        break
    }
    
    setCurrentDate(newDate)
  }

  // Status colors synchronized with table
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-emerald-500 text-white border-emerald-600'
      case 'PENDING': return 'bg-amber-500 text-white border-amber-600'
      case 'COMPLETED': return 'bg-gray-500 text-white border-gray-600'
      case 'CANCELLED': return 'bg-red-500 text-white border-red-600'
      default: return 'bg-blue-500 text-white border-blue-600'
    }
  }

  // Get bookings for a specific date with grouping applied
  const getBookingsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    let dayBookings = bookings.filter(booking => {
      const bookingDate = new Date(booking.date || booking.createdAt).toISOString().split('T')[0]
      return bookingDate === dateStr
    }).sort((a, b) => {
      const timeA = a.time || '00:00'
      const timeB = b.time || '00:00'
      return timeA.localeCompare(timeB)
    })
    
    console.log(`📅 ${date.toLocaleDateString('fr-FR')}:`, dayBookings.length, 'bookings found')
    
    // Apply grouping if selected
    if (groupBy === 'room') {
      console.log('🏠 APPLYING ROOM GROUPING')
      const grouped = getGroupedBookings(dayBookings)
      // For calendar display, we'll show all bookings but with room indicators
      dayBookings = dayBookings.map(booking => ({
        ...booking,
        roomGroup: booking.roomId || 'no-room',
        groupLabel: roomOptions.find(r => r.id === booking.roomId)?.name || 'Sans salle'
      }))
    } else if (groupBy === 'therapist') {
      console.log('👨‍⚕️ APPLYING THERAPIST GROUPING')
      const grouped = getGroupedBookings(dayBookings)
      dayBookings = dayBookings.map(booking => ({
        ...booking,
        therapistGroup: booking.therapistId || 'no-therapist',
        groupLabel: therapistOptions.find(t => t.id === booking.therapistId)?.name || 'Sans préférence'
      }))
    }
    
    return dayBookings
  }

  // Group bookings by selected criteria - FIXED LOGIC (Don't lose bookings!)
  const getGroupedBookings = (dayBookings) => {
    console.log('👥 GROUPING BOOKINGS:', { 
      groupBy, 
      dayBookings: dayBookings.length,
      availableRooms: roomOptions.length,
      availableTherapists: therapistOptions.length
    })
    
    if (groupBy === 'room') {
      const grouped = {}
      
      // Group by actual rooms - MORE FLEXIBLE MATCHING
      roomOptions.forEach(room => {
        grouped[room.id] = dayBookings.filter(b => {
          // Try multiple ways to match room
          return b.roomId === room.id || 
                 b.roomName === room.name ||
                 (b.notes && b.notes.toLowerCase().includes(room.name.toLowerCase()))
        })
        console.log(`🏠 Room ${room.name}:`, grouped[room.id].length, 'bookings')
      })
      
      // All other bookings go to "no-room" (IMPORTANT: don't lose them!)
      const assignedBookings = Object.values(grouped).flat()
      grouped['no-room'] = dayBookings.filter(b => !assignedBookings.includes(b))
      console.log('🏠 Sans salle assignée:', grouped['no-room'].length, 'bookings')
      
      return grouped
    }
    
    if (groupBy === 'therapist') {
      const grouped = {}
      
      // Group by actual therapists - MORE FLEXIBLE MATCHING  
      therapistOptions.forEach(therapist => {
        grouped[therapist.id] = dayBookings.filter(b => {
          // Try multiple ways to match therapist
          return b.therapistId === therapist.id ||
                 (b.therapistName && b.therapistName.toLowerCase().includes(therapist.name.toLowerCase())) ||
                 (b.therapistName && therapist.name.toLowerCase().includes(b.therapistName.toLowerCase()))
        })
        console.log(`👨‍⚕️ ${therapist.name}:`, grouped[therapist.id].length, 'bookings')
      })
      
      // All other bookings go to "no-therapist" (IMPORTANT: don't lose them!)
      const assignedBookings = Object.values(grouped).flat()
      grouped['no-therapist'] = dayBookings.filter(b => !assignedBookings.includes(b))
      console.log('👨‍⚕️ Sans thérapeute assigné:', grouped['no-therapist'].length, 'bookings')
      
      return grouped
    }
    
    console.log('📊 No grouping - showing all:', dayBookings.length, 'bookings')
    return { all: dayBookings }
  }

  // Drag and drop handlers
  const handleDragStart = (e, booking) => {
    setDraggedBooking(booking)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', JSON.stringify(booking))
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = async (e, targetDate, targetTime) => {
    e.preventDefault()
    
    if (draggedBooking) {
      console.log('📅 DRAG & DROP:', draggedBooking.id, 'to', targetDate, targetTime)
      
      // Validation: Check for collision
      const targetDateTime = new Date(targetDate)
      if (targetTime) {
        const [hours, minutes] = targetTime.split(':')
        targetDateTime.setHours(parseInt(hours), parseInt(minutes))
      }
      
      const duration = draggedBooking.duration || 60
      const endDateTime = new Date(targetDateTime.getTime() + duration * 60000)
      
      // Check for conflicts
      const conflicts = bookings.filter(b => {
        if (b.id === draggedBooking.id) return false // Exclude self
        
        const bDate = new Date(b.date)
        if (b.time) {
          const [h, m] = b.time.split(':')
          bDate.setHours(parseInt(h), parseInt(m))
        }
        const bEnd = new Date(bDate.getTime() + (b.duration || 60) * 60000)
        
        // Check overlap
        return (targetDateTime < bEnd && endDateTime > bDate)
      })
      
      if (conflicts.length > 0) {
        alert(`⚠️ Conflit détecté !\n\nRéservation en conflit: ${conflicts[0].clientName}\nHeure: ${conflicts[0].time}\n\nVeuillez choisir un autre créneau.`)
        setDraggedBooking(null)
        return
      }
      
      // Move booking
      onBookingMove && onBookingMove(draggedBooking, targetDate, targetTime)
      setDraggedBooking(null)
    }
  }

  // Generate calendar days/times based on view mode
  const generateCalendarData = () => {
    switch (viewMode) {
      case 'day':
        return generateDayView()
      case 'week':
        return generateWeekView()
      case 'month':
        return generateMonthView()
      default:
        return generateMonthView()
    }
  }

  const generateDayView = () => {
    const timeSlots = []
    for (let hour = 8; hour <= 20; hour++) {
      timeSlots.push(`${hour.toString().padStart(2, '0')}:00`)
      timeSlots.push(`${hour.toString().padStart(2, '0')}:30`)
    }
    
    const dayBookings = getBookingsForDate(currentDate)
    const grouped = getGroupedBookings(dayBookings)
    
    return { timeSlots, grouped, dates: [currentDate] }
  }

  const generateWeekView = () => {
    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(currentDate.getDate() - ((currentDate.getDay() + 6) % 7))
    
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      days.push(day)
    }
    
    const timeSlots = []
    for (let hour = 8; hour <= 20; hour++) {
      timeSlots.push(`${hour.toString().padStart(2, '0')}:00`)
    }
    
    return { timeSlots, dates: days }
  }

  const generateMonthView = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    const firstDay = new Date(year, month, 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - ((startDate.getDay() + 6) % 7))
    
    const days = []
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate)
      day.setDate(startDate.getDate() + i)
      days.push(day)
    }
    
    return { dates: days }
  }

  const calendarData = generateCalendarData()
  
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  return (
    <div className="space-y-6">
      {/* Calendar Controls */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h3 className="text-xl font-bold">
            {viewMode === 'day' && currentDate.toLocaleDateString('fr-FR')}
            {viewMode === 'week' && `Semaine du ${calendarData.dates[0]?.toLocaleDateString('fr-FR')}`}
            {viewMode === 'month' && `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`}
          </h3>
          
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {['day', 'week', 'month'].map(mode => (
              <Button
                key={mode}
                variant={viewMode === mode ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode(mode)}
                className={viewMode === mode ? 'bg-white shadow-sm' : ''}
              >
                {mode === 'day' ? 'Jour' : mode === 'week' ? 'Semaine' : 'Mois'}
              </Button>
            ))}
          </div>
          
          {/* Group By Toggle - FIXED OPTIONS */}
          <Select value={groupBy} onValueChange={(value) => {
            console.log('👥 GROUPING CHANGED TO:', value)
            setGroupBy(value)
          }}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Pas de groupement</SelectItem>
              <SelectItem value="room">📍 Par Salle ({roomOptions.length} salles)</SelectItem>
              <SelectItem value="therapist">👨‍⚕️ Par Thérapeute ({therapistOptions.length} thérapeutes)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Navigation */}
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setCurrentDate(new Date())}
          >
            Aujourd'hui
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Legend - Synchronized with table */}
      <div className="flex items-center space-x-4 text-sm">
        <span className="font-medium">Légende (synchronisée) :</span>
        <Badge className="bg-emerald-500 text-white">Confirmée</Badge>
        <Badge className="bg-amber-500 text-white">En Attente</Badge>
        <Badge className="bg-gray-500 text-white">Terminée</Badge>
        <Badge className="bg-red-500 text-white">Annulée</Badge>
      </div>

      {/* Calendar Grid - Month View - WITH GROUPING DISPLAY */}
      {viewMode === 'month' && (
        <div className="space-y-4">
          {/* Grouping Header */}
          {groupBy !== 'none' && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">
                {groupBy === 'room' ? '🏠 Affichage par Salle' : '👨‍⚕️ Affichage par Thérapeute'}
              </h4>
              <p className="text-sm text-blue-700">
                {groupBy === 'room' 
                  ? `Les réservations sont organisées par salle. ${roomOptions.length} salles disponibles.`
                  : `Les réservations sont organisées par thérapeute. ${therapistOptions.length} thérapeutes disponibles.`
                }
              </p>
            </div>
          )}
          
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
              {calendarData.dates.map((day, index) => {
                const isCurrentMonth = day.getMonth() === currentDate.getMonth()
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
                    onClick={() => onDateSelect && onDateSelect(day)}
                  >
                    <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : ''}`}>
                      {day.getDate()}
                      {isToday && <span className="ml-1 text-xs bg-blue-500 text-white px-1 rounded">Auj.</span>}
                    </div>

                    <div className="space-y-1">
                      {groupBy === 'none' ? (
                        // Standard display - no grouping
                        dayBookings.slice(0, 3).map((booking) => (
                          <div
                            key={booking.id}
                            className={`text-xs p-1 rounded cursor-move border ${getStatusColor(booking.status)} hover:opacity-80 transition-opacity`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, booking)}
                            onClick={(e) => {
                              e.stopPropagation()
                              onBookingClick && onBookingClick(booking)
                            }}
                            title={`${booking.clientDisplayName} - ${booking.serviceName} - ${booking.time}`}
                          >
                            <div className="font-medium">{booking.time || '00:00'}</div>
                            <div className="truncate">{booking.clientDisplayName || 'Client'}</div>
                          </div>
                        ))
                      ) : (
                        // Grouped display
                        (() => {
                          const grouped = getGroupedBookings(dayBookings)
                          const groupKeys = Object.keys(grouped)
                          
                          return groupKeys.slice(0, 2).map(groupKey => {
                            const groupBookings = grouped[groupKey]
                            if (groupBookings.length === 0) return null
                            
                            const groupName = groupBy === 'room' 
                              ? (roomOptions.find(r => r.id === groupKey)?.name || 'Sans salle')
                              : (therapistOptions.find(t => t.id === groupKey)?.name || 'Sans préférence')
                            
                            return (
                              <div key={groupKey} className="space-y-1">
                                <div className="text-xs font-medium text-gray-600 bg-gray-100 px-1 rounded">
                                  {groupBy === 'room' ? '🏠' : '👨‍⚕️'} {groupName} ({groupBookings.length})
                                </div>
                                {groupBookings.slice(0, 2).map((booking) => (
                                  <div
                                    key={booking.id}
                                    className={`text-xs p-1 rounded cursor-move border ${getStatusColor(booking.status)} hover:opacity-80`}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, booking)}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      onBookingClick && onBookingClick(booking)
                                    }}
                                    title={`${booking.clientDisplayName} - ${booking.serviceName} - ${booking.time} - ${groupName}`}
                                  >
                                    <div className="font-medium">{booking.time}</div>
                                    <div className="truncate">{booking.clientDisplayName}</div>
                                  </div>
                                ))}
                              </div>
                            )
                          }).filter(Boolean)
                        })()
                      )}
                      
                      {dayBookings.length > (groupBy === 'none' ? 3 : 4) && (
                        <div className="text-xs text-gray-500 bg-gray-100 p-1 rounded text-center">
                          +{dayBookings.length - (groupBy === 'none' ? 3 : 4)}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="grid grid-cols-8">
            {/* Time Column */}
            <div className="bg-gray-50 border-r">
              <div className="p-3 text-center font-medium border-b">Heure</div>
              {calendarData.timeSlots.map(time => (
                <div key={time} className="p-2 text-center text-sm text-gray-600 border-b h-16">
                  {time}
                </div>
              ))}
            </div>
            
            {/* Day Columns */}
            {calendarData.dates.map((day) => {
              const isToday = day.toDateString() === new Date().toDateString()
              const dayBookings = getBookingsForDate(day)
              
              return (
                <div key={day.toISOString()} className="border-r">
                  <div className={`p-3 text-center font-medium border-b ${
                    isToday ? 'bg-blue-100 text-blue-700' : 'bg-gray-50'
                  }`}>
                    <div className="text-sm">{dayNames[day.getDay() === 0 ? 6 : day.getDay() - 1]}</div>
                    <div className={`text-lg ${isToday ? 'font-bold' : ''}`}>
                      {day.getDate()}
                    </div>
                  </div>
                  
                  {/* Time Slots */}
                  {calendarData.timeSlots.map(timeSlot => {
                    const slotBookings = dayBookings.filter(booking => {
                      const bookingTime = booking.time || '00:00'
                      return bookingTime.substring(0, 5) === timeSlot
                    })
                    
                    return (
                      <div
                        key={`${day.toISOString()}-${timeSlot}`}
                        className="h-16 p-1 border-b hover:bg-gray-50 cursor-pointer relative"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, day, timeSlot)}
                        onClick={() => onDateSelect && onDateSelect(day, timeSlot)}
                      >
                        {slotBookings.map(booking => (
                          <div
                            key={booking.id}
                            className={`text-xs p-1 rounded cursor-move border ${getStatusColor(booking.status)} hover:opacity-80`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, booking)}
                            onClick={(e) => {
                              e.stopPropagation()
                              onBookingClick && onBookingClick(booking)
                            }}
                          >
                            <div className="font-medium truncate">{booking.clientDisplayName}</div>
                            <div className="truncate opacity-90">{booking.serviceName}</div>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-4 border-b bg-gray-50">
            <h4 className="font-semibold">Planning du {currentDate.toLocaleDateString('fr-FR')}</h4>
          </div>
          
          <div className="space-y-2 p-4">
            {calendarData.timeSlots?.map(timeSlot => {
              const dayBookings = getBookingsForDate(currentDate)
              const slotBookings = dayBookings.filter(booking => {
                const bookingTime = booking.time || '00:00'
                return bookingTime.substring(0, 5) === timeSlot
              })
              
              return (
                <div
                  key={timeSlot}
                  className="flex items-center gap-4 p-3 border rounded hover:bg-gray-50"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, currentDate, timeSlot)}
                >
                  <div className="w-20 text-sm font-medium text-gray-600">
                    {timeSlot}
                  </div>
                  
                  <div className="flex-1">
                    {slotBookings.length > 0 ? (
                      slotBookings.map(booking => (
                        <div
                          key={booking.id}
                          className={`inline-block mr-2 p-2 rounded cursor-move border ${getStatusColor(booking.status)}`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, booking)}
                          onClick={() => onBookingClick && onBookingClick(booking)}
                        >
                          <div className="font-medium">{booking.clientDisplayName}</div>
                          <div className="text-xs opacity-90">{booking.serviceName}</div>
                          <div className="text-xs opacity-75">{booking.duration}min</div>
                        </div>
                      ))
                    ) : (
                      <div 
                        className="text-gray-400 text-sm cursor-pointer hover:text-gray-600"
                        onClick={() => onDateSelect && onDateSelect(currentDate, timeSlot)}
                      >
                        Créneau libre - Cliquer pour créer
                      </div>
                    )}
                  </div>
                </div>
              )
            }) || []}
          </div>
        </div>
      )}
    </div>
  )
}