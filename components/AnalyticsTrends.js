'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Button 
} from '@/components/ui/button'
import {
  TrendingUp, TrendingDown, Download, Calendar, DollarSign,
  Users, AlertTriangle, CheckCircle, Clock
} from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, BarChart, Bar, ComposedChart, Area, AreaChart
} from 'recharts'

const AnalyticsTrends = ({ 
  dateRange, statuses, includeConfirmed, customDateFrom, customDateTo 
}) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showMovingAverage, setShowMovingAverage] = useState(false)

  // Calculate date range for API
  const getDateRange = () => {
    const today = new Date()
    let startDate, endDate

    if (dateRange === 'thisMonth') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1)
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    } else if (dateRange === 'custom' && customDateFrom && customDateTo) {
      startDate = new Date(customDateFrom)
      endDate = new Date(customDateTo)
    } else {
      const days = dateRange === '7d' ? 7 : 30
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
      const statusList = [...statuses]
      if (includeConfirmed) statusList.push('confirmed')
      
      console.log('🔄 Loading trends analytics:', { from, to, statuses: statusList })
      
      const response = await fetch(
        `/api/analytics/trends?from=${from}&to=${to}&statuses=${statusList.join(',')}&include=${includeConfirmed ? 'confirmed' : ''}`,
        { method: 'GET' }
      )
      
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`)
      }
      
      const apiData = await response.json()
      console.log('✅ Trends data loaded:', apiData.timeSeriesData?.length, 'daily points')
      setData(apiData)
    } catch (err) {
      console.error('❌ Error loading trends:', err)
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  // Effect to reload data when filters change
  useEffect(() => {
    console.log('🔄 Trends analytics filters changed:', { dateRange, statuses, includeConfirmed })
    loadData()
  }, [dateRange, statuses, includeConfirmed, customDateFrom, customDateTo])

  // Process time series with moving average
  const processedTimeSeries = useMemo(() => {
    if (!data || !data.timeSeriesData) return []
    
    const series = [...data.timeSeriesData]
    
    if (showMovingAverage && series.length >= 7) {
      // Calculate 7-day moving average
      series.forEach((point, index) => {
        if (index >= 6) {
          const window = series.slice(index - 6, index + 1)
          const avgRevenue = window.reduce((sum, p) => sum + p.revenue, 0) / 7
          const avgBookings = window.reduce((sum, p) => sum + p.bookings, 0) / 7
          
          point.movingAvgRevenue = Math.round(avgRevenue * 100) / 100
          point.movingAvgBookings = Math.round(avgBookings * 100) / 100
        }
      })
    }
    
    return series.map(point => ({
      ...point,
      formattedDate: new Date(point.date).toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'short' 
      })
    }))
  }, [data, showMovingAverage])

  // CSV Export for trends
  const exportCSV = () => {
    if (!data || !data.timeSeriesData) return
    
    const headers = 'Date,Bookings,Revenue,Completed,Confirmed,Cancelled,Pending'
    const rows = data.timeSeriesData.map(point => 
      `${point.date},${point.bookings},${point.revenue},${point.completed},${point.confirmed},${point.cancelled},${point.pending}`
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `trends-analytics-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-500">Loading trends data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8 text-red-500">
            <p className="font-medium">Error loading data</p>
            <p className="text-sm">{error}</p>
            <Button onClick={loadData} className="mt-4">Retry</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="font-medium">No trends data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      
      {/* Controls Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            
            {/* Moving Average Toggle */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">7-day Moving Average:</label>
              <button
                onClick={() => setShowMovingAverage(!showMovingAverage)}
                className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                  showMovingAverage
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {showMovingAverage ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* CSV Export */}
            <Button onClick={exportCSV} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Time Series Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Bookings per Day */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Bookings per Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            {processedTimeSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <ComposedChart data={processedTimeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis 
                    dataKey="formattedDate" 
                    stroke="#6b7280" 
                    fontSize={11}
                  />
                  <YAxis stroke="#6b7280" fontSize={11} />
                  <Tooltip 
                    labelFormatter={(date) => `Date: ${date}`}
                    formatter={(value, name) => [value, name]}
                  />
                  <Bar dataKey="bookings" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                  {showMovingAverage && (
                    <Line 
                      type="monotone" 
                      dataKey="movingAvgBookings" 
                      stroke="#F59E0B" 
                      strokeWidth={2}
                      dot={false}
                      name="7d Moving Avg"
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No bookings data</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue per Day */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Revenue per Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            {processedTimeSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <ComposedChart data={processedTimeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis 
                    dataKey="formattedDate" 
                    stroke="#6b7280" 
                    fontSize={11}
                  />
                  <YAxis 
                    stroke="#6b7280" 
                    fontSize={11}
                    tickFormatter={(value) => `CHF ${value}`}
                  />
                  <Tooltip 
                    labelFormatter={(date) => `Date: ${date}`}
                    formatter={(value, name) => {
                      if (name.includes('Revenue')) {
                        return [`CHF ${value.toFixed(2)}`, name]
                      }
                      return [value, name]
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#046A38" 
                    strokeWidth={2}
                    dot={{ fill: '#046A38', r: 3 }}
                    name="Daily Revenue"
                  />
                  {showMovingAverage && (
                    <Line 
                      type="monotone" 
                      dataKey="movingAvgRevenue" 
                      stroke="#F59E0B" 
                      strokeWidth={2}
                      dot={false}
                      strokeDasharray="5 5"
                      name="7d Moving Avg"
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No revenue data</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quality Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Quality Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          {data.qualityMetrics ? (
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">
                  {data.qualityMetrics.completionRate}%
                </div>
                <div className="text-sm text-green-600">Completion Rate</div>
                <div className="text-xs text-gray-500 mt-1">
                  {data.qualityMetrics.completedBookings} / {data.qualityMetrics.totalBookings}
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">
                  {data.qualityMetrics.confirmationRate}%
                </div>
                <div className="text-sm text-blue-600">Confirmation Rate</div>
                <div className="text-xs text-gray-500 mt-1">
                  {data.qualityMetrics.confirmedBookings} confirmed
                </div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">
                  {data.qualityMetrics.cancellationRate}%
                </div>
                <div className="text-sm text-red-600">Cancellation Rate</div>
                <div className="text-xs text-gray-500 mt-1">
                  {data.qualityMetrics.cancelledBookings} cancelled
                </div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-700">
                  {data.qualityMetrics.totalBookings}
                </div>
                <div className="text-sm text-gray-600">Total Bookings</div>
                <div className="text-xs text-gray-500 mt-1">
                  All statuses
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No quality metrics available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Month over Month Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Month over Month Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          {data.monthOverMonth ? (
            <div className="grid gap-6 md:grid-cols-2">
              
              {/* Revenue Comparison */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  Revenue Comparison
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">{data.monthOverMonth.currentPeriod.label}</span>
                    <span className="font-semibold">CHF {data.monthOverMonth.currentPeriod.revenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">{data.monthOverMonth.previousPeriod.label}</span>
                    <span className="font-semibold">CHF {data.monthOverMonth.previousPeriod.revenue.toFixed(2)}</span>
                  </div>
                  <div className={`flex justify-between items-center p-3 rounded-lg ${
                    data.monthOverMonth.growth.revenue >= 0 ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    <span className="text-sm flex items-center gap-1">
                      {data.monthOverMonth.growth.revenue >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      Growth
                    </span>
                    <span className={`font-semibold ${
                      data.monthOverMonth.growth.revenue >= 0 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {data.monthOverMonth.growth.revenue >= 0 ? '+' : ''}{data.monthOverMonth.growth.revenue}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Bookings Comparison */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  Bookings Comparison
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">{data.monthOverMonth.currentPeriod.label}</span>
                    <span className="font-semibold">{data.monthOverMonth.currentPeriod.bookings}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">{data.monthOverMonth.previousPeriod.label}</span>
                    <span className="font-semibold">{data.monthOverMonth.previousPeriod.bookings}</span>
                  </div>
                  <div className={`flex justify-between items-center p-3 rounded-lg ${
                    data.monthOverMonth.growth.bookings >= 0 ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    <span className="text-sm flex items-center gap-1">
                      {data.monthOverMonth.growth.bookings >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      Growth
                    </span>
                    <span className={`font-semibold ${
                      data.monthOverMonth.growth.bookings >= 0 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {data.monthOverMonth.growth.bookings >= 0 ? '+' : ''}{data.monthOverMonth.growth.bookings}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No comparison data available</p>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}

export default AnalyticsTrends