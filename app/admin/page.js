'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  LayoutDashboard, 
  Calendar, 
  Scissors, 
  Users, 
  Gift, 
  Plus, 
  Settings,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  Save,
  X,
  Clock,
  DollarSign,
  Image,
  Upload
} from 'lucide-react'

export default function AdminPanel() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
  // Data states
  const [bookings, setBookings] = useState([])
  const [treatments, setTreatments] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [giftCards, setGiftCards] = useState([])
  const [addons, setAddons] = useState([])
  const [therapists, setTherapists] = useState([])
  const [configuration, setConfiguration] = useState({
    weeklySchedule: {
      monday: { open: '09:00', close: '19:00', closed: false },
      tuesday: { open: '09:00', close: '19:00', closed: false },
      wednesday: { open: '09:00', close: '19:00', closed: false },
      thursday: { open: '09:00', close: '23:00', closed: false },
      friday: { open: '09:00', close: '19:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: true }
    }
  })

  // Modal states
  const [viewingBooking, setViewingBooking] = useState(null)
  const [editingBooking, setEditingBooking] = useState(null)
  const [editingTreatment, setEditingTreatment] = useState(null)
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [editingGiftCard, setEditingGiftCard] = useState(null)
  const [editingAddon, setEditingAddon] = useState(null)
  const [editingTherapist, setEditingTherapist] = useState(null)
  
  // Form states
  const [treatmentForm, setTreatmentForm] = useState({
    name: '',
    description: '',
    category: 'classique',
    durations: [{ duration: 60, price: 120 }],
    image: '',
    isActive: true
  })

  const [subscriptionForm, setSubscriptionForm] = useState({
    title: '',
    description: '',
    type: 'seances',
    price: 0,
    originalPrice: 0,
    sessions: 10,
    validityMonths: 12,
    image: '',
    isActive: true
  })

  const [giftCardForm, setGiftCardForm] = useState({
    title: '',
    description: '',
    type: 'fixed',
    price: 100,
    duration: 60,
    image: '',
    isActive: true
  })

  const [therapistForm, setTherapistForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    photo: '',
    specialties: [],
    services: [],
    isActive: true
  })

  // Load data on component mount
  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadBookings(),
        loadTreatments(),
        loadSubscriptions(),
        loadGiftCards(),
        loadAddons(),
        loadTherapists()
      ])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadBookings = async () => {
    try {
      const response = await fetch('/api/admin/bookings')
      if (response.ok) {
        const data = await response.json()
        // Sort by date and time (soonest first)
        const sortedBookings = data.sort((a, b) => {
          const dateA = new Date(a.date + 'T' + a.time)
          const dateB = new Date(b.date + 'T' + b.time)
          return dateA - dateB
        })
        setBookings(sortedBookings)
      }
    } catch (error) {
      console.error('Error loading bookings:', error)
    }
  }

  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data)
      }
    } catch (error) {
      console.error('Error loading treatments:', error)
    }
  }

  const loadSubscriptions = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data)
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    }
  }

  const loadGiftCards = async () => {
    try {
      const response = await fetch('/api/admin/giftcards')
      if (response.ok) {
        const data = await response.json()
        setGiftCards(data)
      }
    } catch (error) {
      console.error('Error loading gift cards:', error)
    }
  }

  const loadAddons = async () => {
    try {
      const response = await fetch('/api/addons')
      if (response.ok) {
        const data = await response.json()
        setAddons(data)
      }
    } catch (error) {
      console.error('Error loading add-ons:', error)
    }
  }

  const loadTherapists = async () => {
    try {
      const response = await fetch('/api/therapists')
      if (response.ok) {
        const data = await response.json()
        setTherapists(data)
      }
    } catch (error) {
      console.error('Error loading therapists:', error)
    }
  }

  // Utility functions
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return 'bg-green-500'
      case 'pending': 
      case 'suspended': return 'bg-orange-500'
      case 'cancelled': return 'bg-red-500'
      case 'completed': return 'bg-gray-500'
      default: return 'bg-blue-500'
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR')
  }

  const formatTime = (time) => {
    if (!time) return ''
    return typeof time === 'string' ? time.substring(0, 5) : time
  }

  // CRUD Operations
  const saveTreatment = async () => {
    try {
      const method = editingTreatment ? 'PUT' : 'POST'
      const url = editingTreatment ? `/api/admin/treatments/${editingTreatment.id}` : '/api/admin/treatments'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(treatmentForm)
      })
      
      if (response.ok) {
        await loadTreatments()
        setEditingTreatment(null)
        setTreatmentForm({
          name: '',
          description: '',
          category: 'classique',
          durations: [{ duration: 60, price: 120 }],
          image: '',
          isActive: true
        })
      }
    } catch (error) {
      console.error('Error saving treatment:', error)
    }
  }

  const saveSubscription = async () => {
    try {
      const method = editingSubscription ? 'PUT' : 'POST'
      const url = editingSubscription ? `/api/admin/subscriptions/${editingSubscription.id}` : '/api/admin/subscriptions'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscriptionForm)
      })
      
      if (response.ok) {
        await loadSubscriptions()
        setEditingSubscription(null)
        setSubscriptionForm({
          title: '',
          description: '',
          type: 'seances',
          price: 0,
          originalPrice: 0,
          sessions: 10,
          validityMonths: 12,
          image: '',
          isActive: true
        })
      }
    } catch (error) {
      console.error('Error saving subscription:', error)
    }
  }

  const saveGiftCard = async () => {
    try {
      const method = editingGiftCard ? 'PUT' : 'POST'
      const url = editingGiftCard ? `/api/admin/giftcards/${editingGiftCard.id}` : '/api/admin/giftcards'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(giftCardForm)
      })
      
      if (response.ok) {
        await loadGiftCards()
        setEditingGiftCard(null)
        setGiftCardForm({
          title: '',
          description: '',
          type: 'fixed',
          price: 100,
          duration: 60,
          image: '',
          isActive: true
        })
      }
    } catch (error) {
      console.error('Error saving gift card:', error)
    }
  }

  const saveTherapist = async () => {
    try {
      const method = editingTherapist ? 'PUT' : 'POST'
      const url = editingTherapist ? `/api/admin/therapists/${editingTherapist.id}` : '/api/admin/therapists'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(therapistForm)
      })
      
      if (response.ok) {
        await loadTherapists()
        setEditingTherapist(null)
        setTherapistForm({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          bio: '',
          photo: '',
          specialties: [],
          services: [],
          isActive: true
        })
      }
    } catch (error) {
      console.error('Error saving therapist:', error)
    }
  }

  const saveConfiguration = async () => {
    try {
      const response = await fetch('/api/admin/configuration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configuration)
      })
      
      if (response.ok) {
        alert('Configuration saved successfully!')
      }
    } catch (error) {
      console.error('Error saving configuration:', error)
    }
  }

  // Filter bookings based on search term
  const filteredBookings = bookings.filter(booking => 
    booking.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.treatmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.therapistName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Body Temple Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant={activeSection === 'dashboard' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('dashboard')}
                className="flex items-center space-x-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
              <Button
                variant={activeSection === 'reservations' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('reservations')}
                className="flex items-center space-x-2"
              >
                <Calendar className="h-4 w-4" />
                <span>Reservations</span>
              </Button>
              <Button
                variant={activeSection === 'services' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('services')}
                className="flex items-center space-x-2"
              >
                <Scissors className="h-4 w-4" />
                <span>Services</span>
              </Button>
              <Button
                variant={activeSection === 'subscriptions' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('subscriptions')}
                className="flex items-center space-x-2"
              >
                <Users className="h-4 w-4" />
                <span>Subscriptions</span>
              </Button>
              <Button
                variant={activeSection === 'giftcards' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('giftcards')}
                className="flex items-center space-x-2"
              >
                <Gift className="h-4 w-4" />
                <span>Gift Cards</span>
              </Button>
              <Button
                variant={activeSection === 'addons' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('addons')}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add-ons</span>
              </Button>
              <Button
                variant={activeSection === 'therapists' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('therapists')}
                className="flex items-center space-x-2"
              >
                <Users className="h-4 w-4" />
                <span>Therapists</span>
              </Button>
              <Button
                variant={activeSection === 'configuration' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('configuration')}
                className="flex items-center space-x-2"
              >
                <Settings className="h-4 w-4" />
                <span>Configuration</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
                  <Input
                    placeholder="Search reservations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>

            {/* All Reservations - Chronological Order */}
            <Card>
              <CardHeader>
                <CardTitle>All Reservations (Chronological Order)</CardTitle>
                <CardDescription>All bookings sorted by date and time (soonest first)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Client</th>
                        <th className="text-left p-2">Service(s)</th>
                        <th className="text-left p-2">Therapist</th>
                        <th className="text-left p-2">Date</th>
                        <th className="text-left p-2">Time</th>
                        <th className="text-left p-2">Duration</th>
                        <th className="text-left p-2">Total Price</th>
                        <th className="text-left p-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((booking) => (
                        <tr key={booking.id} className="border-b hover:bg-gray-50">
                          <td className="p-2">
                            <Badge className={`${getStatusColor(booking.status)} text-white`}>
                              {booking.status || 'Pending'}
                            </Badge>
                          </td>
                          <td className="p-2">{booking.firstName} {booking.lastName}</td>
                          <td className="p-2">{booking.treatmentName}</td>
                          <td className="p-2">{booking.therapistName || 'No preference'}</td>
                          <td className="p-2">{formatDate(booking.date)}</td>
                          <td className="p-2">{formatTime(booking.time)}</td>
                          <td className="p-2">{booking.duration}min</td>
                          <td className="p-2">CHF {booking.totalAmount}</td>
                          <td className="p-2">
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewingBooking(booking)}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingBooking(booking)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Reservations Section */}
        {activeSection === 'reservations' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Reservations Management</h2>
              <div className="flex items-center space-x-4">
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
                  <Input
                    placeholder="Search reservations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>

            {/* Same table as dashboard but with more filters and actions */}
            <Card>
              <CardHeader>
                <CardTitle>Reservation List</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Client</th>
                        <th className="text-left p-2">Service(s)</th>
                        <th className="text-left p-2">Therapist</th>
                        <th className="text-left p-2">Date</th>
                        <th className="text-left p-2">Time</th>
                        <th className="text-left p-2">Duration</th>
                        <th className="text-left p-2">Total Price</th>
                        <th className="text-left p-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((booking) => (
                        <tr key={booking.id} className="border-b hover:bg-gray-50">
                          <td className="p-2">
                            <Badge className={`${getStatusColor(booking.status)} text-white`}>
                              {booking.status || 'Pending'}
                            </Badge>
                          </td>
                          <td className="p-2">{booking.firstName} {booking.lastName}</td>
                          <td className="p-2">{booking.treatmentName}</td>
                          <td className="p-2">{booking.therapistName || 'No preference'}</td>
                          <td className="p-2">{formatDate(booking.date)}</td>
                          <td className="p-2">{formatTime(booking.time)}</td>
                          <td className="p-2">{booking.duration}min</td>
                          <td className="p-2">CHF {booking.totalAmount}</td>
                          <td className="p-2">
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewingBooking(booking)}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingBooking(booking)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Services Section */}
        {activeSection === 'services' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Services Management</h2>
              <Button onClick={() => setEditingTreatment({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Service
              </Button>
            </div>

            {/* Services by Category */}
            {['classique', 'therapeutique', 'sport', 'beaute', 'express'].map(category => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize">{category} Treatments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {treatments.filter(t => t.category === category).map(treatment => (
                      <div key={treatment.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold">{treatment.name}</h4>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setTreatmentForm(treatment)
                                setEditingTreatment(treatment)
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{treatment.description}</p>
                        <div className="space-y-1">
                          {treatment.durations?.map((dur, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{dur.duration}min</span>
                              <span>CHF {dur.price}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Subscriptions Section */}
        {activeSection === 'subscriptions' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Subscriptions & Packs</h2>
              <Button onClick={() => setEditingSubscription({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Subscription
              </Button>
            </div>

            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subscriptions.map(subscription => (
                    <div key={subscription.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{subscription.title}</h4>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSubscriptionForm(subscription)
                            setEditingSubscription(subscription)
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{subscription.description}</p>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Price:</span>
                          <span>CHF {subscription.price}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sessions:</span>
                          <span>{subscription.sessions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Validity:</span>
                          <span>{subscription.validityMonths} months</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Gift Cards Section */}
        {activeSection === 'giftcards' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Gift Cards</h2>
              <Button onClick={() => setEditingGiftCard({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Gift Card
              </Button>
            </div>

            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {giftCards.map(giftCard => (
                    <div key={giftCard.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{giftCard.title}</h4>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setGiftCardForm(giftCard)
                            setEditingGiftCard(giftCard)
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{giftCard.description}</p>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Price:</span>
                          <span>CHF {giftCard.price}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="capitalize">{giftCard.type}</span>
                        </div>
                        {giftCard.duration && (
                          <div className="flex justify-between">
                            <span>Duration:</span>
                            <span>{giftCard.duration}min</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Add-ons Section */}
        {activeSection === 'addons' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Add-ons</h2>
              <Button onClick={() => setEditingAddon({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Add-on
              </Button>
            </div>

            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {addons.map(addon => (
                    <div key={addon.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{addon.name}</h4>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingAddon(addon)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Price:</span>
                          <span>CHF {addon.price}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration:</span>
                          <span>{addon.duration}min</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Therapists Section */}
        {activeSection === 'therapists' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Therapists</h2>
              <Button onClick={() => setEditingTherapist({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add New Therapist
              </Button>
            </div>

            <Card>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {therapists.map(therapist => (
                    <div key={therapist.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{therapist.firstName} {therapist.lastName}</h4>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setTherapistForm(therapist)
                            setEditingTherapist(therapist)
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{therapist.bio}</p>
                      <div className="text-sm space-y-1">
                        <div>
                          <span className="font-medium">Specialties:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {therapist.specialties?.map((specialty, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Configuration Section */}
        {activeSection === 'configuration' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Configuration</h2>
              <Button onClick={saveConfiguration}>
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Schedule</CardTitle>
                <CardDescription>Set opening hours for each day of the week</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(configuration.weeklySchedule).map(([day, schedule]) => (
                  <div key={day} className="flex items-center space-x-4">
                    <div className="w-20 capitalize font-medium">{day}</div>
                    <Checkbox
                      checked={!schedule.closed}
                      onCheckedChange={(checked) => {
                        setConfiguration(prev => ({
                          ...prev,
                          weeklySchedule: {
                            ...prev.weeklySchedule,
                            [day]: { ...schedule, closed: !checked }
                          }
                        }))
                      }}
                    />
                    <span className="text-sm">Open</span>
                    {!schedule.closed && (
                      <>
                        <Input
                          type="time"
                          value={schedule.open}
                          onChange={(e) => {
                            setConfiguration(prev => ({
                              ...prev,
                              weeklySchedule: {
                                ...prev.weeklySchedule,
                                [day]: { ...schedule, open: e.target.value }
                              }
                            }))
                          }}
                          className="w-32"
                        />
                        <span>to</span>
                        <Input
                          type="time"
                          value={schedule.close}
                          onChange={(e) => {
                            setConfiguration(prev => ({
                              ...prev,
                              weeklySchedule: {
                                ...prev.weeklySchedule,
                                [day]: { ...schedule, close: e.target.value }
                              }
                            }))
                          }}
                          className="w-32"
                        />
                      </>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Treatment Form Modal */}
      {editingTreatment && (
        <Dialog open={!!editingTreatment} onOpenChange={() => setEditingTreatment(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {treatmentForm.id ? 'Edit Treatment' : 'Add New Treatment'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Service Name</Label>
                <Input
                  id="name"
                  value={treatmentForm.name}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter service name"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={treatmentForm.description}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter service description"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={treatmentForm.category}
                  onValueChange={(value) => setTreatmentForm(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="classique">Classic</SelectItem>
                    <SelectItem value="therapeutique">Therapeutic</SelectItem>
                    <SelectItem value="sport">Sport</SelectItem>
                    <SelectItem value="beaute">Beauty</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Duration & Pricing</Label>
                {treatmentForm.durations?.map((duration, idx) => (
                  <div key={idx} className="flex space-x-2 mt-2">
                    <Input
                      type="number"
                      placeholder="Duration (min)"
                      value={duration.duration}
                      onChange={(e) => {
                        const newDurations = [...treatmentForm.durations]
                        newDurations[idx].duration = parseInt(e.target.value)
                        setTreatmentForm(prev => ({ ...prev, durations: newDurations }))
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="Price (CHF)"
                      value={duration.price}
                      onChange={(e) => {
                        const newDurations = [...treatmentForm.durations]
                        newDurations[idx].price = parseInt(e.target.value)
                        setTreatmentForm(prev => ({ ...prev, durations: newDurations }))
                      }}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  className="mt-2"
                  onClick={() => {
                    setTreatmentForm(prev => ({
                      ...prev,
                      durations: [...prev.durations, { duration: 60, price: 120 }]
                    }))
                  }}
                >
                  Add Duration Option
                </Button>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingTreatment(null)}>
                  Cancel
                </Button>
                <Button onClick={saveTreatment}>
                  Save Treatment
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Booking Detail Modal */}
      {viewingBooking && (
        <Dialog open={!!viewingBooking} onOpenChange={() => setViewingBooking(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client Name</Label>
                  <div>{viewingBooking.firstName} {viewingBooking.lastName}</div>
                </div>
                <div>
                  <Label>Email</Label>
                  <div>{viewingBooking.customerEmail}</div>
                </div>
                <div>
                  <Label>Phone</Label>
                  <div>{viewingBooking.phone}</div>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={`${getStatusColor(viewingBooking.status)} text-white`}>
                    {viewingBooking.status || 'Pending'}
                  </Badge>
                </div>
              </div>
              <div>
                <Label>Service</Label>
                <div>{viewingBooking.treatmentName}</div>
              </div>
              <div>
                <Label>Date & Time</Label>
                <div>{formatDate(viewingBooking.date)} at {formatTime(viewingBooking.time)}</div>
              </div>
              <div>
                <Label>Duration</Label>
                <div>{viewingBooking.duration} minutes</div>
              </div>
              <div>
                <Label>Therapist</Label>
                <div>{viewingBooking.therapistName || 'No preference'}</div>
              </div>
              <div>
                <Label>Total Amount</Label>
                <div className="text-lg font-semibold">CHF {viewingBooking.totalAmount}</div>
              </div>
              {viewingBooking.notes && (
                <div>
                  <Label>Notes</Label>
                  <div>{viewingBooking.notes}</div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}