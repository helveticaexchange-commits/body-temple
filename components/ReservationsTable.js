'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  ArrowUpDown,
  ArrowUp, 
  ArrowDown,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Pause
} from 'lucide-react'

export default function ReservationsTable({ 
  bookings = [], 
  onBookingClick, 
  onBookingEdit,
  onExportCSV,
  loading = false 
}) {
  // Table state
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('asc') // ASC for upcoming first
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [pagination, setPagination] = useState({ page: 1, size: 25 })
  const [showFilters, setShowFilters] = useState(false)

  // Load saved state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('admin-reservations-table-state')
      if (saved) {
        const state = JSON.parse(saved)
        setSortBy(state.sortBy || 'date')
        setSortOrder(state.sortOrder || 'asc')
        setStatusFilter(state.statusFilter || 'all')
        setPeriodFilter(state.periodFilter || 'all')
        setPagination(state.pagination || { page: 1, size: 25 })
        console.log('📋 RESTORED TABLE STATE:', state)
      }
    } catch (error) {
      console.log('⚠️ Could not restore table state:', error.message)
    }
  }, [])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    const state = {
      sortBy,
      sortOrder,
      statusFilter,
      periodFilter,
      pagination
    }
    localStorage.setItem('admin-reservations-table-state', JSON.stringify(state))
  }, [sortBy, sortOrder, statusFilter, periodFilter, pagination])

  // Handle column sorting
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc') // Default ASC for new column
    }
    
    console.log('📊 TABLE SORT CHANGED:', { column, order: sortOrder === 'asc' ? 'desc' : 'asc' })
  }

  // Get sort icon for column
  const getSortIcon = (column) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="h-3 w-3 opacity-30" />
    }
    return sortOrder === 'asc' ? 
      <ArrowUp className="h-3 w-3 text-blue-600" /> : 
      <ArrowDown className="h-3 w-3 text-blue-600" />
  }

  // Status colors and icons
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-emerald-500 text-white'
      case 'PENDING': return 'bg-amber-500 text-white'
      case 'CANCELLED': return 'bg-red-500 text-white'
      case 'COMPLETED': return 'bg-gray-500 text-white'
      default: return 'bg-blue-500 text-white'
    }
  }

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return <CheckCircle className="h-3 w-3" />
      case 'PENDING': return <AlertCircle className="h-3 w-3" />
      case 'CANCELLED': return <XCircle className="h-3 w-3" />
      case 'COMPLETED': return <CheckCircle className="h-3 w-3" />
      default: return <Pause className="h-3 w-3" />
    }
  }

  // Advanced filtering and sorting with CORRECT auto-status logic
  const processedBookings = useMemo(() => {
    let filtered = [...bookings]
    
    // AUTO-STATUS CORRECTION - DATE + HEURE + TIMEZONE
    const now = new Date()
    
    console.log('🕒 FRONTEND AUTO-STATUS CHECK - Current time:', now.toISOString())
    
    filtered = filtered.map(booking => {
      // Only process CONFIRMED reservations (both cases)
      if (booking.status === 'CONFIRMED' || booking.status === 'confirmed') {
        
        // Calculate EXACT booking end time
        const bookingDate = new Date(booking.date)
        let bookingDateTime = new Date(bookingDate)
        
        // Add booking time
        if (booking.time) {
          const [hours, minutes] = booking.time.split(':')
          bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        }
        
        // Add duration to get END time
        const duration = booking.duration || 60
        const endTime = new Date(bookingDateTime.getTime() + duration * 60000)
        
        // Add 15 minute grace period
        const endTimeWithGrace = new Date(endTime.getTime() + 15 * 60000)
        
        console.log(`🔍 CHECKING ${booking.id}:`)
        console.log(`   📅 Date: ${booking.date}`)
        console.log(`   🕒 Time: ${booking.time}`)
        console.log(`   ⏱️ Duration: ${duration}min`)
        console.log(`   ⏰ End (with grace): ${endTimeWithGrace.toISOString()}`)
        console.log(`   🌍 Now: ${now.toISOString()}`)
        console.log(`   📊 Should complete? ${endTimeWithGrace < now}`)
        
        // CORRECT LOGIC: Only mark completed if END TIME + GRACE has passed
        if (endTimeWithGrace < now) {
          console.log(`✅ MARKING AS COMPLETED: ${booking.id}`)
          return {
            ...booking,
            status: 'COMPLETED',
            displayStatus: 'COMPLETED',
            autoUpdated: true
          }
        } else {
          console.log(`ℹ️ KEEPING CONFIRMED: ${booking.id} (not yet ended)`)
        }
      }
      
      return booking
    })
    
    // Text search (nom/téléphone/email/référence)
    if (search.trim()) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(booking => 
        (booking.clientDisplayName || booking.clientName || '').toLowerCase().includes(searchLower) ||
        (booking.clientPhone || booking.phone || '').toLowerCase().includes(searchLower) ||
        (booking.clientEmail || booking.customerEmail || '').toLowerCase().includes(searchLower) ||
        (booking.id || '').toLowerCase().includes(searchLower)
      )
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter)
    }

    // Period filter
    if (periodFilter !== 'all') {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - today.getDay() + 1) // Monday

      filtered = filtered.filter(booking => {
        const bookingDate = new Date(booking.date || booking.createdAt)
        
        switch (periodFilter) {
          case 'today':
            return bookingDate.toDateString() === today.toDateString()
          case 'week':
            return bookingDate >= weekStart
          default:
            return true
        }
      })
    }

    // Sorting with special logic for date+time
    filtered.sort((a, b) => {
      let valueA, valueB

      switch (sortBy) {
        case 'client':
          valueA = (a.clientDisplayName || a.clientName || '').toLowerCase()
          valueB = (b.clientDisplayName || b.clientName || '').toLowerCase()
          break
        case 'therapist':
          valueA = (a.therapistName || 'zzz no preference').toLowerCase()
          valueB = (b.therapistName || 'zzz no preference').toLowerCase()
          break
        case 'status':
          // Priority order: confirmed > pending > completed > cancelled
          const statusOrder = { confirmed: 1, pending: 2, completed: 3, cancelled: 4 }
          valueA = statusOrder[a.status] || 5
          valueB = statusOrder[b.status] || 5
          break
        case 'amount':
          valueA = a.totalPrice || a.totalAmount || 0
          valueB = b.totalPrice || b.totalAmount || 0
          break
        case 'date':
        default:
          // Combine date + time for accurate sorting
          const dateA = new Date(a.date || a.createdAt)
          const dateB = new Date(b.date || b.createdAt)
          
          if (a.time) {
            const [hoursA, minutesA] = a.time.split(':')
            dateA.setHours(parseInt(hoursA), parseInt(minutesA), 0, 0)
          }
          if (b.time) {
            const [hoursB, minutesB] = b.time.split(':')
            dateB.setHours(parseInt(hoursB), parseInt(minutesB), 0, 0)
          }
          
          valueA = dateA
          valueB = dateB
          break
      }

      // Apply sort order
      if (sortOrder === 'asc') {
        return valueA > valueB ? 1 : valueA < valueB ? -1 : 0
      } else {
        return valueA < valueB ? 1 : valueA > valueB ? -1 : 0
      }
    })

    return filtered
  }, [bookings, search, statusFilter, periodFilter, sortBy, sortOrder])

  // Pagination
  const paginatedBookings = useMemo(() => {
    const startIndex = (pagination.page - 1) * pagination.size
    return processedBookings.slice(startIndex, startIndex + pagination.size)
  }, [processedBookings, pagination])

  const totalPages = Math.ceil(processedBookings.length / pagination.size)

  return (
    <div className="space-y-4">
      {/* Advanced Filters & Controls */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
            <Input
              placeholder="Rechercher (nom, tél, email, ref)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 w-80"
            />
          </div>

          {/* Quick Period Filters */}
          <div className="flex gap-2">
            <Button
              variant={periodFilter === 'today' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriodFilter('today')}
            >
              Aujourd'hui
            </Button>
            <Button
              variant={periodFilter === 'week' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriodFilter('week')}
            >
              Cette Semaine
            </Button>
            <Button
              variant={periodFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriodFilter('all')}
            >
              Toutes
            </Button>
          </div>

          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtres {showFilters ? '↑' : '↓'}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {/* Pagination Size */}
          <Select
            value={pagination.size.toString()}
            onValueChange={(value) => setPagination(prev => ({ ...prev, size: parseInt(value), page: 1 }))}
          >
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={onExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Statut</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="confirmed">Confirmées</SelectItem>
                  <SelectItem value="pending">En Attente</SelectItem>
                  <SelectItem value="completed">Terminées</SelectItem>
                  <SelectItem value="cancelled">Annulées</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Tri par</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date & Heure</SelectItem>
                  <SelectItem value="client">Client</SelectItem>
                  <SelectItem value="therapist">Thérapeute</SelectItem>
                  <SelectItem value="status">Statut</SelectItem>
                  <SelectItem value="amount">Prix</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Ordre</label>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Croissant (A→Z, 1→9)</SelectItem>
                  <SelectItem value="desc">Décroissant (Z→A, 9→1)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <div>
          Affichage {Math.min((pagination.page - 1) * pagination.size + 1, processedBookings.length)} à{' '}
          {Math.min(pagination.page * pagination.size, processedBookings.length)} sur{' '}
          <strong>{processedBookings.length}</strong> réservations
          {search && ` (filtrées sur "${search}")`}
        </div>
        <div>
          Tri : <strong>{sortBy}</strong> {sortOrder === 'asc' ? '↑' : '↓'}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-gray-50 border-b">
              <tr>
                <th className="text-left p-3 font-medium text-gray-900">ID</th>
                
                <th 
                  className="text-left p-3 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-2">
                    Statut
                    {getSortIcon('status')}
                  </div>
                </th>
                
                <th 
                  className="text-left p-3 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('client')}
                >
                  <div className="flex items-center gap-2">
                    Client
                    {getSortIcon('client')}
                  </div>
                </th>
                
                <th className="text-left p-3 font-medium text-gray-900">Service</th>
                
                <th 
                  className="text-left p-3 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('therapist')}
                >
                  <div className="flex items-center gap-2">
                    Thérapeute
                    {getSortIcon('therapist')}
                  </div>
                </th>
                
                <th 
                  className="text-left p-3 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-2">
                    Date & Heure
                    {getSortIcon('date')}
                  </div>
                </th>
                
                <th className="text-left p-3 font-medium text-gray-900">Durée</th>
                
                <th 
                  className="text-left p-3 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center gap-2">
                    Prix
                    {getSortIcon('amount')}
                  </div>
                </th>
                
                <th className="text-left p-3 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.map((booking, index) => (
                <tr key={booking.id} className={`border-b hover:bg-gray-50 transition-colors ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                }`}>
                  <td className="p-3 text-sm font-mono">
                    <div className="flex items-center space-x-2">
                      <span>{booking.id}</span>
                      {booking.id?.match(/^BT\d{6}-[A-Z]{2}$/) && (
                        <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                          NEW
                        </Badge>
                      )}
                    </div>
                  </td>
                  
                  <td className="p-3">
                    <Badge className={getStatusColor(booking.status)}>
                      {getStatusIcon(booking.status)}
                      <span className="ml-1">{booking.displayStatus || booking.status}</span>
                    </Badge>
                    {booking.autoUpdated && (
                      <div className="text-xs text-blue-600 mt-1">Auto-updated</div>
                    )}
                  </td>
                  
                  <td className="p-3">
                    <div>
                      <div className="font-medium">{booking.clientDisplayName || booking.clientName}</div>
                      <div className="text-xs text-gray-600">{booking.clientEmail}</div>
                      {booking.clientPhone && booking.clientPhone !== 'No phone' && (
                        <div className="text-xs text-gray-500">{booking.clientPhone}</div>
                      )}
                    </div>
                  </td>
                  
                  <td className="p-3">
                    <div className="font-medium">{booking.serviceName || booking.treatmentId}</div>
                    {booking.addons && booking.addons.length > 0 && (
                      <div className="text-xs text-gray-600">
                        +{booking.addons.length} add-on{booking.addons.length > 1 ? 's' : ''}
                      </div>
                    )}
                  </td>
                  
                  <td className="p-3">{booking.therapistName || 'No preference'}</td>
                  
                  <td className="p-3">
                    <div className="font-medium">{booking.displayDate}</div>
                    <div className="text-sm text-gray-600 font-mono">{booking.displayTime}</div>
                    <div className="text-xs text-gray-500">
                      Fin: {(() => {
                        const start = new Date(booking.date)
                        if (booking.time) {
                          const [h, m] = booking.time.split(':')
                          start.setHours(parseInt(h), parseInt(m))
                        }
                        const end = new Date(start.getTime() + ((booking.duration || 60) + 15) * 60000)
                        return end.toLocaleTimeString('fr-FR', { 
                          timeZone: 'Europe/Zurich', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })
                      })()}
                    </div>
                  </td>
                  
                  <td className="p-3">{booking.duration || 60}min</td>
                  
                  <td className="p-3 font-medium">{booking.displayPrice}</td>
                  
                  <td className="p-3">
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onBookingClick && onBookingClick(booking)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onBookingEdit && onBookingEdit(booking)}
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Page {pagination.page} sur {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {processedBookings.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-500">
          <Clock className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">Aucune réservation trouvée</p>
          <p className="text-sm">
            {search || statusFilter !== 'all' || periodFilter !== 'all' 
              ? 'Essayez de modifier vos filtres'
              : 'Les réservations apparaîtront ici'
            }
          </p>
        </div>
      )}
    </div>
  )
}