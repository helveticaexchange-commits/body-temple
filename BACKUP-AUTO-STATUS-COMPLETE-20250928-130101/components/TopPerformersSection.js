'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  Scissors, 
  Star, 
  TrendingUp, 
  Award,
  Target,
  Crown,
  Zap,
  DollarSign,
  Calendar,
  Eye
} from 'lucide-react'

export default function TopPerformersSection({ 
  therapistStats = [], 
  serviceStats = [],
  onTherapistClick,
  onServiceClick 
}) {

  const formatCurrency = (amount) => `CHF ${amount.toLocaleString()}`

  const getPerformanceIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="h-5 w-5 text-yellow-500" />
      case 2: return <Award className="h-5 w-5 text-gray-400" />
      case 3: return <Star className="h-5 w-5 text-amber-600" />
      default: return <Target className="h-4 w-4 text-gray-400" />
    }
  }

  const getPerformanceBadge = (rank) => {
    switch (rank) {
      case 1: return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">🥇 #1</Badge>
      case 2: return <Badge className="bg-gray-100 text-gray-800 border-gray-200">🥈 #2</Badge>
      case 3: return <Badge className="bg-amber-100 text-amber-800 border-amber-200">🥉 #3</Badge>
      default: return <Badge variant="outline">#{rank}</Badge>
    }
  }

  const getRecommendation = (performer, type) => {
    if (type === 'therapist') {
      if (performer.bookings > 20) {
        return {
          type: 'success',
          text: 'Performance excellente ! Considérez augmenter les tarifs ou ajouter des créneaux.',
          icon: '🚀'
        }
      } else if (performer.bookings < 5) {
        return {
          type: 'warning', 
          text: 'Potentiel à développer. Formation ou promotion recommandée.',
          icon: '📈'
        }
      } else {
        return {
          type: 'info',
          text: 'Performance correcte. Opportunités d\'optimisation disponibles.',
          icon: '⭐'
        }
      }
    } else {
      if (performer.bookings > 15) {
        return {
          type: 'success',
          text: 'Service très populaire ! Parfait pour offres promotionnelles.',
          icon: '🎯'
        }
      } else if (performer.bookings < 3) {
        return {
          type: 'warning',
          text: 'Service peu demandé. Réviser prix, description ou marketing.',
          icon: '📊'
        }
      } else {
        return {
          type: 'info',
          text: 'Service stable. Potentiel d\'amélioration avec add-ons.',
          icon: '✨'
        }
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Therapists */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                🏆 Top Thérapeutes - Performance & Recommandations
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Classement basé sur nombre de réservations et revenus générés
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              Voir Tous
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {therapistStats.slice(0, 5).map((therapist, index) => {
              const rank = index + 1
              const recommendation = getRecommendation(therapist, 'therapist')
              
              return (
                <div 
                  key={therapist.name}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                    rank === 1 ? 'bg-yellow-50 border-yellow-200' :
                    rank === 2 ? 'bg-gray-50 border-gray-200' :
                    rank === 3 ? 'bg-amber-50 border-amber-200' :
                    'bg-white border-gray-100'
                  }`}
                  onClick={() => onTherapistClick && onTherapistClick(therapist)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getPerformanceIcon(rank)}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{therapist.name}</span>
                          {getPerformanceBadge(rank)}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          <span className="inline-block mr-4">
                            📅 <strong>{therapist.bookings}</strong> réservations
                          </span>
                          <span className="inline-block mr-4">
                            💰 <strong>{formatCurrency(therapist.revenue)}</strong> revenus
                          </span>
                          <span className="inline-block">
                            ⭐ <strong>{therapist.satisfaction}%</strong> satisfaction
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold" style={{ color: '#046A38' }}>
                        CHF {Math.round(therapist.revenue / Math.max(therapist.bookings, 1))}
                      </div>
                      <p className="text-xs text-gray-500">Revenus/booking</p>
                    </div>
                  </div>
                  
                  {/* Recommendation */}
                  <div className={`mt-3 p-3 rounded border-l-4 ${
                    recommendation.type === 'success' ? 'bg-green-50 border-green-400 text-green-800' :
                    recommendation.type === 'warning' ? 'bg-amber-50 border-amber-400 text-amber-800' :
                    'bg-blue-50 border-blue-400 text-blue-800'
                  }`}>
                    <p className="text-xs">
                      {recommendation.icon} <strong>Recommandation :</strong> {recommendation.text}
                    </p>
                  </div>
                </div>
              )
            })}
            
            {therapistStats.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Aucune donnée de performance disponible</p>
                <p className="text-sm">Les statistiques apparaîtront après quelques réservations</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Services */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Scissors className="h-5 w-5 text-blue-600" />
                🎯 Services Populaires - Analyse & Optimisation
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Services les plus demandés avec insights pour optimisation
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              Catalogue Complet
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {serviceStats.slice(0, 6).map((service, index) => {
              const rank = index + 1
              const recommendation = getRecommendation(service, 'service')
              const marketShare = serviceStats.length > 0 ? 
                Math.round((service.bookings / serviceStats.reduce((sum, s) => sum + s.bookings, 0)) * 100) : 0
              
              return (
                <div 
                  key={service.name}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                    rank === 1 ? 'bg-blue-50 border-blue-200' :
                    rank === 2 ? 'bg-indigo-50 border-indigo-200' :
                    rank === 3 ? 'bg-purple-50 border-purple-200' :
                    'bg-white border-gray-100'
                  }`}
                  onClick={() => onServiceClick && onServiceClick(service)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        {getPerformanceIcon(rank)}
                        <span className="text-xs font-medium mt-1">#{rank}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{service.name}</span>
                          <Badge className="bg-blue-100 text-blue-800">
                            {marketShare}% du marché
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          <span className="inline-block mr-4">
                            📊 <strong>{service.bookings}</strong> réservations
                          </span>
                          <span className="inline-block mr-4">
                            💰 <strong>{formatCurrency(service.revenue)}</strong> revenus
                          </span>
                          <span className="inline-block">
                            📈 <strong>CHF {Math.round(service.revenue / Math.max(service.bookings, 1))}</strong> moy./résa
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 transition-all"
                          style={{ width: `${Math.min(marketShare * 2, 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Popularité</p>
                    </div>
                  </div>
                  
                  {/* Recommendation */}
                  <div className={`mt-3 p-3 rounded border-l-4 ${
                    recommendation.type === 'success' ? 'bg-green-50 border-green-400 text-green-800' :
                    recommendation.type === 'warning' ? 'bg-amber-50 border-amber-400 text-amber-800' :
                    'bg-blue-50 border-blue-400 text-blue-800'
                  }`}>
                    <p className="text-xs">
                      {recommendation.icon} <strong>Insight :</strong> {recommendation.text}
                    </p>
                  </div>
                </div>
              )
            })}
            
            {serviceStats.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Scissors className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Aucune donnée de service disponible</p>
                <p className="text-sm">Les statistiques apparaîtront après quelques réservations</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Performance Optimization Suggestions */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <Zap className="h-5 w-5" />
            💡 Suggestions d'Optimisation Business
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-indigo-700">Optimisation Thérapeutes</h4>
              {therapistStats.length > 0 && (
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-green-700">✨ Star Performer</div>
                    <p className="text-gray-600">
                      <strong>{therapistStats[0]?.name}</strong> avec {therapistStats[0]?.bookings} réservations
                    </p>
                    <p className="text-xs text-green-600">
                      💡 Augmentez ses créneaux ou proposez des services premium
                    </p>
                  </div>
                  
                  {therapistStats.length > 1 && therapistStats[therapistStats.length - 1]?.bookings < 5 && (
                    <div className="bg-amber-50 p-3 rounded border border-amber-200">
                      <div className="font-medium text-amber-700">📈 Potentiel à Développer</div>
                      <p className="text-gray-600">
                        <strong>{therapistStats[therapistStats.length - 1]?.name}</strong> a moins de réservations
                      </p>
                      <p className="text-xs text-amber-600">
                        💡 Formation supplémentaire ou spécialisation recommandée
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-indigo-700">Optimisation Services</h4>
              {serviceStats.length > 0 && (
                <div className="space-y-2 text-sm">
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-blue-700">🎯 Service Vedette</div>
                    <p className="text-gray-600">
                      <strong>{serviceStats[0]?.name}</strong> avec {serviceStats[0]?.bookings} réservations
                    </p>
                    <p className="text-xs text-blue-600">
                      💡 Créez des packages ou add-ons pour maximiser la valeur
                    </p>
                  </div>
                  
                  {serviceStats.length > 3 && serviceStats[serviceStats.length - 1]?.bookings < 3 && (
                    <div className="bg-red-50 p-3 rounded border border-red-200">
                      <div className="font-medium text-red-700">📉 Service à Améliorer</div>
                      <p className="text-gray-600">
                        <strong>{serviceStats[serviceStats.length - 1]?.name}</strong> peu demandé
                      </p>
                      <p className="text-xs text-red-600">
                        💡 Réviser prix, description ou considérer retrait du catalogue
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="mt-6 pt-4 border-t">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="bg-green-50 border-green-200">
                📊 Rapport Performance Détaillé
              </Button>
              <Button size="sm" variant="outline" className="bg-blue-50 border-blue-200">
                🎯 Stratégies de Croissance
              </Button>
              <Button size="sm" variant="outline" className="bg-purple-50 border-purple-200">
                💰 Optimisation Tarifs
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}