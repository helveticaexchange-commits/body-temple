'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Button 
} from '@/components/ui/button'
import {
  Building, Search, Download, ArrowUpDown, ArrowUp, ArrowDown,
  BarChart3, Calendar, Clock, AlertTriangle
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Cell
} from 'recharts'

const AnalyticsRooms = ({ 
  dateRange, statuses, includeConfirmed, customDateFrom, customDateTo 
}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('occupancyPercent')
  const [sortOrder, setSortOrder] = useState('desc')

  // Column definitions - Updated per requirements (removed Avg ticket, conditional Conflicts)
  const baseColumns = [
    { key: 'roomName', label: 'Room', sortable: true, cssClass: 'room' },
    { key: 'bookedHours', label: 'Booked Hours', sortable: true, format: (v) => `${v}h`, cssClass: 'booked' },
    { key: 'occupancyPercent', label: 'Occupancy %', sortable: true, format: (v) => v === 'N/A' ? 'N/A' : `${v}%`, cssClass: 'occ' },
    { key: 'revenue', label: 'Revenue (CHF)', sortable: true, format: (v) => `CHF ${v.toFixed(2)}`, cssClass: 'rev' },
    { key: 'bookings', label: 'Bookings (#)', sortable: true, cssClass: 'bk' },
    { key: 'cancelPercent', label: 'Cancel %', sortable: true, format: (v) => `${v}%`, cssClass: 'cancel' }
  ]

  // Add conflicts column only if any room has conflicts > 0
  const hasConflicts = useMemo(() => {
    return data.some(room => room.conflicts > 0)
  }, [data])

  const displayColumns = useMemo(() => {
    const cols = [...baseColumns]
    if (hasConflicts) {
      cols.push({ key: 'conflicts', label: 'Conflicts', sortable: true, cssClass: 'conflicts' })
    }
    return cols
  }, [hasConflicts])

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
      
      console.log('🔄 Loading rooms analytics:', { from, to, statuses: statusList })
      console.log('🏠 Component props:', { dateRange, statuses, includeConfirmed })
      
      const response = await fetch(
        `/api/analytics/rooms?from=${from}&to=${to}&statuses=${statusList.join(',')}&include=${includeConfirmed ? 'confirmed' : ''}`,
        { method: 'GET' }
      )
      
      if (!response.ok) {
        throw new Error(`Failed to load data: ${response.status}`)
      }
      
      const apiData = await response.json()
      console.log('✅ Rooms data loaded:', apiData.length, 'rooms')
      console.log('🏠 First 3 rooms data:', apiData.slice(0, 3))
      setData(apiData)
    } catch (err) {
      console.error('❌ Error loading rooms:', err)
      setError(err.message)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  // Effect to reload data when filters change
  useEffect(() => {
    console.log('🔄 Rooms analytics filters changed:', { dateRange, statuses, includeConfirmed })
    loadData()
  }, [dateRange, statuses, includeConfirmed, customDateFrom, customDateTo])

  // Trigger chart resize on mount to avoid invisible charts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.dispatchEvent) {
        window.dispatchEvent(new Event('resize'))
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Filter and sort data
  const processedData = useMemo(() => {
    let filtered = [...data]

    console.log('🏠 Processing rooms data:', filtered.length, 'rooms')
    console.log('🏠 First room sample:', filtered[0])

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(room =>
        room.roomName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Sort - Handle N/A values properly
    filtered.sort((a, b) => {
      let aVal = a[sortBy]
      let bVal = b[sortBy]
      
      // Convert N/A to 0 for sorting
      if (aVal === 'N/A') aVal = 0
      if (bVal === 'N/A') bVal = 0
      
      // Ensure numeric comparison
      aVal = Number(aVal) || 0
      bVal = Number(bVal) || 0
      
      if (sortOrder === 'asc') {
        return aVal - bVal
      } else {
        return bVal - aVal
      }
    })

    console.log('🏠 Processed data:', filtered.length, 'rooms after filtering/sorting')
    return filtered
  }, [data, searchTerm, sortBy, sortOrder])

  // Chart data for occupancy visualization - Vertical bars, keep Room Manager order
  const chartData = useMemo(() => {
    // Keep original order from data (Room Manager order), don't auto-sort
    return processedData.map(room => ({
      name: room.roomName,
      bookedHours: room.bookedHours,
      occupancyPercent: room.occupancyPercent === 'N/A' ? 0 : room.occupancyPercent,
      revenue: room.revenue,
      formattedBookedHours: `${room.bookedHours}h`,
      formattedOccupancy: room.occupancyPercent === 'N/A' ? 'N/A' : `${room.occupancyPercent}%`,
      formattedRevenue: `CHF ${room.revenue.toFixed(2)}`
    }))
  }, [processedData])

  // Handle sort
  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(columnKey)
      setSortOrder('desc')
    }
  }

  // CSV Export - Updated for new columns
  const exportCSV = () => {
    const headers = displayColumns.map(c => c.label).join(',')
    const rows = processedData.map(room => 
      displayColumns.map(col => {
        const value = room[col.key]
        if (col.format) {
          return col.format(value).replace('CHF ', '').replace('h', '').replace('%', '')
        }
        return value
      }).join(',')
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rooms-analytics-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-500">Loading rooms data...</div>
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
                placeholder="Search rooms..."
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

      {/* Occupancy Overview Chart - Vertical columns (like Bookings per day) */}
      <Card>
        <CardHeader>
          <CardTitle>Room Occupancy Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <div style={{ height: `${Math.min(48 * chartData.length, 480)}px` }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  maxBarSize={12}
                  barCategoryGap="40%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#6b7280" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    interval={0}
                  />
                  <YAxis 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickFormatter={(value) => `${value}h`}
                    label={{ value: 'Booked Hours', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload
                        return (
                          <div className="bg-white p-3 border rounded-lg shadow-lg">
                            <p className="font-medium">{data.name}</p>
                            <p className="text-blue-600">Booked Hours: {data.formattedBookedHours}</p>
                            <p className="text-green-600">Occupancy: {data.formattedOccupancy}</p>
                            <p className="text-gray-600">Revenue: {data.formattedRevenue}</p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar 
                    dataKey="bookedHours" 
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={12}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Building className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No room occupancy data</p>
                <p className="text-sm">Room usage will appear here</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rooms Table with Fixed Layout */}
      <Card>
        <CardHeader>
          <CardTitle>Room Details</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="rooms-table w-full" style={{ tableLayout: 'fixed' }}>
              <colgroup>
                <col className="room" style={{ width: '160px' }} />
                <col className="booked" style={{ width: '120px' }} />
                <col className="occ" style={{ width: '120px' }} />
                <col className="rev" style={{ width: '140px' }} />
                <col className="bk" style={{ width: '110px' }} />
                <col className="cancel" style={{ width: '110px' }} />
                {hasConflicts && <col className="conflicts" style={{ width: '110px' }} />}
              </colgroup>
              <thead className="bg-gray-50 border-b">
                <tr>
                  {displayColumns.map((column) => (
                    <th 
                      key={column.key} 
                      className="text-left p-4 font-medium text-gray-700"
                      style={{ 
                        whiteSpace: 'nowrap', 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis' 
                      }}
                    >
                      {column.sortable ? (
                        <button
                          onClick={() => handleSort(column.key)}
                          className="flex items-center gap-1 hover:text-gray-900 transition-colors w-full"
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
                {processedData.map((room) => (
                  <tr key={room.roomId} className="border-b hover:bg-gray-50">
                    {displayColumns.map((column) => (
                      <td 
                        key={column.key} 
                        className="p-4"
                        style={{ 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis' 
                        }}
                      >
                        {column.key === 'conflicts' && room.conflicts > 0 ? (
                          <span className="flex items-center gap-1 text-red-600">
                            <AlertTriangle className="h-4 w-4" />
                            {room.conflicts}
                          </span>
                        ) : (
                          column.format ? column.format(room[column.key]) : room[column.key]
                        )}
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

export default AnalyticsRooms