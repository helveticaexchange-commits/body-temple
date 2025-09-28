'use client'

import React from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, Calendar, Users, Scissors } from 'lucide-react'

export default function DashboardCharts({ 
  revenueData = [], 
  bookingsData = [], 
  therapistStats = [], 
  serviceStats = [],
  monthlyComparison = {},
  realTimeStats = {}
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

  // Custom tooltip style
  const customTooltip = (active, payload, label) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue Trend Chart */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" style={{ color: colors.primary }} />
            Évolution des Revenus (30 derniers jours)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.primary} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors.primary} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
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
                content={({ active, payload, label }) => customTooltip(active, payload, label)}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke={colors.primary}
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#revenueGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bookings Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" style={{ color: colors.secondary }} />
            Réservations par Jour
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={bookingsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
              <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                content={({ active, payload, label }) => customTooltip(active, payload, label)}
              />
              <Bar dataKey="bookings" fill={colors.secondary} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Services Popularity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scissors className="h-5 w-5" style={{ color: colors.info }} />
            Services Populaires
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={serviceStats}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="bookings"
              >
                {serviceStats.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={[colors.primary, colors.secondary, colors.success, colors.warning, colors.info][index % 5]} 
                  />
                ))}
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-medium">{data.name}</p>
                        <p style={{ color: payload[0].color }}>
                          Réservations: {data.bookings}
                        </p>
                        <p className="text-sm text-gray-600">
                          Revenus: CHF {data.revenue}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Therapist Performance */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: colors.success }} />
            Performance des Thérapeutes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {therapistStats && therapistStats.length > 0 ? (
            <div>
              <div className="mb-4 text-sm text-gray-600">
                📊 Debug: {therapistStats.length} thérapeutes • {therapistStats.filter(t => t.bookings > 0).length} actifs
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={therapistStats.filter(t => t.bookings > 0)} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis type="number" stroke="#6b7280" fontSize={12} />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#6b7280" 
                    fontSize={12}
                    width={120}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload
                        return (
                          <div className="bg-white p-3 border rounded-lg shadow-lg">
                            <p className="font-medium">{data.name}</p>
                            <p style={{ color: colors.success }}>
                              Réservations: {data.bookings}
                            </p>
                            <p style={{ color: colors.primary }}>
                              Revenus: CHF {data.revenue}
                            </p>
                            <p className="text-sm text-gray-600">
                              Occupation: {data.occupationRate}% ({data.hoursBooked}h)
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="bookings" fill={colors.success} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium">Aucune donnée thérapeute</p>
              <p className="text-sm">Les données apparaîtront après analyse des réservations</p>
              <p className="text-xs text-blue-600 mt-2">
                💡 Debug: therapistStats = {therapistStats ? therapistStats.length : 'null'} | 
                analyticsData = {JSON.stringify(Object.keys(analyticsData || {})).substring(0, 50)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Comparison */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" style={{ color: colors.primary }} />
            Comparaison Mensuelle
            {monthlyComparison.growth && (
              <span className={`ml-2 flex items-center text-sm ${
                monthlyComparison.growth > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {monthlyComparison.growth > 0 ? (
                  <TrendingUp className="h-4 w-4 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 mr-1" />
                )}
                {Math.abs(monthlyComparison.growth)}%
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-700">
                CHF {monthlyComparison.currentMonth?.revenue || 0}
              </div>
              <p className="text-sm text-green-600">Ce mois</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="text-2xl font-bold text-gray-700">
                CHF {monthlyComparison.previousMonth?.revenue || 0}
              </div>
              <p className="text-sm text-gray-600">Mois précédent</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-700">
                {monthlyComparison.currentMonth?.bookings || 0}
              </div>
              <p className="text-sm text-blue-600">Réservations ce mois</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <div className="text-2xl font-bold text-purple-700">
                {monthlyComparison.growth || 0}%
              </div>
              <p className="text-sm text-purple-600">Croissance</p>
            </div>
          </div>
          
          {monthlyComparison.chartData && (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyComparison.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke={colors.primary} 
                  strokeWidth={3}
                  dot={{ fill: colors.primary, strokeWidth: 2, r: 6 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="bookings" 
                  stroke={colors.secondary} 
                  strokeWidth={3}
                  dot={{ fill: colors.secondary, strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}