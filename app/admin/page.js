'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  LayoutDashboard, 
  Calendar, 
  Scissors, 
  Users, 
  Gift, 
  Plus, 
  Package,
  Settings,
  Eye,
  Edit,
  Trash2,
  Search,
  Filter,
  Save,
  X,
  Clock,
  DollarSign,
  Image,
  Upload,
  Download,
  UserPlus,
  Star,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Calendar as CalendarIcon,
  CheckCircle,
  AlertCircle,
  XCircle,
  Pause,
  ArrowRight,
  FileText,
  Phone,
  Mail,
  MapPin,
  Globe,
  Building,
  ChevronDown,
  ChevronRight,
  Repeat,
  BellRing,
  ArrowUpDown,
  ArrowUp, 
  ArrowDown,
  MoreHorizontal
} from 'lucide-react'
import TherapistsModule from './therapists'
import ServicesModule from './services'
import AddonsModule from './addons'
import SubscriptionsModule from './subscriptions'
import GiftCardsModule from './giftcards'
import ProfessionalsDirectory from './professionals-directory'
import ProPacksModule from './pro-packs'
import ProBookingsModule from './pro-bookings'
import ProSettingsModule from './pro-settings'
import RoomsModule from './rooms'
import BillingConfigModule from './billing-config'
import ManualBookingModal from '../../components/ManualBookingModal'
import EmailSettingsModule from './email-settings'
import RecurringBookingsModule from './recurring-bookings'
import DashboardCharts from '../../components/DashboardCharts'
import NotificationCenter from '../../components/NotificationCenter'
import NotificationSettingsModal from '../../components/NotificationSettingsModal'
import ReservationsTable from '../../components/ReservationsTable'
import UnifiedCalendarView from '../../components/UnifiedCalendarView'
import GelatineToggle from '../../components/GelatineToggle'
import MonthlyComparisonCharts from '../../components/MonthlyComparisonCharts'
import TopPerformersSection from '../../components/TopPerformersSection'
import TherapistPerformance from '../../components/TherapistPerformance'
import AnalyticsTherapists from '../../components/AnalyticsTherapists'

export default function AdminPanel() {
  const [activeSection, setActiveSection] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
  // Analytics shared filters (Phase B)
  const [analyticsDateRange, setAnalyticsDateRange] = useState('30d') // 7d, 30d, thisMonth, custom
  const [analyticsStatuses, setAnalyticsStatuses] = useState(['completed'])
  const [analyticsIncludeConfirmed, setAnalyticsIncludeConfirmed] = useState(false)
  const [analyticsCustomDateFrom, setAnalyticsCustomDateFrom] = useState('')
  const [analyticsCustomDateTo, setAnalyticsCustomDateTo] = useState('')
  
  // Admin panel state management
  
  // Data states
  const [dashboardStats, setDashboardStats] = useState({})
  const [bookings, setBookings] = useState([])
  const [treatments, setTreatments] = useState([])
  const [therapists, setTherapists] = useState([])
  const [addons, setAddons] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [giftCards, setGiftCards] = useState([])
  const [analyticsData, setAnalyticsData] = useState({
    revenueData: [],
    bookingsData: [],
    therapistStats: [],
    serviceStats: [],
    monthlyComparison: {},
    realTimeStats: {}
  })
  const [monthlyComparisonData, setMonthlyComparisonData] = useState({
    monthlyData: [],
    performanceMetrics: {},
    insights: [],
    seasonalData: {},
    summary: {}
  })
  const [configuration, setConfiguration] = useState({
    weeklySchedule: {
      monday: { open: '09:00', close: '19:00', closed: false },
      tuesday: { open: '09:00', close: '19:00', closed: false },
      wednesday: { open: '09:00', close: '19:00', closed: false },
      thursday: { open: '09:00', close: '23:00', closed: false },
      friday: { open: '09:00', close: '19:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: true }
    },
    businessInfo: {
      name: 'Body Temple Massage & Spa',
      slogan: 'Un sanctuaire. Une expérience. Un art.',
      address: 'Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage',
      phone: '+41 XX XXX XX XX',
      email: 'info@bodytemple.com',
      copyright: 'Body Temple Massage & Spa',
      socialLinks: {}
    },
    bookingSettings: {
      prepBuffer: 30,
      timezone: 'Europe/Zurich'
    },
    giftCardSettings: {
      qrCodeBaseUrl: 'https://bodytempelgeneva.ch'
    }
  })

  // Modal states
  const [viewingBooking, setViewingBooking] = useState(null)
  const [editingBooking, setEditingBooking] = useState(null)
  const [showManualBooking, setShowManualBooking] = useState(false)
  const [viewingHistory, setViewingHistory] = useState(null)
  const [availableAddons, setAvailableAddons] = useState([])
  const [selectedAddons, setSelectedAddons] = useState([])
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [showNotificationSettings, setShowNotificationSettings] = useState(false)
  
  // Table sorting and filtering states
  const [sortBy, setSortBy] = useState('date') // Default sort by date
  const [sortOrder, setSortOrder] = useState('asc') // ASC for upcoming reservations first
  const [pagination, setPagination] = useState({ page: 1, size: 25 })
  const [tablePeriodFilter, setTablePeriodFilter] = useState('all') // 'today', 'week', 'custom', 'all'
  const [rooms, setRooms] = useState([])
  const [therapistsForCalendar, setTherapistsForCalendar] = useState([])
  const [editingTreatment, setEditingTreatment] = useState(null)
  const [editingTherapist, setEditingTherapist] = useState(null)
  const [editingAddon, setEditingAddon] = useState(null)
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [editingGiftCard, setEditingGiftCard] = useState(null)
  const [showDetailedStats, setShowDetailedStats] = useState(null)

  // Filters state  
  const [showFilters, setShowFilters] = useState(false)
  const [reservationFilters, setReservationFilters] = useState({
    dateRange: { start: '', end: '' },
    status: [],
    therapist: '',
    service: '',
    client: '',
    source: ''
  })

  // Form states
  const [treatmentForm, setTreatmentForm] = useState({
    name: { fr: '', en: '' },
    description: { fr: '', en: '' },
    category: 'classique',
    durations: [{ duration: 60, price: 120 }],
    tags: [],
    image: '',
    isActive: true,
    isPopular: false,
    displayOrder: 0
  })

  const [therapistForm, setTherapistForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: { fr: '', en: '' },
    photo: '',
    skills: [],
    workingHours: {},
    colorLabel: '#046A38',
    isActive: true,
    isVisible: true
  })

  const [addonForm, setAddonForm] = useState({
    name: { fr: '', en: '' },
    description: { fr: '', en: '' },
    duration: 30,
    price: 50,
    image: '',
    isActive: true,
    displayOrder: 0
  })

  const [subscriptionForm, setSubscriptionForm] = useState({
    title: { fr: '', en: '' },
    description: { fr: '', en: '' },
    category: 'pack',
    sessions: 10,
    credits: 0,
    price: 1000,
    originalPrice: 1200,
    savings: 200,
    validityMonths: 12,
    autoRenew: false,
    allowedServices: [],
    rolloverRule: 'none',
    image: '',
    isActive: true,
    isPopular: false,
    displayOrder: 0
  })

  const [giftCardForm, setGiftCardForm] = useState({
    title: { fr: '', en: '' },
    description: { fr: '', en: '' },
    type: 'amount',
    amount: 100,
    linkedService: null,
    linkedDuration: 60,
    expiration: '',
    image: '',
    isActive: true,
    displayOrder: 0
  })

  const [manualBookingForm, setManualBookingForm] = useState({
    step: 1,
    client: { firstName: '', lastName: '', email: '', phone: '' },
    service: null,
    addons: [],
    therapist: null,
    date: '',
    time: '',
    paymentStatus: 'paid_onsite',
    notes: ''
  })

  // Auto-status update scheduling
  useEffect(() => {
    // Run auto-status update every 5 minutes
    const autoStatusJob = setInterval(async () => {
      try {
        console.log('🔄 AUTO-STATUS JOB - Running scheduled update')
        const response = await fetch('/api/admin/bookings/auto-update-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        
        if (response.ok) {
          const result = await response.json()
          console.log('✅ AUTO-STATUS JOB COMPLETED:', {
            processed: result.processed,
            updated: result.updated,
            zurichTime: result.zurichTime
          })
          
          // If any booking was updated, refresh the data
          if (result.updated > 0) {
            console.log('🔄 REFRESHING DATA - Bookings auto-updated')
            loadReservations()
            loadDashboardStats() // Update overview stats too
          }
        }
      } catch (error) {
        console.error('❌ AUTO-STATUS JOB ERROR:', error)
      }
    }, 5 * 60 * 1000) // Every 5 minutes
    
    console.log('⏰ AUTO-STATUS JOB SCHEDULED - Every 5 minutes')
    
    // Cleanup on unmount
    return () => {
      clearInterval(autoStatusJob)
      console.log('🛑 AUTO-STATUS JOB STOPPED')
    }
  }, [])

  // Run auto-status update when Reservations tab is opened
  useEffect(() => {
    if (activeSection === 'reservations') {
      console.log('📅 RESERVATIONS TAB OPENED - Running auto-status update')
      
      const runAutoUpdate = async () => {
        try {
          const response = await fetch('/api/admin/bookings/auto-update-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          })
          
          if (response.ok) {
            const result = await response.json()
            console.log('✅ RESERVATIONS AUTO-UPDATE:', {
              processed: result.processed,
              updated: result.updated
            })
            
            if (result.updated > 0) {
              // Refresh data if any updates happened
              setTimeout(() => {
                loadReservations()
                loadDashboardStats()
              }, 1000)
            }
          }
        } catch (error) {
          console.error('❌ RESERVATIONS AUTO-UPDATE ERROR:', error)
        }
      }
      
      runAutoUpdate()
    }
  }, [activeSection])

  // Load data on component mount
  useEffect(() => {
    loadAllData()
    // Pre-load add-ons for faster edit modal
    loadAddons()
  }, [])

  // Effect to load add-ons when editing modal opens
  useEffect(() => {
    if (editingBooking) {
      console.log('🔄 MODAL OPENED - LOADING ADD-ONS FOR EDIT')
      const loadAddonsForEdit = async () => {
        try {
          const response = await fetch('/api/addons')
          if (response.ok) {
            const addonsData = await response.json()
            console.log('✅ ADD-ONS LOADED FOR EDIT:', addonsData.length)
            setAvailableAddons(addonsData.filter(addon => addon.isActive !== false))
            setAddons(addonsData)
          }
        } catch (error) {
          console.error('❌ ADD-ONS LOADING ERROR:', error)
        }
      }
      loadAddonsForEdit()
      
      // Initialize selected add-ons from booking data
      setSelectedAddons(editingBooking.addOns || editingBooking.addons || [])
    }
  }, [editingBooking?.id])

  const loadAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadDashboardStats(),
        loadAnalyticsData(), // PHASE 2: Advanced analytics
        loadMonthlyComparisonData(), // PHASE 2.3: Monthly comparisons
        loadReservations(), // Changed from loadBookings to loadReservations
        loadTreatments(),
        loadTherapists(), // Now loads both therapists arrays
        loadRooms(), // For calendar grouping
        loadAddons(),
        loadSubscriptions(),
        loadGiftCards(),
        loadConfiguration()
      ])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMonthlyComparisonData = async () => {
    try {
      // Use existing analytics data instead of new API
      const response = await fetch('/api/admin/analytics/overview')
      if (response.ok) {
        const data = await response.json()
        
        // Transform existing data for monthly comparison
        const transformedData = {
          monthlyData: data.revenueData || [],
          performanceMetrics: {
            globalTotals: {
              totalBookings: bookings.length,
              totalConfirmedBookings: bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length,
              totalRevenue: bookings.filter(b => b.status === 'confirmed' || b.status === 'completed')
                .reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0),
              totalPendingBookings: bookings.filter(b => b.status === 'pending').length,
              totalCancelledBookings: bookings.filter(b => b.status === 'cancelled').length
            },
            quarterComparison: data.monthlyComparison || {
              current: { period: "Septembre 2025", revenue: 930, bookings: 3, months: ["sept. 2025"] },
              previous: { period: "Juin 2025", revenue: 0, bookings: 0, months: ["juin 2025"] }
            }
          },
          insights: [
            {
              type: 'info',
              title: 'Analyse des Données',
              message: `${bookings.length} réservations analysées`,
              recommendation: 'Les analytics détaillées sont basées sur les données disponibles'
            }
          ],
          seasonalData: {},
          summary: {
            totalMonths: 12,
            averageGrowthRate: 0,
            bestPerformingMonth: 'septembre 2025',
            predictedNextMonth: 1000
          }
        }
        
        setMonthlyComparisonData(transformedData)
        console.log('📊 MONTHLY COMPARISON DATA TRANSFORMED:', transformedData)
      }
    } catch (error) {
      console.error('Error loading monthly comparison data:', error)
      // Set default data if API fails
      setMonthlyComparisonData({
        monthlyData: [],
        performanceMetrics: {
          globalTotals: {
            totalBookings: bookings.length,
            totalConfirmedBookings: bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length,
            totalRevenue: bookings.filter(b => b.status === 'confirmed' || b.status === 'completed')
              .reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0),
            totalPendingBookings: bookings.filter(b => b.status === 'pending').length
          }
        },
        insights: [],
        summary: {}
      })
    }
  }

  const loadAnalyticsData = async () => {
    try {
      const response = await fetch('/api/admin/analytics/overview')
      if (response.ok) {
        const data = await response.json()
        setAnalyticsData(data)
        console.log('📊 ANALYTICS DATA LOADED:', {
          revenuePoints: data.revenueData?.length,
          bookingPoints: data.bookingsData?.length,
          therapists: data.therapistStats?.length,
          services: data.serviceStats?.length
        })
      }
    } catch (error) {
      console.error('Error loading analytics data:', error)
    }
  }

  const loadDashboardStats = async () => {
    try {
      const response = await fetch('/api/admin/overview')
      if (response.ok) {
        const data = await response.json()
        setDashboardStats(data)
        console.log('📊 DASHBOARD STATS LOADED:', data)
        
        // Use recent bookings from overview API instead of separate bookings array
        if (data.recentBookings) {
          setBookings(data.recentBookings)
          console.log('📋 RECENT BOOKINGS LOADED:', data.recentBookings.length)
        }
      } else {
        console.error('Failed to load dashboard stats:', response.status)
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    }
  }

  const loadReservations = async () => {
    try {
      const response = await fetch('/api/admin/bookings')
      if (response.ok) {
        const data = await response.json()
        
        // CORRECTION: Tri intelligent par date + statut automatique
        const today = new Date()
        today.setHours(0, 0, 0, 0) // Start of today
        
        const processedBookings = data.map(booking => {
          const bookingDate = new Date(booking.date || booking.createdAt)
          
          // Auto-update status for past reservations
          if (bookingDate < today && booking.status === 'confirmed') {
            return {
              ...booking,
              status: 'completed',
              displayStatus: 'completed',
              autoUpdated: true
            }
          }
          
          return booking
        })
        
        // Sort: Upcoming (confirmed) first, then past (completed), all by date DESC
        const sortedBookings = processedBookings.sort((a, b) => {
          const dateA = new Date(a.date || a.createdAt)
          const dateB = new Date(b.date || b.createdAt)
          
          // Upcoming reservations (confirmed) - sort by date ASC (nearest first)
          if (a.status === 'confirmed' && b.status === 'confirmed') {
            return dateA - dateB
          }
          
          // Past reservations (completed) - sort by date DESC (most recent first)
          if (a.status === 'completed' && b.status === 'completed') {
            return dateB - dateA
          }
          
          // Mix: Confirmed always before completed
          if (a.status === 'confirmed' && b.status !== 'confirmed') {
            return -1
          }
          if (b.status === 'confirmed' && a.status !== 'confirmed') {
            return 1
          }
          
          // Default: by date DESC
          return dateB - dateA
        })
        
        setBookings(sortedBookings)
        console.log('📋 RESERVATIONS LOADED & SORTED BY LOGIC:', {
          total: sortedBookings.length,
          upcoming: sortedBookings.filter(b => b.status === 'confirmed').length,
          completed: sortedBookings.filter(b => b.status === 'completed').length,
          autoUpdated: sortedBookings.filter(b => b.autoUpdated).length
        })
        
      } else {
        console.error('Failed to load reservations:', response.status)
      }
    } catch (error) {
      console.error('Error loading reservations:', error)
    }
  }

  const loadBookings = async () => {
    try {
      const response = await fetch('/api/admin/bookings')
      if (response.ok) {
        const data = await response.json()
        const sortedBookings = data.sort((a, b) => {
          const dateA = new Date(a.startTime || a.date + 'T' + a.time)
          const dateB = new Date(b.startTime || b.date + 'T' + b.time)
          return dateB - dateA // Descending order
        })
        setBookings(sortedBookings)
      }
    } catch (error) {
      console.error('Error loading bookings:', error)
    }
  }

  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data)
      }
    } catch (error) {
      console.error('Error loading treatments:', error)
    }
  }

  const loadTherapists = async () => {
    try {
      const response = await fetch('/api/therapists')
      if (response.ok) {
        const data = await response.json()
        setTherapists(data)
        setTherapistsForCalendar(data.filter(t => t.isActive)) // For calendar grouping
      }
    } catch (error) {
      console.error('Error loading therapists:', error)
    }
  }

  const loadRooms = async () => {
    try {
      const response = await fetch('/api/admin/rooms')
      if (response.ok) {
        const data = await response.json()
        setRooms(data.filter(r => r.isActive !== false))
        console.log('🏠 ROOMS LOADED FOR CALENDAR:', data.length)
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
    }
  }

  const loadAddons = async () => {
    try {
      const response = await fetch('/api/addons')
      if (response.ok) {
        const data = await response.json()
        setAddons(data)
        setAvailableAddons(data.filter(addon => addon.isActive))
      }
    } catch (error) {
      console.error('Error loading add-ons:', error)
    }
  }

  const loadSubscriptions = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data)
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    }
  }

  const loadGiftCards = async () => {
    try {
      const response = await fetch('/api/admin/giftcards')
      if (response.ok) {
        const data = await response.json()
        setGiftCards(data)
      }
    } catch (error) {
      console.error('Error loading gift cards:', error)
    }
  }

  const loadConfiguration = async () => {
    try {
      const response = await fetch('/api/admin/configuration')
      if (response.ok) {
        const data = await response.json()
        if (data && Object.keys(data).length > 0) {
          setConfiguration(prev => ({ ...prev, ...data }))
        }
      }
    } catch (error) {
      console.error('Error loading configuration:', error)
    }
  }

  // Advanced sorting and filtering logic
  const handleTableSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc') // Default ASC for new column
    }
    
    console.log('📊 TABLE SORT CHANGED:', { column, order: sortOrder === 'asc' ? 'desc' : 'asc' })
    
    // Save sort state to localStorage for persistence
    localStorage.setItem('admin-reservations-sort', JSON.stringify({
      sortBy: column,
      sortOrder: sortOrder === 'asc' ? 'desc' : 'asc',
      filters: reservationFilters
    }))
  }

  // Load sort state from localStorage on mount
  useEffect(() => {
    try {
      const savedSort = localStorage.getItem('admin-reservations-sort')
      if (savedSort) {
        const parsed = JSON.parse(savedSort)
        setSortBy(parsed.sortBy || 'date')
        setSortOrder(parsed.sortOrder || 'asc')
        if (parsed.filters) {
          setReservationFilters(parsed.filters)
        }
        console.log('📋 RESTORED SORT STATE FROM STORAGE:', parsed)
      }
    } catch (error) {
      console.log('⚠️ Could not restore sort state:', error.message)
    }
  }, [])

  // Utility functions
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-emerald-500 text-white'
      case 'PENDING': 
      case 'SUSPENDED': 
      case 'ON_HOLD': return 'bg-amber-500 text-white'
      case 'CANCELLED': return 'bg-red-500 text-white'
      case 'COMPLETED': return 'bg-gray-500 text-white'
      default: return 'bg-blue-500 text-white'
    }
  }

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return <CheckCircle className="h-3 w-3" />
      case 'PENDING': 
      case 'SUSPENDED': 
      case 'ON_HOLD': return <AlertCircle className="h-3 w-3" />
      case 'CANCELLED': return <XCircle className="h-3 w-3" />
      case 'COMPLETED': return <CheckCircle className="h-3 w-3" />
      default: return <Pause className="h-3 w-3" />
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Invalid Date'
    try {
      return new Date(date).toLocaleDateString('fr-FR')
    } catch (error) {
      return 'Invalid Date'
    }
  }

  const formatTime = (time) => {
    if (!time) return ''
    return typeof time === 'string' ? time.substring(0, 5) : time
  }

  const formatCurrency = (amount) => {
    return `CHF ${amount?.toLocaleString() || 0}`
  }

  const checkAvailabilityForEdit = async (bookingData) => {
    console.log('🔍 FRONTEND AVAILABILITY CHECK CALLED:', bookingData)
    
    if (!bookingData.date || !bookingData.time || !bookingData.duration) {
      console.log('❌ MISSING REQUIRED FIELDS FOR AVAILABILITY')
      return { available: false, message: 'Date, heure et durée requis pour vérifier la disponibilité' }
    }

    setIsCheckingAvailability(true)
    try {
      const checkData = {
        date: bookingData.date,
        time: bookingData.time,
        duration: bookingData.duration,
        therapistId: bookingData.therapistId === 'no_preference' ? null : bookingData.therapistId,
        excludeBookingId: bookingData.id // Exclude current booking from conflict check
      }

      console.log('📡 SENDING AVAILABILITY REQUEST:', checkData)

      const response = await fetch('/api/availability/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkData)
      })

      console.log('📡 AVAILABILITY RESPONSE STATUS:', response.status)

      if (response.ok) {
        const result = await response.json()
        console.log('📡 AVAILABILITY RESPONSE DATA:', result)
        return {
          available: result.available,
          message: result.message || (result.available ? 'Créneau disponible' : 'Créneau non disponible'),
          reason: result.reason,
          conflictDetails: result.conflicts || [],
          businessHours: result.businessHours,
          conflictBooking: result.conflictBooking
        }
      } else {
        const errorText = await response.text()
        console.error('❌ AVAILABILITY CHECK HTTP ERROR:', response.status, errorText)
        return { available: false, message: 'Erreur HTTP lors de la vérification de disponibilité: ' + response.status }
      }
    } catch (error) {
      console.error('❌ AVAILABILITY CHECK FETCH ERROR:', error)
      return { available: false, message: 'Erreur de connexion lors de la vérification: ' + error.message }
    } finally {
      setIsCheckingAvailability(false)
    }
  }

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    let matches = true
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      matches = matches && (
        booking.firstName?.toLowerCase().includes(searchLower) ||
        booking.lastName?.toLowerCase().includes(searchLower) ||
        booking.treatmentName?.toLowerCase().includes(searchLower) ||
        booking.therapistName?.toLowerCase().includes(searchLower) ||
        booking.customerEmail?.toLowerCase().includes(searchLower)
      )
    }

    if (reservationFilters.status.length > 0) {
      matches = matches && reservationFilters.status.includes(booking.status)
    }

    // Date range filter
    if (reservationFilters.dateRange.start || reservationFilters.dateRange.end) {
      const bookingDate = new Date(booking.date || booking.startTime || booking.createdAt)
      
      if (reservationFilters.dateRange.start) {
        const startDate = new Date(reservationFilters.dateRange.start)
        matches = matches && bookingDate >= startDate
      }
      
      if (reservationFilters.dateRange.end) {
        const endDate = new Date(reservationFilters.dateRange.end)
        endDate.setHours(23, 59, 59) // Include the entire end day
        matches = matches && bookingDate <= endDate
      }
    }

    if (reservationFilters.therapist) {
      matches = matches && booking.therapistName?.includes(reservationFilters.therapist)
    }

    if (reservationFilters.service) {
      matches = matches && booking.treatmentName?.includes(reservationFilters.service)
    }

    if (reservationFilters.client) {
      const clientSearch = reservationFilters.client.toLowerCase()
      matches = matches && (
        booking.firstName?.toLowerCase().includes(clientSearch) ||
        booking.lastName?.toLowerCase().includes(clientSearch) ||
        booking.customerEmail?.toLowerCase().includes(clientSearch)
      )
    }

    return matches
  })

  // Navigation sections - CORRECTED VERSION (keep email-settings, remove analytics only)
  const navigationSections = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'reservations', label: 'Reservations', icon: Calendar },
    { id: 'calendar', label: 'Calendrier', icon: CalendarIcon },
    { id: 'analytics', label: 'Analytics', icon: BarChart3,
      subSections: [
        { id: 'analytics-therapists', label: 'Therapists', icon: Users },
        { id: 'analytics-rooms', label: 'Rooms', icon: Building },
        { id: 'analytics-services', label: 'Services', icon: Scissors },
        { id: 'analytics-trends', label: 'Trends', icon: TrendingUp }
      ]
    },
    { id: 'services', label: 'Services', icon: Scissors },
    { id: 'therapists', label: 'Therapists', icon: Users },
    { id: 'addons', label: 'Add-ons', icon: Plus },
    { id: 'subscriptions', label: 'Subscriptions & Packs', icon: Star },
    { id: 'giftcards', label: 'Gift Cards', icon: Gift },
    { id: 'email-settings', label: 'Email Settings', icon: Mail },
    { id: 'recurring', label: 'Réservations Récurrentes', icon: Repeat },
    { id: 'professionals', label: 'Professionals', icon: Users, 
      subSections: [
        { id: 'professionals-directory', label: 'Directory', icon: Users },
        { id: 'pro-packs', label: 'Pro Packs & Subscriptions', icon: Package },
        { id: 'rooms', label: 'Rooms Management', icon: Building },
        { id: 'pro-bookings', label: 'Bookings & Calendar', icon: Calendar },
        { id: 'pro-settings', label: 'Pro Settings & Rules', icon: Settings }
      ]
    },
    { id: 'configuration', label: 'Configuration', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-ivory-100" style={{ 
      background: 'linear-gradient(135deg, #f8fafc 0%, #f5f5e1 100%)' 
    }}>
      {/* Left Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-gray-900 to-gray-800 shadow-xl z-10" style={{
        background: 'linear-gradient(180deg, #111111 0%, #222222 100%)'
      }}>
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#046A38' }}>
              <Scissors className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Body Temple</h1>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-2 overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 200px)' }}>
          {navigationSections.map((section) => {
            const Icon = section.icon
            const isActive = activeSection === section.id
            const isSubSectionActive = section.subSections?.some(sub => activeSection === sub.id)
            const showAsActive = isActive || isSubSectionActive
            
            return (
              <div key={section.id}>
                <button
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                    showAsActive 
                      ? 'text-white shadow-lg' 
                      : 'text-gray-300 hover:text-white hover:bg-gray-700'
                  }`}
                  style={showAsActive ? { 
                    background: 'linear-gradient(135deg, #046A38 0%, #D4AF37 100%)',
                    boxShadow: '0 4px 12px rgba(4, 106, 56, 0.3)'
                  } : {}}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{section.label}</span>
                </button>
                
                {/* Subsections for Professionals */}
                {section.subSections && (showAsActive || section.id === 'professionals') && (
                  <div className="ml-4 mt-2 space-y-1">
                    {section.subSections.map((subSection) => {
                      const SubIcon = subSection.icon
                      const isSubActive = activeSection === subSection.id
                      
                      return (
                        <button
                          key={subSection.id}
                          onClick={() => setActiveSection(subSection.id)}
                          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-all duration-200 ${
                            isSubActive 
                              ? 'text-white bg-white/20' 
                              : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                          }`}
                        >
                          <SubIcon className="h-4 w-4" />
                          <span className="text-xs font-medium">{subSection.label}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Status Indicator */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-700 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center space-x-2 text-green-400">
              <Activity className="h-4 w-4" />
              <span className="text-sm">System Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="ml-64 min-h-screen">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 capitalize">{activeSection}</h2>
              <p className="text-gray-600 text-sm">
                {activeSection === 'overview' && 'Dashboard overview and key metrics'}
                {activeSection === 'reservations' && 'Manage bookings and appointments'}
                {activeSection === 'calendar' && 'Vue calendrier interactive des réservations'}
                {activeSection === 'email-settings' && 'Configuration SMTP et notifications automatiques'}
                {activeSection === 'recurring' && 'Modèles pour clients réguliers - réservations automatiques'}
                {activeSection === 'services' && 'Manage treatments and rituals'}
                {activeSection === 'therapists' && 'Manage staff and their schedules'}
                {activeSection === 'addons' && 'Manage additional services'}
                {activeSection === 'subscriptions' && 'Manage packs and memberships'}
                {activeSection === 'giftcards' && 'Manage gift cards and experiences'}
                {activeSection === 'professionals' && 'Professional room rental system overview'}
                {activeSection === 'professionals-directory' && 'Manage professional directory and profiles'}
                {activeSection === 'pro-packs' && 'Manage hour packs and subscriptions for professionals'}
                {activeSection === 'rooms' && 'Manage therapy rooms, photos, and settings'}
                {activeSection === 'pro-bookings' && 'Manage room bookings and calendar'}
                {activeSection === 'pro-settings' && 'Configure professional booking rules and settings'}
                {activeSection === 'configuration' && 'System settings and configuration'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Notification Center - PHASE 2.2 */}
              <NotificationCenter 
                pendingBookings={bookings.filter(b => b.status === 'pending')}
                onNotificationClick={(booking) => {
                  console.log('🔔 NOTIFICATION CLICKED:', booking.id)
                  setViewingBooking(booking)
                }}
                onMarkAsRead={(notificationId) => {
                  console.log('✅ NOTIFICATION MARKED AS READ:', notificationId)
                }}
                onNotificationSettings={() => {
                  console.log('⚙️ OPENING NOTIFICATION SETTINGS')
                  setShowNotificationSettings(true)
                }}
              />
              
              <div className="text-right text-sm text-gray-600">
                <div>Welcome back</div>
                <div className="font-medium">Admin User</div>
              </div>
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#046A38' }}>
                <Users className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-6">
          {/* Overview Section */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Dashboard Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="hover:shadow-lg transition-all duration-300 body-temple-card gelatine-hover" onClick={() => setShowDetailedStats('revenue')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Revenue</CardTitle>
                      <DollarSign className="h-4 w-4" style={{ color: '#D4AF37' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold" style={{ color: '#046A38' }}>
                      {dashboardStats.totalRevenue ? 
                        new Intl.NumberFormat('fr-CH', {
                          style: 'currency',
                          currency: 'CHF',
                          minimumFractionDigits: 2
                        }).format(parseFloat(dashboardStats.totalRevenue)) :
                        'Chargement...'
                      }
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {dashboardStats.monthlyRevenue ? 
                        new Intl.NumberFormat('fr-CH', {
                          style: 'currency', 
                          currency: 'CHF'
                        }).format(parseFloat(dashboardStats.monthlyRevenue)) : 'CHF 0'
                      } ce mois
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      📅 Revenus réalisés (paidAt)
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-all duration-300 body-temple-card gelatine-hover" onClick={() => setShowDetailedStats('bookings')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Réservations</CardTitle>
                      <CalendarIcon className="h-4 w-4" style={{ color: '#046A38' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      {dashboardStats.totalBookings || 0}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {dashboardStats.monthlyBookings || 0} ce mois • {bookings.filter(b => b.status === 'PENDING' || b.status === 'pending').length} en attente
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      📊 Toutes périodes
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowDetailedStats('therapists')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Active Therapists</CardTitle>
                      <Users className="h-4 w-4" style={{ color: '#D4AF37' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      {therapists.filter(t => t.isActive).length}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {therapists.length} total
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowDetailedStats('services')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Active Services</CardTitle>
                      <Scissors className="h-4 w-4" style={{ color: '#D4AF37' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      {treatments.filter(t => t.isActive !== false).length}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {treatments.length} total
                    </p>
                  </CardContent>
                </Card>

                {/* En Attente Card - NEW */}
                <Card className="hover:shadow-lg transition-all duration-300 body-temple-card gelatine-hover">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">En Attente</CardTitle>
                      <AlertCircle className="h-4 w-4" style={{ color: '#F59E0B' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#F59E0B' }}>
                      {bookings.filter(b => b.status === 'PENDING' || b.status === 'pending').length}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Nécessitent attention
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      ⏰ Action requise
                    </p>
                  </CardContent>
                </Card>

                {/* Valeur Moyenne Card - NEW */}
                <Card className="hover:shadow-lg transition-all duration-300 body-temple-card gelatine-hover">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Valeur Moyenne</CardTitle>
                      <TrendingUp className="h-4 w-4" style={{ color: '#10B981' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#10B981' }}>
                      {(() => {
                        const paidBookings = bookings.filter(b => 
                          (b.status === 'CONFIRMED' || b.status === 'confirmed' || 
                           b.status === 'COMPLETED' || b.status === 'completed') &&
                          b.status !== 'CANCELLED' && b.status !== 'cancelled'
                        )
                        const totalRevenue = paidBookings.reduce((sum, b) => 
                          sum + (b.totalPrice || b.totalAmount || b.price || 0), 0)
                        return paidBookings.length > 0 ? 
                          new Intl.NumberFormat('fr-CH', {
                            style: 'currency',
                            currency: 'CHF'
                          }).format(totalRevenue / paidBookings.length) : 'CHF 0'
                      })()}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Par réservation payée
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      💰 Panier moyen
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* SINGLE Performance Analysis Block - Phase A */}
              <Card className="body-temple-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" style={{ color: '#046A38' }} />
                    Performance Analysis (Last 30 days)
                  </CardTitle>
                  <CardDescription>
                    Based on {dashboardStats.totalBookings || 0} bookings • Total: {dashboardStats.totalRevenue ? 
                      new Intl.NumberFormat('fr-CH', {
                        style: 'currency',
                        currency: 'CHF'
                      }).format(parseFloat(dashboardStats.totalRevenue)) : 'CHF 0'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DashboardCharts 
                    revenueData={analyticsData.revenueData || []}
                    bookingsData={analyticsData.bookingsData || []}
                    therapistStats={analyticsData.therapistStats || []}
                  />
                </CardContent>
              </Card>

              {/* SINGLE Top-5 Therapists Block - Phase A */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" style={{ color: '#D4AF37' }} />
                    Top-5 Therapists (Last 30 days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analyticsData.therapistStats && analyticsData.therapistStats.filter(t => t.revenue > 0).length > 0 ? (
                    <div className="space-y-3">
                      {analyticsData.therapistStats
                        .filter(t => t.revenue > 0)
                        .sort((a, b) => b.revenue - a.revenue)
                        .slice(0, 5)
                        .map((therapist, index) => (
                          <div key={therapist.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">
                                {index + 1}
                              </div>
                              <div>
                                <p className="font-medium">{therapist.name}</p>
                                <p className="text-sm text-gray-600">{therapist.bookings} bookings</p>
                              </div>
                            </div>
                            <p className="font-semibold">
                              {new Intl.NumberFormat('fr-CH', {
                                style: 'currency',
                                currency: 'CHF'
                              }).format(therapist.revenue)}
                            </p>
                          </div>
                        ))}
                      <div className="pt-3 border-t">
                        <p className="text-sm font-medium text-blue-600 cursor-pointer">
                          View full analytics → Analytics / Therapists
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No therapist data available</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Recent Bookings</CardTitle>
                    <Button variant="outline" onClick={() => {
                      // Ouvre Reservations avec paramètres (tri date, période 7 jours)
                      console.log('📅 VIEW ALL CLICKED - Opening Reservations with 7-day filter')
                      
                      // Set localStorage for Reservations table to show last 7 days
                      localStorage.setItem('admin-reservations-table-state', JSON.stringify({
                        sortBy: 'date',
                        sortOrder: 'asc', 
                        periodFilter: 'week',
                        statusFilter: 'all',
                        pagination: { page: 1, size: 25 }
                      }))
                      
                      setActiveSection('reservations')
                    }}>
                      View All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <Badge className={getStatusColor(booking.status)}>
                            {getStatusIcon(booking.status)}
                            <span className="ml-1">{booking.displayStatus || booking.status || 'Pending'}</span>
                          </Badge>
                          <div>
                            <div className="font-medium">{booking.clientDisplayName || booking.clientName || 'Client Name Missing'}</div>
                            <div className="text-sm text-gray-600">
                              {booking.treatmentId || 'Treatment Missing'} 
                              {booking.therapistId && ` • ${booking.therapistId}`}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{booking.displayPrice || `CHF ${(booking.totalPrice || booking.totalAmount || 0).toFixed(2)}`}</div>
                          <div className="text-sm text-gray-600">
                            {booking.displayDate || (booking.date ? new Date(booking.date).toLocaleDateString('fr-FR') : 'Invalid Date')} • {booking.displayTime || booking.time || '00:00'}
                          </div>
                          <div className="text-xs text-gray-500">
                            Créée: {new Date(booking.createdAt).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

            </div>
          )}

          {/* ========== ANALYTICS SECTION - PHASE B ========== */}
          {(activeSection === 'analytics' || activeSection === 'analytics-therapists' || 
            activeSection === 'analytics-rooms' || activeSection === 'analytics-services' || 
            activeSection === 'analytics-trends') && (
            <div className="space-y-6">
              
              {/* Analytics Header with Shared Filters */}
              <div className="bg-white border rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
                    <p className="text-gray-600 text-sm">Advanced performance and business intelligence</p>
                  </div>
                </div>

                {/* Analytics Tabs */}
                <div className="flex space-x-1 border-b border-gray-200 mb-6">
                  {[
                    { id: 'analytics-therapists', label: 'Therapists', icon: Users },
                    { id: 'analytics-rooms', label: 'Rooms', icon: Building },
                    { id: 'analytics-services', label: 'Services', icon: Scissors },
                    { id: 'analytics-trends', label: 'Trends', icon: TrendingUp }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveSection(tab.id)}
                      className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium text-sm transition-colors ${
                        activeSection === tab.id
                          ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Shared Analytics Filters */}
                <div className="flex flex-wrap gap-4 items-center pb-6 border-b border-gray-200">
                  
                  {/* Date Range Filter */}
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">Period:</label>
                    <div className="flex rounded-lg border">
                      {[
                        { value: '7d', label: '7d' },
                        { value: '30d', label: '30d' },
                        { value: 'thisMonth', label: 'This month' },
                        { value: 'custom', label: 'Custom' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setAnalyticsDateRange(option.value)}
                          className={`px-3 py-2 text-xs font-medium transition-colors ${
                            analyticsDateRange === option.value
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Status Filter */}
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">Status:</label>
                    <button
                      onClick={() => setAnalyticsIncludeConfirmed(!analyticsIncludeConfirmed)}
                      className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                        analyticsIncludeConfirmed
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {analyticsIncludeConfirmed ? 'Completed + Confirmed' : 'Completed only'}
                    </button>
                  </div>

                  {/* Custom Date Range (if selected) */}
                  {analyticsDateRange === 'custom' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={analyticsCustomDateFrom}
                        onChange={(e) => setAnalyticsCustomDateFrom(e.target.value)}
                        className="px-3 py-2 border rounded text-sm"
                        placeholder="From"
                      />
                      <span className="text-gray-500">to</span>
                      <input
                        type="date"
                        value={analyticsCustomDateTo}
                        onChange={(e) => setAnalyticsCustomDateTo(e.target.value)}
                        className="px-3 py-2 border rounded text-sm"
                        placeholder="To"
                      />
                    </div>
                  )}

                  {/* Timezone Info */}
                  <div className="text-xs text-gray-500">
                    Timezone: Europe/Zurich
                  </div>
                </div>
              </div>

              {/* Analytics Content Based on Active Tab */}
              
              {/* Tab 1 - Therapists */}
              {activeSection === 'analytics-therapists' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Therapists Analytics</CardTitle>
                    <p className="text-sm text-gray-600">
                      Performance analysis and metrics for all therapists
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="font-medium mb-2">Therapists Analytics</h3>
                      <p className="text-sm">
                        Table with columns: Name, Revenue, Bookings, Hours worked, Occupancy %, Revenue/hour, Avg ticket, Cancel %
                      </p>
                      <p className="text-xs mt-2 text-blue-600">
                        Implementation in progress...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tab 2 - Rooms */}
              {activeSection === 'analytics-rooms' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Rooms Analytics</CardTitle>
                    <p className="text-sm text-gray-600">
                      Occupancy and utilization by room
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-gray-500">
                      <Building className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="font-medium mb-2">Rooms Analytics</h3>
                      <p className="text-sm">
                        Table columns: Room, Booked hours, Open hours, Occupancy %, Revenue, Conflicts
                      </p>
                      <p className="text-xs mt-2 text-blue-600">
                        Implementation in progress...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tab 3 - Services */}
              {activeSection === 'analytics-services' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Services Analytics</CardTitle>
                    <p className="text-sm text-gray-600">
                      Service mix and revenue analysis
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-gray-500">
                      <Scissors className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="font-medium mb-2">Services Analytics</h3>
                      <p className="text-sm">
                        Top services by Bookings and Revenue, service mix analysis
                      </p>
                      <p className="text-xs mt-2 text-blue-600">
                        Implementation in progress...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tab 4 - Trends */}
              {activeSection === 'analytics-trends' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Trends Analytics</CardTitle>
                    <p className="text-sm text-gray-600">
                      Time evolution and quality indicators
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-gray-500">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="font-medium mb-2">Trends Analytics</h3>
                      <p className="text-sm">
                        Time series, quality metrics, month-over-month comparison
                      </p>
                      <p className="text-xs mt-2 text-blue-600">
                        Implementation in progress...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Default Analytics Landing */}
              {activeSection === 'analytics' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Select Analytics View</CardTitle>
                    <p className="text-sm text-gray-600">
                      Choose a specific analytics category to explore
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      {[
                        { id: 'analytics-therapists', title: 'Therapists', icon: Users, desc: 'Performance & metrics' },
                        { id: 'analytics-rooms', title: 'Rooms', icon: Building, desc: 'Occupancy & utilization' },
                        { id: 'analytics-services', title: 'Services', icon: Scissors, desc: 'Service mix & revenue' },
                        { id: 'analytics-trends', title: 'Trends', icon: TrendingUp, desc: 'Time evolution & quality' }
                      ].map((item) => (
                        <Card 
                          key={item.id}
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setActiveSection(item.id)}
                        >
                          <CardContent className="p-6 text-center">
                            <item.icon className="h-8 w-8 mx-auto mb-3 text-blue-600" />
                            <h3 className="font-medium mb-1">{item.title}</h3>
                            <p className="text-sm text-gray-600">{item.desc}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

            </div>
          )}

          {/* Calendar Section - UNIFIED CALENDAR (Day/Week/Month + Grouping) */}
          {activeSection === 'calendar' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: '#046A38' }}>Calendrier Unifié</h2>
                  <p className="text-gray-600">Vues Jour/Semaine/Mois avec groupement par Salle/Thérapeute</p>
                </div>
              </div>
              
              <UnifiedCalendarView 
                bookings={bookings}
                rooms={rooms}
                therapists={therapistsForCalendar}
                onBookingClick={(booking) => {
                  console.log('📅 UNIFIED CALENDAR: Booking clicked', booking.id)
                  setViewingBooking(booking)
                }}
                onBookingMove={async (booking, newDate, newTime) => {
                  try {
                    console.log('🔄 UNIFIED CALENDAR: Moving booking', booking.id, 'to', newDate, newTime)
                    
                    const response = await fetch('/api/admin/bookings/move', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        bookingId: booking.id,
                        newDate: newDate.toISOString().split('T')[0],
                        newTime: newTime || booking.time,
                        forceMove: false
                      })
                    })
                    
                    if (response.ok) {
                      const result = await response.json()
                      console.log('✅ UNIFIED CALENDAR MOVE SUCCESS:', result)
                      alert(`✅ Réservation déplacée avec succès !\n\n📅 ${booking.clientDisplayName}\n🕒 Vers: ${newDate.toLocaleDateString('fr-FR')} ${newTime || booking.time}\n\n🔄 Le calendrier va se rafraîchir automatiquement`)
                      loadReservations() // Refresh data
                    } else {
                      const errorData = await response.json()
                      if (errorData.canForce && errorData.conflict) {
                        const confirmMove = confirm(`⚠️ Conflit détecté !\n\n${errorData.conflict.message}\n\nVoulez-vous forcer le déplacement ?`)
                        if (confirmMove) {
                          // Retry with force
                          const forceResponse = await fetch('/api/admin/bookings/move', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              bookingId: booking.id,
                              newDate: newDate.toISOString().split('T')[0],
                              newTime: newTime || booking.time,
                              forceMove: true
                            })
                          })
                          
                          if (forceResponse.ok) {
                            alert('✅ Réservation déplacée (forcée)')
                            loadReservations()
                          }
                        }
                      } else {
                        alert(`❌ Impossible de déplacer :\n${errorData.error || 'Erreur inconnue'}`)
                      }
                    }
                  } catch (error) {
                    console.error('❌ UNIFIED CALENDAR MOVE ERROR:', error)
                    alert('❌ Erreur lors du déplacement : ' + error.message)
                  }
                }}
                onDateSelect={(date, time) => {
                  console.log('📅 UNIFIED CALENDAR: Date/time selected', date, time)
                  // Pre-fill manual booking with selected date/time
                  setShowManualBooking(true)
                  
                  // Could set default values in manual booking form
                  // This would require passing the selected date/time to the modal
                }}
              />
            </div>
          )}

          {/* Reservations Section - IMPROVED WITH ADVANCED TABLE */}
          {activeSection === 'reservations' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: '#046A38' }}>Gestion des Réservations</h2>
                  <p className="text-gray-600">Tableau avancé avec tri, filtres et mise à jour automatique des statuts</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600">Auto-statuts actifs (Europe/Zurich)</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={async () => {
                        try {
                          console.log('🔄 MANUAL AUTO-STATUS TRIGGER')
                          const response = await fetch('/api/admin/bookings/auto-update-status', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' }
                          })
                          
                          if (response.ok) {
                            const result = await response.json()
                            if (result.updated > 0) {
                              alert(`✅ Mise à jour automatique terminée !\n\n${result.updated} réservations mises à jour vers COMPLETED\n\nHeure Zurich: ${new Date(result.zurichTime).toLocaleString('fr-FR', { timeZone: 'Europe/Zurich' })}`)
                              loadReservations()
                              loadDashboardStats()
                            } else {
                              alert(`ℹ️ Aucune mise à jour nécessaire\n\n${result.processed} réservations vérifiées\nTout est à jour !`)
                            }
                          }
                        } catch (error) {
                          alert('❌ Erreur mise à jour auto-statuts : ' + error.message)
                        }
                      }}
                      className="text-xs"
                    >
                      🔄 Vérifier maintenant
                    </Button>
                  </div>
                </div>
                <Button 
                  className="text-white body-temple-button gelatine-hover" 
                  onClick={() => setShowManualBooking(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle Réservation
                </Button>
              </div>

              {/* Advanced Reservations Table */}
              <ReservationsTable 
                bookings={bookings}
                loading={loading}
                onBookingClick={(booking) => {
                  console.log('👁️ VIEWING BOOKING:', booking.id)
                  setViewingBooking(booking)
                }}
                onBookingEdit={(booking) => {
                  console.log('✏️ EDITING BOOKING:', booking.id)
                  setEditingBooking(booking)
                }}
                onExportCSV={async () => {
                  try {
                    console.log('📤 EXPORTING CSV FROM ADVANCED TABLE')
                    const response = await fetch('/api/admin/bookings/export/csv')
                    
                    if (response.ok) {
                      const blob = await response.blob()
                      const url = window.URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `body-temple-reservations-${new Date().toISOString().split('T')[0]}.csv`
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                      window.URL.revokeObjectURL(url)
                      console.log('✅ CSV EXPORT SUCCESSFUL')
                    } else {
                      console.error('CSV export failed:', response.status)
                      alert('❌ Échec de l\'export CSV')
                    }
                  } catch (error) {
                    console.error('CSV export error:', error)
                    alert('❌ Erreur export : ' + error.message)
                  }
                }}
              />
            </div>
          )}



          {/* Services Section - Comprehensive Module */}
          {activeSection === 'services' && (
            <ServicesModule />
          )}

          {/* Therapists Section - Comprehensive Module */}
          {activeSection === 'therapists' && (
            <TherapistsModule />
          )}

          {/* Add-ons Section - Comprehensive Module */}
          {activeSection === 'addons' && (
            <AddonsModule />
          )}

          {/* Subscriptions Section - Comprehensive Module */}
          {activeSection === 'subscriptions' && (
            <SubscriptionsModule />
          )}

          {/* Gift Cards Section - Comprehensive Module */}
          {activeSection === 'giftcards' && (
            <GiftCardsModule />
          )}

          {/* Email Settings Section - SMTP CONFIGURATION */}
          {activeSection === 'email-settings' && (
            <EmailSettingsModule />
          )}

          {/* Recurring Bookings Section - CLIENTS RÉGULIERS */}
          {activeSection === 'recurring' && (
            <RecurringBookingsModule />
          )}

          {/* Professionals Sections */}
          {activeSection === 'professionals' && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Professional Module</h2>
                <p className="text-gray-600 mb-6">Choose a section to manage your professional room rental system</p>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-6xl mx-auto">
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveSection('professionals-directory')}>
                    <CardContent className="p-6 text-center">
                      <Users className="h-12 w-12 mx-auto mb-4" style={{ color: '#046A38' }} />
                      <h3 className="font-semibold text-lg mb-2">Directory</h3>
                      <p className="text-gray-600 text-sm">Manage professional profiles, schedules, and credentials</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveSection('pro-packs')}>
                    <CardContent className="p-6 text-center">
                      <Package className="h-12 w-12 mx-auto mb-4" style={{ color: '#046A38' }} />
                      <h3 className="font-semibold text-lg mb-2">Pro Packs</h3>
                      <p className="text-gray-600 text-sm">Create and assign hour packs and subscriptions</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveSection('rooms')}>
                    <CardContent className="p-6 text-center">
                      <Building className="h-12 w-12 mx-auto mb-4" style={{ color: '#D4AF37' }} />
                      <h3 className="font-semibold text-lg mb-2">Rooms</h3>
                      <p className="text-gray-600 text-sm">Manage therapy rooms, photos, and settings</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveSection('pro-bookings')}>
                    <CardContent className="p-6 text-center">
                      <Calendar className="h-12 w-12 mx-auto mb-4" style={{ color: '#046A38' }} />
                      <h3 className="font-semibold text-lg mb-2">Bookings</h3>
                      <p className="text-gray-600 text-sm">Manage room reservations and calendar</p>
                    </CardContent>
                  </Card>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveSection('pro-settings')}>
                    <CardContent className="p-6 text-center">
                      <Settings className="h-12 w-12 mx-auto mb-4" style={{ color: '#046A38' }} />
                      <h3 className="font-semibold text-lg mb-2">Settings</h3>
                      <p className="text-gray-600 text-sm">Configure rules, policies, and system settings</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}

          {/* Professionals Directory */}
          {activeSection === 'professionals-directory' && (
            <ProfessionalsDirectory />
          )}

          {/* Pro Packs & Subscriptions */}
          {activeSection === 'pro-packs' && (
            <ProPacksModule />
          )}

          {/* DEDICATED Rooms Management Module */}
          {activeSection === 'rooms' && (
            <RoomsModule />
          )}

          {/* Pro Bookings & Calendar (separate from Rooms) */}
          {activeSection === 'pro-bookings' && (
            <ProBookingsModule />
          )}

          {/* Pro Settings & Rules */}
          {activeSection === 'pro-settings' && (
            <ProSettingsModule />
          )}

          {/* Configuration Section */}
          {activeSection === 'configuration' && (
            <div className="space-y-6">
              <Tabs defaultValue="schedule" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="schedule">Opening Hours</TabsTrigger>
                  <TabsTrigger value="business">Business Info</TabsTrigger>
                  <TabsTrigger value="booking">Booking Settings</TabsTrigger>
                  <TabsTrigger value="billing">Billing</TabsTrigger>
                  <TabsTrigger value="giftcards">Gift Cards</TabsTrigger>
                </TabsList>

                <TabsContent value="schedule" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Weekly Schedule</CardTitle>
                      <CardDescription>Set opening hours for each day of the week</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {Object.entries(configuration.weeklySchedule).map(([day, schedule]) => (
                        <div key={day} className="flex items-center space-x-4 p-4 border rounded-lg">
                          <div className="w-24 capitalize font-medium">{day}</div>
                          <Checkbox
                            checked={!schedule.closed}
                            onCheckedChange={(checked) => {
                              setConfiguration(prev => ({
                                ...prev,
                                weeklySchedule: {
                                  ...prev.weeklySchedule,
                                  [day]: { ...schedule, closed: !checked }
                                }
                              }))
                            }}
                          />
                          <span className="text-sm">Open</span>
                          {!schedule.closed && (
                            <>
                              <Input
                                type="time"
                                value={schedule.open}
                                onChange={(e) => {
                                  setConfiguration(prev => ({
                                    ...prev,
                                    weeklySchedule: {
                                      ...prev.weeklySchedule,
                                      [day]: { ...schedule, open: e.target.value }
                                    }
                                  }))
                                }}
                                className="w-32"
                              />
                              <span>to</span>
                              <Input
                                type="time"
                                value={schedule.close}
                                onChange={(e) => {
                                  setConfiguration(prev => ({
                                    ...prev,
                                    weeklySchedule: {
                                      ...prev.weeklySchedule,
                                      [day]: { ...schedule, close: e.target.value }
                                    }
                                  }))
                                }}
                                className="w-32"
                              />
                            </>
                          )}
                        </div>
                      ))}
                      <Button 
                        className="text-white" 
                        style={{ backgroundColor: '#046A38' }}
                        onClick={async () => {
                          try {
                            const response = await fetch('/api/admin/configuration', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(configuration)
                            })
                            if (response.ok) {
                              alert('Schedule saved successfully!')
                            }
                          } catch (error) {
                            console.error('Error saving schedule:', error)
                          }
                        }}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Schedule
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="business" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Business Information</CardTitle>
                      <CardDescription>Configure your spa's business details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="businessName">Business Name</Label>
                          <Input
                            id="businessName"
                            value={configuration.businessInfo?.name || ''}
                            onChange={(e) => setConfiguration(prev => ({
                              ...prev,
                              businessInfo: { ...prev.businessInfo, name: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="slogan">Slogan</Label>
                          <Input
                            id="slogan"
                            value={configuration.businessInfo?.slogan || ''}
                            onChange={(e) => setConfiguration(prev => ({
                              ...prev,
                              businessInfo: { ...prev.businessInfo, slogan: e.target.value }
                            }))}
                          />
                        </div>
                      </div>
                      
                      {/* Logo Upload Section */}
                      <div>
                        <Label>Business Logo</Label>
                        <div className="space-y-4">
                          <Input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                // Actually read the file and convert to data URL
                                const reader = new FileReader()
                                reader.onload = (event) => {
                                  const dataUrl = event.target.result
                                  // Update configuration with real uploaded image data
                                  setConfiguration(prev => ({
                                    ...prev,
                                    businessInfo: { ...prev.businessInfo, logoUrl: dataUrl }
                                  }))
                                }
                                reader.readAsDataURL(file)
                              }
                            }}
                            className="bg-white border-gray-300"
                          />
                          
                          {/* Logo Preview - IMMEDIATE DISPLAY */}
                          {configuration.businessInfo?.logoUrl && (
                            <div className="border border-emerald-200 rounded-lg p-4 bg-emerald-50">
                              <p className="text-emerald-700 text-sm font-medium mb-2">✅ Current Business Logo:</p>
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 rounded-full overflow-hidden bg-emerald-100 border-2 border-emerald-300">
                                  <img 
                                    src={configuration.businessInfo.logoUrl}
                                    alt="Business Logo Preview"
                                    className="w-full h-full object-cover"
                                    onLoad={() => console.log('Logo preview loaded successfully')}
                                    onError={(e) => {
                                      console.log('Logo preview failed to load:', configuration.businessInfo.logoUrl)
                                      e.target.style.display = 'none'
                                      e.target.nextSibling.style.display = 'flex'
                                    }}
                                  />
                                  <div 
                                    className="w-full h-full bg-red-100 flex items-center justify-center text-red-600 text-xs"
                                    style={{ display: 'none' }}
                                  >
                                    Failed to Load
                                  </div>
                                </div>
                                <div>
                                  <p className="text-sm text-slate-700">
                                    <strong>Logo Status:</strong> {configuration.businessInfo.logoUrl.startsWith('data:') ? 'Uploaded File' : 'External URL'}<br />
                                    <strong>Size:</strong> {configuration.businessInfo.logoUrl.length} characters<br />
                                    <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                                      {configuration.businessInfo.logoUrl.substring(0, 60)}...
                                    </span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <p className="text-gray-600 text-xs">
                            Supported formats: PDF, PNG, JPG, JPEG, HEIC. Logo will appear on Pro Portal, Admin header, and PDF documents.
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="address">Address</Label>
                        <Textarea
                          id="address"
                          value={configuration.businessInfo?.address || ''}
                          onChange={(e) => setConfiguration(prev => ({
                            ...prev,
                            businessInfo: { ...prev.businessInfo, address: e.target.value }
                          }))}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            value={configuration.businessInfo?.phone || ''}
                            onChange={(e) => setConfiguration(prev => ({
                              ...prev,
                              businessInfo: { ...prev.businessInfo, phone: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={configuration.businessInfo?.email || ''}
                            onChange={(e) => setConfiguration(prev => ({
                              ...prev,
                              businessInfo: { ...prev.businessInfo, email: e.target.value }
                            }))}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="copyright">Copyright Notice</Label>
                        <Input
                          id="copyright"
                          placeholder="© 2025 Body Temple Massage & Spa – All Rights Reserved"
                          value={configuration.businessInfo?.copyright || ''}
                          onChange={(e) => setConfiguration(prev => ({
                            ...prev,
                            businessInfo: { ...prev.businessInfo, copyright: e.target.value }
                          }))}
                        />
                        <p className="text-gray-600 text-xs mt-1">
                          This copyright notice will appear in footers across all pages
                        </p>
                      </div>
                      <Button 
                        className="text-white" 
                        style={{ backgroundColor: '#046A38' }}
                        onClick={async () => {
                          try {
                            const response = await fetch('/api/admin/configuration', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(configuration)
                            })
                            if (response.ok) {
                              alert('Business info saved successfully!')
                            }
                          } catch (error) {
                            console.error('Error saving business info:', error)
                          }
                        }}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Business Info
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="booking" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Booking Settings</CardTitle>
                      <CardDescription>Configure booking system preferences</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Preparation Buffer (minutes)</Label>
                          <Input
                            type="number"
                            value={configuration.bookingSettings.prepBuffer}
                            onChange={(e) => setConfiguration(prev => ({
                              ...prev,
                              bookingSettings: { ...prev.bookingSettings, prepBuffer: parseInt(e.target.value) || 30 }
                            }))}
                          />
                        </div>
                        <div>
                          <Label>Timezone</Label>
                          <Select 
                            value={configuration.bookingSettings.timezone}
                            onValueChange={(value) => setConfiguration(prev => ({
                              ...prev,
                              bookingSettings: { ...prev.bookingSettings, timezone: value }
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select timezone..." />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {/* European Timezones */}
                              <SelectItem value="Europe/Zurich">Europe/Zurich (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/Paris">Europe/Paris (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/London">Europe/London (UTC+0/+1)</SelectItem>
                              <SelectItem value="Europe/Berlin">Europe/Berlin (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/Rome">Europe/Rome (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/Madrid">Europe/Madrid (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/Amsterdam">Europe/Amsterdam (UTC+1/+2)</SelectItem>
                              <SelectItem value="Europe/Vienna">Europe/Vienna (UTC+1/+2)</SelectItem>
                              
                              {/* American Timezones */}
                              <SelectItem value="America/New_York">America/New_York (UTC-5/-4)</SelectItem>
                              <SelectItem value="America/Los_Angeles">America/Los_Angeles (UTC-8/-7)</SelectItem>
                              <SelectItem value="America/Chicago">America/Chicago (UTC-6/-5)</SelectItem>
                              <SelectItem value="America/Denver">America/Denver (UTC-7/-6)</SelectItem>
                              <SelectItem value="America/Toronto">America/Toronto (UTC-5/-4)</SelectItem>
                              <SelectItem value="America/Vancouver">America/Vancouver (UTC-8/-7)</SelectItem>
                              
                              {/* Asian Timezones */}
                              <SelectItem value="Asia/Tokyo">Asia/Tokyo (UTC+9)</SelectItem>
                              <SelectItem value="Asia/Shanghai">Asia/Shanghai (UTC+8)</SelectItem>
                              <SelectItem value="Asia/Dubai">Asia/Dubai (UTC+4)</SelectItem>
                              <SelectItem value="Asia/Singapore">Asia/Singapore (UTC+8)</SelectItem>
                              <SelectItem value="Asia/Hong_Kong">Asia/Hong_Kong (UTC+8)</SelectItem>
                              
                              {/* Other Major Timezones */}
                              <SelectItem value="Australia/Sydney">Australia/Sydney (UTC+10/+11)</SelectItem>
                              <SelectItem value="Pacific/Auckland">Pacific/Auckland (UTC+12/+13)</SelectItem>
                              <SelectItem value="UTC">UTC (UTC+0)</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-gray-600 text-xs mt-1">
                            Current browser timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}
                          </p>
                        </div>
                      </div>
                      <Button 
                        className="text-white" 
                        style={{ backgroundColor: '#046A38' }}
                        onClick={async () => {
                          try {
                            const response = await fetch('/api/admin/configuration', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(configuration)
                            })
                            if (response.ok) {
                              alert('Booking settings saved successfully!')
                            }
                          } catch (error) {
                            console.error('Error saving booking settings:', error)
                          }
                        }}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Booking Settings
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="billing" className="space-y-4">
                  <BillingConfigModule />
                </TabsContent>

                <TabsContent value="giftcards" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Gift Cards Settings</CardTitle>
                      <CardDescription>Configure gift card QR codes and validation</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label>QR Code Base URL</Label>
                        <Input
                          value={configuration.giftCardSettings.qrCodeBaseUrl}
                          onChange={(e) => setConfiguration(prev => ({
                            ...prev,
                            giftCardSettings: { ...prev.giftCardSettings, qrCodeBaseUrl: e.target.value }
                          }))}
                          placeholder="https://bodytempelgeneva.ch"
                        />
                        <p className="text-sm text-gray-500 mt-1">
                          Base URL used for QR code validation links. Format: https://yourdomain.com
                        </p>
                      </div>
                      <Button 
                        className="text-white" 
                        style={{ backgroundColor: '#046A38' }}
                        onClick={async () => {
                          try {
                            const response = await fetch('/api/admin/configuration', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(configuration)
                            })
                            if (response.ok) {
                              alert('Gift card settings saved successfully!')
                            }
                          } catch (error) {
                            console.error('Error saving gift card settings:', error)
                          }
                        }}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save Gift Card Settings
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </main>
      </div>

      {/* Manual Booking Modal - NEW DEDICATED COMPONENT */}
      <ManualBookingModal 
        isOpen={showManualBooking}
        onClose={() => setShowManualBooking(false)}
        onBookingCreated={() => {
          loadAllData() // Reload all data after creating booking
        }}
      />

      {/* Booking Detail Modal */}
      {viewingBooking && (
        <Dialog open={!!viewingBooking} onOpenChange={() => setViewingBooking(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client Name</Label>
                  <div className="font-medium">{viewingBooking.clientDisplayName || `${viewingBooking.firstName || ''} ${viewingBooking.lastName || ''}`.trim() || 'Client Name Missing'}</div>
                </div>
                <div>
                  <Label>Email</Label>
                  <div>{viewingBooking.clientEmail || viewingBooking.customerEmail || 'No email'}</div>
                </div>
                <div>
                  <Label>Phone</Label>
                  <div>{viewingBooking.clientPhone || viewingBooking.phone || 'No phone'}</div>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={getStatusColor(viewingBooking.status)}>
                    {getStatusIcon(viewingBooking.status)}
                    <span className="ml-1">{viewingBooking.status || 'Pending'}</span>
                  </Badge>
                </div>
              </div>
              <div>
                <Label>Service</Label>
                <div className="font-medium">{viewingBooking.serviceName || viewingBooking.treatmentId || 'Service Missing'}</div>
              </div>
              <div>
                <Label>Date & Time</Label>
                <div>{formatDate(viewingBooking.date || viewingBooking.startTime)} at {formatTime(viewingBooking.time || viewingBooking.startTime)}</div>
              </div>
              <div>
                <Label>Duration</Label>
                <div>{viewingBooking.duration || viewingBooking.totalDuration} minutes</div>
              </div>
              <div>
                <Label>Therapist</Label>
                <div>{viewingBooking.therapistName || 'No preference'}</div>
              </div>
              <div>
                <Label>Total Amount</Label>
                <div className="text-lg font-semibold" style={{ color: '#046A38' }}>
                  {formatCurrency(viewingBooking.totalAmount)}
                </div>
              </div>
              {viewingBooking.notes && (
                <div>
                  <Label>Notes</Label>
                  <div className="bg-gray-50 p-3 rounded-lg">{viewingBooking.notes}</div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Booking Edit Modal - FORMULAIRE COMPLET COMME DEMANDÉ */}
      {editingBooking && (
        <Dialog open={!!editingBooking} onOpenChange={() => {
          setEditingBooking(null)
          setAvailableAddons([]) // Reset add-ons when closing
          setSelectedAddons([])
        }}>
          <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">Édition Réservation - {editingBooking.clientDisplayName}</DialogTitle>
              <DialogDescription>
                ID: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{editingBooking.id}</span>
                {editingBooking.id?.match(/^BT\d{6}-[A-Z]{2}$/) && (
                  <span className="ml-2 text-green-600 text-sm">✨ Format Unifié</span>
                )}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Client Information Section */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-blue-50 to-blue-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-blue-800">
                  <Users className="h-5 w-5" />
                  Informations Client
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editClientName">Nom du Client *</Label>
                    <Input
                      id="editClientName"
                      value={editingBooking.clientDisplayName || ''}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, clientDisplayName: e.target.value }))}
                      placeholder="Jean Dupont"
                    />
                  </div>
                  <div>
                    <Label htmlFor="editClientEmail">Email Client *</Label>
                    <Input
                      id="editClientEmail"
                      type="email"
                      value={editingBooking.clientEmail || editingBooking.customerEmail || ''}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, clientEmail: e.target.value }))}
                      placeholder="jean.dupont@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="editClientPhone">Téléphone Client</Label>
                    <Input
                      id="editClientPhone"
                      value={editingBooking.clientPhone || editingBooking.phone || ''}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, clientPhone: e.target.value }))}
                      placeholder="+41 XX XXX XX XX"
                    />
                  </div>
                  <div>
                    <Label htmlFor="editStatus">Statut Réservation *</Label>
                    <Select 
                      value={editingBooking.status || 'pending'}
                      onValueChange={(value) => setEditingBooking(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner statut..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">En Attente</SelectItem>
                        <SelectItem value="confirmed">Confirmée</SelectItem>
                        <SelectItem value="completed">Terminée</SelectItem>
                        <SelectItem value="cancelled">Annulée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Service Selection Section */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-green-50 to-green-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-green-800">
                  <Scissors className="h-5 w-5" />
                  Service Réservé
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editService">Service / Traitement *</Label>
                    <Select 
                      value={editingBooking.treatmentId || ''}
                      onValueChange={(value) => {
                        const selectedTreatment = treatments.find(t => t.id === value)
                        setEditingBooking(prev => ({ 
                          ...prev, 
                          treatmentId: value,
                          serviceName: selectedTreatment?.name?.fr || selectedTreatment?.name || value,
                          duration: selectedTreatment?.durations?.[0]?.duration || prev.duration || 60,
                          totalPrice: selectedTreatment?.durations?.[0]?.price || prev.totalPrice || 0
                        }))
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner service..." />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {treatments.map(treatment => (
                          <SelectItem key={treatment.id} value={treatment.id}>
                            {treatment.name?.fr || treatment.name} - CHF {treatment.durations?.[0]?.price || treatment.price || 0}
                            <span className="text-xs text-gray-500 ml-2">({treatment.durations?.[0]?.duration || treatment.duration || 60}min)</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="editTherapist">Thérapeute Assigné</Label>
                    <Select 
                      value={editingBooking.therapistId || 'no_preference'}
                      onValueChange={(value) => {
                        const selectedTherapist = therapists.find(t => t.id === value)
                        setEditingBooking(prev => ({ 
                          ...prev, 
                          therapistId: value,
                          therapistName: value === 'no_preference' ? 'Aucun thérapeute préféré' : (selectedTherapist?.name || `${selectedTherapist?.firstName} ${selectedTherapist?.lastName}` || value)
                        }))
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner thérapeute..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no_preference">Aucun thérapeute préféré</SelectItem>
                        {therapists.filter(t => t.isActive).map(therapist => (
                          <SelectItem key={therapist.id} value={therapist.id}>
                            {therapist.name || `${therapist.firstName} ${therapist.lastName}`}
                            <span className="text-xs text-gray-500 ml-2">• {therapist.skills?.join(', ') || 'Généraliste'}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Service Duration Display */}
                <div className="mt-4 p-3 bg-white rounded border">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Durée du service sélectionné:</span>
                    <span className="font-medium">{editingBooking.duration || 60} minutes</span>
                  </div>
                </div>
              </div>

              {/* Date & Time Section with Calendar */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-purple-50 to-purple-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-purple-800">
                  <CalendarIcon className="h-5 w-5" />
                  Date & Heure
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="editDate">Date *</Label>
                    <Input
                      id="editDate"
                      type="date"
                      value={editingBooking.date ? new Date(editingBooking.date).toISOString().split('T')[0] : ''}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, date: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editTime">Heure *</Label>
                    <Input
                      id="editTime"
                      type="time"
                      value={editingBooking.time || ''}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, time: e.target.value }))}
                      step="1800" // 30-minute steps
                    />
                  </div>
                  <div>
                    <Label htmlFor="editDuration">Durée (min) *</Label>
                    <Select
                      value={editingBooking.duration?.toString() || '60'}
                      onValueChange={async (value) => {
                        setEditingBooking(prev => ({ ...prev, duration: parseInt(value) }))
                        
                        // Check availability when duration changes
                        if (editingBooking.date && editingBooking.time) {
                          const updatedBooking = { ...editingBooking, duration: parseInt(value) }
                          const availabilityCheck = await checkAvailabilityForEdit(updatedBooking)
                          console.log('🔍 AVAILABILITY CHECK (Duration Change):', availabilityCheck)
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">60 minutes</SelectItem>
                        <SelectItem value="90">90 minutes</SelectItem>
                        <SelectItem value="120">120 minutes</SelectItem>
                        <SelectItem value="150">150 minutes</SelectItem>
                        <SelectItem value="180">180 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {/* Live Availability Indicator */}
                    {isCheckingAvailability && (
                      <p className="text-blue-600 text-xs mt-1 flex items-center">
                        <Activity className="h-3 w-3 mr-1 animate-spin" />
                        Vérification disponibilité...
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Add-ons Section - DYNAMIC IMPLEMENTATION */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-orange-50 to-orange-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-orange-800">
                  <Plus className="h-5 w-5" />
                  Add-ons & Extras
                </h3>
                
                {/* Show either loading or addons based on actual state */}
                {availableAddons && availableAddons.length > 0 ? (
                  <div className="space-y-3">
                    <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                      ✅ {availableAddons.length} add-ons chargés avec succès
                    </div>
                    
                    {availableAddons.map((addon) => {
                      const isSelected = selectedAddons.some(selected => selected.id === addon.id)
                      
                      return (
                        <div key={addon.id} className="flex items-center justify-between p-3 bg-white rounded border">
                          <div className="flex items-center space-x-3">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedAddons(prev => [...prev, addon])
                                  // Update total duration and price
                                  setEditingBooking(prev => ({
                                    ...prev,
                                    duration: (prev.duration || 60) + addon.duration,
                                    totalPrice: (prev.totalPrice || 0) + addon.price
                                  }))
                                } else {
                                  setSelectedAddons(prev => prev.filter(a => a.id !== addon.id))
                                  // Remove from total duration and price
                                  setEditingBooking(prev => ({
                                    ...prev,
                                    duration: (prev.duration || 60) - addon.duration,
                                    totalPrice: (prev.totalPrice || 0) - addon.price
                                  }))
                                }
                              }}
                            />
                            <div>
                              <div className="font-medium">{addon.name?.fr || addon.name}</div>
                              <div className="text-sm text-gray-600">{addon.description?.fr || addon.description}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">CHF {addon.price}</div>
                            <div className="text-sm text-gray-600">{addon.duration}min</div>
                          </div>
                        </div>
                      )
                    })}
                    
                    {/* Live Calculation Summary */}
                    <div className="bg-gradient-to-r from-green-100 to-blue-100 p-4 rounded border-2 border-green-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">Durée totale calculée:</span>
                          <span className="ml-2 text-lg font-bold text-green-700">{editingBooking.duration || 60} minutes</span>
                        </div>
                        <div>
                          <span className="font-medium">Prix total calculé:</span>
                          <span className="ml-2 text-lg font-bold text-green-700">CHF {(editingBooking.totalPrice || 0).toFixed(2)}</span>
                        </div>
                      </div>
                      {selectedAddons.length > 0 && (
                        <div className="mt-2 text-sm text-gray-600">
                          Add-ons sélectionnés: {selectedAddons.map(a => a.name?.fr || a.name).join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <div className="flex items-center justify-center space-x-2">
                      <Activity className="h-5 w-5 animate-spin text-blue-500" />
                      <span>Chargement des add-ons...</span>
                    </div>
                    <p className="text-xs mt-2">Disponible: {availableAddons.length} add-ons | Total: {addons.length} add-ons</p>
                  </div>
                )}
              </div>

              {/* Pricing & Payment Section */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-yellow-50 to-yellow-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-yellow-800">
                  <DollarSign className="h-5 w-5" />
                  Tarification & Paiement
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editTotalPrice">Prix Total (CHF) *</Label>
                    <Input
                      id="editTotalPrice"
                      type="number"
                      min="0"
                      step="0.50"
                      value={editingBooking.totalPrice || editingBooking.totalAmount || 0}
                      onChange={(e) => setEditingBooking(prev => ({ ...prev, totalPrice: parseFloat(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editPaymentStatus">Statut Paiement</Label>
                    <Select 
                      value={editingBooking.paymentStatus || 'pending'}
                      onValueChange={(value) => setEditingBooking(prev => ({ ...prev, paymentStatus: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">En Attente</SelectItem>
                        <SelectItem value="paid">Payé</SelectItem>
                        <SelectItem value="refunded">Remboursé</SelectItem>
                        <SelectItem value="partial">Paiement Partiel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Internal Notes Section */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-gray-50 to-gray-100">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-gray-800">
                  <FileText className="h-5 w-5" />
                  Notes Internes (Optionnel)
                </h3>
                <Textarea
                  id="editNotes"
                  value={editingBooking.notes || ''}
                  onChange={(e) => setEditingBooking(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notes internes pour cette réservation..."
                  rows={4}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Ces notes ne sont visibles que par l'équipe administrative
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-6 border-t">
                <div className="text-sm text-gray-500">
                  💡 L'objectif est que l'admin puisse corriger une réservation sans la recréer
                </div>
                <div className="flex space-x-3">
                  <Button variant="outline" onClick={() => setEditingBooking(null)}>
                    Annuler
                  </Button>
                  
                  {/* Availability Test Button - PRODUCTION READY */}
                  <Button 
                    variant="outline"
                    className="border-blue-200 hover:bg-blue-50 text-blue-700"
                    onClick={async () => {
                      const testResult = await checkAvailabilityForEdit(editingBooking)
                      
                      let resultMessage = `🔍 Vérification de Disponibilité\n\n`
                      resultMessage += `📅 Date: ${editingBooking.date}\n`
                      resultMessage += `🕒 Heure: ${editingBooking.time}\n`
                      resultMessage += `⏱️ Durée: ${editingBooking.duration} minutes\n`
                      resultMessage += `👤 Thérapeute: ${editingBooking.therapistName || 'Aucun préféré'}\n\n`
                      
                      if (testResult.available) {
                        resultMessage += `✅ DISPONIBLE\n${testResult.message}`
                      } else {
                        resultMessage += `❌ NON DISPONIBLE\n${testResult.message}`
                        
                        if (testResult.reason === 'business_closed') {
                          resultMessage += '\n\n💡 Conseil : Choisissez un jour ouvert'
                        } else if (testResult.reason === 'outside_hours') {
                          resultMessage += `\n\n💡 Heures d'ouverture : ${testResult.businessHours?.open || '09:00'} - ${testResult.businessHours?.close || '19:00'}`
                        } else if (testResult.reason === 'booking_conflict') {
                          resultMessage += `\n\n⚠️ Conflit avec : ${testResult.conflictBooking?.id || 'Réservation existante'}`
                        }
                      }
                      
                      alert(resultMessage)
                    }}
                    disabled={isCheckingAvailability || !editingBooking.date || !editingBooking.time}
                  >
                    {isCheckingAvailability ? (
                      <>
                        <Activity className="h-4 w-4 mr-2 animate-spin" />
                        Vérification...
                      </>
                    ) : (
                      <>
                        🔍 Test Disponibilité
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    className="text-white px-6" 
                    style={{ backgroundColor: '#046A38' }}
                    disabled={isCheckingAvailability}
                    onClick={async () => {
                      try {
                        console.log('💾 STARTING BOOKING UPDATE:', editingBooking.id)
                        
                        // Get original booking to detect changes
                        const originalBooking = bookings.find(b => b.id === editingBooking.id)
                        
                        // Check if date/time/duration changed (only then verify availability)
                        const dateTimeChanged = 
                          originalBooking?.date !== editingBooking.date ||
                          originalBooking?.time !== editingBooking.time ||
                          originalBooking?.duration !== editingBooking.duration
                        
                        console.log('🔍 CHANGE DETECTION:', {
                          dateTimeChanged,
                          originalDate: originalBooking?.date,
                          newDate: editingBooking.date,
                          originalTime: originalBooking?.time,
                          newTime: editingBooking.time
                        })
                        
                        // ÉTAPE 1: Vérifier disponibilité SEULEMENT si date/heure change
                        if (dateTimeChanged) {
                          console.log('🔍 DATE/TIME CHANGED - Checking availability')
                          const availabilityCheck = await checkAvailabilityForEdit(editingBooking)
                          
                          if (!availabilityCheck.available) {
                            let errorMessage = `❌ Créneau non disponible !\n\n${availabilityCheck.message}`
                            
                            if (availabilityCheck.reason === 'business_closed') {
                              errorMessage += '\n\n💡 Astuce : Choisissez un jour ouvert'
                            } else if (availabilityCheck.reason === 'outside_hours') {
                              errorMessage += '\n\n💡 Astuce : Heures d\'ouverture - ' + (availabilityCheck.businessHours?.open || '09:00') + ' à ' + (availabilityCheck.businessHours?.close || '19:00')
                            }
                            
                            alert(errorMessage)
                            return
                          }
                          console.log('✅ DISPONIBILITÉ CONFIRMÉE')
                        } else {
                          console.log('ℹ️ NO DATE/TIME CHANGE - Skipping availability check')
                        }
                        
                        // ÉTAPE 2: Sauvegarder si disponible
                        console.log('💾 SAVING COMPLETE BOOKING CHANGES:', editingBooking.id)
                        const updateData = {
                          clientName: editingBooking.clientDisplayName,
                          clientEmail: editingBooking.clientEmail,
                          clientPhone: editingBooking.clientPhone,
                          treatmentId: editingBooking.treatmentId,
                          therapistId: editingBooking.therapistId,
                          status: editingBooking.status,
                          date: editingBooking.date,
                          time: editingBooking.time,
                          duration: editingBooking.duration,
                          totalPrice: editingBooking.totalPrice,
                          paymentStatus: editingBooking.paymentStatus,
                          notes: editingBooking.notes,
                          addOns: selectedAddons, // Include selected add-ons
                          modifiedAt: new Date().toISOString(),
                          modifiedBy: 'admin'
                        }
                        
                        const response = await fetch(`/api/admin/bookings/${editingBooking.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(updateData)
                        })
                        
                        if (response.ok) {
                          const result = await response.json()
                          console.log('✅ COMPLETE BOOKING UPDATE SUCCESS')
                          console.log('🔄 CHANGES TRACKED:', result.changesTracked)
                          
                          // CLEAR SUCCESS MESSAGE
                          alert(`✅ Réservation mise à jour avec succès !\n\nID: ${editingBooking.id}\nClient: ${editingBooking.clientDisplayName}\n\n📋 Modifications:\n${result.changesTracked?.join('\n') || 'Aucune modification détectée'}\n\n✅ Données sauvegardées en base de données`)
                          
                          setEditingBooking(null)
                          setSelectedAddons([]) // Reset add-ons
                          loadReservations() // Reload the bookings list
                        } else {
                          const errorData = await response.json()
                          console.error('❌ COMPLETE BOOKING UPDATE FAILED:', errorData)
                          alert('❌ Échec de la mise à jour: ' + (errorData.error || 'Erreur inconnue'))
                        }
                      } catch (error) {
                        console.error('❌ COMPLETE BOOKING UPDATE ERROR:', error)
                        alert('❌ Erreur lors de la mise à jour: ' + error.message)
                      }
                    }}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder les Modifications
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Modification History Modal */}
      {viewingHistory && (
        <Dialog open={!!viewingHistory} onOpenChange={() => setViewingHistory(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modification History</DialogTitle>
              <DialogDescription>
                Booking ID: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{viewingHistory.id}</span>
                {viewingHistory.id?.match(/^BT\d{6}-[A-Z]{2}$/) && (
                  <span className="ml-2 text-green-600 text-sm">✨ New Unified Format</span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {viewingHistory.modificationHistory && viewingHistory.modificationHistory.length > 0 ? (
                <div className="space-y-4">
                  {/* Sort by most recent first and renumber on display */}
                  {[...viewingHistory.modificationHistory]
                    .sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt))
                    .map((modification, index) => (
                    <div key={index} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-gray-900">
                          Modification #{index + 1}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(modification.modifiedAt).toLocaleString('fr-FR')} • {modification.modifiedBy}
                        </div>
                      </div>
                      <div className="space-y-1">
                        {modification.changes?.map((change, changeIndex) => (
                          <div key={changeIndex} className="text-sm text-gray-700 bg-white p-2 rounded border-l-4 border-blue-400">
                            {change}
                          </div>
                        ))}
                      </div>
                      {modification.fieldsChanged?.length > 0 && (
                        <div className="mt-2 text-xs text-gray-500">
                          Fields modified: {modification.fieldsChanged.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No modification history available</p>
                  <p className="text-sm">This booking hasn't been modified since creation</p>
                </div>
              )}
              
              <div className="border-t pt-4">
                <div className="text-sm text-gray-600">
                  <strong>Created:</strong> {new Date(viewingHistory.createdAt).toLocaleString('fr-FR')}
                  {viewingHistory.createdBy && <span> • {viewingHistory.createdBy}</span>}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  <strong>Last Updated:</strong> {new Date(viewingHistory.updatedAt || viewingHistory.createdAt).toLocaleString('fr-FR')}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Notification Settings Modal */}
      <NotificationSettingsModal 
        isOpen={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
        onSave={(newSettings) => {
          console.log('💾 NOTIFICATION SETTINGS SAVED:', newSettings)
          // Settings are saved in the modal, just close it
        }}
      />
    </div>
  )
}