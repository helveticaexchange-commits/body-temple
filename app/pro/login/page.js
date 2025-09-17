'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Eye, EyeOff, LogIn, Lock, User, Crown, Sparkles, Mail, Phone, UserPlus } from 'lucide-react'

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
  const [requestFormData, setRequestFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    expertise: '',
    experience: '',
    message: ''
  })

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
        setError(data.error || 'Login failed')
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
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" 
               style={{ backgroundColor: '#046A38' }}>
            <Crown className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Body Temple</h1>
          <p className="text-emerald-300 text-lg">Professional Portal</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <Badge className="bg-yellow-600 text-white">Luxury Spa</Badge>
            <Sparkles className="h-4 w-4 text-yellow-400" />
          </div>
        </div>

        {/* Login Card */}
        <Card className="backdrop-blur-sm bg-white/10 border-white/20 shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl font-bold text-white text-center flex items-center justify-center gap-2">
              <LogIn className="h-6 w-6" style={{ color: '#D4AF37' }} />
              Professional Login
            </CardTitle>
            <CardDescription className="text-emerald-200 text-center">
              Access your professional room rental account
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ProCode Input */}
              <div className="space-y-2">
                <Label htmlFor="proCode" className="text-white font-medium">
                  Professional Code
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-emerald-400" />
                  <Input
                    id="proCode"
                    type="text"
                    placeholder="BODY-XXXXXX"
                    value={formData.proCode}
                    onChange={(e) => setFormData(prev => ({ ...prev, proCode: e.target.value.toUpperCase() }))}
                    className="pl-10 bg-white/10 border-white/30 text-white placeholder-white/60 focus:border-emerald-400 focus:ring-emerald-400"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-emerald-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="pl-10 pr-10 bg-white/10 border-white/30 text-white placeholder-white/60 focus:border-emerald-400 focus:ring-emerald-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-emerald-400 hover:text-emerald-300"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3">
                  <p className="text-red-200 text-sm text-center">{error}</p>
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
                    Logging in...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <LogIn className="h-5 w-5" />
                    Access Portal
                  </div>
                )}
              </Button>
            </form>

            {/* Footer Info */}
            <div className="mt-6 pt-4 border-t border-white/20">
              <p className="text-emerald-200 text-xs text-center">
                For technical support, contact your spa administrator
              </p>
              <div className="flex items-center justify-center gap-4 mt-2">
                <Badge variant="outline" className="text-emerald-300 border-emerald-300">
                  Secure Login
                </Badge>
                <Badge variant="outline" className="text-yellow-300 border-yellow-300">
                  Professional Access
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Credentials Info */}
        <Card className="mt-4 backdrop-blur-sm bg-emerald-900/20 border-emerald-500/30">
          <CardContent className="pt-4">
            <p className="text-emerald-200 text-sm text-center mb-2">
              <span className="font-medium">Demo Credentials:</span>
            </p>
            <div className="text-emerald-300 text-xs text-center space-y-1">
              <p>ProCode: Use any existing professional's ProCode</p>
              <p>Password: <span className="font-mono bg-emerald-800/30 px-2 py-1 rounded">body2025</span></p>
            </div>
          </CardContent>
        </Card>

        {/* Request Access Section */}
        <Card className="mt-4 backdrop-blur-sm bg-yellow-900/20 border-yellow-500/30">
          <CardContent className="pt-4">
            <div className="text-center">
              <h3 className="text-yellow-200 font-medium mb-2">New Professional?</h3>
              <p className="text-yellow-300 text-sm mb-4">
                Request access to join our professional network
              </p>
              <Button
                variant="outline"
                onClick={() => setShowRequestForm(true)}
                className="border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/10 w-full"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Request Professional Access
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Request Access Dialog */}
      <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
        <DialogContent className="bg-slate-900 border-emerald-500/30 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-300">
              <UserPlus className="h-5 w-5" />
              Request Professional Access
            </DialogTitle>
            <DialogDescription className="text-emerald-200">
              Fill out this form to request access to the Body Temple professional portal
            </DialogDescription>
          </DialogHeader>
          
          {requestSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="h-8 w-8 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Request Submitted!</h3>
              <p className="text-emerald-300 mb-4">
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
                  <Label className="text-emerald-200">First Name *</Label>
                  <Input
                    value={requestFormData.firstName}
                    onChange={(e) => setRequestFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white"
                    required
                  />
                </div>
                <div>
                  <Label className="text-emerald-200">Last Name *</Label>
                  <Input
                    value={requestFormData.lastName}
                    onChange={(e) => setRequestFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-emerald-200">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-emerald-400" />
                    <Input
                      type="email"
                      value={requestFormData.email}
                      onChange={(e) => setRequestFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10 bg-white/10 border-emerald-500/30 text-white"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-emerald-200">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-400" />
                    <Input
                      value={requestFormData.phone}
                      onChange={(e) => setRequestFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="pl-10 bg-white/10 border-emerald-500/30 text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-emerald-200">Expertise/Specialization *</Label>
                <Input
                  placeholder="e.g., Swedish Massage, Deep Tissue, Aromatherapy..."
                  value={requestFormData.expertise}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, expertise: e.target.value }))}
                  className="bg-white/10 border-emerald-500/30 text-white"
                  required
                />
              </div>

              <div>
                <Label className="text-emerald-200">Years of Experience *</Label>
                <Input
                  placeholder="e.g., 3 years, 5+ years, 10 years..."
                  value={requestFormData.experience}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, experience: e.target.value }))}
                  className="bg-white/10 border-emerald-500/30 text-white"
                  required
                />
              </div>

              <div>
                <Label className="text-emerald-200">Additional Message</Label>
                <Textarea
                  placeholder="Tell us about your background, certifications, or why you'd like to join Body Temple..."
                  value={requestFormData.message}
                  onChange={(e) => setRequestFormData(prev => ({ ...prev, message: e.target.value }))}
                  className="bg-white/10 border-emerald-500/30 text-white min-h-20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRequestForm(false)}
                  className="border-gray-500 text-gray-300"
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
                      Submitting...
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