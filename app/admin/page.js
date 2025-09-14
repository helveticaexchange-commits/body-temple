'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  Download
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

  // EXPORTER CSV
  const exportBookingsCSV = () => {
    const csvData = bookings.map(booking => [
      booking.id,
      new Date(booking.createdAt).toISOString().split('T')[0],
      booking.customerName,
      booking.customerEmail,
      booking.customerPhone || '',
      booking.treatmentName,
      booking.addOns?.map(a => a.name).join('; ') || '',
      booking.therapistName || 'Aucune préférence',
      new Date(booking.startTime).toISOString(),
      new Date(booking.endTime).toISOString(),
      booking.totalDuration,
      booking.totalAmount,
      booking.status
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
    a.click()
    URL.revokeObjectURL(url)
    alert('✅ Export CSV téléchargé avec succès!')
  }

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* HEADER ADMIN */}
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
          {/* NAVIGATION ADMIN */}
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

          {/* VUE D'ENSEMBLE */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform">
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

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform">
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

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform">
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

              <Card className="card-luxury cursor-pointer hover:scale-105 transition-transform">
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
                    <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Calendar className="h-5 w-5 text-gold-prestige" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-100">{booking.treatmentName}</p>
                          <p className="text-xs text-gray-400">{booking.customerName}</p>
                          <p className="text-xs text-emerald-400">
                            {new Date(booking.startTime).toLocaleDateString('fr-FR')}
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

          {/* GESTION RÉSERVATIONS */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Réservations</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-600 text-gray-100"
                  />
                </div>
                <Button 
                  onClick={exportBookingsCSV}
                  className="btn-spa-refined-outline text-xs"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            {/* TABLEAU RÉSERVATIONS */}
            <Card className="card-luxury">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-gray-900 z-10 border-b border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Client</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Service</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Date & Heure</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Thérapeute</th>
                        <th className="px-6 py-4 text-right text-sm font-semibold text-gray-100">Durée</th>
                        <th className="px-6 py-4 text-right text-sm font-semibold text-gray-100">Montant</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Statut</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">Actions</th>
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
                        <tr key={booking.id} className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-850'} hover:bg-gray-750`}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-medium text-gray-100">{booking.customerName}</p>
                              <p className="text-xs text-gray-400">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-100">{booking.treatmentName}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm text-gray-100">
                                {new Date(booking.startTime).toLocaleDateString('fr-FR')}
                              </p>
                              <p className="text-xs text-emerald-400">
                                {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-100">{booking.therapistName || 'Aucune préférence'}</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-sm text-gray-100 font-medium">{booking.totalDuration}min</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-sm font-semibold text-gold-prestige">CHF {booking.totalAmount}</p>
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(booking.status)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                className="btn-spa-refined-outline text-xs p-2"
                                title="Voir détails"
                              >
                                <Eye className="h-3 w-3 text-gray-200" />
                              </Button>
                              <Button 
                                size="sm" 
                                className="btn-spa-refined-outline text-xs p-2"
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
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Service
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatments.map((treatment) => (
                <Card key={treatment.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className="bg-emerald-700 text-gray-100 text-xs">
                        {treatment.category}
                      </Badge>
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-2"
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-100 mb-2">{treatment.name}</h3>
                    <p className="text-gray-400 text-sm mb-4">{treatment.description}</p>
                    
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

          {/* GESTION THÉRAPEUTES */}
          <TabsContent value="therapists" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-100">Gestion des Thérapeutes</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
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
                        className="btn-spa-refined-outline text-xs p-2"
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-100 mb-2">{therapist.name}</h3>
                    <p className="text-gray-400 text-sm mb-3">{therapist.bio}</p>
                    <p className="text-xs text-emerald-400 font-medium mb-3">{therapist.experience}</p>
                    
                    <div>
                      <p className="text-xs text-gold-prestige font-semibold mb-2">Spécialités :</p>
                      <div className="flex flex-wrap gap-1">
                        {therapist.specialties.slice(0, 3).map((specialty, idx) => (
                          <Badge key={idx} className="bg-gray-700 text-gray-200 text-xs">
                            {specialty}
                          </Badge>
                        ))}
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
                      >
                        <Edit className="h-3 w-3 text-gray-200" />
                      </Button>
                    </div>
                    
                    <h3 className="text-base font-semibold text-gray-100 mb-2">{addon.name}</h3>
                    <p className="text-gray-400 text-xs mb-3">{addon.description}</p>
                    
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
                    <Input 
                      defaultValue="Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                    />
                  </div>
                  <Button className="w-full btn-spa-refined-emerald text-xs">
                    Sauvegarder
                  </Button>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700">
                <CardHeader>
                  <CardTitle className="text-gray-100">Horaires</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-gray-300 text-sm">Lundi - Vendredi</Label>
                    <Input 
                      defaultValue="09:00 - 19:00"
                      className="bg-gray-800 border-gray-600 text-gray-100"
                    />
                  </div>
                  <Button className="w-full btn-spa-refined-emerald text-xs">
                    Sauvegarder Horaires
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}