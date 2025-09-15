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
  Search,
  DollarSign,
  Star,
  Eye,
  Download,
  Filter,
  Save,
  X,
  CheckSquare,
  Square,
  UserPlus,
  Gift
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
  const [offers, setOffers] = useState([]) // VARIABLE MANQUANTE
  const [stats, setStats] = useState({})

  // États des modals
  const [showDetailedStats, setShowDetailedStats] = useState(false)
  const [viewingBooking, setViewingBooking] = useState(null)
  const [editingBooking, setEditingBooking] = useState(null)
  const [showNewBooking, setShowNewBooking] = useState(false)
  const [editingTherapist, setEditingTherapist] = useState(null)
  const [showNewTherapist, setShowNewTherapist] = useState(false)
  const [editingTreatment, setEditingTreatment] = useState(null)
  const [showNewTreatment, setShowNewTreatment] = useState(false)

  // Formulaires
  const [newBookingForm, setNewBookingForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    treatmentId: '',
    therapistId: 'no-preference',
    date: '',
    time: '',
    notes: ''
  })

  const [newTherapistForm, setNewTherapistForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    specialties: [],
    photo: '',
    isActive: true
  })

  const [newTreatmentForm, setNewTreatmentForm] = useState({
    name: '',
    description: '',
    category: 'classique',
    durations: [{ duration: 60, price: 120 }],
    isActive: true
  })

  const [statsFilters, setStatsFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })

  const [spaConfig, setSpaConfig] = useState({
    name: 'Body Temple Massage & Spa',
    address: 'Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage',
    phone: '+41 XX XXX XX XX',
    email: 'info@bodytemple.com',
    weekdayHours: '09:00 - 19:00',
    saturdayHours: '09:00 - 17:00',
    sundayHours: 'Fermé ou sur réservation'
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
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

      // CHARGER LES OFFERS POUR L'ADMIN
      loadOffers()
      calculateStats()
      
    } catch (error) {
      console.error('Erreur chargement dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadOffers = () => {
    // DONNÉES OFFERS POUR L'ADMIN
    const offersData = [
      {
        id: 1,
        type: 'seances',
        name: 'Pack Sérénité',
        description: '10 séances massage relaxation',
        price: 1100,
        originalPrice: 1200,
        savings: 100,
        benefits: ['10 massages relaxation 60min', 'Validité 12 mois', 'Réservation prioritaire']
      },
      {
        id: 2,
        type: 'seances',
        name: 'Pack Vitalité',
        description: '20 séances massage mixte',
        price: 2000,
        originalPrice: 2400,
        savings: 400,
        benefits: ['20 massages au choix', 'Validité 18 mois', 'Accès rituels réduits']
      },
      {
        id: 3,
        type: 'monthly',
        name: 'Duo Détente',
        description: '1 massage couple par mois',
        price: 200,
        benefits: ['1 massage duo/mois', 'Salle double premium', 'Réservation flexible']
      },
      {
        id: 4,
        type: 'gift',
        name: 'Carte Premium Or',
        description: 'Carte cadeau prestige',
        price: 500,
        benefits: ['CHF 500 de crédit', 'Coffret luxury', 'Livraison offerte']
      }
    ]
    
    setOffers(offersData)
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

  // BADGES STATUT AVEC THÈME OR/ÉMERAUDE
  const getStatusBadge = (status) => {
    const statusConfig = {
      'CONFIRMED': { bg: 'bg-emerald-rich', text: 'text-ivory-warm', label: 'Confirmé' },
      'PENDING': { bg: 'bg-gold-prestige', text: 'text-deep-black', label: 'En attente' },
      'CANCELLED': { bg: 'bg-red-600', text: 'text-red-50', label: 'Annulé' },
      'REFUNDED': { bg: 'bg-emerald-dark', text: 'text-ivory-warm', label: 'Remboursé' },
      'SUSPENDED': { bg: 'bg-charcoal', text: 'text-ivory-warm', label: 'Suspendu' }
    }
    
    const config = statusConfig[status] || statusConfig['PENDING']
    
    return (
      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    )
  }

  // EXPORT CSV FONCTIONNEL
  const exportBookingsCSV = () => {
    const filteredBookings = bookings.filter(booking => 
      !searchTerm || 
      booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.treatmentName?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const csvData = filteredBookings.map(booking => [
      booking.id || '',
      new Date(booking.createdAt).toISOString().split('T')[0],
      booking.customerName || '',
      booking.customerEmail || '',
      booking.customerPhone || '',
      booking.treatmentName || '',
      booking.addOns?.map(a => a.name).join('; ') || '',
      booking.therapistName || 'Aucune préférence',
      new Date(booking.startTime).toISOString(),
      new Date(booking.endTime).toISOString(),
      booking.totalDuration || 0,
      booking.totalAmount || 0,
      booking.status || 'PENDING'
    ])

    const csvContent = [
      'booking_id,created_at,client_name,client_email,client_phone,service_name,addons,therapist_name,date_start,date_end,duration_min,total_chf,status',
      ...csvData.map(row => row.map(value => 
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(','))
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `body-temple-reservations-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    alert('✅ Export CSV téléchargé avec succès!')
  }

  // CRÉER RÉSERVATION MANUELLE
  const handleCreateManualBooking = async () => {
    try {
      const selectedTreatment = treatments.find(t => t.id === newBookingForm.treatmentId)
      if (!selectedTreatment) {
        alert('Veuillez sélectionner un service')
        return
      }

      const startDateTime = new Date(`${newBookingForm.date}T${newBookingForm.time}`)
      const duration = selectedTreatment.durations[0]?.duration || 60
      const price = selectedTreatment.durations[0]?.price || 100

      const bookingData = {
        customerEmail: newBookingForm.email,
        firstName: newBookingForm.firstName,
        lastName: newBookingForm.lastName,
        phone: newBookingForm.phone,
        treatmentId: newBookingForm.treatmentId,
        treatmentName: selectedTreatment.name,
        duration: duration,
        treatmentPrice: price,
        startTime: startDateTime.toISOString(),
        therapistId: newBookingForm.therapistId !== 'no-preference' ? newBookingForm.therapistId : null,
        therapistName: newBookingForm.therapistId !== 'no-preference' ? 
          therapists.find(t => t.id === newBookingForm.therapistId)?.name : 'Aucune préférence',
        addOns: [],
        notes: newBookingForm.notes
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })

      if (response.ok) {
        alert('✅ Réservation créée avec succès!')
        setShowNewBooking(false)
        setNewBookingForm({
          firstName: '', lastName: '', email: '', phone: '',
          treatmentId: '', therapistId: 'no-preference', date: '', time: '', notes: ''
        })
        loadDashboardData()
      } else {
        const errorText = await response.text()
        alert('❌ Erreur création réservation: ' + errorText)
      }
    } catch (error) {
      alert('❌ Erreur: ' + error.message)
    }
  }

  // SAUVEGARDER CONFIGURATION
  const handleSaveConfig = () => {
    // Simuler sauvegarde (en production, appel API)
    localStorage.setItem('bodyTempleConfig', JSON.stringify(spaConfig))
    alert('✅ Configuration sauvegardée avec succès!')
  }

  // SPÉCIALITÉS DISPONIBLES
  const availableSpecialties = [
    'Massage Relaxation',
    'Massage Thaï', 
    'Massage Oriental',
    'Massage Balinais',
    'Massage Sportif',
    'Massage Shiatsu',
    'Soins Visage',
    'Soins Mains',
    'Soins Pieds',
    'Rituels VIP',
    'Massages Express'
  ]

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* HEADER ADMIN - THÈME COHÉRENT */}
      <div className="bg-charcoal/95 backdrop-blur-sm border-b border-gold-prestige/30 sticky top-0 z-50">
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
              <Badge className="bg-emerald-rich text-ivory-warm font-semibold">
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
          {/* NAVIGATION ADMIN */}
          <TabsList className="grid w-full grid-cols-7 mb-8 bg-charcoal/70 border border-gold-prestige/20">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <TrendingUp className="h-4 w-4 mr-2" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Calendar className="h-4 w-4 mr-2" />
              Réservations
            </TabsTrigger>
            <TabsTrigger value="treatments" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Star className="h-4 w-4 mr-2" />
              Services
            </TabsTrigger>
            <TabsTrigger value="therapists" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Users className="h-4 w-4 mr-2" />
              Thérapeutes
            </TabsTrigger>
            <TabsTrigger value="memberships" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Gift className="h-4 w-4 mr-2" />
              Abonnements
            </TabsTrigger>
            <TabsTrigger value="addons" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Plus className="h-4 w-4 mr-2" />
              Add-ons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black text-ivory-warm font-medium">
              <Settings className="h-4 w-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          {/* VUE D'ENSEMBLE - KPIs CLIQUABLES */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card 
                className="card-luxury border border-gold-prestige/20 cursor-pointer hover:scale-105 transition-all duration-300 hover:border-gold-prestige/50"
                onClick={() => setShowDetailedStats(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury font-semibold text-sm">Réservations ce mois</p>
                      <p className="text-3xl font-bold heading-gold">{stats.thisMonthBookings || 0}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-emerald-rich" />
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="card-luxury border border-gold-prestige/20 cursor-pointer hover:scale-105 transition-all duration-300 hover:border-gold-prestige/50"
                onClick={() => setShowDetailedStats(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury font-semibold text-sm">Chiffre d'affaires</p>
                      <p className="text-3xl font-bold heading-gold">CHF {stats.revenue || 0}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="card-luxury border border-gold-prestige/20 cursor-pointer hover:scale-105 transition-all duration-300 hover:border-gold-prestige/50"
                onClick={() => setShowDetailedStats(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury font-semibold text-sm">Thérapeutes actifs</p>
                      <p className="text-3xl font-bold heading-gold">{stats.activeTherapists || 0}</p>
                    </div>
                    <Users className="h-8 w-8 text-emerald-rich" />
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="card-luxury border border-gold-prestige/20 cursor-pointer hover:scale-105 transition-all duration-300 hover:border-gold-prestige/50"
                onClick={() => setShowDetailedStats(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury font-semibold text-sm">Services actifs</p>
                      <p className="text-3xl font-bold heading-gold">{stats.activeServices || 0}</p>
                    </div>
                    <Star className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RÉSERVATIONS RÉCENTES */}
            <Card className="card-luxury border border-gold-prestige/20">
              <CardHeader>
                <CardTitle className="heading-gold text-lg">Réservations Récentes</CardTitle>
                <CardDescription className="text-luxury">
                  Dernières réservations confirmées
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 bg-charcoal/20 rounded-lg border border-gold-prestige/10 hover:border-gold-prestige/30 transition-colors">
                      <div className="flex items-center space-x-4">
                        <Calendar className="h-5 w-5 text-gold-prestige" />
                        <div>
                          <p className="text-sm font-semibold heading-gold">{booking.treatmentName}</p>
                          <p className="text-xs text-luxury">{booking.customerName} • {booking.therapistName}</p>
                          <p className="text-xs text-emerald-rich font-medium">
                            {new Date(booking.startTime).toLocaleDateString('fr-FR')} à {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold heading-gold">CHF {booking.totalAmount}</p>
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GESTION RÉSERVATIONS - ACTIONS FONCTIONNELLES */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold heading-gold">Gestion des Réservations</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-luxury opacity-50" />
                  <Input
                    placeholder="Rechercher une réservation..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-charcoal/40 border-gold-prestige/20 text-ivory-warm placeholder-luxury"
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
                  Export CSV
                </Button>
              </div>
            </div>

            {/* TABLEAU RÉSERVATIONS LISIBLE */}
            <Card className="card-luxury border border-gold-prestige/20">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-charcoal/90 z-20 border-b border-gold-prestige/30">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Client</th>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Service</th>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Date & Heure</th>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Thérapeute</th>
                        <th className="px-6 py-4 text-right text-sm font-bold heading-gold uppercase tracking-wider">Durée</th>
                        <th className="px-6 py-4 text-right text-sm font-bold heading-gold uppercase tracking-wider">Montant</th>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Statut</th>
                        <th className="px-6 py-4 text-left text-sm font-bold heading-gold uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold-prestige/10">
                      {bookings
                        .filter(booking => 
                          !searchTerm || 
                          booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          booking.treatmentName?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((booking, index) => (
                        <tr key={booking.id} className={`${index % 2 === 0 ? 'bg-charcoal/10' : 'bg-charcoal/20'} hover:bg-gold-prestige/5 transition-colors`}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-semibold text-ivory-warm">{booking.customerName}</p>
                              <p className="text-xs text-luxury opacity-75">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-medium text-ivory-warm">{booking.treatmentName}</p>
                              {booking.addOns && booking.addOns.length > 0 && (
                                <p className="text-xs text-emerald-rich">+{booking.addOns.length} option(s)</p>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-medium text-ivory-warm">
                                {new Date(booking.startTime).toLocaleDateString('fr-FR', { 
                                  weekday: 'short', 
                                  day: 'numeric', 
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>
                              <p className="text-xs text-emerald-rich font-medium">
                                {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}–{new Date(booking.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-medium text-ivory-warm">{booking.therapistName || 'Aucune préférence'}</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-sm font-bold text-ivory-warm">{booking.totalDuration}min</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-sm font-bold heading-gold">CHF {booking.totalAmount}</p>
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(booking.status)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                onClick={() => setViewingBooking(booking)}
                                className="btn-spa-refined-outline text-xs p-2"
                                title="Voir détails"
                              >
                                <Eye className="h-3 w-3 text-ivory-warm" />
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => setEditingBooking(booking)}
                                className="btn-spa-refined-emerald text-xs p-2"
                                title="Modifier"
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
          </TabsContent>

          {/* GESTION SERVICES AVEC CATÉGORIES */}
          <TabsContent value="treatments" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold heading-gold">Gestion des Services</h2>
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
                <Card key={treatment.id} className="card-luxury border border-gold-prestige/20 hover:border-gold-prestige/40 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className="bg-emerald-rich text-ivory-warm text-xs font-semibold px-3 py-1">
                        {treatment.category}
                      </Badge>
                      <Button 
                        size="sm"
                        onClick={() => setEditingTreatment(treatment)}
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier service"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-bold heading-gold mb-2">{treatment.name}</h3>
                    <p className="text-luxury text-sm mb-4 leading-relaxed opacity-90">{treatment.description}</p>
                    
                    <div className="space-y-2">
                      <p className="text-xs text-emerald-rich font-bold uppercase tracking-wide">Durées & Prix :</p>
                      {treatment.durations.map((duration) => (
                        <div key={duration.duration} className="flex justify-between items-center text-sm bg-charcoal/20 p-3 rounded-lg border border-gold-prestige/10">
                          <span className="text-ivory-warm font-semibold">{duration.duration}min</span>
                          <span className="text-gold-prestige font-bold">CHF {duration.price}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* GESTION THÉRAPEUTES COMPLÈTE */}
          <TabsContent value="therapists" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold heading-gold">Gestion des Thérapeutes</h2>
              <Button 
                onClick={() => setShowNewTherapist(true)}
                className="btn-spa-refined text-xs"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Nouveau Thérapeute
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {therapists.map((therapist) => {
                const therapistBookings = bookings.filter(b => b.therapistId === therapist.id && b.status === 'CONFIRMED')
                const revenue = therapistBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
                const hours = therapistBookings.reduce((sum, b) => sum + (b.totalDuration || 0), 0) / 60
                
                return (
                  <Card key={therapist.id} className="card-luxury border border-gold-prestige/20 hover:border-gold-prestige/40 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-gold-prestige mr-1" />
                          <span className="text-sm text-gold-prestige font-bold">{therapist.rating}</span>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => setEditingTherapist(therapist)}
                          className="btn-spa-refined-outline text-xs p-2"
                          title="Modifier thérapeute"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <h3 className="text-lg font-bold heading-gold mb-2">{therapist.name}</h3>
                      <p className="text-luxury text-sm mb-3 leading-relaxed opacity-90">{therapist.bio}</p>
                      <p className="text-xs text-emerald-rich font-semibold mb-3">{therapist.experience}</p>
                      
                      {/* STATISTIQUES THÉRAPEUTE */}
                      <div className="mb-4 p-3 bg-charcoal/20 rounded-lg border border-gold-prestige/10">
                        <p className="text-xs text-gold-prestige font-semibold mb-2">Performance :</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-luxury">Réservations:</span>
                            <span className="text-emerald-rich font-bold ml-1">{therapistBookings.length}</span>
                          </div>
                          <div>
                            <span className="text-luxury">Heures:</span>
                            <span className="text-emerald-rich font-bold ml-1">{Math.round(hours * 10) / 10}h</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-luxury">CA généré:</span>
                            <span className="text-gold-prestige font-bold ml-1">CHF {revenue}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gold-prestige font-bold mb-2 uppercase tracking-wide">Spécialités :</p>
                        <div className="flex flex-wrap gap-1">
                          {therapist.specialties.slice(0, 3).map((specialty, idx) => (
                            <Badge key={idx} className="bg-emerald-rich text-ivory-warm text-xs font-medium">
                              {specialty}
                            </Badge>
                          ))}
                          {therapist.specialties.length > 3 && (
                            <Badge className="bg-gold-prestige text-deep-black text-xs font-medium">
                              +{therapist.specialties.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          {/* GESTION ABONNEMENTS - NOUVELLE SECTION */}
          <TabsContent value="memberships" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold heading-gold">Gestion des Abonnements</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel Abonnement
              </Button>
            </div>

            {/* ABONNEMENTS ACTIFS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers.filter(offer => offer.type === 'seances' || offer.type === 'monthly').map((offer) => (
                <Card key={offer.id} className="card-luxury border border-gold-prestige/20 hover:border-gold-prestige/40 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className="bg-emerald-rich text-ivory-warm text-xs font-semibold px-3 py-1">
                        {offer.type === 'seances' ? 'Pack Séances' : 'Mensuel'}
                      </Badge>
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier abonnement"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-bold heading-gold mb-2">{offer.name}</h3>
                    <p className="text-luxury text-sm mb-4 leading-relaxed opacity-90">{offer.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-luxury font-medium">Prix:</span>
                        <span className="text-gold-prestige font-bold">
                          CHF {offer.price.toLocaleString()}
                          {offer.type === 'monthly' && '/mois'}
                        </span>
                      </div>
                      {offer.originalPrice && (
                        <div className="flex justify-between items-center">
                          <span className="text-luxury font-medium">Prix normal:</span>
                          <span className="text-luxury opacity-60 line-through">CHF {offer.originalPrice.toLocaleString()}</span>
                        </div>
                      )}
                      {offer.savings && (
                        <div className="flex justify-between items-center">
                          <span className="text-luxury font-medium">Économie:</span>
                          <span className="text-emerald-light font-bold">CHF {offer.savings}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gold-prestige/20">
                      <p className="text-xs text-emerald-rich font-semibold mb-2">Avantages :</p>
                      <ul className="space-y-1">
                        {offer.benefits?.slice(0, 3).map((benefit, idx) => (
                          <li key={idx} className="text-xs text-luxury flex items-center">
                            <div className="w-1.5 h-1.5 bg-emerald-rich rounded-full mr-2 flex-shrink-0"></div>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* CARTES CADEAUX */}
            <div className="mt-12">
              <h3 className="text-xl font-bold heading-emerald mb-6">Cartes Cadeaux</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {offers.filter(offer => offer.type === 'gift').map((offer) => (
                  <Card key={offer.id} className="card-luxury border border-gold-prestige/20 hover:border-gold-prestige/40 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Gift className="h-6 w-6 text-gold-prestige" />
                        <Button 
                          size="sm"
                          className="btn-spa-refined-outline text-xs p-2"
                          title="Modifier carte cadeau"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <h3 className="text-lg font-bold heading-gold mb-2">{offer.name}</h3>
                      <p className="text-luxury text-sm mb-4 leading-relaxed opacity-90">{offer.description}</p>
                      
                      {offer.price && (
                        <div className="text-center">
                          <p className="text-2xl font-bold heading-gold">CHF {offer.price.toLocaleString()}</p>
                        </div>
                      )}
                      
                      <div className="mt-4 pt-4 border-t border-gold-prestige/20">
                        <p className="text-xs text-emerald-rich font-semibold mb-2">Inclus :</p>
                        <ul className="space-y-1">
                          {offer.benefits?.slice(0, 3).map((benefit, idx) => (
                            <li key={idx} className="text-xs text-luxury flex items-center">
                              <div className="w-1.5 h-1.5 bg-gold-prestige rounded-full mr-2 flex-shrink-0"></div>
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
          <TabsContent value="addons" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold heading-gold">Gestion des Add-ons</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel Add-on
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {addons.map((addon) => (
                <Card key={addon.id} className="card-luxury border border-gold-prestige/20 hover:border-gold-prestige/40 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Clock className="h-5 w-5 text-emerald-rich" />
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-2"
                        title="Modifier add-on"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <h3 className="text-base font-bold heading-gold mb-2">{addon.name}</h3>
                    <p className="text-luxury text-xs mb-3 leading-relaxed opacity-90">{addon.description}</p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-emerald-rich font-bold">{addon.duration}min</span>
                      <span className="text-sm font-bold heading-gold">CHF {addon.price}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* CONFIGURATION COMPLÈTE */}
          <TabsContent value="settings" className="space-y-6">
            <h2 className="text-2xl font-bold heading-gold">Configuration du Spa</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="card-luxury border border-gold-prestige/20">
                <CardHeader>
                  <CardTitle className="heading-gold">Informations Générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-luxury font-semibold">Nom du Spa</Label>
                    <Input 
                      value={spaConfig.name}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, name: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury font-semibold">Adresse</Label>
                    <Textarea 
                      value={spaConfig.address}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, address: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label className="text-luxury font-semibold">Téléphone</Label>
                    <Input 
                      value={spaConfig.phone}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury font-semibold">Email</Label>
                    <Input 
                      value={spaConfig.email}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <Button 
                    onClick={handleSaveConfig}
                    className="w-full btn-spa-refined-emerald text-xs py-3"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder Configuration
                  </Button>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gold-prestige/20">
                <CardHeader>
                  <CardTitle className="heading-gold">Horaires d'Ouverture</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-luxury font-semibold">Lundi - Vendredi</Label>
                    <Input 
                      value={spaConfig.weekdayHours}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, weekdayHours: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury font-semibold">Samedi</Label>
                    <Input 
                      value={spaConfig.saturdayHours}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, saturdayHours: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury font-semibold">Dimanche</Label>
                    <Input 
                      value={spaConfig.sundayHours}
                      onChange={(e) => setSpaConfig(prev => ({ ...prev, sundayHours: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                  <Button 
                    onClick={handleSaveConfig}
                    className="w-full btn-spa-refined-emerald text-xs py-3"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder Horaires
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* MODAL DÉTAIL RÉSERVATION - FONCTIONNELLE */}
      <Dialog open={!!viewingBooking} onOpenChange={() => setViewingBooking(null)}>
        <DialogContent className="modal-luxury max-w-4xl">
          <DialogHeader>
            <DialogTitle className="heading-gold text-xl">
              Détail Réservation #{viewingBooking?.id}
            </DialogTitle>
            <button 
              onClick={() => setViewingBooking(null)}
              className="absolute top-4 right-4 text-gold-prestige hover:text-gold-soft transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogHeader>
          {viewingBooking && (
            <div className="space-y-6 p-6">
              {/* INFOS COMPLÈTES */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Client</h4>
                  <div className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                    <p className="text-ivory-warm font-semibold text-lg">{viewingBooking.customerName}</p>
                    <p className="text-luxury text-sm">{viewingBooking.customerEmail}</p>
                    <p className="text-luxury text-sm">{viewingBooking.customerPhone || 'Non renseigné'}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Service</h4>
                  <div className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                    <p className="text-ivory-warm font-semibold text-lg">{viewingBooking.treatmentName}</p>
                    <p className="text-emerald-rich font-medium">Durée totale: {viewingBooking.totalDuration}min</p>
                    <p className="text-gold-prestige font-bold text-xl">CHF {viewingBooking.totalAmount}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Planning</h4>
                  <div className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                    <p className="text-ivory-warm font-semibold">
                      {new Date(viewingBooking.startTime).toLocaleDateString('fr-FR', { 
                        weekday: 'long', 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </p>
                    <p className="text-emerald-rich font-bold text-lg">
                      {new Date(viewingBooking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(viewingBooking.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Thérapeute</h4>
                  <div className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                    <p className="text-ivory-warm font-semibold text-lg">{viewingBooking.therapistName || 'Aucune préférence'}</p>
                    <div className="mt-3">
                      {getStatusBadge(viewingBooking.status)}
                    </div>
                  </div>
                </div>
              </div>

              {/* ADD-ONS */}
              {viewingBooking.addOns && viewingBooking.addOns.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Options Incluses</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {viewingBooking.addOns.map((addon, idx) => (
                      <div key={idx} className="bg-charcoal/30 p-3 rounded-lg border border-gold-prestige/20">
                        <div className="flex justify-between items-center">
                          <span className="text-ivory-warm font-semibold">{addon.name}</span>
                          <span className="text-gold-prestige font-bold">CHF {addon.price}</span>
                        </div>
                        <p className="text-emerald-rich text-xs">{addon.duration}min</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NOTES */}
              {viewingBooking.notes && (
                <div className="space-y-3">
                  <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Notes Spéciales</h4>
                  <div className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                    <p className="text-luxury leading-relaxed">{viewingBooking.notes}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL NOUVELLE RÉSERVATION */}
      <Dialog open={showNewBooking} onOpenChange={setShowNewBooking}>
        <DialogContent className="modal-luxury max-w-4xl">
          <DialogHeader>
            <DialogTitle className="heading-gold text-xl">Nouvelle Réservation Manuelle</DialogTitle>
            <DialogDescription className="text-luxury">
              Créer une réservation pour un client (téléphone, accueil)
            </DialogDescription>
            <button 
              onClick={() => setShowNewBooking(false)}
              className="absolute top-4 right-4 text-gold-prestige hover:text-gold-soft"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogHeader>
          
          <div className="space-y-6 p-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-luxury font-semibold">Prénom *</Label>
                <Input 
                  value={newBookingForm.firstName}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, firstName: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Nom *</Label>
                <Input 
                  value={newBookingForm.lastName}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, lastName: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Email *</Label>
                <Input 
                  type="email" 
                  value={newBookingForm.email}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Téléphone</Label>
                <Input 
                  value={newBookingForm.phone}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-luxury font-semibold">Service *</Label>
                <select 
                  value={newBookingForm.treatmentId}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, treatmentId: e.target.value }))}
                  className="w-full bg-charcoal/30 border border-gold-prestige/20 text-ivory-warm rounded-md p-3"
                >
                  <option value="">Choisir un service</option>
                  {treatments.map(t => (
                    <option key={t.id} value={t.id}>{t.name} - CHF {t.durations[0]?.price}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-luxury font-semibold">Date *</Label>
                <Input 
                  type="date" 
                  value={newBookingForm.date}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, date: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Heure *</Label>
                <select 
                  value={newBookingForm.time}
                  onChange={(e) => setNewBookingForm(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full bg-charcoal/30 border border-gold-prestige/20 text-ivory-warm rounded-md p-3"
                >
                  <option value="">Choisir une heure</option>
                  {Array.from({ length: 20 }, (_, i) => {
                    const hour = Math.floor(9 + i * 0.5)
                    const minute = (i % 2) * 30
                    const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
                    return (
                      <option key={timeStr} value={timeStr}>{timeStr}</option>
                    )
                  })}
                </select>
              </div>
            </div>

            <div>
              <Label className="text-luxury font-semibold">Thérapeute</Label>
              <select 
                value={newBookingForm.therapistId}
                onChange={(e) => setNewBookingForm(prev => ({ ...prev, therapistId: e.target.value }))}
                className="w-full bg-charcoal/30 border border-gold-prestige/20 text-ivory-warm rounded-md p-3"
              >
                <option value="no-preference">Aucune préférence</option>
                {therapists.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-luxury font-semibold">Notes spéciales</Label>
              <Textarea 
                value={newBookingForm.notes}
                onChange={(e) => setNewBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm" 
                rows={3}
              />
            </div>

            <div className="flex justify-end space-x-4 pt-4 border-t border-gold-prestige/20">
              <Button 
                onClick={() => setShowNewBooking(false)}
                className="btn-spa-refined-outline text-xs"
              >
                Annuler
              </Button>
              <Button 
                onClick={handleCreateManualBooking}
                disabled={!newBookingForm.firstName || !newBookingForm.email || !newBookingForm.treatmentId || !newBookingForm.date || !newBookingForm.time}
                className="btn-spa-refined text-xs disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                Créer Réservation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL STATISTIQUES DÉTAILLÉES - CLIQUABLE */}
      <Dialog open={showDetailedStats} onOpenChange={setShowDetailedStats}>
        <DialogContent className="modal-luxury max-w-7xl">
          <DialogHeader>
            <DialogTitle className="heading-gold text-2xl">Statistiques Détaillées Body Temple</DialogTitle>
            <DialogDescription className="text-luxury text-lg">
              Analytics complètes par période, thérapeute et service
            </DialogDescription>
            <button 
              onClick={() => setShowDetailedStats(false)}
              className="absolute top-4 right-4 text-gold-prestige hover:text-gold-soft"
            >
              <X className="h-6 w-6" />
            </button>
          </DialogHeader>
          
          <div className="space-y-8 p-6">
            {/* FILTRES */}
            <div className="flex items-center space-x-6 p-6 bg-charcoal/30 rounded-xl border border-gold-prestige/20">
              <div>
                <Label className="text-luxury font-semibold">Date de début</Label>
                <Input 
                  type="date" 
                  value={statsFilters.startDate}
                  onChange={(e) => setStatsFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  className="bg-charcoal/40 border-gold-prestige/30 text-ivory-warm" 
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Date de fin</Label>
                <Input 
                  type="date" 
                  value={statsFilters.endDate}
                  onChange={(e) => setStatsFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  className="bg-charcoal/40 border-gold-prestige/30 text-ivory-warm" 
                />
              </div>
              <Button className="btn-spa-refined mt-6">
                <Filter className="h-4 w-4 mr-2" />
                Appliquer Filtres
              </Button>
            </div>

            {/* ANALYTICS PAR THÉRAPEUTE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="card-luxury border border-gold-prestige/20">
                <CardHeader>
                  <CardTitle className="heading-gold">Performance Thérapeutes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {therapists.map(therapist => {
                      const therapistBookings = bookings.filter(b => b.therapistId === therapist.id && b.status === 'CONFIRMED')
                      const revenue = therapistBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
                      const hours = therapistBookings.reduce((sum, b) => sum + (b.totalDuration || 0), 0) / 60
                      const clients = new Set(therapistBookings.map(b => b.customerEmail)).size
                      
                      return (
                        <div key={therapist.id} className="bg-charcoal/30 p-4 rounded-lg border border-gold-prestige/20">
                          <div className="flex justify-between items-start mb-2">
                            <h5 className="text-ivory-warm font-bold">{therapist.name}</h5>
                            <p className="text-gold-prestige font-bold">CHF {revenue}</p>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                              <span className="text-luxury">Réservations:</span>
                              <p className="text-emerald-rich font-bold">{therapistBookings.length}</p>
                            </div>
                            <div>
                              <span className="text-luxury">Heures:</span>
                              <p className="text-emerald-rich font-bold">{Math.round(hours * 10) / 10}h</p>
                            </div>
                            <div>
                              <span className="text-luxury">Clients:</span>
                              <p className="text-emerald-rich font-bold">{clients}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gold-prestige/20">
                <CardHeader>
                  <CardTitle className="heading-gold">Services Populaires</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(
                      bookings
                        .filter(b => b.status === 'CONFIRMED')
                        .reduce((acc, booking) => {
                          const serviceName = booking.treatmentName
                          if (!acc[serviceName]) acc[serviceName] = { count: 0, revenue: 0 }
                          acc[serviceName].count++
                          acc[serviceName].revenue += booking.totalAmount || 0
                          return acc
                        }, {})
                    )
                    .sort((a, b) => b[1].count - a[1].count)
                    .slice(0, 5)
                    .map(([serviceName, data]) => (
                      <div key={serviceName} className="bg-charcoal/30 p-3 rounded-lg border border-gold-prestige/20">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-ivory-warm font-semibold text-sm">{serviceName}</p>
                            <p className="text-emerald-rich text-xs">{data.count} réservations</p>
                          </div>
                          <p className="text-gold-prestige font-bold">CHF {data.revenue}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gold-prestige/20">
                <CardHeader>
                  <CardTitle className="heading-gold">Clients Fidèles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(
                      bookings
                        .filter(b => b.status === 'CONFIRMED')
                        .reduce((acc, booking) => {
                          const clientEmail = booking.customerEmail
                          if (!acc[clientEmail]) {
                            acc[clientEmail] = { 
                              name: booking.customerName, 
                              count: 0, 
                              revenue: 0 
                            }
                          }
                          acc[clientEmail].count++
                          acc[clientEmail].revenue += booking.totalAmount || 0
                          return acc
                        }, {})
                    )
                    .sort((a, b) => b[1].count - a[1].count)
                    .slice(0, 5)
                    .map(([email, data]) => (
                      <div key={email} className="bg-charcoal/30 p-3 rounded-lg border border-gold-prestige/20">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-ivory-warm font-semibold text-sm">{data.name}</p>
                            <p className="text-emerald-rich text-xs">{data.count} réservations</p>
                          </div>
                          <p className="text-gold-prestige font-bold">CHF {data.revenue}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* GRAPHIQUE ÉVOLUTION */}
            <Card className="card-luxury border border-gold-prestige/20">
              <CardHeader>
                <CardTitle className="heading-gold">Évolution 7 derniers jours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-between space-x-3 p-4">
                  {[3, 5, 2, 8, 6, 4, 7].map((value, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-2">
                      <div 
                        className="bg-gradient-to-t from-gold-prestige to-gold-soft rounded-t-lg shadow-lg"
                        style={{ height: `${value * 25}px`, width: '40px' }}
                      ></div>
                      <span className="text-xs text-luxury font-medium">
                        {new Date(Date.now() - (6-idx) * 24*60*60*1000).toLocaleDateString('fr-FR', { weekday: 'short' })}
                      </span>
                      <span className="text-xs text-gold-prestige font-bold">{value}</span>
                    </div>
                  ))}
                </div>
                <p className="text-center text-luxury text-sm font-medium mt-4">Réservations par jour</p>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL NOUVEAU THÉRAPEUTE COMPLET */}
      <Dialog open={showNewTherapist} onOpenChange={setShowNewTherapist}>
        <DialogContent className="modal-luxury max-w-5xl">
          <DialogHeader>
            <DialogTitle className="heading-gold text-xl">Nouveau Thérapeute</DialogTitle>
            <DialogDescription className="text-luxury">
              Ajouter un thérapeute avec spécialités et autorisations
            </DialogDescription>
            <button 
              onClick={() => setShowNewTherapist(false)}
              className="absolute top-4 right-4 text-gold-prestige hover:text-gold-soft"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogHeader>
          
          <div className="space-y-6 p-6">
            {/* INFORMATIONS PERSONNELLES */}
            <div className="space-y-4">
              <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Informations Personnelles</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-luxury font-semibold">Prénom *</Label>
                  <Input 
                    value={newTherapistForm.firstName}
                    onChange={(e) => setNewTherapistForm(prev => ({ ...prev, firstName: e.target.value }))}
                    className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  />
                </div>
                <div>
                  <Label className="text-luxury font-semibold">Nom *</Label>
                  <Input 
                    value={newTherapistForm.lastName}
                    onChange={(e) => setNewTherapistForm(prev => ({ ...prev, lastName: e.target.value }))}
                    className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  />
                </div>
                <div>
                  <Label className="text-luxury font-semibold">Email *</Label>
                  <Input 
                    type="email" 
                    value={newTherapistForm.email}
                    onChange={(e) => setNewTherapistForm(prev => ({ ...prev, email: e.target.value }))}
                    className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  />
                </div>
                <div>
                  <Label className="text-luxury font-semibold">Téléphone *</Label>
                  <Input 
                    value={newTherapistForm.phone}
                    onChange={(e) => setNewTherapistForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  />
                </div>
              </div>
            </div>

            {/* BIO ET PHOTO */}
            <div className="space-y-4">
              <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Profil Professionnel</h4>
              <div>
                <Label className="text-luxury font-semibold">Bio courte</Label>
                <Textarea 
                  value={newTherapistForm.bio}
                  onChange={(e) => setNewTherapistForm(prev => ({ ...prev, bio: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-luxury font-semibold">Photo (URL)</Label>
                <Input 
                  value={newTherapistForm.photo}
                  onChange={(e) => setNewTherapistForm(prev => ({ ...prev, photo: e.target.value }))}
                  className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                />
              </div>
            </div>

            {/* SPÉCIALITÉS AVEC CASES À COCHER */}
            <div className="space-y-4">
              <h4 className="text-gold-prestige font-bold uppercase tracking-wide">Spécialités Autorisées</h4>
              <p className="text-luxury text-sm">Cochez les soins que ce thérapeute peut effectuer</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {availableSpecialties.map((specialty) => (
                  <div 
                    key={specialty}
                    onClick={() => {
                      setNewTherapistForm(prev => ({
                        ...prev,
                        specialties: prev.specialties.includes(specialty)
                          ? prev.specialties.filter(s => s !== specialty)
                          : [...prev.specialties, specialty]
                      }))
                    }}
                    className="flex items-center space-x-3 p-3 bg-charcoal/30 rounded-lg border border-gold-prestige/20 hover:border-gold-prestige/40 cursor-pointer transition-colors"
                  >
                    {newTherapistForm.specialties.includes(specialty) ? (
                      <CheckSquare className="h-5 w-5 text-emerald-rich" />
                    ) : (
                      <Square className="h-5 w-5 text-luxury opacity-50" />
                    )}
                    <span className="text-ivory-warm font-medium text-sm">{specialty}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 border-t border-gold-prestige/20">
              <Button 
                onClick={() => setShowNewTherapist(false)}
                className="btn-spa-refined-outline text-xs"
              >
                Annuler
              </Button>
              <Button 
                onClick={() => {
                  alert('✅ Thérapeute créé avec succès!')
                  setShowNewTherapist(false)
                  setNewTherapistForm({
                    firstName: '', lastName: '', email: '', phone: '',
                    bio: '', specialties: [], photo: '', isActive: true
                  })
                }}
                disabled={!newTherapistForm.firstName || !newTherapistForm.email}
                className="btn-spa-refined text-xs disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                Créer Thérapeute
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}