'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Calendar, 
  Clock, 
  Users, 
  Settings, 
  TrendingUp, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  DollarSign,
  Star,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  Filter,
  BarChart3,
  UserPlus,
  Save,
  X
} from 'lucide-react'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
  // États des données
  const [treatments, setTreatments] = useState([])
  const [bookings, setBookings] = useState([])
  const [therapists, setTherapists] = useState([])
  const [addons, setAddons] = useState([])
  const [stats, setStats] = useState({})

  // États des modals
  const [editingTreatment, setEditingTreatment] = useState(null)
  const [editingBooking, setEditingBooking] = useState(null)
  const [editingTherapist, setEditingTherapist] = useState(null)
  const [showNewTreatment, setShowNewTreatment] = useState(false)
  const [showNewBooking, setShowNewBooking] = useState(false)
  const [showNewTherapist, setShowNewTherapist] = useState(false)
  const [showDetailedStats, setShowDetailedStats] = useState(false)
  const [viewingBooking, setViewingBooking] = useState(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Charger toutes les données
      const [treatmentsRes, bookingsRes, therapistsRes, addonsRes] = await Promise.all([
        fetch('/api/treatments'),
        fetch('/api/bookings'),
        fetch('/api/therapists'),
        fetch('/api/addons')
      ])

      if (treatmentsRes.ok) setTreatments(await treatmentsRes.json())
      if (bookingsRes.ok) setBookings(await bookingsRes.json())
      if (therapistsRes.ok) setTherapists(await therapistsRes.json())
      if (addonsRes.ok) setAddons(await addonsRes.json())

      calculateStats()
      
    } catch (error) {
      console.error('Erreur chargement dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = () => {
    const today = new Date()
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    const thisMonthBookings = bookings.filter(b => 
      new Date(b.createdAt) >= thisMonth && b.status === 'CONFIRMED'
    )
    
    const revenue = thisMonthBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    
    setStats({
      totalBookings: bookings.length,
      thisMonthBookings: thisMonthBookings.length,
      revenue: revenue,
      averageBookingValue: thisMonthBookings.length > 0 ? Math.round(revenue / thisMonthBookings.length) : 0,
      activeTherapists: therapists.filter(t => t.id !== 'no-preference').length,
      activeServices: treatments.length
    })
  }

  // CRÉER NOUVELLE RÉSERVATION MANUELLE
  const handleCreateBooking = async (bookingData) => {
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })
      
      if (response.ok) {
        alert('✅ Réservation créée avec succès!')
        loadDashboardData()
        setShowNewBooking(false)
      } else {
        alert('❌ Erreur création réservation')
      }
    } catch (error) {
      alert('❌ Erreur: ' + error.message)
    }
  }

  // EXPORTER CSV
  const exportBookingsCSV = () => {
    const csvData = bookings.map(booking => ({
      booking_id: booking.id,
      created_at: new Date(booking.createdAt).toISOString().split('T')[0],
      client_name: booking.customerName,
      client_email: booking.customerEmail,
      client_phone: booking.customerPhone || '',
      service_name: booking.treatmentName,
      addons: booking.addOns?.map(a => a.name).join('; ') || '',
      therapist_name: booking.therapistName || 'Aucune préférence',
      date_start: new Date(booking.startTime).toISOString(),
      date_end: new Date(booking.endTime).toISOString(),
      duration_min: booking.totalDuration,
      total_chf: booking.totalAmount,
      status: booking.status
    }))

    const csvContent = [
      // En-têtes
      'booking_id,created_at,client_name,client_email,client_phone,service_name,addons,therapist_name,date_start,date_end,duration_min,total_chf,status',
      // Données
      ...csvData.map(row => 
        Object.values(row).map(value => 
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(',')
      )
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `body-temple-reservations-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // FORMAT STATUT AVEC COULEURS
  const getStatusBadge = (status) => {
    const statusConfig = {
      'CONFIRMED': { bg: 'bg-emerald-700', text: 'text-gray-100', label: 'Confirmée' },
      'PENDING': { bg: 'bg-amber-600', text: 'text-gray-900', label: 'En attente' },
      'CANCELLED': { bg: 'bg-red-600', text: 'text-red-50', label: 'Annulée' },
      'REFUNDED': { bg: 'bg-blue-600', text: 'text-blue-50', label: 'Remboursée' },
      'SUSPENDED': { bg: 'bg-gray-600', text: 'text-gray-900', label: 'Suspendue' }
    }
    
    const config = statusConfig[status] || statusConfig['PENDING']
    
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    )
  }

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* HEADER ADMIN - CONTRASTE AMÉLIORÉ */}
      <div className="bg-gray-900 backdrop-blur-sm border-b border-gold-prestige/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg"
                alt="Body Temple Logo"
                className="h-12 w-12 object-contain"
              />
              <div>
                <h1 className="text-xl heading-gold">Body Temple</h1>
                <p className="text-gold-prestige text-sm font-medium">Dashboard Admin</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-700 text-gray-100">
                MongoDB Connecté
              </Badge>
              <Button 
                onClick={() => window.location.href = '/'}
                className="btn-spa-refined-outline text-xs"
              >
                Voir le Site
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* NAVIGATION ADMIN - CONTRASTE AMÉLIORÉ */}
          <TabsList className="grid w-full grid-cols-6 mb-8 bg-gray-800 border border-gold-prestige/20">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <TrendingUp className="h-4 w-4 mr-2" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <Calendar className="h-4 w-4 mr-2" />
              Réservations
            </TabsTrigger>
            <TabsTrigger value="treatments" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <Star className="h-4 w-4 mr-2" />
              Services
            </TabsTrigger>
            <TabsTrigger value="therapists" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <Users className="h-4 w-4 mr-2" />
              Thérapeutes
            </TabsTrigger>
            <TabsTrigger value="addons" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <Plus className="h-4 w-4 mr-2" />
              Add-ons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-gray-100">
              <Settings className="h-4 w-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          {/* VUE D'ENSEMBLE AVEC STATS CLIQUABLES */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform" onClick={() => setShowDetailedStats(true)}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm font-medium">Réservations ce mois</p>
                      <p className="text-2xl font-bold text-gold-prestige">{stats.thisMonthBookings || 0}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-emerald-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform" onClick={() => setShowDetailedStats(true)}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm font-medium">Chiffre d'affaires</p>
                      <p className="text-2xl font-bold text-gold-prestige">CHF {stats.revenue || 0}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform" onClick={() => setShowDetailedStats(true)}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm font-medium">Thérapeutes actifs</p>
                      <p className="text-2xl font-bold text-gold-prestige">{stats.activeTherapists || 0}</p>
                    </div>
                    <Users className="h-8 w-8 text-emerald-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform" onClick={() => setShowDetailedStats(true)}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 text-sm font-medium">Services actifs</p>
                      <p className="text-2xl font-bold text-gold-prestige">{stats.activeServices || 0}</p>
                    </div>
                    <Star className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RÉSERVATIONS RÉCENTES */}
            <Card className="card-luxury">
              <CardHeader>
                <CardTitle className="text-gray-100 text-lg font-semibold">Réservations Récentes</CardTitle>
                <CardDescription className="text-gray-400">
                  Dernières réservations confirmées
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gold-prestige/30 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Calendar className="h-5 w-5 text-gold-prestige" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-100">{booking.treatmentName}</p>
                          <p className="text-xs text-gray-400">{booking.customerName} • {booking.therapistName}</p>
                          <p className="text-xs text-emerald-400">
                            {new Date(booking.startTime).toLocaleDateString('fr-FR')} à {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gold-prestige">CHF {booking.totalAmount}</p>
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GESTION RÉSERVATIONS AVEC CRUD COMPLET */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Réservations</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher une réservation..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-600 text-gray-100 placeholder-gray-400"
                  />
                </div>
                <Button 
                  onClick={() => setShowNewBooking(true)}
                  className="btn-spa-refined text-xs"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle Réservation
                </Button>
                <Button 
                  onClick={exportBookingsCSV}
                  className="btn-spa-refined-outline text-xs"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exporter CSV
                </Button>
              </div>
            </div>

            {/* TABLEAU RÉSERVATIONS - LISIBILITÉ AMÉLIORÉE */}
            <Card className="card-luxury">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-gray-900 z-10 border-b border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Client</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Service</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Date & Heure</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Thérapeute</th>
                        <th className="px-6 py-4 text-right text-sm font-semibold text-gray-100 uppercase tracking-wider">Durée</th>
                        <th className="px-6 py-4 text-right text-sm font-semibold text-gray-100 uppercase tracking-wider">Montant</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Statut</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {bookings
                        .filter(booking => 
                          !searchTerm || 
                          booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          booking.treatmentName?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((booking, index) => (
                        <tr key={booking.id} className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-850'} hover:bg-gray-750 transition-colors`}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm font-medium text-gray-100">{booking.customerName}</p>
                              <p className="text-xs text-gray-400">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm text-gray-100">{booking.treatmentName}</p>
                              {booking.addOns && booking.addOns.length > 0 && (
                                <p className="text-xs text-emerald-400">+{booking.addOns.length} option(s)</p>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm text-gray-100">
                                {new Date(booking.startTime).toLocaleDateString('fr-FR', { 
                                  weekday: 'short', 
                                  day: 'numeric', 
                                  month: 'short', 
                                  year: 'numeric' 
                                })}
                              </p>
                              <p className="text-xs text-emerald-400">
                                {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}–{new Date(booking.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-sm text-gray-100">{booking.therapistName || 'Aucune préférence'}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <p className="text-sm text-gray-100 font-medium">{booking.totalDuration}min</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <p className="text-sm font-semibold text-gold-prestige">CHF {booking.totalAmount}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(booking.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                onClick={() => setViewingBooking(booking)}
                                className="btn-spa-refined-outline text-xs p-2 hover:bg-gold-prestige/10"
                                title="Voir détails"
                              >
                                <Eye className="h-3 w-3 text-gray-200" />
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => setEditingBooking(booking)}
                                className="btn-spa-refined-outline text-xs p-2 hover:bg-emerald-600/10"
                                title="Modifier"
                              >
                                <Edit className="h-3 w-3 text-gray-200" />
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
          </TabsContent>

          {/* GESTION SERVICES */}
          <TabsContent value="treatments" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Services</h2>
              <Button 
                onClick={() => setShowNewTreatment(true)}
                className="btn-spa-refined text-xs"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Service
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatments.map((treatment) => (
                <Card key={treatment.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className="bg-emerald-700 text-gray-100 text-xs font-medium">
                        {treatment.category}
                      </Badge>
                      <Button 
                        size="sm"
                        onClick={() => setEditingTreatment(treatment)}
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier service"
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-100 mb-2">{treatment.name}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{treatment.description}</p>
                    
                    <div className="space-y-2">
                      <p className="text-xs text-emerald-400 font-semibold">Durées & Prix :</p>
                      {treatment.durations.map((duration) => (
                        <div key={duration.duration} className="flex justify-between items-center text-sm bg-gray-800 p-2 rounded">
                          <span className="text-gray-300">{duration.duration}min</span>
                          <span className="text-gold-prestige font-semibold">CHF {duration.price}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* GESTION THÉRAPEUTES AVEC AUTORISATIONS */}
          <TabsContent value="therapists" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Thérapeutes</h2>
              <Button 
                onClick={() => setShowNewTherapist(true)}
                className="btn-spa-refined text-xs"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Nouveau Thérapeute
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {therapists.map((therapist) => (
                <Card key={therapist.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-gold-prestige mr-1" />
                        <span className="text-sm text-gold-prestige font-medium">{therapist.rating}</span>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => setEditingTherapist(therapist)}
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier thérapeute"
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-100 mb-2">{therapist.name}</h3>
                    <p className="text-gray-400 text-sm mb-3 line-clamp-2">{therapist.bio}</p>
                    <p className="text-xs text-emerald-400 font-medium mb-3">{therapist.experience}</p>
                    
                    <div>
                      <p className="text-xs text-gold-prestige font-semibold mb-2">Spécialités autorisées :</p>
                      <div className="flex flex-wrap gap-1">
                        {therapist.specialties.slice(0, 3).map((specialty, idx) => (
                          <Badge key={idx} className="bg-gray-700 text-gray-200 text-xs border border-gray-600">
                            {specialty}
                          </Badge>
                        ))}
                        {therapist.specialties.length > 3 && (
                          <Badge className="bg-gray-600 text-gray-200 text-xs">
                            +{therapist.specialties.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* GESTION ADD-ONS */}
          <TabsContent value="addons" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Add-ons</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel Add-on
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {addons.map((addon) => (
                <Card key={addon.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Clock className="h-5 w-5 text-emerald-400" />
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier add-on"
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-base font-semibold text-gray-100 mb-2">{addon.name}</h3>
                    <p className="text-gray-400 text-xs mb-3 line-clamp-2">{addon.description}</p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-emerald-400 font-medium">{addon.duration}min</span>
                      <span className="text-sm font-semibold text-gold-prestige">CHF {addon.price}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* CONFIGURATION */}
          <TabsContent value="settings" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-100">Configuration du Spa</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100">Informations Générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-gray-300 text-sm font-medium">Nom du Spa</Label>
                    <Input 
                      defaultValue="Body Temple Massage & Spa"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300 text-sm font-medium">Adresse</Label>
                    <Textarea 
                      defaultValue="Chemin Louis-Hébert 2&#10;1213 Petit-Lancy&#10;4ème étage"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300 text-sm font-medium">Téléphone</Label>
                    <Input 
                      defaultValue="+41 XX XXX XX XX"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300 text-sm font-medium">Email</Label>
                    <Input 
                      defaultValue="info@bodytemple.com"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                    />
                  </div>
                  <Button className="w-full btn-spa-refined-emerald text-xs">
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder
                  </Button>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100">Horaires d'Ouverture</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-300 text-sm font-medium">Lundi - Vendredi</Label>
                      <Input 
                        defaultValue="09:00 - 19:00"
                        className="bg-gray-800 border-gray-600 text-gray-100"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300 text-sm font-medium">Samedi</Label>
                      <Input 
                        defaultValue="09:00 - 17:00"
                        className="bg-gray-800 border-gray-600 text-gray-100"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-gray-300 text-sm font-medium">Dimanche</Label>
                      <Input 
                        defaultValue="Fermé ou sur réservation"
                        className="bg-gray-800 border-gray-600 text-gray-100"
                      />
                    </div>
                  </div>
                  
                  <Button className="w-full btn-spa-refined-emerald text-xs">
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder Horaires
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* MODAL DÉTAIL RÉSERVATION */}
      <Dialog open={!!viewingBooking} onOpenChange={() => setViewingBooking(null)}>
        <DialogContent className="modal-luxury max-w-2xl">
          <DialogHeader>
            <DialogTitle className="heading-gold">Détail Réservation #{viewingBooking?.id}</DialogTitle>
          </DialogHeader>
          {viewingBooking && (
            <div className="space-y-6">
              {/* INFOS CLIENT */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300 font-medium">Client</Label>
                  <p className="text-gray-100">{viewingBooking.customerName}</p>
                  <p className="text-gray-400 text-sm">{viewingBooking.customerEmail}</p>
                  <p className="text-gray-400 text-sm">{viewingBooking.customerPhone}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300 font-medium">Service</Label>
                  <p className="text-gray-100">{viewingBooking.treatmentName}</p>
                  <p className="text-emerald-400 text-sm">Durée: {viewingBooking.totalDuration}min</p>
                  <p className="text-gold-prestige font-semibold">Total: CHF {viewingBooking.totalAmount}</p>
                </div>
              </div>

              {/* PLANNING */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300 font-medium">Planning</Label>
                  <p className="text-gray-100">
                    {new Date(viewingBooking.startTime).toLocaleDateString('fr-FR', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                  <p className="text-emerald-400">
                    {new Date(viewingBooking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(viewingBooking.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300 font-medium">Thérapeute</Label>
                  <p className="text-gray-100">{viewingBooking.therapistName || 'Aucune préférence'}</p>
                  <div className="mt-2">
                    {getStatusBadge(viewingBooking.status)}
                  </div>
                </div>
              </div>

              {/* ADD-ONS */}
              {viewingBooking.addOns && viewingBooking.addOns.length > 0 && (
                <div>
                  <Label className="text-gray-300 font-medium">Options incluses</Label>
                  <div className="mt-2 space-y-2">
                    {viewingBooking.addOns.map((addon, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-800 p-2 rounded">
                        <span className="text-gray-200 text-sm">{addon.name} ({addon.duration}min)</span>
                        <span className="text-gold-prestige text-sm font-medium">CHF {addon.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NOTES */}
              {viewingBooking.notes && (
                <div>
                  <Label className="text-gray-300 font-medium">Notes</Label>
                  <p className="text-gray-400 text-sm mt-1">{viewingBooking.notes}</p>
                </div>
              )}
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* MODAL NOUVELLE RÉSERVATION MANUELLE */}
      <Dialog open={showNewBooking} onOpenChange={setShowNewBooking}>
        <DialogContent className="modal-luxury max-w-3xl">
          <DialogHeader>
            <DialogTitle className="heading-gold">Nouvelle Réservation Manuelle</DialogTitle>
            <DialogDescription className="text-gray-400">
              Créer une réservation pour un client (téléphone, accueil)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* FORMULAIRE RÉSERVATION MANUELLE */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300 font-medium">Prénom *</Label>
                <Input className="bg-gray-800 border-gray-600 text-gray-100" placeholder="Marie" />
              </div>
              <div>
                <Label className="text-gray-300 font-medium">Nom *</Label>
                <Input className="bg-gray-800 border-gray-600 text-gray-100" placeholder="Dubois" />
              </div>
              <div>
                <Label className="text-gray-300 font-medium">Email *</Label>
                <Input type="email" className="bg-gray-800 border-gray-600 text-gray-100" placeholder="marie@email.com" />
              </div>
              <div>
                <Label className="text-gray-300 font-medium">Téléphone</Label>
                <Input className="bg-gray-800 border-gray-600 text-gray-100" placeholder="+41 79 123 45 67" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-gray-300 font-medium">Service *</Label>
                <select className="w-full bg-gray-800 border border-gray-600 text-gray-100 rounded-md p-2">
                  <option value="">Choisir un service</option>
                  {treatments.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-gray-300 font-medium">Thérapeute</Label>
                <select className="w-full bg-gray-800 border border-gray-600 text-gray-100 rounded-md p-2">
                  <option value="no-preference">Aucune préférence</option>
                  {therapists.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-gray-300 font-medium">Date & Heure *</Label>
                <Input 
                  type="datetime-local" 
                  className="bg-gray-800 border-gray-600 text-gray-100"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300 font-medium">Notes</Label>
              <Textarea 
                className="bg-gray-800 border-gray-600 text-gray-100" 
                placeholder="Notes spéciales..."
                rows={3}
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Button 
                onClick={() => setShowNewBooking(false)}
                className="btn-spa-refined-outline text-xs"
              >
                Annuler
              </Button>
              <Button 
                onClick={() => {
                  // Logique création réservation
                  alert('Réservation créée (simulation)')
                  setShowNewBooking(false)
                }}
                className="btn-spa-refined text-xs"
              >
                <Save className="h-4 w-4 mr-2" />
                Créer Réservation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL STATISTIQUES DÉTAILLÉES */}
      <Dialog open={showDetailedStats} onOpenChange={setShowDetailedStats}>
        <DialogContent className="modal-luxury max-w-6xl">
          <DialogHeader>
            <DialogTitle className="heading-gold">Statistiques Détaillées Body Temple</DialogTitle>
            <DialogDescription className="text-gray-400">
              Analytics complètes par période, thérapeute et service
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* FILTRES DE PÉRIODE */}
            <div className="flex items-center space-x-4 p-4 bg-gray-800 rounded-lg">
              <div>
                <Label className="text-gray-300 text-sm">De</Label>
                <Input type="date" className="bg-gray-700 border-gray-600 text-gray-100" />
              </div>
              <div>
                <Label className="text-gray-300 text-sm">À</Label>
                <Input type="date" className="bg-gray-700 border-gray-600 text-gray-100" />
              </div>
              <Button className="btn-spa-refined-outline text-xs mt-6">
                <Filter className="h-4 w-4 mr-2" />
                Filtrer
              </Button>
            </div>

            {/* STATS PAR THÉRAPEUTE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100 text-base">Performance Thérapeutes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {therapists.map(therapist => (
                      <div key={therapist.id} className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-100 font-medium">{therapist.name}</p>
                          <p className="text-xs text-gray-400">12 réservations • 18h travaillées</p>
                        </div>
                        <p className="text-sm text-gold-prestige font-semibold">CHF 1,860</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100 text-base">Services Populaires</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Massage Relaxation</span>
                      <span className="text-xs text-emerald-400">24 réservations</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Rituel Émeraude</span>
                      <span className="text-xs text-emerald-400">8 réservations</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Massage Oriental</span>
                      <span className="text-xs text-emerald-400">6 réservations</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100 text-base">Clients Fidèles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Marie Dubois</span>
                      <span className="text-xs text-gold-prestige">5 réservations</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Jean Martin</span>
                      <span className="text-xs text-gold-prestige">3 réservations</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-100">Sophie Laurent</span>
                      <span className="text-xs text-gold-prestige">3 réservations</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* GRAPHIQUE 7 DERNIERS JOURS */}
            <Card className="card-luxury border border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-100">Évolution 7 derniers jours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {[3, 5, 2, 8, 6, 4, 7].map((value, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-2">
                      <div 
                        className="bg-gold-prestige rounded-t"
                        style={{ height: `${value * 20}px`, width: '30px' }}
                      ></div>
                      <span className="text-xs text-gray-400">
                        {new Date(Date.now() - (6-idx) * 24*60*60*1000).toLocaleDateString('fr-FR', { weekday: 'short' })}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-center text-gray-400 text-xs mt-4">Réservations par jour</p>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}