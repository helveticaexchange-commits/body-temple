'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('pro_token')
    const userData = localStorage.getItem('pro_user')

    if (!token || !userData) {
      router.push('/pro/login')
      return
    }

    try {
      // Verify token is still valid
      const response = await fetch('/api/pro/auth/verify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setProfessional(data.professional)
      } else {
        // Token invalid, redirect to login
        localStorage.removeItem('pro_token')
        localStorage.removeItem('pro_user')
        router.push('/pro/login')
        return
      }
    } catch (error) {
      console.error('Auth check failed:', error)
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
          <p className="text-emerald-300">Loading your professional portal...</p>
        </div>
      </div>
    )
  }

  if (!professional) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#046A38' }}>
                  <Crown className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Body Temple</h1>
                  <p className="text-emerald-300 text-sm">Professional Portal</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">
                  {professional.nameFirst} {professional.nameLast}
                </p>
                <p className="text-emerald-300 text-sm">{professional.proCode}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-100 mb-2">
            Welcome back, {professional.nameFirst}! 👋
          </h2>
          <p className="text-slate-300">
            Manage your room reservations and access all professional services
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-300 text-sm">Available Credits</p>
                  <p className="text-2xl font-bold text-white">24.5h</p>
                </div>
                <CreditCard className="h-8 w-8 text-emerald-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-300 text-sm">This Month</p>
                  <p className="text-2xl font-bold text-white">12</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-300 text-sm">Next Booking</p>
                  <p className="text-2xl font-bold text-white">Today</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-300 text-sm">Status</p>
                  <Badge className="bg-green-500 text-white">Active</Badge>
                </div>
                <User className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Book Room */}
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Plus className="h-5 w-5" style={{ color: '#D4AF37' }} />
                Quick Room Booking
              </CardTitle>
              <CardDescription className="text-emerald-300">
                Book a room for your next session
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full text-white font-semibold py-6 text-lg"
                style={{ backgroundColor: '#046A38' }}
                onClick={() => router.push('/pro/bookings')}
              >
                <Plus className="h-5 w-5 mr-2" />
                Book a Room Now
              </Button>
            </CardContent>
          </Card>

          {/* Upcoming Bookings */}
          <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="h-5 w-5" style={{ color: '#D4AF37' }} />
                Upcoming Bookings
              </CardTitle>
              <CardDescription className="text-emerald-300">
                Your next scheduled sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    <div>
                      <p className="text-white text-sm">Today, 2:00 PM</p>
                      <p className="text-emerald-300 text-xs">Emerald Room 1</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-emerald-300 border-emerald-300">
                    2h
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    <div>
                      <p className="text-white text-sm">Tomorrow, 10:00 AM</p>
                      <p className="text-emerald-300 text-xs">Wellness Studio</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-emerald-300 border-emerald-300">
                    1.5h
                  </Badge>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                className="w-full mt-4 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10"
                onClick={() => router.push('/pro/calendar')}
              >
                View All Bookings
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card 
            className="bg-white/10 border-emerald-500/30 backdrop-blur-sm cursor-pointer hover:bg-white/20 transition-all"
            onClick={() => router.push('/pro/calendar')}
          >
            <CardContent className="p-6 text-center">
              <Calendar className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold">Calendar</h3>
              <p className="text-emerald-300 text-sm">View your schedule</p>
            </CardContent>
          </Card>
          
          <Card 
            className="bg-white/10 border-emerald-500/30 backdrop-blur-sm cursor-pointer hover:bg-white/20 transition-all"
            onClick={() => router.push('/pro/billing')}
          >
            <CardContent className="p-6 text-center">
              <CreditCard className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold">Billing</h3>
              <p className="text-emerald-300 text-sm">Credits & invoices</p>
            </CardContent>
          </Card>
          
          <Card 
            className="bg-white/10 border-emerald-500/30 backdrop-blur-sm cursor-pointer hover:bg-white/20 transition-all"
            onClick={() => router.push('/pro/profile')}
          >
            <CardContent className="p-6 text-center">
              <Settings className="h-12 w-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-white font-semibold">Profile</h3>
              <p className="text-emerald-300 text-sm">Manage settings</p>
            </CardContent>
          </Card>
        </div>

        {/* Coming Soon Notice */}
        <Card className="mt-8 bg-gradient-to-r from-emerald-900/30 to-yellow-900/30 border-yellow-500/30">
          <CardContent className="p-6 text-center">
            <Sparkles className="h-8 w-8 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold mb-2">Full Portal Coming Soon</h3>
            <p className="text-emerald-300 text-sm">
              This is a preview of your professional dashboard. Complete booking, billing, and profile management features are being finalized.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}