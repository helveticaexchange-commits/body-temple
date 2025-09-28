'use client'

import React from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, DollarSign, Calendar, Users, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function DashboardCharts({ 
  revenueData = [], 
  bookingsData = [], 
  therapistStats = []
}) {

  // Colors for Body Temple theme
  const colors = {
    primary: '#046A38',
    secondary: '#D4AF37', 
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6'
  }

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-CH', {
      style: 'currency',
      currency: 'CHF',
      minimumFractionDigits: 2
    }).format(value)
  }

  // Get top 5 therapists by revenue
  const getTop5Therapists = () => {
    if (!therapistStats || therapistStats.length === 0) return []
    
    return therapistStats
      .filter(t => t.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map(therapist => ({
        name: therapist.name,
        revenue: therapist.revenue,
        bookings: therapist.bookings
      }))
  }

  const top5Therapists = getTop5Therapists()

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
      
      {/* Daily Bookings Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" style={{ color: colors.success }} />
            Réservations par Jour
          </CardTitle>
        </CardHeader>
        <CardContent>
          {bookingsData && bookingsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={bookingsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={12}
                />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p style={{ color: colors.success }}>
                            Réservations: {payload[0].value}
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="bookings" fill={colors.success} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">Aucune donnée disponible</p>
                <p className="text-sm">Les données de réservations apparaîtront ici</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" style={{ color: colors.primary }} />
            Revenus par Jour
          </CardTitle>
        </CardHeader>
        <CardContent>
          {revenueData && revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={12}
                />
                <YAxis 
                  stroke="#6b7280" 
                  fontSize={12}
                  tickFormatter={(value) => `CHF ${value}`}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p style={{ color: colors.primary }}>
                            Revenus: {formatCurrency(payload[0].value)}
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke={colors.primary} 
                  strokeWidth={3}
                  dot={{ fill: colors.primary, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: colors.primary, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <DollarSign className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">Aucune donnée disponible</p>
                <p className="text-sm">Les données de revenus apparaîtront ici</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top 5 Therapists Card */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: colors.secondary }} />
            Top 5 Thérapeutes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {top5Therapists.length > 0 ? (
            <div className="space-y-4">
              {top5Therapists.map((therapist, index) => (
                <div key={therapist.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{therapist.name}</p>
                      <p className="text-sm text-gray-600">{therapist.bookings} réservations</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(therapist.revenue)}</p>
                  </div>
                </div>
              ))}
              
              {/* Link to full analytics */}
              <div className="pt-4 border-t">
                <Link 
                  href="/admin?tab=analytics" 
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Voir l'analyse complète
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">Aucune donnée thérapeute</p>
                <p className="text-sm">Les performances apparaîtront ici</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}