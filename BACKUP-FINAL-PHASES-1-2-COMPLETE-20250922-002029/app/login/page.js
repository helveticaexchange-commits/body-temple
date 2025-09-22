'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, Users, User, ArrowRight, Sparkles, Settings } from 'lucide-react'

export default function UnifiedLoginPage() {
  const router = useRouter()
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Body Temple',
    slogan: 'Massage & Spa',
    logoUrl: '',
    copyright: '© 2025 Body Temple Massage & Spa – All Rights Reserved'
  })

  useEffect(() => {
    loadBusinessInfo()
  }, [])

  const loadBusinessInfo = async () => {
    try {
      const response = await fetch('/api/business-info')
      if (response.ok) {
        const data = await response.json()
        setBusinessInfo(data)
      }
    } catch (error) {
      console.error('Error loading business info:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(4,106,56,0.1)_0%,transparent_25%),radial-gradient(circle_at_75%_75%,rgba(212,175,55,0.1)_0%,transparent_25%)]"></div>
      
      <div className="relative z-10 w-full max-w-4xl">
        {/* Logo/Header - DYNAMIC FROM DATABASE */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 overflow-hidden" 
               style={{ backgroundColor: '#046A38' }}>
            {businessInfo.logoUrl ? (
              <img 
                src={businessInfo.logoUrl}
                alt={businessInfo.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'block'
                }}
              />
            ) : null}
            <Crown className="h-10 w-10 text-white" style={{ display: businessInfo.logoUrl ? 'none' : 'block' }} />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">{businessInfo.name}</h1>
          <p className="text-slate-300 text-xl">{businessInfo.slogan}</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            <Badge className="bg-yellow-600 text-white px-4 py-1">Luxury Spa Platform</Badge>
            <Sparkles className="h-5 w-5 text-yellow-400" />
          </div>
        </div>

        {/* Login Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Professional Login */}
          <Card className="backdrop-blur-sm bg-white/95 border-emerald-200 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" 
                   style={{ backgroundColor: '#046A38' }}>
                <User className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-900">
                Espace Professionnel
              </CardTitle>
              <CardDescription className="text-slate-600 text-base">
                Access your professional room rental account
              </CardDescription>
            </CardHeader>
            
            <CardContent className="text-center">
              <div className="space-y-4 mb-6">
                <div className="bg-emerald-50 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-900 mb-2">For Verified Professionals:</h4>
                  <ul className="text-sm text-slate-700 space-y-1">
                    <li>• Room booking & management</li>
                    <li>• Credit balance & billing</li>
                    <li>• Personal calendar & schedule</li>
                    <li>• Invoice downloads</li>
                  </ul>
                </div>
              </div>
              
              <Button
                onClick={() => router.push('/pro/login')}
                className="w-full text-white font-semibold py-6 text-lg mb-4"
                style={{ backgroundColor: '#046A38' }}
              >
                <User className="h-5 w-5 mr-2" />
                Professional Login
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              
              <Button
                variant="outline"
                onClick={() => router.push('/pro/apply')}
                className="w-full border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              >
                Request Professional Access
              </Button>
            </CardContent>
          </Card>

          {/* Client Login (Coming Soon) */}
          <Card className="backdrop-blur-sm bg-white/95 border-yellow-200 shadow-2xl">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" 
                   style={{ backgroundColor: '#D4AF37' }}>
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-900">
                Espace Client
              </CardTitle>
              <CardDescription className="text-slate-600 text-base">
                Manage your spa appointments and memberships
              </CardDescription>
            </CardHeader>
            
            <CardContent className="text-center">
              <div className="space-y-4 mb-6">
                <div className="bg-yellow-50 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-900 mb-2">For Spa Clients:</h4>
                  <ul className="text-sm text-slate-700 space-y-1">
                    <li>• Book spa treatments</li>
                    <li>• Manage memberships</li>
                    <li>• Gift card purchases</li>
                    <li>• Appointment history</li>
                  </ul>
                </div>
              </div>
              
              <Button
                disabled
                className="w-full bg-gray-300 text-gray-500 font-semibold py-6 text-lg mb-4 cursor-not-allowed"
              >
                <Users className="h-5 w-5 mr-2" />
                Coming Soon
              </Button>
              
              <Badge className="bg-yellow-100 text-yellow-800 px-3 py-1">
                🚧 In Development
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Admin Login - Smaller, Internal Use */}
        <div className="mt-8">
          <Card className="backdrop-blur-sm bg-gray-50/95 border-gray-200 shadow-lg max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center bg-gray-600">
                <Settings className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Admin Access</h3>
              <p className="text-slate-600 text-sm mb-4">Internal administration panel</p>
              <Button
                onClick={() => router.push('/admin')}
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-100"
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Admin Login
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Back to Homepage */}
        <div className="text-center mt-8">
          <Button
            variant="outline"
            onClick={() => router.push('/')}
            className="border-white text-white hover:bg-white/20 hover:text-white bg-white/10 px-6 py-2"
          >
            ← Return to Homepage
          </Button>
        </div>
      </div>
    </div>
  )
}