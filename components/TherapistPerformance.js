'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Button 
} from '@/components/ui/button'
import {
  Users, DollarSign, Clock, BarChart3, TrendingUp, TrendingDown,
  Calendar, Filter, Eye, X, ChevronRight
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Cell
} from 'recharts'

const TherapistPerformance = ({ colors, dateRange, onDateRangeChange }) => {
  const [analyticsData, setAnalyticsData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedMetric, setSelectedMetric] = useState('revenue') // revenue, bookings, hoursWorked, occupancyPercent, revenuePerHour
  const [displayMode, setDisplayMode] = useState('values') // values, share
  const [statusFilter, setStatusFilter] = useState(['completed'])
  const [includeConfirmed, setIncludeConfirmed] = useState(false)
  const [selectedTherapist, setSelectedTherapist] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  console.log('🔧 TherapistPerformance: Component initializing...', { colors, dateRange })

  // Provide default colors if not passed
  const defaultColors = {
    primary: '#046A38',
    secondary: '#D4AF37', 
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    accent: '#8B4513'
  }
  
  const safeColors = colors || defaultColors

  // Date range presets
  const dateRangePresets = {
    '7d': { label: '7 derniers jours', days: 7 },
    '30d': { label: '30 derniers jours', days: 30 },
    'thisMonth': { label: 'Ce mois-ci', isCurrentMonth: true },
    'custom': { label: 'Personnalisé', custom: true }
  }

  // Metric configurations
  const metricConfigs = {
    revenue: { 
      label: 'Revenus', 
      key: 'revenue', 
      format: (value) => `CHF ${value.toFixed(2)}`,
      color: safeColors.primary,
      icon: DollarSign
    },
    bookings: { 
      label: 'Réservations', 
      key: 'bookings', 
      format: (value) => value.toString(),
      color: safeColors.success,
      icon: Calendar
    },
    hoursWorked: { 
      label: 'Heures travaillées', 
      key: 'bookedMinutes', 
      format: (value) => `${Math.round(value / 60 * 10) / 10}h`,
      color: safeColors.info,
      icon: Clock
    },
    occupancyPercent: { 
      label: 'Taux occupation', 
      key: 'occupancyPercent', 
      format: (value) => `${value}%`,
      color: safeColors.warning,
      icon: BarChart3
    },
    revenuePerHour: { 
      label: 'Revenus/heure', 
      key: 'revenuePerHour', 
      format: (value) => `CHF ${value.toFixed(2)}`,
      color: safeColors.accent,
      icon: TrendingUp
    }
  }

  // Calculate date range
  const getDateRange = () => {
    const today = new Date()
    let startDate, endDate

    if (dateRange === 'thisMonth') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1)
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    } else if (dateRange === 'custom') {
      // For now, default to last 30 days for custom
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      endDate = today
    } else {
      const days = dateRangePresets[dateRange]?.days || 30
      startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      endDate = today
    }

    return {
      from: startDate.toISOString().split('T')[0],
      to: endDate.toISOString().split('T')[0]
    }
  }

  // Load data
  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const { from, to } = getDateRange()
      const statuses = statusFilter.join(',')
      const includeParam = includeConfirmed ? 'confirmed' : ''
      
      console.log('🔄 Loading therapist analytics:', { from, to, statuses, includeConfirmed })
      
      const response = await fetch(
        `/api/analytics/therapists?from=${from}&to=${to}&statuses=${statuses}&include=${includeParam}`,
        { method: 'GET' }
      )
      
      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('✅ Therapist analytics loaded:', data.length, 'therapists', data)
      setAnalyticsData(data)
    } catch (error) {
      console.error('❌ Error loading therapist analytics:', error)
      setError(error.message)
      setAnalyticsData([])
    } finally {
      setLoading(false)
    }
  }

  // Effect to reload data when filters change
  useEffect(() => {
    loadData()
  }, [dateRange, statusFilter, includeConfirmed])

  // Process data for current metric and display mode
  const processedData = useMemo(() => {
    if (!analyticsData || analyticsData.length === 0) return []

    const metric = metricConfigs[selectedMetric]
    let data = [...analyticsData]

    // Ne plus filtrer les thérapeutes avec 0 données - les afficher tous
    // data = data.filter(therapist => {
    //   const value = selectedMetric === 'hoursWorked' 
    //     ? therapist.bookedMinutes / 60
    //     : therapist[metric.key]
    //   return value > 0
    // })

    // Calculate total for share mode
    const total = data.reduce((sum, therapist) => {
      const value = selectedMetric === 'hoursWorked' 
        ? therapist.bookedMinutes / 60
        : therapist[metric.key]
      return sum + Math.max(value, 0) // Ensure positive values
    }, 0)

    // Process data based on display mode
    const processedItems = data.map(therapist => {
      const rawValue = selectedMetric === 'hoursWorked' 
        ? therapist.bookedMinutes / 60
        : therapist[metric.key]
      
      const displayValue = displayMode === 'share' && total > 0
        ? (rawValue / total) * 100
        : rawValue
      
      const sharePercent = total > 0 ? Math.round((rawValue / total) * 100) : 0

      return {
        ...therapist,
        displayValue: Math.max(displayValue, 0), // Ensure positive
        rawValue: Math.max(rawValue, 0), // Ensure positive
        sharePercent,
        label: displayMode === 'share' 
          ? `${sharePercent}%`
          : `${metric.format(Math.max(rawValue, 0))} • ${sharePercent}%`
      }
    })

    // Sort by display value (descending)
    processedItems.sort((a, b) => b.displayValue - a.displayValue)

    return processedItems
  }, [analyticsData, selectedMetric, displayMode])

  // Handle bar click
  const handleBarClick = (data) => {
    setSelectedTherapist(data)
    setDrawerOpen(true)
  }

  // Handle reservation view
  const handleViewReservations = (therapist) => {
    // This would navigate to reservations page with therapist filter
    const { from, to } = getDateRange()
    const params = new URLSearchParams({
      therapistId: therapist.therapistId,
      therapistName: therapist.name,
      dateFrom: from,
      dateTo: to
    })
    
    // For now, just log the action
    console.log(`🔍 View reservations for ${therapist.name}:`, params.toString())
    
    // In real implementation, this would trigger navigation to reservations page
    // window.open(`/admin?tab=reservations&${params.toString()}`, '_blank')
  }

  if (loading) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: safeColors.success }} />
            Performance des Thérapeutes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-500">
              Chargement des données...
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: safeColors.danger }} />
            Performance des Thérapeutes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-red-500 mb-2">❌ Erreur de chargement</div>
            <div className="text-sm text-gray-600">{error}</div>
            <button 
              onClick={loadData}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Réessayer
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analyticsData || analyticsData.length === 0) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: safeColors.success }} />
            Performance des Thérapeutes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="font-medium">Aucun thérapeute trouvé</p>
            <p className="text-sm">Vérifiez la configuration des thérapeutes</p>
            <button 
              onClick={loadData}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Recharger
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Always render the interface if we have therapist data, even with 0 bookings

  return (
    <>
      <Card className="lg:col-span-2">
        <CardHeader className="space-y-4">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: safeColors.success }} />
            Performance des Thérapeutes
          </CardTitle>

          {/* Controls */}
          <div className="flex flex-wrap gap-4 items-center">
            {/* Metric Selector */}
            <div className="flex rounded-lg border p-1">
              {Object.entries(metricConfigs).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setSelectedMetric(key)}
                  className={`px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    selectedMetric === key
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <config.icon className="inline w-3 h-3 mr-1" />
                  {config.label}
                </button>
              ))}
            </div>

            {/* Display Mode Toggle */}
            <div className="flex rounded-lg border p-1">
              <button
                onClick={() => setDisplayMode('values')}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  displayMode === 'values'
                    ? 'bg-gray-100 text-gray-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Valeurs
              </button>
              <button
                onClick={() => setDisplayMode('share')}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  displayMode === 'share'
                    ? 'bg-gray-100 text-gray-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Part (%)
              </button>
            </div>

            {/* Date Range */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                {dateRangePresets[dateRange]?.label || 'Période personnalisée'}
              </span>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {statusFilter.includes('completed') && 'Terminé'}
                {includeConfirmed && ' + Confirmé'}
              </span>
              <button
                onClick={() => setIncludeConfirmed(!includeConfirmed)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  includeConfirmed
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                + Confirmé
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Horizontal Bar Chart */}
          <div className="mb-6">
            <ResponsiveContainer width="100%" height={Math.max(300, processedData.length * 40)}>
              <BarChart 
                data={processedData} 
                layout="horizontal"
                margin={{ top: 5, right: 80, left: 120, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                <XAxis 
                  type="number" 
                  stroke="#6b7280" 
                  fontSize={12}
                  tickFormatter={(value) => {
                    const metric = metricConfigs[selectedMetric]
                    return displayMode === 'share' ? `${value}%` : metric.format(value)
                  }}
                />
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
                      const metric = metricConfigs[selectedMetric]
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-medium">{data.name}</p>
                          <p style={{ color: metric.color }}>
                            {metric.label}: {metric.format(data.rawValue)}
                          </p>
                          <p className="text-sm text-gray-600">
                            Part du total: {data.sharePercent}%
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Cliquez pour plus de détails
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar 
                  dataKey="displayValue" 
                  fill={metricConfigs[selectedMetric].color} 
                  radius={[0, 4, 4, 0]}
                  onClick={handleBarClick}
                  style={{ cursor: 'pointer' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-3 font-medium">Thérapeute</th>
                  <th className="text-right p-3 font-medium">Revenus</th>
                  <th className="text-right p-3 font-medium">Réservations</th>
                  <th className="text-right p-3 font-medium">Heures</th>
                  <th className="text-right p-3 font-medium">CHF/h</th>
                  <th className="text-right p-3 font-medium">Occupation</th>
                  <th className="text-right p-3 font-medium">Ticket moy.</th>
                  <th className="text-right p-3 font-medium">Annul.</th>
                  <th className="text-right p-3 font-medium">Tendance</th>
                  <th className="text-center p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedData.map((therapist, index) => (
                  <tr key={therapist.therapistId} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{therapist.name}</td>
                    <td className="text-right p-3">CHF {therapist.revenue.toFixed(2)}</td>
                    <td className="text-right p-3">{therapist.bookings}</td>
                    <td className="text-right p-3">
                      {Math.round(therapist.bookedMinutes / 60 * 10) / 10}h
                    </td>
                    <td className="text-right p-3">CHF {therapist.revenuePerHour.toFixed(2)}</td>
                    <td className="text-right p-3">{therapist.occupancyPercent}%</td>
                    <td className="text-right p-3">CHF {therapist.avgTicket.toFixed(2)}</td>
                    <td className="text-right p-3">{therapist.cancelPercent}%</td>
                    <td className="text-right p-3 w-20">
                      {/* Sparkline placeholder - would use actual sparkline component */}
                      <div className="h-6 flex items-center justify-center">
                        {therapist.trendRevenueDaily && therapist.trendRevenueDaily.length > 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </div>
                    </td>
                    <td className="text-center p-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewReservations(therapist)}
                        className="text-xs"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        Voir
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Therapist Detail Drawer */}
      {drawerOpen && selectedTherapist && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">{selectedTherapist.name}</h2>
                <div className="flex gap-2 mt-1">
                  {selectedTherapist.revenue > 0 && (
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                      Top Performer
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* KPIs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-700">
                    CHF {selectedTherapist.revenue.toFixed(2)}
                  </div>
                  <div className="text-sm text-blue-600">Revenus</div>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-700">
                    {selectedTherapist.bookings}
                  </div>
                  <div className="text-sm text-green-600">Réservations</div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-700">
                    {Math.round(selectedTherapist.bookedMinutes / 60 * 10) / 10}h
                  </div>
                  <div className="text-sm text-yellow-600">Heures</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-700">
                    {selectedTherapist.occupancyPercent}%
                  </div>
                  <div className="text-sm text-purple-600">Occupation</div>
                </div>
              </div>

              {/* Additional Metrics */}
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Revenus/heure</span>
                  <span className="font-medium">CHF {selectedTherapist.revenuePerHour.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Ticket moyen</span>
                  <span className="font-medium">CHF {selectedTherapist.avgTicket.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Taux d'annulation</span>
                  <span className="font-medium">{selectedTherapist.cancelPercent}%</span>
                </div>
              </div>

              {/* Service Mix */}
              {selectedTherapist.serviceMix && selectedTherapist.serviceMix.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Top Services</h3>
                  <div className="space-y-2">
                    {selectedTherapist.serviceMix.map((service, index) => (
                      <div key={index} className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-700">{service.name}</span>
                        <div className="text-right">
                          <div className="font-medium">{service.count}</div>
                          <div className="text-xs text-gray-500">{Math.round(service.share * 100)}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <Button
                onClick={() => handleViewReservations(selectedTherapist)}
                className="w-full"
              >
                <ChevronRight className="h-4 w-4 mr-2" />
                Voir toutes les réservations
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default TherapistPerformance