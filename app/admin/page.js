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
  ArrowDown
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
import CalendarView from '../../components/CalendarViewSimple'
import EmailSettingsModule from './email-settings'
import RecurringBookingsModule from './recurring-bookings'
import DashboardCharts from '../../components/DashboardCharts'
import NotificationCenter from '../../components/NotificationCenter'
import NotificationSettingsModal from '../../components/NotificationSettingsModal'
import MonthlyComparisonCharts from '../../components/MonthlyComparisonCharts'
import TopPerformersSection from '../../components/TopPerformersSection'

export default function AdminPanel() {
  const [activeSection, setActiveSection] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  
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
  const [reservationSortBy, setReservationSortBy] = useState('date') // 'client', 'therapist', 'date', 'status'
  const [reservationSortOrder, setReservationSortOrder] = useState('desc') // 'asc', 'desc'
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
        loadTherapists(),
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
        
        // Debug: Log first few bookings to verify sorting
        if (sortedBookings.length > 0) {
          console.log('🔝 FIRST 3 BOOKINGS:', sortedBookings.slice(0, 3).map(b => ({
            id: b.id,
            date: b.date,
            status: b.status,
            client: b.clientDisplayName || b.clientName,
            autoUpdated: b.autoUpdated || false
          })))
        }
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
      }
    } catch (error) {
      console.error('Error loading therapists:', error)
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

  // Sorting function for reservations
  const handleSort = (column) => {
    if (reservationSortBy === column) {
      // Toggle order if same column
      setReservationSortOrder(reservationSortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      // New column - default to DESC
      setReservationSortBy(column)
      setReservationSortOrder('desc')
    }
    
    console.log('📊 SORTING CHANGED:', { column, order: reservationSortOrder === 'asc' ? 'desc' : 'asc' })
  }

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
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowDetailedStats('revenue')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Revenue</CardTitle>
                      <DollarSign className="h-4 w-4" style={{ color: '#D4AF37' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      CHF {parseFloat(dashboardStats.totalRevenue || 0).toFixed(2)}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      CHF {parseFloat(dashboardStats.monthlyRevenue || 0).toFixed(2)} this month
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowDetailedStats('bookings')}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium text-gray-600">Bookings</CardTitle>
                      <CalendarIcon className="h-4 w-4" style={{ color: '#D4AF37' }} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      {dashboardStats.totalBookings || 0}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {dashboardStats.monthlyBookings || 0} this month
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
              </div>

              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Recent Bookings</CardTitle>
                    <Button variant="outline" onClick={() => setActiveSection('reservations')}>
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

              {/* Advanced Analytics Charts - PHASE 2 - VERSION STABLE */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" style={{ color: '#046A38' }} />
                    📊 Analytics & Performance
                  </CardTitle>
                  <CardDescription>
                    Graphiques basés sur vos {dashboardStats.totalBookings || 0} réservations • Total: CHF {parseFloat(dashboardStats.totalRevenue || 0).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {analyticsData.revenueData?.length > 0 ? (
                    <DashboardCharts 
                      revenueData={analyticsData.revenueData}
                      bookingsData={analyticsData.bookingsData}
                      therapistStats={analyticsData.therapistStats}
                      serviceStats={analyticsData.serviceStats}
                      monthlyComparison={analyticsData.monthlyComparison}
                      realTimeStats={analyticsData.realTimeStats}
                    />
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Chargement des graphiques en cours...</p>
                      <p className="text-sm">Analytics basées sur {bookings.length} réservations</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Performance Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-green-700">
                          {dashboardStats.totalBookings || 0}
                        </div>
                        <p className="text-sm text-green-600">Total Réservations</p>
                        <p className="text-xs text-gray-600">
                          <strong>{(dashboardStats.totalBookings || 0) - (dashboardStats.pendingBookings || 0)}</strong> confirmées/payées
                        </p>
                        <p className="text-xs text-gray-500">
                          📅 Historique complet
                        </p>
                      </div>
                      <CalendarIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-blue-700">
                          CHF {parseFloat(dashboardStats.totalRevenue || 0).toLocaleString()}
                        </div>
                        <p className="text-sm text-blue-600">Revenus Totaux</p>
                        <p className="text-xs text-gray-600">
                          Toutes réservations payées
                        </p>
                        <p className="text-xs text-gray-500">
                          💰 Depuis le début
                        </p>
                      </div>
                      <DollarSign className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-amber-700">
                          {bookings.filter(b => b.status === 'pending').length}
                        </div>
                        <p className="text-sm text-amber-600">En Attente</p>
                        <p className="text-xs text-gray-600">
                          Nécessitent attention
                        </p>
                        <p className="text-xs text-gray-500">
                          ⏰ Action requise
                        </p>
                      </div>
                      <AlertCircle className="h-8 w-8 text-amber-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-purple-700">
                          CHF {bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length > 0 ? 
                            Math.round(bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0) / 
                            bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length) : 0}
                        </div>
                        <p className="text-sm text-purple-600">Valeur Moyenne</p>
                        <p className="text-xs text-gray-600">
                          Par réservation payée
                        </p>
                        <p className="text-xs text-gray-500">
                          📈 Panier moyen
                        </p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-purple-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Calendar Section - KEEP (seems working) */}
          {activeSection === 'calendar' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: '#046A38' }}>Vue Calendrier</h2>
                  <p className="text-gray-600">Calendrier interactif des réservations</p>
                </div>
              </div>
              
              <CalendarView 
                bookings={bookings}
                onDateSelect={(selectedDate, booking) => {
                  if (booking) {
                    console.log('📅 CALENDAR: Booking moved, refreshing data')
                    loadReservations() // Refresh bookings after move
                  } else {
                    console.log('📅 CALENDAR: Date selected for new booking', selectedDate)
                    setShowManualBooking(true)
                  }
                }}
                onBookingClick={(booking) => {
                  console.log('📅 CALENDAR: Booking clicked', booking.id)
                  setViewingBooking(booking)
                }}
                onCreateBooking={(selectedDateTime) => {
                  console.log('📅 CALENDAR: Create booking at', selectedDateTime)
                  setShowManualBooking(true)
                }}
              />
            </div>
          )}

          {/* Reservations Section */}
          {activeSection === 'reservations' && (
            <div className="space-y-6">
              {/* Filters and Actions */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
                    <Input
                      placeholder="Search reservations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
                    <Filter className="h-4 w-4 mr-2" />
                    Filters {showFilters ? '(Active)' : ''}
                  </Button>
                  <Button variant="outline" onClick={async () => {
                    try {
                      console.log('📤 STARTING CSV EXPORT')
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
                        alert('Export failed')
                      }
                    } catch (error) {
                      console.error('CSV export error:', error)
                      alert('Export error')
                    }
                  }}>
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
                <Button 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  onClick={() => setShowManualBooking(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Manual Booking
                </Button>
              </div>

              {/* Filters Interface */}
              {showFilters && (
                <Card className="mb-6">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <Label htmlFor="statusFilter">Status</Label>
                        <Select 
                          value={reservationFilters.status[0] || 'all'}
                          onValueChange={(value) => setReservationFilters(prev => ({
                            ...prev,
                            status: value === 'all' ? [] : [value]
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="All statuses" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="dateStart">Start Date</Label>
                        <Input
                          id="dateStart"
                          type="date"
                          value={reservationFilters.dateRange.start}
                          onChange={(e) => setReservationFilters(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, start: e.target.value }
                          }))}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="dateEnd">End Date</Label>
                        <Input
                          id="dateEnd"
                          type="date"
                          value={reservationFilters.dateRange.end}
                          onChange={(e) => setReservationFilters(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, end: e.target.value }
                          }))}
                        />
                      </div>
                      
                      <div className="flex items-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setReservationFilters({
                            dateRange: { start: '', end: '' },
                            status: [],
                            therapist: '',
                            service: '',
                            client: '',
                            source: ''
                          })}
                        >
                          Reset Filters
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Reservations Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="sticky top-0 bg-gray-50 border-b">
                        <tr>
                          <th className="text-left p-4 font-medium text-gray-900">ID</th>
                          
                          <th 
                            className="text-left p-4 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => handleSort('status')}
                          >
                            <div className="flex items-center gap-2">
                              Status
                              {reservationSortBy === 'status' && (
                                reservationSortOrder === 'desc' ? 
                                <ArrowDown className="h-3 w-3" /> : 
                                <ArrowUp className="h-3 w-3" />
                              )}
                              {reservationSortBy !== 'status' && <ArrowUpDown className="h-3 w-3 opacity-30" />}
                            </div>
                          </th>
                          
                          <th 
                            className="text-left p-4 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => handleSort('client')}
                          >
                            <div className="flex items-center gap-2">
                              Client
                              {reservationSortBy === 'client' && (
                                reservationSortOrder === 'desc' ? 
                                <ArrowDown className="h-3 w-3" /> : 
                                <ArrowUp className="h-3 w-3" />
                              )}
                              {reservationSortBy !== 'client' && <ArrowUpDown className="h-3 w-3 opacity-30" />}
                            </div>
                          </th>
                          
                          <th className="text-left p-4 font-medium text-gray-900">Service(s)</th>
                          
                          <th 
                            className="text-left p-4 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => handleSort('therapist')}
                          >
                            <div className="flex items-center gap-2">
                              Therapist
                              {reservationSortBy === 'therapist' && (
                                reservationSortOrder === 'desc' ? 
                                <ArrowDown className="h-3 w-3" /> : 
                                <ArrowUp className="h-3 w-3" />
                              )}
                              {reservationSortBy !== 'therapist' && <ArrowUpDown className="h-3 w-3 opacity-30" />}
                            </div>
                          </th>
                          
                          <th 
                            className="text-left p-4 font-medium text-gray-900 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => handleSort('date')}
                          >
                            <div className="flex items-center gap-2">
                              Date
                              {reservationSortBy === 'date' && (
                                reservationSortOrder === 'desc' ? 
                                <ArrowDown className="h-3 w-3" /> : 
                                <ArrowUp className="h-3 w-3" />
                              )}
                              {reservationSortBy !== 'date' && <ArrowUpDown className="h-3 w-3 opacity-30" />}
                            </div>
                          </th>
                          
                          <th className="text-left p-4 font-medium text-gray-900">Time</th>
                          <th className="text-left p-4 font-medium text-gray-900">Duration</th>
                          <th className="text-left p-4 font-medium text-gray-900">Amount</th>
                          <th className="text-left p-4 font-medium text-gray-900">Source</th>
                          <th className="text-left p-4 font-medium text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          // Apply sorting to filtered bookings IN JSX
                          const sortedBookings = [...filteredBookings].sort((a, b) => {
                            let valueA, valueB
                            
                            switch (reservationSortBy) {
                              case 'client':
                                valueA = (a.clientDisplayName || a.clientName || '').toLowerCase()
                                valueB = (b.clientDisplayName || b.clientName || '').toLowerCase()
                                break
                              case 'therapist':
                                valueA = (a.therapistName || 'zzz').toLowerCase()
                                valueB = (b.therapistName || 'zzz').toLowerCase()
                                break
                              case 'date':
                                valueA = new Date(a.date || a.createdAt)
                                valueB = new Date(b.date || b.createdAt)
                                break
                              case 'status':
                                valueA = a.status || 'pending'
                                valueB = b.status || 'pending'
                                break
                              default:
                                valueA = new Date(a.date || a.createdAt)
                                valueB = new Date(b.date || b.createdAt)
                            }
                            
                            if (reservationSortOrder === 'asc') {
                              return valueA > valueB ? 1 : valueA < valueB ? -1 : 0
                            } else {
                              return valueA < valueB ? 1 : valueA > valueB ? -1 : 0
                            }
                          })
                          
                          return sortedBookings.map((booking, index) => (
                          <tr key={booking.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                            <td className="p-4">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-mono">{booking.id || booking._id}</span>
                                {/* Show badge for new unified format */}
                                {booking.id?.match(/^BT\d{6}-[A-Z]{2}$/) && (
                                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                                    NEW
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="p-4">
                              <Badge className={getStatusColor(booking.status)}>
                                {getStatusIcon(booking.status)}
                                <span className="ml-1">{booking.status || 'Pending'}</span>
                              </Badge>
                            </td>
                            <td className="p-4">
                              <div>
                                <div className="font-medium">{booking.clientDisplayName || booking.clientName || `${booking.firstName || ''} ${booking.lastName || ''}`.trim() || 'Client Name Missing'}</div>
                                <div className="text-sm text-gray-600">{booking.clientEmail || booking.customerEmail || 'No email'}</div>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="font-medium">{booking.serviceName || booking.treatmentId || 'Service Missing'}</div>
                              {booking.addons && booking.addons.length > 0 && (
                                <div className="text-sm text-gray-600">
                                  +{booking.addons.length} add-on{booking.addons.length > 1 ? 's' : ''}
                                </div>
                              )}
                            </td>
                            <td className="p-4">{booking.therapistName || 'No preference'}</td>
                            <td className="p-4">{booking.displayDate || formatDate(booking.date || booking.startTime)}</td>
                            <td className="p-4">{booking.displayTime || formatTime(booking.time || booking.startTime)}</td>
                            <td className="p-4">{booking.duration || booking.totalDuration}min</td>
                            <td className="p-4 font-medium">{booking.displayPrice || formatCurrency(booking.totalPrice || booking.totalAmount)}</td>
                            <td className="p-4">
                              <Badge variant="secondary">
                                {booking.source || 'Web'}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <div className="flex space-x-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setViewingBooking(booking)}
                                  title="View booking details"
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingBooking(booking)}
                                  title="Edit booking"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                {/* Show History button only for bookings with new ID format or modification history */}
                                {(booking.id?.match(/^BT\d{6}-[A-Z]{2}$/) || booking.modificationHistory) && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setViewingHistory(booking)}
                                    title="View modification history"
                                    className="bg-blue-50 hover:bg-blue-100"
                                  >
                                    <Clock className="h-3 w-3 text-blue-600" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Calendar Section - NOUVELLE SECTION DÉDIÉE */}
          {activeSection === 'calendar' && (
            <div className="space-y-6">
              {/* Calendar Header with Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" style={{ color: '#046A38' }}>
                      {bookings.length}
                    </div>
                    <p className="text-sm text-gray-600">Total Réservations</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-emerald-600">
                      {bookings.filter(b => b.status === 'confirmed').length}
                    </div>
                    <p className="text-sm text-gray-600">Confirmées</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-amber-600">
                      {bookings.filter(b => b.status === 'pending').length}
                    </div>
                    <p className="text-sm text-gray-600">En Attente</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold" style={{ color: '#D4AF37' }}>
                      CHF {bookings.filter(b => b.status === 'confirmed' || b.status === 'completed')
                        .reduce((sum, b) => sum + (b.totalPrice || b.totalAmount || 0), 0).toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-600">Revenus Total</p>
                  </CardContent>
                </Card>
              </div>

              {/* Calendar Component */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" style={{ color: '#046A38' }} />
                    Vue Calendrier Interactive
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Cliquez sur une réservation pour voir les détails • Cliquez sur un créneau vide pour créer une réservation • Drag & drop pour déplacer (à venir)
                  </p>
                </CardHeader>
                <CardContent>
                  <CalendarView 
                    bookings={bookings}
                    onDateSelect={(selectedDate, booking) => {
                      if (booking) {
                        console.log('📅 CALENDAR: Booking moved, refreshing data')
                        loadReservations() // Refresh bookings after move
                      } else {
                        console.log('📅 CALENDAR: Date selected for new booking', selectedDate)
                        setShowManualBooking(true)
                      }
                    }}
                    onBookingClick={(booking) => {
                      console.log('📅 CALENDAR: Booking clicked', booking.id)
                      setViewingBooking(booking)
                    }}
                    onCreateBooking={(selectedDateTime) => {
                      console.log('📅 CALENDAR: Create booking at', selectedDateTime)
                      setShowManualBooking(true)
                    }}
                  />
                </CardContent>
              </Card>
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
                    
                    {/* Debug Info */}
                    <div className="mt-3 p-2 bg-yellow-50 rounded text-xs">
                      <div>État debug:</div>
                      <div>• availableAddons.length: {availableAddons.length}</div>
                      <div>• addons.length: {addons.length}</div>
                      <div>• Modal ouvert: {!!editingBooking}</div>
                    </div>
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
                        console.log('🔍 VÉRIFICATION DISPONIBILITÉ AVANT SAUVEGARDE:', editingBooking.id)
                        
                        // ÉTAPE 1: Vérifier la disponibilité
                        const availabilityCheck = await checkAvailabilityForEdit(editingBooking)
                        
                        console.log('🔍 AVAILABILITY RESULT:', availabilityCheck)
                        
                        if (!availabilityCheck.available) {
                          // Show detailed error message based on reason
                          let errorMessage = `❌ Créneau non disponible !\n\n${availabilityCheck.message}`
                          
                          if (availabilityCheck.reason === 'business_closed') {
                            errorMessage += '\n\n💡 Astuce : Choisissez un jour ouvert'
                          } else if (availabilityCheck.reason === 'outside_hours') {
                            errorMessage += '\n\n💡 Astuce : Heures d\'ouverture - ' + (availabilityCheck.businessHours?.open || '09:00') + ' à ' + (availabilityCheck.businessHours?.close || '19:00')
                          } else if (availabilityCheck.reason === 'booking_conflict') {
                            errorMessage += '\n\n💡 Conflit avec : ' + (availabilityCheck.conflictBooking?.id || 'Réservation existante')
                          }
                          
                          errorMessage += '\n\nVeuillez choisir une autre date/heure ou modifier la durée.'
                          
                          alert(errorMessage)
                          return
                        }
                        
                        console.log('✅ DISPONIBILITÉ CONFIRMÉE - Procédure de sauvegarde')
                        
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
                          alert(`✅ Réservation mise à jour avec succès!\n\n📋 Modifications:\n${result.changesTracked?.join('\n') || 'Aucune modification détectée'}\n\n⏰ Disponibilité: ${availabilityCheck.message}`)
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