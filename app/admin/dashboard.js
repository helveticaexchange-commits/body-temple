'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Star, 
  Gift,
  Crown,
  Settings,
  BarChart3,
  PlusCircle,
  Edit,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({})
  const [bookings, setBookings] = useState([])
  const [memberships, setMemberships] = useState([])
  const [offers, setOffers] = useState([])
  const [giftCards, setGiftCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Formulaires d'édition
  const [editingOffer, setEditingOffer] = useState(null)
  const [editingGiftCard, setEditingGiftCard] = useState(null)
  const [showOfferForm, setShowOfferForm] = useState(false)
  const [showGiftCardForm, setShowGiftCardForm] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Charger les stats détaillées
      const statsResponse = await fetch('/api/admin/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Charger les réservations
      const bookingsResponse = await fetch('/api/bookings')
      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json()
        setBookings(bookingsData)
      }

      // Charger les memberships
      const membershipsResponse = await fetch('/api/admin/memberships')
      if (membershipsResponse.ok) {
        const membershipsData = await membershipsResponse.json()
        setMemberships(membershipsData.memberships || [])
      }

      // Charger les offres depuis la nouvelle API dynamique
      const offersResponse = await fetch('/api/offers')
      if (offersResponse.ok) {
        const offersData = await offersResponse.json()
        
        // Séparer les offres et cartes cadeaux
        const regularOffers = offersData.filter(offer => 
          !offer.category?.includes('carte_cadeau')
        )
        const giftCardsData = offersData.filter(offer => 
          offer.category?.includes('carte_cadeau')
        )
        
        setOffers(regularOffers)
        setGiftCards(giftCardsData)
      }

    } catch (error) {
      console.error('Erreur chargement dashboard:', error)
    }
    setLoading(false)
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'CONFIRMED':
        return 'bg-emerald-600 text-white' // Vert émeraude (#046A38)
      case 'PENDING':
        return 'bg-amber-600 text-white' // Orange/ambre (#EF6C00)
      case 'CANCELLED':
        return 'bg-red-600 text-white' // Rouge (#C62828)
      case 'ACTIVE':
        return 'bg-emerald-600 text-white' // Vert émeraude
      case 'SUSPENDED':
        return 'bg-amber-600 text-white' // Orange/ambre
      case 'EXPIRED':
        return 'bg-gray-600 text-white'
      case 'COMPLETED':
        return 'bg-blue-600 text-white'
      default:
        return 'bg-gray-600 text-white'
    }
  }

  const getStatusLabel = (status) => {
    const labels = {
      'CONFIRMED': 'Confirmé',
      'PENDING': 'En attente',
      'CANCELLED': 'Annulé',
      'ACTIVE': 'Actif',
      'SUSPENDED': 'Suspendu',
      'EXPIRED': 'Expiré',
      'COMPLETED': 'Terminé'
    }
    return labels[status] || status
  }

  const formatCurrency = (amount) => {
    return `CHF ${amount?.toLocaleString() || 0}`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-CH', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleCreateOffer = async (offerData) => {
    try {
      const response = await fetch('/api/admin/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerData)
      })
      
      if (response.ok) {
        loadDashboardData()
        setShowOfferForm(false)
        setEditingOffer(null)
      }
    } catch (error) {
      console.error('Erreur création offre:', error)
    }
  }

  const handleUpdateOffer = async (offerData) => {
    try {
      const response = await fetch('/api/admin/offers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerData)
      })
      
      if (response.ok) {
        loadDashboardData()
        setShowOfferForm(false)
        setEditingOffer(null)
      }
    } catch (error) {
      console.error('Erreur mise à jour offre:', error)
    }
  }

  const handleDeleteOffer = async (offerId) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      try {
        const response = await fetch(`/api/admin/offers?id=${offerId}`, {
          method: 'DELETE'
        })
        
        if (response.ok) {
          loadDashboardData()
        }
      } catch (error) {
        console.error('Erreur suppression offre:', error)
      }
    }
  }

  const toggleOfferStatus = async (offer) => {
    const updatedOffer = { ...offer, is_active: !offer.is_active }
    await handleUpdateOffer(updatedOffer)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p>Chargement du dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
            <Crown className="h-6 w-6" />
            Admin Body Temple
          </h1>
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
            className="border-yellow-400 text-yellow-400"
          >
            Retour au site
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-gray-800">
            <TabsTrigger value="overview" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <BarChart3 className="h-4 w-4 mr-2" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <Calendar className="h-4 w-4 mr-2" />
              Réservations
            </TabsTrigger>
            <TabsTrigger value="offers" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <Crown className="h-4 w-4 mr-2" />
              Abonnements & Packs
            </TabsTrigger>
            <TabsTrigger value="giftcards" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <Gift className="h-4 w-4 mr-2" />
              Cartes Cadeaux
            </TabsTrigger>
            <TabsTrigger value="memberships" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <Users className="h-4 w-4 mr-2" />
              Memberships
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-yellow-400 data-[state=active]:text-black">
              <Settings className="h-4 w-4 mr-2" />
              Paramètres
            </TabsTrigger>
          </TabsList>

          {/* Vue d'ensemble */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Réservations</CardTitle>
                  <Calendar className="h-4 w-4 text-yellow-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.totalBookings || 0}</div>
                  <p className="text-xs text-gray-400">Ce mois: {stats.thisMonthBookings || 0}</p>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Chiffre d'Affaires</CardTitle>
                  <DollarSign className="h-4 w-4 text-emerald-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{formatCurrency(stats.totalRevenue)}</div>
                  <p className="text-xs text-gray-400">
                    Réservations: {formatCurrency(stats.bookingsRevenue)} | 
                    Memberships: {formatCurrency(stats.membershipsRevenue)}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Memberships Actifs</CardTitle>
                  <Users className="h-4 w-4 text-blue-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.totalMemberships || 0}</div>
                  <p className="text-xs text-gray-400">Ce mois: {stats.thisMonthMemberships || 0}</p>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Panier Moyen</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{formatCurrency(stats.averageBookingValue)}</div>
                  <p className="text-xs text-gray-400">Par réservation</p>
                </CardContent>
              </Card>
            </div>

            {/* Top Services & Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Services */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Top Services</CardTitle>
                  <CardDescription className="text-gray-400">
                    Services les plus réservés avec CA
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(stats.topServices || {})
                      .sort(([,a], [,b]) => b.count - a.count)
                      .slice(0, 5)
                      .map(([service, data]) => (
                        <div key={service} className="flex justify-between items-center">
                          <div className="flex-1">
                            <div className="text-sm font-medium text-white">{service}</div>
                            <div className="text-xs text-gray-400">{data.count} réservations</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-emerald-400">
                              {formatCurrency(data.revenue)}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              {/* Performance Thérapeutes */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Performance Thérapeutes</CardTitle>
                  <CardDescription className="text-gray-400">
                    Heures facturées et CA par thérapeute
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(stats.therapistPerformance || {})
                      .sort(([,a], [,b]) => b.revenue - a.revenue)
                      .map(([therapist, data]) => (
                        <div key={therapist} className="flex justify-between items-center">
                          <div className="flex-1">
                            <div className="text-sm font-medium text-white">{therapist}</div>
                            <div className="text-xs text-gray-400">
                              {data.sessions} séances • {Math.round(data.hours)}h
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-emerald-400">
                              {formatCurrency(data.revenue)}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Clients Fidèles */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Clients Fidèles</CardTitle>
                <CardDescription className="text-gray-400">
                  Top clients par nombre de réservations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(stats.loyalClients || {})
                    .slice(0, 8)
                    .map(([email, data]) => (
                      <div key={email} className="flex justify-between items-center">
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">
                            {data.name || email.split('@')[0]}
                          </div>
                          <div className="text-xs text-gray-400">
                            {data.bookings} réservations
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-emerald-400">
                            {formatCurrency(data.totalSpent)}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Réservations */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">
                Réservations ({bookings.length})
              </h2>
            </div>
            
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Client
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Service
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Date & Heure
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Thérapeute
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Montant
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Statut
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-600">
                      {bookings
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .slice(0, 20)
                        .map((booking) => (
                          <tr key={booking.id} className="hover:bg-gray-700">
                            <td className="px-4 py-4">
                              <div>
                                <div className="text-sm font-medium text-white">
                                  {booking.customerName}
                                </div>
                                <div className="text-xs text-gray-400">
                                  {booking.customerEmail}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">{booking.treatmentName}</div>
                              <div className="text-xs text-gray-400">
                                {booking.totalDuration}min
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">
                                {formatDate(booking.startTime)}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">
                                {booking.therapistName || 'Non assigné'}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm font-semibold text-emerald-400">
                                {formatCurrency(booking.totalAmount)}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <Badge className={getStatusColor(booking.status)}>
                                {getStatusLabel(booking.status)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Abonnements & Packs */}
          <TabsContent value="offers" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">
                Gestion des Abonnements & Packs ({offers.length})
              </h2>
              <Button 
                onClick={() => setShowOfferForm(true)}
                className="bg-yellow-400 text-black hover:bg-yellow-300"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Ajouter Pack
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {offers.map((offer) => (
                <Card key={offer.id} className={`bg-gray-800 border-gray-700 ${!offer.is_active ? 'opacity-50' : ''}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-white text-sm">{offer.title}</CardTitle>
                        <CardDescription className="text-gray-400 text-xs">
                          {offer.description}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleOfferStatus(offer)}
                          className="p-2"
                        >
                          {offer.is_active ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingOffer(offer)
                            setShowOfferForm(true)
                          }}
                          className="p-2"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteOffer(offer.id)}
                          className="p-2"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Prix:</span>
                        <span className="text-emerald-400 font-semibold text-sm">
                          {formatCurrency(offer.price)}
                        </span>
                      </div>
                      {offer.sessions && (
                        <div className="flex justify-between">
                          <span className="text-gray-400 text-xs">Séances:</span>
                          <span className="text-white text-sm">{offer.sessions}</span>
                        </div>
                      )}
                      {offer.validityMonths && (
                        <div className="flex justify-between">
                          <span className="text-gray-400 text-xs">Validité:</span>
                          <span className="text-white text-sm">{offer.validityMonths} mois</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Statut:</span>
                        <Badge className={offer.is_active ? 'bg-emerald-600' : 'bg-gray-600'}>
                          {offer.is_active ? 'Actif' : 'Inactif'}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Ordre:</span>
                        <span className="text-white text-sm">{offer.order_index}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Cartes Cadeaux */}
          <TabsContent value="giftcards" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">
                Gestion des Cartes Cadeaux ({giftCards.length})
              </h2>
              <Button 
                onClick={() => setShowGiftCardForm(true)}
                className="bg-yellow-400 text-black hover:bg-yellow-300"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Ajouter Carte Cadeau
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {giftCards.map((card) => (
                <Card key={card.id} className={`bg-gray-800 border-gray-700 ${!card.is_active ? 'opacity-50' : ''}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-white text-sm">{card.title}</CardTitle>
                        <CardDescription className="text-gray-400 text-xs">
                          {card.description}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleOfferStatus(card)}
                          className="p-2"
                        >
                          {card.is_active ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingGiftCard(card)
                            setShowGiftCardForm(true)
                          }}
                          className="p-2"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteOffer(card.id)}
                          className="p-2"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Prix:</span>
                        <span className="text-emerald-400 font-semibold text-sm">
                          {formatCurrency(card.price)}
                        </span>
                      </div>
                      {card.duration && (
                        <div className="flex justify-between">
                          <span className="text-gray-400 text-xs">Durée:</span>
                          <span className="text-white text-sm">{card.duration} min</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Validité:</span>
                        <span className="text-white text-sm">{card.validityMonths || 24} mois</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-xs">Type:</span>
                        <Badge variant="outline" className="text-xs">
                          {card.category?.includes('experience') ? 'Expérience' : 'Montant fixe'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Memberships */}
          <TabsContent value="memberships" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-white">
                Memberships Actifs ({memberships.length})
              </h2>
            </div>
            
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Client
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Formule
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Date Début
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Séances
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Montant
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                          Statut
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-600">
                      {memberships
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .map((membership) => (
                          <tr key={membership.id} className="hover:bg-gray-700">
                            <td className="px-4 py-4">
                              <div>
                                <div className="text-sm font-medium text-white">
                                  {membership.customerName}
                                </div>
                                <div className="text-xs text-gray-400">
                                  {membership.customerEmail}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">{membership.membershipName}</div>
                              <div className="text-xs text-gray-400">
                                {membership.membershipType}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">
                                {formatDate(membership.startDate)}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm text-white">
                                {membership.sessionsUsed || 0} / {membership.sessionsIncluded}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="text-sm font-semibold text-emerald-400">
                                {formatCurrency(membership.price)}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <Badge className={getStatusColor(membership.status)}>
                                {getStatusLabel(membership.status)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Paramètres */}
          <TabsContent value="settings" className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Paramètres</h2>
            
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Configuration Générale</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-300">Nom du Spa</Label>
                  <Input 
                    defaultValue="Body Temple Massage & Spa"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">Adresse Email</Label>
                  <Input 
                    defaultValue="info@bodytemple.com"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">Téléphone</Label>
                  <Input 
                    defaultValue="+41 XX XXX XX XX"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">Heures d'ouverture</Label>
                  <Textarea 
                    defaultValue="Lun-Ven: 9h00-19h00&#10;Sam: 9h00-17h00&#10;Dim: Sur rendez-vous"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                <Button className="bg-yellow-400 text-black hover:bg-yellow-300">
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