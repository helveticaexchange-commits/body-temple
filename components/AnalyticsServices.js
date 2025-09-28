'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Button 
} from '@/components/ui/button'
import {
  Scissors, Search, Download, ArrowUpDown, ArrowUp, ArrowDown,
  TrendingUp, Clock, DollarSign
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, PieChart, Pie, Cell
} from 'recharts'

const AnalyticsServices = ({ 
  dateRange, statuses, includeConfirmed, customDateFrom, customDateTo 
}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('bookings')
  const [sortOrder, setSortOrder] = useState('desc')

  // Colors for pie chart
  const pieColors = ['#046A38', '#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B4513', '#6B7280']

  // Column definitions
  const columns = [
    { key: 'serviceName', label: 'Service Name', sortable: true },
    { key: 'bookings', label: 'Bookings', sortable: true },
    { key: 'revenue', label: 'Revenue', sortable: true, format: (v) => `CHF ${v.toFixed(2)}` },
    { key: 'avgDuration', label: 'Avg Duration', sortable: true, format: (v) => `${v} min` },
    { key: 'avgTicket', label: 'Avg Ticket', sortable: true, format: (v) => `CHF ${v.toFixed(2)}` },
    { key: 'cancelPercent', label: 'Cancel %', sortable: true, format: (v) => `${v}%` }
  ]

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
      
      console.log('🔄 Loading services analytics:', { from, to, statuses: statusList })
      
      const response = await fetch(
        `/api/analytics/services?from=${from}&to=${to}&statuses=${statusList.join(',')}&include=${includeConfirmed ? 'confirmed' : ''}`,
        { method: 'GET' }
      )
      
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`)
      }
      
      const apiData = await response.json()
      console.log('✅ Services data loaded:', apiData.length, 'services')
      setData(apiData)
    } catch (err) {
      console.error('❌ Error loading services:', err)
      setError(err.message)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  // Effect to reload data when filters change
  useEffect(() => {
    console.log('🔄 Services analytics filters changed:', { dateRange, statuses, includeConfirmed })
    loadData()
  }, [dateRange, statuses, includeConfirmed, customDateFrom, customDateTo])

  // Filter and sort data
  const processedData = useMemo(() => {
    let filtered = [...data]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(service =>
        service.serviceName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Sort
    filtered.sort((a, b) => {
      const aVal = a[sortBy] || 0
      const bVal = b[sortBy] || 0
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    return filtered
  }, [data, searchTerm, sortBy, sortOrder])

  // Get top 5 services
  const top5ByBookings = useMemo(() => {
    const total = data.reduce((sum, s) => sum + s.bookings, 0)
    return data
      .filter(s => s.bookings > 0)
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5)
      .map(service => ({
        ...service,
        sharePercent: total > 0 ? Math.round((service.bookings / total) * 100 * 10) / 10 : 0
      }))
  }, [data])

  const top5ByRevenue = useMemo(() => {
    const total = data.reduce((sum, s) => sum + s.revenue, 0)
    return data
      .filter(s => s.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map(service => ({
        ...service,
        sharePercent: total > 0 ? Math.round((service.revenue / total) * 100 * 10) / 10 : 0
      }))
  }, [data])

  // Handle sort
  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(columnKey)
      setSortOrder('desc')
    }
  }

  // CSV Export
  const exportCSV = () => {
    const headers = columns.map(c => c.label).join(',')
    const rows = processedData.map(service => 
      columns.map(col => {
        const value = service[col.key]
        return col.format ? col.format(value).replace('CHF ', '').replace(' min', '').replace('%', '') : value
      }).join(',')
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `services-analytics-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-500">Loading services data...</div>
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

  return (
    <div className="space-y-6">
      
      {/* Controls Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg text-sm w-64"
              />
            </div>

            {/* CSV Export */}
            <Button onClick={exportCSV} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Top Services Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* Top 5 by Bookings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Top 5 by Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {top5ByBookings.length > 0 ? (
              <div className="space-y-3">
                {top5ByBookings.map((service, index) => (
                  <div key={service.serviceId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{service.serviceName}</p>
                        <p className="text-sm text-gray-600">{service.sharePercent}% of total</p>
                      </div>
                    </div>
                    <p className="font-semibold">{service.bookings} bookings</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Scissors className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No service data</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top 5 by Revenue */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Top 5 by Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {top5ByRevenue.length > 0 ? (
              <div className="space-y-3">
                {top5ByRevenue.map((service, index) => (
                  <div key={service.serviceId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 text-sm font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{service.serviceName}</p>
                        <p className="text-sm text-gray-600">{service.sharePercent}% of total</p>
                      </div>
                    </div>
                    <p className="font-semibold">CHF {service.revenue.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Scissors className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No service data</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Services Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Services Details</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} className="text-left p-4 font-medium text-gray-700">
                      {column.sortable ? (
                        <button
                          onClick={() => handleSort(column.key)}
                          className="flex items-center gap-1 hover:text-gray-900 transition-colors"
                        >
                          {column.label}
                          {sortBy === column.key ? (
                            sortOrder === 'asc' ? 
                              <ArrowUp className="h-3 w-3" /> : 
                              <ArrowDown className="h-3 w-3" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 text-gray-400" />
                          )}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {processedData.map((service) => (
                  <tr key={service.serviceId} className="border-b hover:bg-gray-50">
                    {columns.map((column) => (
                      <td key={column.key} className="p-4">
                        {column.format ? column.format(service[column.key]) : service[column.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}

export default AnalyticsServices