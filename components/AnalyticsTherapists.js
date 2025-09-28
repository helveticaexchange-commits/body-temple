'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Button 
} from '@/components/ui/button'
import {
  Users, Search, Download, Eye, X, ChevronLeft, ChevronRight,
  ArrowUpDown, ArrowUp, ArrowDown, BarChart3, Table, TrendingUp
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, LineChart, Line, LabelList
} from 'recharts'

const AnalyticsTherapists = ({ 
  dateRange, statuses, includeConfirmed, customDateFrom, customDateTo 
}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Table controls
  const [viewMode, setViewMode] = useState('table') // table, chart
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('revenue')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  
  // Chart controls
  const [chartMetric, setChartMetric] = useState('revenue')
  
  // Drawer
  const [selectedTherapist, setSelectedTherapist] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Column definitions
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'revenue', label: 'Revenue', sortable: true, format: (v) => `CHF ${v.toFixed(2)}` },
    { key: 'bookings', label: 'Bookings', sortable: true },
    { key: 'hoursWorked', label: 'Hours worked', sortable: true, format: (v) => `${v.toFixed(1)}h` },
    { key: 'occupancyPercent', label: 'Occupancy %', sortable: true, format: (v) => v === 'N/A' ? 'N/A' : `${v}%` },
    { key: 'revenuePerHour', label: 'Revenue/hour', sortable: true, format: (v) => `CHF ${v.toFixed(2)}` },
    { key: 'avgTicket', label: 'Avg ticket', sortable: true, format: (v) => `CHF ${v.toFixed(2)}` },
    { key: 'cancelPercent', label: 'Cancel %', sortable: true, format: (v) => `${v}%` },
    { key: 'trend', label: 'Trend (30d)', sortable: false }
  ]

  // Chart metric options
  const chartMetrics = {
    revenue: { label: 'Revenue', format: (v) => `CHF ${v.toFixed(2)}`, color: '#046A38' },
    bookings: { label: 'Bookings', format: (v) => v.toString(), color: '#10B981' },
    hoursWorked: { label: 'Hours', format: (v) => `${v.toFixed(1)}h`, color: '#3B82F6' },
    occupancyPercent: { label: 'Occupancy %', format: (v) => `${v}%`, color: '#F59E0B' },
    revenuePerHour: { label: 'Revenue/hour', format: (v) => `CHF ${v.toFixed(2)}`, color: '#8B4513' }
  }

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
      
      console.log('🔄 Loading therapists analytics:', { from, to, statuses: statusList })
      
      const response = await fetch(
        `/api/analytics/therapists?from=${from}&to=${to}&statuses=${statusList.join(',')}&include=${includeConfirmed ? 'confirmed' : ''}`,
        { method: 'GET' }
      )
      
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`)
      }
      
      const apiData = await response.json()
      
      // Transform data for table
      const transformedData = apiData.map(therapist => ({
        ...therapist,
        hoursWorked: therapist.bookedMinutes / 60,
        occupancyPercent: therapist.openMinutes > 0 ? 
          Math.round((therapist.bookedMinutes / therapist.openMinutes) * 100 * 10) / 10 : 'N/A'
      }))
      
      console.log('✅ Therapists data loaded:', transformedData.length, 'therapists')
      setData(transformedData)
    } catch (err) {
      console.error('❌ Error loading therapists:', err)
      setError(err.message)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  // Effect to reload data when filters change
  useEffect(() => {
    console.log('🔄 Analytics filters changed:', { dateRange, statuses, includeConfirmed, customDateFrom, customDateTo })
    loadData()
  }, [dateRange, statuses, includeConfirmed, customDateFrom, customDateTo])

  // Filter and sort data
  const processedData = useMemo(() => {
    let filtered = [...data]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(therapist =>
        therapist.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortBy]
      let bVal = b[sortBy]
      
      // Handle N/A values
      if (aVal === 'N/A') aVal = 0
      if (bVal === 'N/A') bVal = 0
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    return filtered
  }, [data, searchTerm, sortBy, sortOrder])

  // Chart data for ranking view - Simple and readable
  const chartData = useMemo(() => {
    if (viewMode !== 'chart') return []
    
    const sorted = [...processedData]
      .filter(t => {
        const value = t[chartMetric]
        return value > 0 && value !== 'N/A'
      })
      .sort((a, b) => {
        const aVal = a[chartMetric] === 'N/A' ? 0 : a[chartMetric]
        const bVal = b[chartMetric] === 'N/A' ? 0 : b[chartMetric]
        return bVal - aVal // Descending
      })
    
    // Show all therapists or top 10 if too many
    const displayData = sorted.length > 10 ? sorted.slice(0, 10) : sorted
    
    return displayData.map(therapist => ({
      name: therapist.name,
      value: therapist[chartMetric] === 'N/A' ? 0 : therapist[chartMetric],
      formattedValue: chartMetrics[chartMetric].format(therapist[chartMetric] === 'N/A' ? 0 : therapist[chartMetric]),
      // Full context for tooltip
      revenue: therapist.revenue,
      bookings: therapist.bookings,
      hoursWorked: therapist.hoursWorked,
      occupancyPercent: therapist.occupancyPercent,
      revenuePerHour: therapist.revenuePerHour,
      rawTherapist: therapist
    }))
  }, [processedData, chartMetric, viewMode])

  // Auto-fallback to table if chart has no data
  useEffect(() => {
    if (viewMode === 'chart' && chartData.length === 0 && data.length > 0) {
      console.log('📊 Auto-fallback: Chart has no data, switching to table')
      const timer = setTimeout(() => setViewMode('table'), 2000)
      return () => clearTimeout(timer)
    }
  }, [viewMode, chartData, data])

  // Pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return processedData.slice(startIndex, startIndex + pageSize)
  }, [processedData, currentPage, pageSize])

  const totalPages = Math.ceil(processedData.length / pageSize)

  // Handle sort
  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(columnKey)
      setSortOrder('desc')
    }
    setCurrentPage(1)
  }

  // Handle row click for drawer
  const handleRowClick = (therapist) => {
    setSelectedTherapist(therapist)
    setDrawerOpen(true)
  }

  // CSV Export
  const exportCSV = () => {
    const headers = columns.filter(c => c.key !== 'trend').map(c => c.label).join(',')
    const rows = processedData.map(therapist => 
      columns.filter(c => c.key !== 'trend').map(col => {
        const value = therapist[col.key]
        return col.format ? col.format(value).replace('CHF ', '').replace('%', '') : value
      }).join(',')
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `therapists-analytics-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Mini sparkline component
  const MiniSparkline = ({ data }) => {
    if (!data || data.length === 0) return <span className="text-gray-400">—</span>
    
    return (
      <div className="w-16 h-8">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#10B981" 
              strokeWidth={1}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-500">Loading therapists data...</div>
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
            
            {/* Left Controls */}
            <div className="flex gap-4 items-center">
              
              {/* View Mode Toggle */}
              <div className="flex rounded-lg border">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-l-lg text-sm transition-colors ${
                    viewMode === 'table' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Table className="h-4 w-4" />
                  Table
                </button>
                <button
                  onClick={() => setViewMode('chart')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-r-lg text-sm transition-colors ${
                    viewMode === 'chart' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="h-4 w-4" />
                  Ranking
                </button>
              </div>

              {/* Chart Metric Selector (only visible in chart mode) */}
              {viewMode === 'chart' && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Metric:</span>
                  <select
                    value={chartMetric}
                    onChange={(e) => setChartMetric(e.target.value)}
                    className="px-3 py-2 border rounded text-sm"
                  >
                    {Object.entries(chartMetrics).map(([key, config]) => (
                      <option key={key} value={key}>{config.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search therapists..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg text-sm w-64"
                />
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex gap-2 items-center">
              
              {/* Page Size Selector */}
              {viewMode === 'table' && (
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setCurrentPage(1)
                  }}
                  className="px-3 py-2 border rounded text-sm"
                >
                  <option value={25}>25 per page</option>
                  <option value={50}>50 per page</option>
                  <option value={100}>100 per page</option>
                </select>
              )}

              {/* CSV Export */}
              <Button onClick={exportCSV} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {viewMode === 'table' ? (
        // TABLE VIEW
        <Card>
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
                    <th className="text-center p-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((therapist) => (
                    <tr 
                      key={therapist.therapistId} 
                      className="border-b hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleRowClick(therapist)}
                    >
                      {columns.map((column) => (
                        <td key={column.key} className="p-4">
                          {column.key === 'trend' ? (
                            <MiniSparkline data={therapist.trendRevenueDaily} />
                          ) : column.format ? (
                            column.format(therapist[column.key])
                          ) : (
                            therapist[column.key]
                          )}
                        </td>
                      ))}
                      <td className="text-center p-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRowClick(therapist)
                          }}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t bg-gray-50">
                <div className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, processedData.length)} of {processedData.length} therapists
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="px-3 py-2 text-sm">
                    {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        // CHART VIEW - Individual Cards/Plaques for each therapist
        <div className="space-y-4">
          
          {/* Chart Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Therapists Performance - {chartMetrics[chartMetric].label}</span>
                <span className="text-sm font-normal text-gray-600">
                  {chartData.length} therapists shown
                </span>
              </CardTitle>
            </CardHeader>
          </Card>

          {/* Individual Therapist Cards */}
          {chartData.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {chartData.map((therapist, index) => (
                <Card 
                  key={therapist.name}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleRowClick(therapist.rawTherapist)}
                >
                  <CardContent className="p-4">
                    
                    {/* Therapist Header with Ranking */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">
                          {index + 1}
                        </div>
                        <h3 className="font-semibold text-gray-900">{therapist.name}</h3>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>

                    {/* Primary Metric (Large) */}
                    <div className="text-center mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-700">
                        {therapist.formattedValue}
                      </div>
                      <div className="text-sm text-gray-600">
                        {chartMetrics[chartMetric].label}
                      </div>
                    </div>

                    {/* Secondary Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-semibold text-green-700">
                          CHF {therapist.revenue.toFixed(2)}
                        </div>
                        <div className="text-green-600 text-xs">Revenue</div>
                      </div>
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-semibold text-blue-700">
                          {therapist.bookings}
                        </div>
                        <div className="text-blue-600 text-xs">Bookings</div>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <div className="font-semibold text-yellow-700">
                          {therapist.hoursWorked.toFixed(1)}h
                        </div>
                        <div className="text-yellow-600 text-xs">Hours</div>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded">
                        <div className="font-semibold text-purple-700">
                          {therapist.occupancyPercent === 'N/A' ? 'N/A' : `${therapist.occupancyPercent}%`}
                        </div>
                        <div className="text-purple-600 text-xs">Occupancy</div>
                      </div>
                    </div>

                    {/* Bottom Stats */}
                    <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 flex justify-between">
                      <span>CHF {therapist.revenuePerHour.toFixed(2)}/h</span>
                      <span>Avg: CHF {therapist.rawTherapist.avgTicket.toFixed(2)}</span>
                    </div>

                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No data for selected metric</p>
                <p className="text-sm">Auto-switching to table view...</p>
              </CardContent>
            </Card>
          )}
          
          {/* Show all button if we're showing top 10 */}
          {processedData.filter(t => t[chartMetric] > 0 && t[chartMetric] !== 'N/A').length > 10 && (
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-gray-600 mb-3">
                  Showing top 10 therapists. View table for complete list.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => setViewMode('table')}
                >
                  View All in Table
                </Button>
              </CardContent>
            </Card>
          )}

        </div>
      )}

      {/* Therapist Detail Drawer */}
      {drawerOpen && selectedTherapist && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">{selectedTherapist.name}</h2>
                <p className="text-sm text-gray-600">Therapist Performance Details</p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* KPIs Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-700">
                    CHF {selectedTherapist.revenue.toFixed(2)}
                  </div>
                  <div className="text-sm text-blue-600">Revenue</div>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-700">
                    {selectedTherapist.bookings}
                  </div>
                  <div className="text-sm text-green-600">Bookings</div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-700">
                    {selectedTherapist.hoursWorked.toFixed(1)}h
                  </div>
                  <div className="text-sm text-yellow-600">Hours Worked</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-700">
                    {selectedTherapist.occupancyPercent === 'N/A' ? 'N/A' : `${selectedTherapist.occupancyPercent}%`}
                  </div>
                  <div className="text-sm text-purple-600">Occupancy</div>
                </div>
              </div>

              {/* 30-day Revenue Sparkline - Fixed */}
              <div>
                <h3 className="font-semibold mb-3">Revenue Trend (30 days)</h3>
                {selectedTherapist.trendRevenueDaily && selectedTherapist.trendRevenueDaily.length > 0 ? (
                  <div className="h-32 bg-gray-50 rounded-lg p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart 
                        data={selectedTherapist.trendRevenueDaily}
                        margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                      >
                        <XAxis 
                          dataKey="date" 
                          fontSize={10} 
                          tickFormatter={(date) => new Date(date).toLocaleDateString('fr-FR', { day: 'numeric' })}
                        />
                        <YAxis 
                          fontSize={10}
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={(value) => `CHF ${value}`}
                        />
                        <Tooltip 
                          labelFormatter={(date) => new Date(date).toLocaleDateString('fr-FR')}
                          formatter={(value) => [`CHF ${value.toFixed(2)}`, 'Revenue']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#046A38" 
                          strokeWidth={2}
                          dot={{ fill: '#046A38', strokeWidth: 2, r: 3 }}
                          connectNulls={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-gray-50 rounded-lg">
                    <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm text-gray-500">No revenue trend data available</p>
                  </div>
                )}
              </div>

              {/* Top 3 Services */}
              {selectedTherapist.serviceMix && selectedTherapist.serviceMix.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Top Services</h3>
                  <div className="space-y-2">
                    {selectedTherapist.serviceMix.slice(0, 3).map((service, index) => (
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

              {/* Additional Metrics */}
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Revenue/hour</span>
                  <span className="font-medium">CHF {selectedTherapist.revenuePerHour.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Average ticket</span>
                  <span className="font-medium">CHF {selectedTherapist.avgTicket.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Cancellation rate</span>
                  <span className="font-medium">{selectedTherapist.cancelPercent}%</span>
                </div>
              </div>

              {/* View Bookings Button */}
              <Button
                onClick={() => {
                  // This would navigate to reservations with filters
                  console.log('🔍 View bookings for:', selectedTherapist.name)
                  // In real implementation: setActiveSection('reservations') + filters
                  setDrawerOpen(false)
                }}
                className="w-full"
              >
                View Bookings
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default AnalyticsTherapists