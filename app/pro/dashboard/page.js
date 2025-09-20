'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from '@/hooks/useTranslation'
import { 
  Crown, 
  Calendar, 
  Clock, 
  CreditCard, 
  MapPin, 
  User, 
  LogOut, 
  Plus,
  Bell,
  Settings,
  Sparkles
} from 'lucide-react'

export default function ProDashboard() {
  const router = useRouter()
  const { t, language, theme } = useTranslation()
  const [professional, setProfessional] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Body Temple',
    slogan: 'Massage & Spa',
    logoUrl: '',
    copyright: '© 2025 Body Temple Massage & Spa – All Rights Reserved'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
    loadBusinessInfo()
    loadDashboardData()
  }, [])

  // Apply theme and language from useTranslation hook
  useEffect(() => {
    if (!theme || !language) return
    
    // Apply theme globally to this page
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', language)
    
    console.log('🎨 Dashboard theme applied:', theme)
    console.log('🌍 Dashboard language applied:', language)
  }, [theme, language])

  const loadDashboardData = async () => {
    const token = localStorage.getItem('pro_token')
    if (!token) return

    try {
      const response = await fetch('/api/pro/dashboard/data', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Dashboard Data Loaded:', data)
        setDashboardData(data)
        setProfessional(data.professional) // Update with fresh data including credits
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    }
  }

  const loadBusinessInfo = async () => {
    try {
      const response = await fetch('/api/business-info')
      if (response.ok) {
        const data = await response.json()
        console.log('Business Info Loaded:', data)
        setBusinessInfo(data)
      }
    } catch (error) {
      console.error('Error loading business info:', error)
    }
  }

  const checkAuth = async () => {
    const token = localStorage.getItem('pro_token')
    if (!token) {
      router.push('/pro/login')
      return
    }

    try {
      const response = await fetch('/api/pro/auth/verify', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Professional Data:', data.professional)
        setProfessional(data.professional)
      } else {
        router.push('/pro/login')
        return
      }
    } catch (error) {
      router.push('/pro/login')
      return
    }

    setLoading(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('pro_token')
    localStorage.removeItem('pro_user')
    router.push('/pro/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-white">Loading your professional portal...</p>
        </div>
      </div>
    )
  }

  if (!professional) {
    return null // Will redirect to login
  }

  return (
    <div className={`min-h-screen transition-colors ${
      theme === 'dark' 
        ? 'bg-gray-900' 
        : 'bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900'
    }`}>
      {/* Header with Dynamic Business Info */}
      <header className={`backdrop-blur-sm border-b shadow-sm transition-colors ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white/95 border-emerald-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Business Info - Dynamic Logo + Name + Slogan */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                {/* Business Logo - DYNAMIC FROM DATABASE */}
                <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#046A38' }}>
                  {businessInfo.logoUrl ? (
                    <img 
                      src={businessInfo.logoUrl}
                      alt={businessInfo.name}
                      className="w-full h-full object-contain"
                      onLoad={() => console.log('Business logo loaded on Pro Dashboard')}
                      onError={(e) => {
                        console.log('Business logo failed to load on Pro Dashboard')
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'block'
                      }}
                    />
                  ) : null}
                  <Crown className="h-6 w-6 text-white" style={{ display: businessInfo.logoUrl ? 'none' : 'block' }} />
                </div>
                <div>
                  <h1 className={`text-xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {businessInfo.name || 'Body Temple'}
                  </h1>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-emerald-700'
                  }`}>
                    {businessInfo.slogan || 'Professional Portal'}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Professional Info with Profile Photo */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                {/* Professional Profile Photo */}
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-emerald-200 bg-emerald-100">
                  {(professional.photo || professional.photoUrl) ? (
                    <img 
                      src={professional.photoUrl || professional.photo}
                      alt={`${professional.nameFirst} ${professional.nameLast}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.log('Professional photo failed to load:', professional.photoUrl || professional.photo)
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'flex'
                      }}
                    />
                  ) : null}
                  <div 
                    className="w-full h-full bg-emerald-100 flex items-center justify-center"
                    style={{ display: (professional.photo || professional.photoUrl) ? 'none' : 'flex' }}
                  >
                    <User className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {professional.nameFirst} {professional.nameLast}
                  </p>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-emerald-700'
                  }`}>
                    {professional.proCode}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className={`border transition-colors ${
                  theme === 'dark' 
                    ? 'border-red-400 text-red-400 hover:bg-red-900/20' 
                    : 'border-red-300 text-red-600 hover:bg-red-50'
                }`}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className={`mb-8 rounded-lg p-6 shadow-lg border transition-colors ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white/95 border-emerald-200'
        }`}>
          <h2 className={`text-3xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}>
            {t('welcomeBack')}, {professional.nameFirst}! 👋
          </h2>
          <p className={`text-lg ${
            theme === 'dark' ? 'text-gray-300' : 'text-slate-700'
          }`}>
            {t('manageReservations')}
          </p>
        </div>

        {/* Quick Stats - REAL DATA */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-slate-600'
                  }`}>
                    {t('availableCredits')}
                  </p>
                  <p className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {dashboardData?.stats?.availableCredits || professional?.ledgerBalanceHours || 0}h
                  </p>
                </div>
                <CreditCard className="h-8 w-8 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-slate-600'
                  }`}>
                    {t('thisMonth')}
                  </p>
                  <p className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {dashboardData?.stats?.thisMonthBookings || 0}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-slate-600'
                  }`}>
                    {t('today')}
                  </p>
                  <p className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {dashboardData?.stats?.todayBookings || 0}
                  </p>
                </div>
                <Clock className="h-8 w-8" style={{ color: '#D4AF37' }} />
              </div>
            </CardContent>
          </Card>
          
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-slate-600'
                  }`}>
                    {t('status')}
                  </p>
                  <Badge className="bg-green-500 text-white">
                    {dashboardData?.professional?.status || professional?.status || 'Active'}
                  </Badge>
                </div>
                <User className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Book Room */}
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                <Plus className="h-5 w-5" style={{ color: '#D4AF37' }} />
                {t('bookRoom')}
              </CardTitle>
              <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}>
                {language === 'fr' ? 'Réservez une salle pour votre prochaine session' : 'Book a room for your next session'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full text-white font-semibold py-6 text-lg"
                style={{ backgroundColor: '#046A38' }}
                onClick={() => router.push('/pro/bookings')}
              >
                <Plus className="h-5 w-5 mr-2" />
                {t('bookRoomNow')}
              </Button>
            </CardContent>
          </Card>

          {/* Upcoming Bookings */}
          <Card className={`shadow-lg border transition-colors ${
            theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-emerald-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                <Calendar className="h-5 w-5" style={{ color: '#D4AF37' }} />
                {t('upcomingBookings')}
              </CardTitle>
              <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}>
                {language === 'fr' ? 'Vos prochaines sessions programmées' : 'Your next scheduled sessions'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData?.upcomingBookings?.length > 0 ? (
                  dashboardData.upcomingBookings.map((booking, index) => (
                    <div key={booking.id || index} className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                      theme === 'dark' 
                        ? 'bg-emerald-900/20 border-emerald-600/30' 
                        : 'bg-emerald-50 border-emerald-100'
                    }`}>
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-emerald-600" />
                        <div>
                          <p className={`text-sm font-medium ${
                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                          }`}>
                            {new Date(booking.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { 
                              day: 'numeric',
                              month: 'long'
                            })}, {booking.startTime}
                          </p>
                          <p className={`text-xs ${
                            theme === 'dark' ? 'text-gray-300' : 'text-slate-600'
                          }`}>
                            {booking.roomName}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`border transition-colors ${
                        theme === 'dark' 
                          ? 'text-emerald-300 border-emerald-500 bg-emerald-900/30' 
                          : 'text-emerald-700 border-emerald-300 bg-emerald-50'
                      }`}>
                        {booking.creditsConsumedHours || (booking.durationMinutes / 60).toFixed(1)}h
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}`}>
                      {t('noUpcomingBookings')}
                    </p>
                  </div>
                )}
              </div>
              
              <Button 
                variant="outline" 
                className={`w-full mt-4 border transition-colors ${
                  theme === 'dark' 
                    ? 'border-emerald-500 text-emerald-400 hover:bg-emerald-900/20' 
                    : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                }`}
                onClick={() => router.push('/pro/calendar')}
              >
                {t('viewAll')}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <Card 
            className={`shadow-lg border cursor-pointer hover:shadow-xl transition-all hover:scale-105 ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                : 'bg-white/95 border-emerald-200'
            }`}
            onClick={() => router.push('/pro/calendar')}
          >
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center">
                <Calendar className="h-12 w-12 text-emerald-600 mb-4" />
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {t('calendar')}
                </h3>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}`}>
                  {t('viewSchedule')}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card 
            className={`shadow-lg border cursor-pointer hover:shadow-xl transition-all hover:scale-105 ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                : 'bg-white/95 border-emerald-200'
            }`}
            onClick={() => router.push('/pro/billing')}
          >
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center">
                <CreditCard className="h-12 w-12 mb-4" style={{ color: '#D4AF37' }} />
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {t('billing')}
                </h3>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}`}>
                  {language === 'fr' ? 'Crédits et factures' : 'Credits & invoices'}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card 
            className={`shadow-lg border cursor-pointer hover:shadow-xl transition-all hover:scale-105 ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                : 'bg-white/95 border-emerald-200'
            }`}
            onClick={() => router.push('/pro/notifications')}
          >
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center">
                <Bell className="h-12 w-12 text-purple-600 mb-4" />
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {t('notifications')}
                </h3>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}`}>
                  {language === 'fr' ? 'Paramètres e-mail et horaire' : 'Email & theme settings'}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card 
            className={`shadow-lg border cursor-pointer hover:shadow-xl transition-all hover:scale-105 ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                : 'bg-white/95 border-emerald-200'
            }`}
            onClick={() => router.push('/pro/profile')}
          >
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center">
                <Settings className="h-12 w-12 text-blue-600 mb-4" />
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {t('profile')}
                </h3>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-slate-600'}`}>
                  {language === 'fr' ? 'Gestion et paramètres' : 'Manage settings'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Development Status */}
        <Card className="mt-8 bg-gradient-to-r from-emerald-50 to-yellow-50 border-emerald-200 shadow-lg">
          <CardContent className="p-6 text-center">
            <Sparkles className="h-8 w-8 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-slate-900 font-semibold mb-2">Enhanced Features Coming Soon</h3>
            <p className="text-slate-700 text-sm">
              Self-service booking, detailed billing, and advanced calendar features are being finalized.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer with Only Copyright - Centered */}
      <footer className="bg-white/95 border-t border-emerald-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center">
            <p className="text-slate-600 text-sm">{businessInfo.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}