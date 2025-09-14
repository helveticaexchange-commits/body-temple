'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  Filter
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
  const [showNewTreatment, setShowNewTreatment] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Charger tous les données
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

      // Calculer statistiques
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
      averageBookingValue: thisMonthBookings.length > 0 ? (revenue / thisMonthBookings.length).toFixed(0) : 0,
      activeTherapists: therapists.filter(t => t.id !== 'no-preference').length,
      activeServices: treatments.length
    })
  }

  return (
    <div className="min-h-screen luxury-spa-bg">
      {/* HEADER ADMIN */}
      <div className="bg-charcoal/90 backdrop-blur-sm border-b border-gold-prestige/20 sticky top-0 z-50">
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
                <p className="text-gold-prestige text-sm">Dashboard Admin</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-rich text-ivory-warm">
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
          <TabsList className="grid w-full grid-cols-6 mb-8 bg-charcoal/50">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <TrendingUp className="h-4 w-4 mr-2" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <Calendar className="h-4 w-4 mr-2" />
              Réservations
            </TabsTrigger>
            <TabsTrigger value="treatments" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <Star className="h-4 w-4 mr-2" />
              Services
            </TabsTrigger>
            <TabsTrigger value="therapists" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <Users className="h-4 w-4 mr-2" />
              Thérapeutes
            </TabsTrigger>
            <TabsTrigger value="addons" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <Plus className="h-4 w-4 mr-2" />
              Add-ons
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gold-prestige data-[state=active]:text-deep-black">
              <Settings className="h-4 w-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          {/* VUE D'ENSEMBLE */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="card-luxury">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury text-sm">Réservations ce mois</p>
                      <p className="text-2xl heading-gold">{stats.thisMonthBookings || 0}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-emerald-rich" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury text-sm">Chiffre d'affaires</p>
                      <p className="text-2xl heading-gold">CHF {stats.revenue || 0}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury text-sm">Thérapeutes actifs</p>
                      <p className="text-2xl heading-gold">{stats.activeTherapists || 0}</p>
                    </div>
                    <Users className="h-8 w-8 text-emerald-rich" />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-luxury text-sm">Services actifs</p>
                      <p className="text-2xl heading-gold">{stats.activeServices || 0}</p>
                    </div>
                    <Star className="h-8 w-8 text-gold-prestige" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RÉSERVATIONS RÉCENTES */}
            <Card className="card-luxury">
              <CardHeader>
                <CardTitle className="heading-gold">Réservations Récentes</CardTitle>
                <CardDescription className="text-luxury">
                  Dernières réservations confirmées
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-charcoal/20 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Calendar className="h-5 w-5 text-gold-prestige" />
                        </div>
                        <div>
                          <p className="text-sm heading-gold">{booking.treatmentName}</p>
                          <p className="text-xs text-luxury">{booking.customerName} • {booking.therapistName}</p>
                          <p className="text-xs text-emerald-rich">
                            {new Date(booking.startTime).toLocaleDateString('fr-FR')} à {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm heading-gold">CHF {booking.totalAmount}</p>
                        <Badge className={booking.status === 'CONFIRMED' ? 'bg-emerald-rich text-ivory-warm' : 'bg-gold-prestige text-deep-black'}>
                          {booking.status}
                        </Badge>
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
              <h2 className="text-2xl heading-gold">Gestion des Réservations</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-luxury opacity-50" />
                  <Input
                    placeholder="Rechercher une réservation..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 form-field-spa"
                  />
                </div>
                <Button className="btn-spa-refined text-xs">
                  <Download className="h-4 w-4 mr-2" />
                  Exporter CSV
                </Button>
              </div>
            </div>

            {/* LISTE RÉSERVATIONS */}
            <Card className="card-luxury">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-charcoal/30">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Client</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Service</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Date & Heure</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Thérapeute</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Durée</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Montant</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Statut</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gold-prestige uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold-prestige/10">
                      {bookings
                        .filter(booking => 
                          !searchTerm || 
                          booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          booking.treatmentName?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((booking) => (
                        <tr key={booking.id} className="hover:bg-charcoal/10">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm heading-gold">{booking.customerName}</p>
                              <p className="text-xs text-luxury">{booking.customerEmail}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm text-luxury">{booking.treatmentName}</p>
                              {booking.addOns && booking.addOns.length > 0 && (
                                <p className="text-xs text-emerald-rich">+{booking.addOns.length} option(s)</p>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="text-sm text-luxury">
                                {new Date(booking.startTime).toLocaleDateString('fr-FR')}
                              </p>
                              <p className="text-xs text-emerald-rich">
                                {new Date(booking.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-sm text-luxury">{booking.therapistName || 'Aucune préférence'}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-sm text-luxury">{booking.totalDuration}min</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-sm heading-gold">CHF {booking.totalAmount}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge className={
                              booking.status === 'CONFIRMED' ? 'bg-emerald-rich text-ivory-warm' :
                              booking.status === 'PENDING' ? 'bg-gold-prestige text-deep-black' :
                              'bg-red-500 text-white'
                            }>
                              {booking.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                onClick={() => setEditingBooking(booking)}
                                className="btn-spa-refined-outline text-xs p-1"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => setEditingBooking(booking)}
                                className="btn-spa-refined-outline text-xs p-1"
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

          {/* GESTION SERVICES */}
          <TabsContent value="treatments" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl heading-gold">Gestion des Services</h2>
              <Button 
                onClick={() => setShowNewTreatment(true)}
                className="btn-spa-refined text-xs"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Service
              </Button>
            </div>

            {/* GRID SERVICES */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatments.map((treatment) => (
                <Card key={treatment.id} className="card-luxury">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className="bg-emerald-rich text-ivory-warm text-xs">
                        {treatment.category}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <Button 
                          size="sm"
                          onClick={() => setEditingTreatment(treatment)}
                          className="btn-spa-refined-outline text-xs p-1"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <h3 className="text-lg heading-gold mb-2">{treatment.name}</h3>
                    <p className="text-luxury text-sm mb-4">{treatment.description}</p>
                    
                    <div className="space-y-2">
                      <p className="text-xs text-emerald-rich font-medium">Durées & Prix :</p>
                      {treatment.durations.map((duration) => (
                        <div key={duration.duration} className="flex justify-between items-center text-xs">
                          <span className="text-luxury">{duration.duration}min</span>
                          <span className="text-gold-prestige font-medium">CHF {duration.price}</span>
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
              <h2 className="text-2xl heading-gold">Gestion des Thérapeutes</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Thérapeute
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {therapists.map((therapist) => (
                <Card key={therapist.id} className="card-luxury">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-gold-prestige mr-1" />
                        <span className="text-xs text-gold-prestige">{therapist.rating}</span>
                      </div>
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-1"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <h3 className="text-lg heading-gold mb-2">{therapist.name}</h3>
                    <p className="text-luxury text-sm mb-3">{therapist.bio}</p>
                    <p className="text-xs text-emerald-rich mb-3">{therapist.experience}</p>
                    
                    <div>
                      <p className="text-xs text-gold-prestige font-medium mb-2">Spécialités :</p>
                      <div className="flex flex-wrap gap-1">
                        {therapist.specialties.map((specialty, idx) => (
                          <Badge key={idx} className="bg-charcoal/30 text-luxury text-xs">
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
              <h2 className="text-2xl heading-gold">Gestion des Add-ons</h2>
              <Button className="btn-spa-refined text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel Add-on
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {addons.map((addon) => (
                <Card key={addon.id} className="card-luxury">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Clock className="h-5 w-5 text-emerald-rich" />
                      <Button 
                        size="sm"
                        className="btn-spa-refined-outline text-xs p-1"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <h3 className="text-base heading-gold mb-2">{addon.name}</h3>
                    <p className="text-luxury text-xs mb-3">{addon.description}</p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-emerald-rich">{addon.duration}min</span>
                      <span className="text-sm heading-gold">CHF {addon.price}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* CONFIGURATION */}
          <TabsContent value="settings" className="space-y-6">
            <h2 className="text-2xl heading-gold">Configuration du Spa</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="heading-gold">Informations Générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-luxury text-sm">Nom du Spa</Label>
                    <Input 
                      defaultValue="Body Temple Massage & Spa"
                      className="form-field-spa"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury text-sm">Adresse</Label>
                    <Textarea 
                      defaultValue="Chemin Louis-Hébert 2&#10;1213 Petit-Lancy&#10;4ème étage"
                      className="form-field-spa"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label className="text-luxury text-sm">Téléphone</Label>
                    <Input 
                      defaultValue="+41 XX XXX XX XX"
                      className="form-field-spa"
                    />
                  </div>
                  <div>
                    <Label className="text-luxury text-sm">Email</Label>
                    <Input 
                      defaultValue="info@bodytemple.com"
                      className="form-field-spa"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-luxury">
                <CardHeader>
                  <CardTitle className="heading-gold">Horaires d'Ouverture</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-luxury text-sm">Lundi - Vendredi</Label>
                      <Input 
                        defaultValue="09:00 - 19:00"
                        className="form-field-spa"
                      />
                    </div>
                    <div>
                      <Label className="text-luxury text-sm">Samedi</Label>
                      <Input 
                        defaultValue="09:00 - 17:00"
                        className="form-field-spa"
                      />
                    </div>
                    <div>
                      <Label className="text-luxury text-sm">Dimanche</Label>
                      <Input 
                        defaultValue="Fermé ou sur réservation"
                        className="form-field-spa"
                      />
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <Button className="w-full btn-spa-refined-emerald text-xs">
                      Sauvegarder Configuration
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}