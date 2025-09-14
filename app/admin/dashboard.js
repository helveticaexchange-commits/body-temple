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

  // BADGES STATUT COLORÉS
  const getStatusBadge = (status) => {
    const statusConfig = {
      'CONFIRMED': { bg: 'bg-green-700', text: 'text-white', label: 'Confirmé' },
      'PENDING': { bg: 'bg-orange-600', text: 'text-white', label: 'En attente' },
      'CANCELLED': { bg: 'bg-red-600', text: 'text-white', label: 'Annulé' },
      'REFUNDED': { bg: 'bg-blue-600', text: 'text-white', label: 'Remboursé' },
      'SUSPENDED': { bg: 'bg-gray-600', text: 'text-white', label: 'Suspendu' }
    }
    
    const config = statusConfig[status] || statusConfig['PENDING']
    
    return (
      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${config.bg} ${config.text}`}>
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
      ...csvData.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `body-temple-reservations-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    alert('✅ Export CSV téléchargé!')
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
                <h1 className="text-xl font-bold text-gold-prestige">Body Temple</h1>
                <p className="text-gold-prestige text-sm font-medium">Dashboard Admin</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-green-700 text-white font-semibold">MongoDB Connecté</Badge>
              <Button 
                onClick={() => window.location.href = '/'}
                className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-4 py-2 font-medium"
              >
                Voir le Site
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* NAVIGATION */}
          <TabsList className="grid w-full grid-cols-6 mb-8 bg-gray-800">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <TrendingUp className="h-4 w-4 mr-2" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <Calendar className="h-4 w-4 mr-2" />
              Réservations
            </TabsTrigger>
            <TabsTrigger value="treatments" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <Star className="h-4 w-4 mr-2" />
              Services
            </TabsTrigger>
            <TabsTrigger value="therapists" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <Users className="h-4 w-4 mr-2" />
              Thérapeutes
            </TabsTrigger>
            <TabsTrigger value="addons" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add-ons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-gray-900 text-white">
              <Settings className="h-4 w-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          {/* VUE D'ENSEMBLE */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="card-luxury border border-gray-700 cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 font-semibold">Réservations ce mois</p>
                      <p className="text-3xl font-bold text-gold-prestige">{stats.thisMonthBookings || 0}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700 cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 font-semibold">Chiffre d'affaires</p>
                      <p className="text-3xl font-bold text-gold-prestige">CHF {stats.revenue || 0}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700 cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 font-semibold">Thérapeutes actifs</p>
                      <p className="text-3xl font-bold text-gold-prestige">{stats.activeTherapists || 0}</p>
                    </div>
                    <Users className="h-8 w-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury border border-gray-700 cursor-pointer hover:scale-105 transition-transform">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-300 font-semibold">Services actifs</p>
                      <p className="text-3xl font-bold text-gold-prestige">{stats.activeServices || 0}</p>
                    </div>
                    <Star className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RÉSERVATIONS RÉCENTES */}
            <Card className="card-luxury border border-gray-700">
              <CardHeader>
                <CardTitle className="text-white font-bold text-lg">Réservations Récentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
                      <div className="flex items-center space-x-4">
                        <Calendar className="h-5 w-5 text-gold-prestige" />
                        <div>
                          <p className="text-white font-semibold">{booking.treatmentName}</p>
                          <p className="text-gray-300 text-sm">{booking.customerName}</p>
                          <p className="text-green-400 text-sm">
                            {new Date(booking.startTime).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-gold-prestige font-bold">CHF {booking.totalAmount}</p>
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* RÉSERVATIONS */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Gestion des Réservations</h2>
              <div className="flex space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <Button 
                  onClick={exportBookingsCSV}
                  className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-4 py-2"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            <Card className="card-luxury border border-gray-700">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-gray-900 border-b border-gray-600">
                      <tr>
                        <th className="px-6 py-4 text-left font-bold text-white">Client</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Service</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Date</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Thérapeute</th>
                        <th className="px-6 py-4 text-right font-bold text-white">Durée</th>
                        <th className="px-6 py-4 text-right font-bold text-white">Montant</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Statut</th>
                        <th className="px-6 py-4 text-left font-bold text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {bookings
                        .filter(booking => 
                          !searchTerm || 
                          booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((booking, index) => (
                        <tr key={booking.id} className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-850'} hover:bg-gray-750`}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-semibold">{booking.customerName}</p>
                              <p className="text-gray-400 text-sm">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-white font-medium">{booking.treatmentName}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-medium">
                                {new Date(booking.startTime).toLocaleDateString('fr-FR')}
                              </p>
                              <p className="text-green-400 text-sm font-medium">
                                {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-white font-medium">{booking.therapistName || 'Aucune préférence'}</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-white font-bold">{booking.totalDuration}min</p>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-gold-prestige font-bold">CHF {booking.totalAmount}</p>
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(booking.status)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                className="bg-gray-700 hover:bg-gray-600 text-white p-2"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                className="bg-green-700 hover:bg-green-600 text-white p-2"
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

          {/* AUTRES TABS SIMPLIFIÉS */}
          <TabsContent value="treatments">
            <h2 className="text-2xl font-bold text-white mb-6">Gestion des Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {treatments.map((treatment) => (
                <Card key={treatment.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <h3 className="text-white font-bold mb-2">{treatment.name}</h3>
                    <p className="text-gray-400 text-sm mb-4">{treatment.description}</p>
                    <Badge className="bg-green-700 text-white">{treatment.category}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="therapists">
            <h2 className="text-2xl font-bold text-white mb-6">Gestion des Thérapeutes</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {therapists.map((therapist) => (
                <Card key={therapist.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <h3 className="text-white font-bold mb-2">{therapist.name}</h3>
                    <p className="text-gray-400 text-sm">{therapist.bio}</p>
                    <p className="text-gold-prestige text-sm">★ {therapist.rating}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="addons">
            <h2 className="text-2xl font-bold text-white mb-6">Gestion des Add-ons</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {addons.map((addon) => (
                <Card key={addon.id} className="card-luxury border border-gray-700">
                  <CardContent className="p-6">
                    <h3 className="text-white font-bold mb-2">{addon.name}</h3>
                    <p className="text-gray-400 text-sm mb-2">{addon.description}</p>
                    <div className="flex justify-between">
                      <span className="text-green-400">{addon.duration}min</span>
                      <span className="text-gold-prestige font-bold">CHF {addon.price}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <h2 className="text-2xl font-bold text-white mb-6">Configuration</h2>
            <Card className="card-luxury border border-gray-700">
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label className="text-gray-300 font-semibold">Nom du Spa</Label>
                  <Input 
                    defaultValue="Body Temple Massage & Spa"
                    className="bg-gray-800 border-gray-600 text-white"
                  />
                </div>
                <Button className="bg-green-700 hover:bg-green-600 text-white">
                  Sauvegarder
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}