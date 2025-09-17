'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Eye, EyeOff, LogIn, Lock, User, Crown, Sparkles, Mail, Phone, UserPlus, ArrowLeft } from 'lucide-react'

export default function ProLoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    proCode: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestLoading, setRequestLoading] = useState(false)
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Body Temple',
    slogan: 'Massage & Spa',
    logoUrl: '',
    copyright: '© 2025 Body Temple Massage & Spa – All Rights Reserved'
  })
  const [requestFormData, setRequestFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    expertise: '',
    experience: '',
    message: ''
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/pro/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        // Store JWT token in localStorage
        localStorage.setItem('pro_token', data.token)
        localStorage.setItem('pro_user', JSON.stringify(data.professional))
        
        // Redirect to dashboard
        router.push('/pro/dashboard')
      } else {
        // Provide specific error messages
        const errorMsg = data.error || 'Login failed'
        if (errorMsg.toLowerCase().includes('procode')) {
          setError('Invalid ProCode. Please check your professional code.')
        } else if (errorMsg.toLowerCase().includes('password')) {
          setError('Invalid password. Please check your password.')
        } else if (errorMsg.toLowerCase().includes('suspended') || errorMsg.toLowerCase().includes('inactive')) {
          setError('Account is suspended or inactive. Contact administration.')
        } else {
          setError('Invalid ProCode or password. Please verify your credentials.')
        }
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRequestSubmit = async (e) => {
    e.preventDefault()
    setRequestLoading(true)

    try {
      const response = await fetch('/api/pro/auth/request-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestFormData)
      })

      if (response.ok) {
        setRequestSuccess(true)
        // Reset form
        setRequestFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          expertise: '',
          experience: '',
          message: ''
        })
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Request failed. Please try again.')
      }
    } catch (error) {
      alert('Network error. Please try again.')
      console.error('Request error:', error)
    } finally {
      setRequestLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(4,106,56,0.1)_0%,transparent_25%),radial-gradient(circle_at_75%_75%,rgba(212,175,55,0.1)_0%,transparent_25%)]"></div>
      
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Header - DYNAMIC FROM BUSINESS INFO */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 overflow-hidden" 
               style={{ backgroundColor: '#046A38' }}>
            {businessInfo.logoUrl ? (
              <img 
                src={businessInfo.logoUrl}
                alt={businessInfo.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'block'
                }}
              />
            ) : null}
            <Crown className="h-8 w-8 text-white" style={{ display: businessInfo.logoUrl ? 'none' : 'block' }} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{businessInfo.name}</h1>
          <p className="text-slate-300 text-lg">{businessInfo.slogan}</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <Badge className="bg-yellow-600 text-white">Professional Portal</Badge>
            <Sparkles className="h-4 w-4 text-yellow-400" />
          </div>
        </div>

        {/* Login Card - HIGH CONTRAST DESIGN */}
        <Card className="backdrop-blur-sm bg-white/95 border-emerald-200 shadow-2xl">
          <CardHeader className="pb-4 text-center">
            <CardTitle className="text-2xl font-bold text-slate-900 flex items-center justify-center gap-2">
              <LogIn className="h-6 w-6" style={{ color: '#046A38' }} />
              Professional Login
            </CardTitle>
            <CardDescription className="text-slate-600 text-base">
              Access your professional room rental account
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ProCode Input */}
              <div className="space-y-2">
                <Label htmlFor="proCode" className="text-slate-900 font-medium">
                  Professional Code
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-emerald-600" />
                  <Input
                    id="proCode"
                    type="text"
                    placeholder="BODY-XXXXXX"
                    value={formData.proCode}
                    onChange={(e) => setFormData(prev => ({ ...prev, proCode: e.target.value.toUpperCase() }))}
                    className="pl-10 bg-white border-emerald-300 text-slate-900 placeholder-slate-500 focus:border-emerald-500 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-900 font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-emerald-600" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="pl-10 pr-10 bg-white border-emerald-300 text-slate-900 placeholder-slate-500 focus:border-emerald-500 focus:ring-emerald-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-emerald-600 hover:text-emerald-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Error Message - PROMINENT & CLEAR */}
              {error && (
                <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 text-center">
                  <p className="text-red-800 font-semibold text-lg">{error}</p>
                </div>
              )}

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full text-white font-semibold py-6 text-lg transition-all duration-300 hover:scale-105"
                style={{ 
                  backgroundColor: '#046A38',
                  boxShadow: '0 0 20px rgba(4, 106, 56, 0.3)'
                }}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span className="text-white">Logging in...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <LogIn className="h-5 w-5" />
                    <span className="text-white">Access Portal</span>
                  </div>
                )}
              </Button>
            </form>

            {/* Navigation Links */}
            <div className="mt-6 pt-4 border-t border-emerald-200">
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  onClick={() => router.push('/login')}
                  className="border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRequestForm(true)}
                  className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  New Professional?
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Credentials - READABLE */}
        <Card className="mt-4 bg-emerald-50 border-emerald-200">
          <CardContent className="pt-4">
            <h3 className="text-emerald-800 font-semibold text-center mb-2">Demo Credentials:</h3>
            <div className="text-emerald-700 text-sm text-center space-y-1">
              <p>ProCode: <span className="font-mono bg-emerald-100 px-2 py-1 rounded text-emerald-900">Use any existing professional's ProCode</span></p>
              <p>Password: <span className="font-mono bg-emerald-100 px-2 py-1 rounded text-emerald-900">body2025</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Request Access Dialog */}
      <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
        <DialogContent className="bg-white border-emerald-200 text-slate-900 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <UserPlus className="h-5 w-5" />
              Request Professional Access
            </DialogTitle>
            <DialogDescription className="text-slate-600">
              Fill out this form to request access to the Body Temple professional portal
            </DialogDescription>
          </DialogHeader>
          
          {requestSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Request Submitted!</h3>
              <p className="text-slate-600 mb-4">
                Your application has been sent to our administrators. You'll receive an email confirmation shortly.
              </p>
              <Button 
                onClick={() => {
                  setShowRequestForm(false)
                  setRequestSuccess(false)
                }}
                className="text-white"
                style={{ backgroundColor: '#046A38' }}
              >
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">First Name *</Label>
                  <Input
                    value={requestFormData.firstName}
                    onChange={(e) => setRequestFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="bg-white border-emerald-300 text-slate-900"
                    required
                  />
                </div>
                <div>
                  <Label className="text-slate-700">Last Name *</Label>
                  <Input
                    value={requestFormData.lastName}
                    onChange={(e) => setRequestFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="bg-white border-emerald-300 text-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-700">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                    <Input
                      type="email"
                      value={requestFormData.email}
                      onChange={(e) => setRequestFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10 bg-white border-emerald-300 text-slate-900"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-slate-700">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                    <Input
                      value={requestFormData.phone}
                      onChange={(e) => setRequestFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="pl-10 bg-white border-emerald-300 text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-slate-700">Expertise/Specialization *</Label>
                <Input
                  placeholder="e.g., Swedish Massage, Deep Tissue, Aromatherapy..."
                  value={requestFormData.expertise}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, expertise: e.target.value }))}
                  className="bg-white border-emerald-300 text-slate-900"
                  required
                />
              </div>

              <div>
                <Label className="text-slate-700">Years of Experience *</Label>
                <Input
                  placeholder="e.g., 3 years, 5+ years, 10 years..."
                  value={requestFormData.experience}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, experience: e.target.value }))}
                  className="bg-white border-emerald-300 text-slate-900"
                  required
                />
              </div>

              <div>
                <Label className="text-slate-700">Additional Message</Label>
                <Textarea
                  placeholder="Tell us about your background, certifications, or why you'd like to join Body Temple..."
                  value={requestFormData.message}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, message: e.target.value }))}
                  className="bg-white border-emerald-300 text-slate-900 min-h-20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRequestForm(false)}
                  className="border-slate-300 text-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={requestLoading}
                  className="text-white"
                  style={{ backgroundColor: '#046A38' }}
                >
                  {requestLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span className="text-white">Submitting...</span>
                    </div>
                  ) : (
                    'Submit Request'
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}