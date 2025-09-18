'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Calendar,
  Plus,
  Search,
  Edit,
  Eye,
  Trash2,
  Clock,
  MapPin,
  User,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  CalendarDays,
  Package
} from 'lucide-react'

export default function ProBookingsModule() {
  const [bookings, setBookings] = useState([])
  const [professionals, setProfessionals] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [editingBooking, setEditingBooking] = useState(null)
  const [viewingBooking, setViewingBooking] = useState(null)
  const [activeTab, setActiveTab] = useState('bookings')
  
  // Room management states
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [roomFormData, setRoomFormData] = useState({
    name: '',
    capacity: 1,
    features: [],
    description: '',
    hourlyRateCHF: 40,
    isActive: true,
    photoUrl: ''
  })

  // Filters
  const [professionalFilter, setProfessionalFilter] = useState('all')
  const [roomFilter, setRoomFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    professionalId: '',
    roomId: '',
    date: '',
    startTime: '',
    endTime: '',
    durationMinutes: 60,
    serviceId: '',
    note: ''
  })

  // Credit validation state
  const [creditValidation, setCreditValidation] = useState({
    show: false,
    professional: null,
    requiredHours: 0,
    availableHours: 0,
    insufficient: false
  })

  useEffect(() => {
    loadBookings()
    loadProfessionals()
    loadRooms()
  }, [])

  const loadBookings = async () => {
    setLoading(true)
    try {
      let url = '/api/admin/probookings?'
      const params = new URLSearchParams()
      
      if (professionalFilter !== 'all') params.append('professionalId', professionalFilter)
      if (roomFilter !== 'all') params.append('roomId', roomFilter)
      if (dateFilter) params.append('date', dateFilter)
      
      const response = await fetch(url + params.toString())
      if (response.ok) {
        const data = await response.json()
        setBookings(data)
      }
    } catch (error) {
      console.error('Error loading bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProfessionals = async () => {
    try {
      const response = await fetch('/api/admin/professionals?status=active')
      if (response.ok) {
        const data = await response.json()
        setProfessionals(data.filter(p => p.status === 'active'))
      }
    } catch (error) {
      console.error('Error loading professionals:', error)
    }
  }

  const loadRooms = async () => {
    try {
      const response = await fetch('/api/admin/rooms')
      if (response.ok) {
        const data = await response.json()
        setRooms(data.filter(r => r.isActive))
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
    }
  }

  const validateCredits = async (professionalId, durationHours) => {
    const professional = professionals.find(p => p.id === professionalId)
    if (!professional) return false

    const availableCredits = professional.ledgerBalanceHours || 0
    
    setCreditValidation({
      show: availableCredits < durationHours,
      professional,
      requiredHours: durationHours,
      availableHours: availableCredits,
      insufficient: availableCredits < durationHours
    })

    return availableCredits >= durationHours
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.professionalId || !formData.roomId || !formData.date || !formData.startTime || !formData.endTime) {
      alert('Veuillez remplir tous les champs obligatoires')
      return
    }

    const durationHours = formData.durationMinutes / 60
    
    // Validate credits first
    const hasEnoughCredits = await validateCredits(formData.professionalId, durationHours)
    
    if (!hasEnoughCredits) {
      return // Credit validation dialog will show
    }

    try {
      const url = editingBooking 
        ? `/api/admin/probookings/${editingBooking.id}`
        : '/api/admin/probookings'
      
      const method = editingBooking ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          serviceId: formData.serviceId || null
        })
      })
      
      if (response.ok) {
        await loadBookings()
        await loadProfessionals() // Refresh credits
        setShowBookingForm(false)
        setEditingBooking(null)
        resetForm()
        alert(editingBooking ? 'Réservation mise à jour avec succès!' : 'Réservation créée avec succès!')
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving booking:', error)
      alert('Erreur lors de la sauvegarde')
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return
    
    try {
      const response = await fetch(`/api/admin/probookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'canceled' })
      })
      
      if (response.ok) {
        await loadBookings()
        await loadProfessionals() // Refresh credits after refund
        alert('Réservation annulée et crédits remboursés')
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.error}`)
      }
    } catch (error) {
      console.error('Error canceling booking:', error)
      alert('Erreur lors de l\'annulation')
    }
  }

  const handleTopUp = () => {
    // Navigate to pro packs assignment
    setCreditValidation({ show: false, professional: null, requiredHours: 0, availableHours: 0, insufficient: false })
    alert('Redirection vers l\'attribution de pack - fonctionnalité à implémenter')
  }

  // Room Management Functions
  const handleRoomSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const url = editingRoom 
        ? `/api/admin/rooms/${editingRoom.id}`
        : '/api/admin/rooms'
      
      const method = editingRoom ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomFormData)
      })
      
      if (response.ok) {
        await loadRooms()
        setShowRoomForm(false)
        setEditingRoom(null)
        resetRoomForm()
        alert(editingRoom ? 'Salle mise à jour avec succès!' : 'Salle créée avec succès!')
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving room:', error)
      alert('Erreur lors de la sauvegarde')
    }
  }

  const editRoom = (room) => {
    setRoomFormData({
      name: room.name || '',
      capacity: room.capacity || 1,
      features: room.features || [],
      description: room.description || '',
      hourlyRateCHF: room.hourlyRateCHF || 40,
      isActive: room.isActive !== false,
      photoUrl: room.photoUrl || ''
    })
    setEditingRoom(room)
    setShowRoomForm(true)
  }

  const toggleRoomStatus = async (room) => {
    try {
      const response = await fetch(`/api/admin/rooms/${room.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...room,
          isActive: !room.isActive
        })
      })
      
      if (response.ok) {
        await loadRooms()
        alert(`Salle ${room.isActive ? 'désactivée' : 'activée'} avec succès`)
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.error}`)
      }
    } catch (error) {
      console.error('Error toggling room status:', error)
      alert('Erreur lors du changement de statut')
    }
  }

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette salle ? Cette action ne peut pas être annulée.')) {
      return
    }
    
    try {
      const response = await fetch(`/api/admin/rooms/${roomId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadRooms()
        alert('Salle supprimée avec succès')
      } else {
        const error = await response.json()
        alert(`Impossible de supprimer: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting room:', error)
      alert('Erreur lors de la suppression')
    }
  }

  const resetRoomForm = () => {
    setRoomFormData({
      name: '',
      capacity: 1,
      features: [],
      description: '',
      hourlyRateCHF: 40,
      isActive: true,
      photoUrl: ''
    })
  }

  const addFeature = (feature) => {
    if (feature.trim() && !roomFormData.features.includes(feature.trim())) {
      setRoomFormData(prev => ({
        ...prev,
        features: [...prev.features, feature.trim()]
      }))
    }
  }

  const removeFeature = (feature) => {
    setRoomFormData(prev => ({
      ...prev,
      features: prev.features.filter(f => f !== feature)
    }))
  }

  const resetForm = () => {
    setFormData({
      professionalId: '',
      roomId: '',
      date: '',
      startTime: '',
      endTime: '',
      durationMinutes: 60,
      serviceId: '',
      note: ''
    })
  }

  const editBooking = (booking) => {
    setFormData({
      professionalId: booking.professionalId,
      roomId: booking.roomId,
      date: booking.date.split('T')[0], // Convert to YYYY-MM-DD
      startTime: booking.startTime,
      endTime: booking.endTime,
      durationMinutes: booking.durationMinutes,
      serviceId: booking.serviceId || '',
      note: booking.note || ''
    })
    setEditingBooking(booking)
    setShowBookingForm(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'booked': 
      case 'confirmed': return 'bg-green-500 text-white'
      case 'pending': return 'bg-yellow-500 text-white'
      case 'canceled': return 'bg-red-500 text-white'
      case 'completed': return 'bg-blue-500 text-white'
      case 'noshow': return 'bg-gray-500 text-white'
      default: return 'bg-gray-400 text-white'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'booked':
      case 'confirmed': return <CheckCircle className="h-3 w-3" />
      case 'pending': return <Clock className="h-3 w-3" />
      case 'canceled': return <XCircle className="h-3 w-3" />
      default: return <AlertTriangle className="h-3 w-3" />
    }
  }

  // Calculate duration when start/end time changes
  const updateDuration = (startTime, endTime) => {
    if (startTime && endTime) {
      const start = new Date(`2000-01-01T${startTime}`)
      const end = new Date(`2000-01-01T${endTime}`)
      const diffMs = end - start
      const diffMinutes = diffMs / (1000 * 60)
      
      if (diffMinutes > 0) {
        setFormData(prev => ({ ...prev, durationMinutes: diffMinutes }))
      }
    }
  }

  // Helper function to generate calendar view data
  const generateCalendarView = () => {
    if (!dateFilter) {
      // If no date filter, show next 7 days
      const days = []
      const today = new Date()
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(today)
        date.setDate(today.getDate() + i)
        const dateStr = date.toISOString().split('T')[0]
        
        const dayBookings = bookings.filter(booking => {
          const bookingDate = new Date(booking.date).toISOString().split('T')[0]
          return bookingDate === dateStr
        })
        
        days.push({
          date: dateStr,
          bookings: dayBookings
        })
      }
      
      return days
    } else {
      // Show specific date
      const dayBookings = bookings.filter(booking => {
        const bookingDate = new Date(booking.date).toISOString().split('T')[0]
        return bookingDate === dateFilter
      })
      
      return [{
        date: dateFilter,
        bookings: dayBookings
      }]
    }
  }

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter
    const matchesProfessional = professionalFilter === 'all' || booking.professionalId === professionalFilter
    const matchesRoom = roomFilter === 'all' || booking.roomId === roomFilter
    const matchesDate = !dateFilter || new Date(booking.date).toISOString().split('T')[0] === dateFilter
    
    return matchesStatus && matchesProfessional && matchesRoom && matchesDate
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bookings & Rooms</h1>
          <p className="text-gray-600">Manage professional room reservations and availability</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={() => {
            resetForm()
            setEditingBooking(null)
            setShowBookingForm(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Booking
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold">{bookings.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-green-600">
                  {bookings.filter(b => b.status === 'booked' || b.status === 'confirmed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today</p>
                <p className="text-2xl font-bold text-blue-600">
                  {bookings.filter(b => {
                    const today = new Date().toISOString().split('T')[0]
                    return b.date?.split('T')[0] === today
                  }).length}
                </p>
              </div>
              <CalendarDays className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Rooms</p>
                <p className="text-2xl font-bold text-purple-600">{rooms.length}</p>
              </div>
              <MapPin className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="bookings">Bookings Table</TabsTrigger>
          <TabsTrigger value="rooms">Room Management</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>
        
        <TabsContent value="rooms" className="space-y-4">
          {/* Room Management Section */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Room Management</h2>
              <p className="text-gray-600">Manage professional therapy rooms and their capacity</p>
            </div>
            <Button 
              className="text-white" 
              style={{ backgroundColor: '#046A38' }}
              onClick={() => setShowRoomForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Room
            </Button>
          </div>

          {/* Rooms Grid */}
          {rooms.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No rooms yet</h3>
                <p className="text-gray-600 mb-6">Create your first therapy room</p>
                <Button 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  onClick={() => setShowRoomForm(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Room
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <Card key={room.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">{room.name}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline">
                            <User className="h-3 w-3 mr-1" />
                            Capacity: {room.capacity || 1}
                          </Badge>
                          {room.isActive ? (
                            <Badge className="bg-green-500 text-white">Active</Badge>
                          ) : (
                            <Badge className="bg-gray-500 text-white">Inactive</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {room.description && (
                      <p className="text-sm text-gray-600 mb-4">{room.description}</p>
                    )}

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Hourly Rate:</span>
                        <span className="font-medium">CHF {room.hourlyRateCHF || 40}</span>
                      </div>
                      
                      {room.features && room.features.length > 0 && (
                        <div>
                          <span className="text-sm text-gray-600">Features:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {room.features.slice(0, 3).map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                            {room.features.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{room.features.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center space-x-2">
                      <div className="flex space-x-2 flex-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => editRoom(room)}
                          className="flex-1"
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleRoomStatus(room)}
                          className="flex-1"
                        >
                          {room.isActive ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteRoom(room.id)}
                        className="text-red-600 hover:text-red-700 px-2"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bookings" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex gap-2">
              <Select value={professionalFilter} onValueChange={setProfessionalFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Professionals" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Professionals</SelectItem>
                  {professionals.map(pro => (
                    <SelectItem key={pro.id} value={pro.id}>
                      {pro.nameFirst} {pro.nameLast}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={roomFilter} onValueChange={setRoomFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Rooms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Rooms</SelectItem>
                  {rooms.map(room => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="booked">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="canceled">Cancelled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-40"
              />
              
              <Button variant="outline" onClick={loadBookings}>
                <Filter className="h-4 w-4 mr-2" />
                Apply
              </Button>
            </div>
          </div>

          {/* Bookings Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Loading bookings...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-6">Create your first professional room booking</p>
                <Button 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  onClick={() => {
                    resetForm()
                    setEditingBooking(null)
                    setShowBookingForm(true)
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Booking
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-3 text-left">Professional</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Room</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Date</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Time</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Duration</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Credits</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Status</th>
                    <th className="border border-gray-200 px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => {
                    const professional = professionals.find(p => p.id === booking.professionalId)
                    const room = rooms.find(r => r.id === booking.roomId)
                    
                    return (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span>{professional ? `${professional.nameFirst} ${professional.nameLast}` : 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{room ? room.name : 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          {new Date(booking.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          {booking.startTime} - {booking.endTime}
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>{booking.durationMinutes}min</span>
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <div className="flex items-center space-x-1">
                            <CreditCard className="h-4 w-4 text-gray-400" />
                            <span>{booking.creditsConsumedHours}h</span>
                          </div>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <Badge className={getStatusColor(booking.status)}>
                            {getStatusIcon(booking.status)}
                            <span className="ml-1 capitalize">{booking.status}</span>
                          </Badge>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <div className="flex justify-between items-center space-x-2">
                            <div className="flex space-x-2 flex-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewingBooking(booking)}
                                className="flex-1"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm" 
                                variant="outline"
                                onClick={() => editBooking(booking)}
                                className="flex-1"
                                disabled={booking.status === 'canceled' || booking.status === 'completed'}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancelBooking(booking.id)}
                              className="text-red-600 hover:text-red-700 px-2"
                              disabled={booking.status === 'canceled' || booking.status === 'completed'}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="calendar" className="space-y-4">
          {/* Calendar View */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Calendar View</h2>
                <p className="text-gray-600">Professional bookings schedule</p>
              </div>
              <div className="flex space-x-2">
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-40"
                />
                <Button variant="outline" onClick={loadBookings}>
                  <CalendarDays className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Calendar Grid */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading calendar...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Time slots grid */}
                {generateCalendarView().map((dayData) => (
                  <Card key={dayData.date} className="overflow-hidden">
                    <CardHeader className="pb-3" style={{ backgroundColor: '#046A38', color: 'white' }}>
                      <CardTitle className="text-lg flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CalendarDays className="h-5 w-5" />
                          <span>{new Date(dayData.date).toLocaleDateString('fr-FR', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}</span>
                        </div>
                        <Badge variant="secondary" className="bg-white/20 text-white">
                          {dayData.bookings.length} booking{dayData.bookings.length !== 1 ? 's' : ''}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {dayData.bookings.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">
                          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                          <p>No bookings for this day</p>
                        </div>
                      ) : (
                        <div className="space-y-0">
                          {dayData.bookings
                            .sort((a, b) => a.startTime.localeCompare(b.startTime))
                            .map((booking, index) => {
                              const professional = professionals.find(p => p.id === booking.professionalId)
                              const room = rooms.find(r => r.id === booking.roomId)
                              
                              return (
                                <div key={booking.id} className={`p-4 border-b ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-gray-100 transition-colors`}>
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                      <div className="flex items-center space-x-2">
                                        <Clock className="h-4 w-4 text-gray-400" />
                                        <span className="font-medium text-gray-900">
                                          {booking.startTime} - {booking.endTime}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <MapPin className="h-4 w-4 text-blue-500" />
                                        <span className="text-blue-600 font-medium">
                                          {room ? room.name : 'Unknown Room'}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <User className="h-4 w-4 text-green-500" />
                                        <span className="text-green-600">
                                          {professional ? `${professional.nameFirst} ${professional.nameLast}` : 'Unknown Professional'}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                      <Badge className={getStatusColor(booking.status)}>
                                        {getStatusIcon(booking.status)}
                                        <span className="ml-1 capitalize">{booking.status}</span>
                                      </Badge>
                                      <div className="flex items-center space-x-1">
                                        <CreditCard className="h-4 w-4 text-gray-400" />
                                        <span className="text-sm text-gray-600">{booking.creditsConsumedHours}h</span>
                                      </div>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setViewingBooking(booking)}
                                        className="ml-2"
                                      >
                                        <Eye className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
                
                {generateCalendarView().length === 0 && (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
                      <p className="text-gray-600 mb-6">
                        {dateFilter ? `No bookings for ${new Date(dateFilter).toLocaleDateString('fr-FR')}` : 'Select a date or create your first booking'}
                      </p>
                      <Button 
                        className="text-white" 
                        style={{ backgroundColor: '#046A38' }}
                        onClick={() => {
                          resetForm()
                          setEditingBooking(null)
                          setShowBookingForm(true)
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create First Booking
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* New/Edit Booking Dialog */}
      <Dialog open={showBookingForm} onOpenChange={setShowBookingForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingBooking ? 'Edit Booking' : 'New Room Booking'}
            </DialogTitle>
            <DialogDescription>
              {editingBooking ? 'Update booking details' : 'Create a new room reservation for a professional'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Professional *</Label>
                <Select value={formData.professionalId} onValueChange={(value) => setFormData(prev => ({ ...prev, professionalId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select professional..." />
                  </SelectTrigger>
                  <SelectContent>
                    {professionals.map(pro => (
                      <SelectItem key={pro.id} value={pro.id}>
                        {pro.nameFirst} {pro.nameLast} ({pro.ledgerBalanceHours || 0}h available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Room *</Label>
                <Select value={formData.roomId} onValueChange={(value) => setFormData(prev => ({ ...prev, roomId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select room..." />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map(room => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name} (Capacity: {room.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div>
                <Label>Start Time *</Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => {
                    const newStartTime = e.target.value
                    setFormData(prev => ({ ...prev, startTime: newStartTime }))
                    updateDuration(newStartTime, formData.endTime)
                  }}
                  required
                />
              </div>
              
              <div>
                <Label>End Time *</Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => {
                    const newEndTime = e.target.value
                    setFormData(prev => ({ ...prev, endTime: newEndTime }))
                    updateDuration(formData.startTime, newEndTime)
                  }}
                  required
                />
              </div>
            </div>
            
            <div>
              <Label>Duration</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={formData.durationMinutes}
                  onChange={(e) => setFormData(prev => ({ ...prev, durationMinutes: parseInt(e.target.value) || 60 }))}
                  min="15"
                  step="15"
                  className="w-32"
                />
                <span className="text-sm text-gray-600">
                  minutes ({(formData.durationMinutes / 60).toFixed(1)}h = {(formData.durationMinutes / 60).toFixed(1)} credits)
                </span>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setShowBookingForm(false)}>
                Cancel
              </Button>
              <Button type="submit" className="text-white" style={{ backgroundColor: '#046A38' }}>
                {editingBooking ? 'Update Booking' : 'Create Booking'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Room Form Dialog */}
      <Dialog open={showRoomForm} onOpenChange={setShowRoomForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRoom ? 'Edit Room' : 'Add New Room'}
            </DialogTitle>
            <DialogDescription>
              {editingRoom ? 'Update room details and capacity' : 'Create a new therapy room for professionals'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleRoomSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Room Name *</Label>
                <Input
                  value={roomFormData.name}
                  onChange={(e) => setRoomFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Emerald Room 1"
                  required
                />
              </div>
              
              <div>
                <Label>Capacity *</Label>
                <Input
                  type="number"
                  value={roomFormData.capacity}
                  onChange={(e) => setRoomFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                  min="1"
                  max="10"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Number of simultaneous bookings allowed
                </p>
              </div>
            </div>
            
            <div>
              <Label>Description</Label>
              <Textarea
                value={roomFormData.description}
                onChange={(e) => setRoomFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Room description and amenities..."
                rows={3}
              />
            </div>
            
            <div>
              <Label>Hourly Rate (CHF)</Label>
              <Input
                type="number"
                value={roomFormData.hourlyRateCHF}
                onChange={(e) => setRoomFormData(prev => ({ ...prev, hourlyRateCHF: parseFloat(e.target.value) || 40 }))}
                min="0"
                step="0.50"
              />
            </div>
            
            <div>
              <Label>Features</Label>
              <div className="space-y-2">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add a feature (e.g., Massage Table)"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addFeature(e.target.value)
                        e.target.value = ''
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => {
                      const input = e.target.parentElement.querySelector('input')
                      addFeature(input.value)
                      input.value = ''
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {roomFormData.features.map((feature, index) => (
                    <Badge key={index} variant="outline" className="flex items-center space-x-1">
                      <span>{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeFeature(feature)}
                        className="ml-1 hover:text-red-600"
                      >
                        <XCircle className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Room Photo Upload */}
            <div>
              <Label>Room Photo</Label>
              <div className="space-y-3">
                <Input
                  value={roomFormData.photoUrl}
                  onChange={(e) => setRoomFormData(prev => ({ ...prev, photoUrl: e.target.value }))}
                  placeholder="https://example.com/room-photo.jpg or /uploads/rooms/room1.jpg"
                />
                <p className="text-xs text-gray-500">
                  Enter photo URL or upload an image. This photo will be displayed in the booking interface.
                </p>
                
                {/* Photo Preview */}
                {roomFormData.photoUrl && (
                  <div className="mt-3">
                    <Label className="text-sm text-gray-600">Preview:</Label>
                    <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-gray-200 bg-gray-100 mt-2">
                      <img 
                        src={roomFormData.photoUrl}
                        alt="Room preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                      <div 
                        className="w-full h-full bg-gray-200 flex items-center justify-center"
                        style={{ display: 'none' }}
                      >
                        <span className="text-gray-500 text-xs">Image not found</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={roomFormData.isActive}
                onCheckedChange={(checked) => setRoomFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label>Active Room</Label>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowRoomForm(false)
                  setEditingRoom(null)
                  resetRoomForm()
                }}
              >
                Cancel
              </Button>
              <Button type="submit" className="text-white" style={{ backgroundColor: '#046A38' }}>
                {editingRoom ? 'Update Room' : 'Create Room'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Credit Validation Dialog */}
      <Dialog open={creditValidation.show} onOpenChange={(open) => !open && setCreditValidation({ show: false, professional: null, requiredHours: 0, availableHours: 0, insufficient: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <span>Insufficient Credits</span>
            </DialogTitle>
            <DialogDescription>
              The selected professional doesn't have enough credits for this booking.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="space-y-2">
                <p><strong>Professional:</strong> {creditValidation.professional?.nameFirst} {creditValidation.professional?.nameLast}</p>
                <p><strong>Required:</strong> {creditValidation.requiredHours} hours</p>
                <p><strong>Available:</strong> {creditValidation.availableHours} hours</p>
                <p className="text-red-600"><strong>Shortage:</strong> {(creditValidation.requiredHours - creditValidation.availableHours).toFixed(1)} hours</p>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setCreditValidation({ show: false, professional: null, requiredHours: 0, availableHours: 0, insufficient: false })}>
                Cancel Booking
              </Button>
              <Button 
                onClick={handleTopUp}
                className="text-white"
                style={{ backgroundColor: '#046A38' }}
              >
                <Package className="h-4 w-4 mr-2" />
                Top Up Now
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Booking Dialog */}
      {viewingBooking && (
        <Dialog open={!!viewingBooking} onOpenChange={() => setViewingBooking(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Professional</Label>
                  <p className="font-medium">
                    {professionals.find(p => p.id === viewingBooking.professionalId)?.nameFirst} {professionals.find(p => p.id === viewingBooking.professionalId)?.nameLast}
                  </p>
                </div>
                <div>
                  <Label>Room</Label>
                  <p className="font-medium">{rooms.find(r => r.id === viewingBooking.roomId)?.name}</p>
                </div>
                <div>
                  <Label>Date</Label>
                  <p className="font-medium">{new Date(viewingBooking.date).toLocaleDateString('fr-FR')}</p>
                </div>
                <div>
                  <Label>Time</Label>
                  <p className="font-medium">{viewingBooking.startTime} - {viewingBooking.endTime}</p>
                </div>
                <div>
                  <Label>Duration</Label>
                  <p className="font-medium">{viewingBooking.durationMinutes} minutes</p>
                </div>
                <div>
                  <Label>Credits Used</Label>
                  <p className="font-medium">{viewingBooking.creditsConsumedHours} hours</p>
                </div>
              </div>
              
              <div>
                <Label>Status</Label>
                <div className="mt-1">
                  <Badge className={getStatusColor(viewingBooking.status)}>
                    {getStatusIcon(viewingBooking.status)}
                    <span className="ml-1 capitalize">{viewingBooking.status}</span>
                  </Badge>
                </div>
              </div>
              
              <div className="text-sm text-gray-500">
                <p>Created: {new Date(viewingBooking.createdAt).toLocaleString('fr-FR')}</p>
                <p>Updated: {new Date(viewingBooking.updatedAt).toLocaleString('fr-FR')}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}