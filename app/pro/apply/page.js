'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { UserPlus, Mail, Phone, Upload, Check, Crown, ArrowLeft } from 'lucide-react'

export default function ProApply() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    expertise: '',
    experience: '',
    bio: '',
    availability: '',
    gdprConsent: false
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.gdprConsent) {
      alert('Please accept the privacy policy to continue.')
      return
    }
    
    setLoading(true)

    try {
      const response = await fetch('/api/pro/auth/request-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setSuccess(true)
        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          expertise: '',
          experience: '',
          bio: '',
          availability: '',
          gdprConsent: false
        })
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Request failed. Please try again.')
      }
    } catch (error) {
      alert('Network error. Please try again.')
      console.error('Request error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center p-4">
        <div className="relative z-10 w-full max-w-2xl">
          <Card className="backdrop-blur-sm bg-white/10 border-white/20 shadow-2xl">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="h-10 w-10 text-green-400" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Application Submitted!</h2>
              <p className="text-slate-300 mb-6">
                Your professional application has been sent to our administrators. 
                You'll receive an email confirmation shortly, and we'll review your application within 2-3 business days.
              </p>
              <div className="space-y-4">
                <Button 
                  onClick={() => router.push('/pro/login')}
                  className="text-white mr-4"
                  style={{ backgroundColor: '#046A38' }}
                >
                  Go to Login
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10"
                >
                  Return to Homepage
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(4,106,56,0.1)_0%,transparent_25%),radial-gradient(circle_at_75%_75%,rgba(212,175,55,0.1)_0%,transparent_25%)]"></div>
      
      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" 
               style={{ backgroundColor: '#046A38' }}>
            <Crown className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Body Temple</h1>
          <p className="text-emerald-300 text-lg">Professional Application</p>
        </div>

        {/* Application Form */}
        <Card className="backdrop-blur-sm bg-white/10 border-white/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <UserPlus className="h-6 w-6" style={{ color: '#D4AF37' }} />
              Join Our Professional Network
            </CardTitle>
            <CardDescription className="text-emerald-200">
              Apply to become a verified professional at Body Temple and gain access to our premium room rental services.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-emerald-500/30 pb-2">
                  Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">First Name *</Label>
                    <Input
                      value={formData.firstName}
                      onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                      className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">Last Name *</Label>
                    <Input
                      value={formData.lastName}
                      onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                      className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-300">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-emerald-400" />
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-10 bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-slate-300">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-400" />
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="pl-10 bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-emerald-500/30 pb-2">
                  Professional Background
                </h3>
                
                <div>
                  <Label className="text-slate-300">Expertise/Specialization *</Label>
                  <Input
                    placeholder="e.g., Swedish Massage, Deep Tissue, Aromatherapy..."
                    value={formData.expertise}
                    onChange={(e) => setFormData(prev => ({ ...prev, expertise: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                    required
                  />
                </div>

                <div>
                  <Label className="text-slate-300">Years of Experience *</Label>
                  <Input
                    placeholder="e.g., 3 years, 5+ years, 10 years..."
                    value={formData.experience}
                    onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400"
                    required
                  />
                </div>

                <div>
                  <Label className="text-slate-300">Professional Bio</Label>
                  <Textarea
                    placeholder="Tell us about your background, certifications, training..."
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400 min-h-24"
                  />
                </div>

                <div>
                  <Label className="text-slate-300">Availability Notes</Label>
                  <Textarea
                    placeholder="When are you typically available? Any schedule preferences..."
                    value={formData.availability}
                    onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                    className="bg-white/10 border-emerald-500/30 text-white placeholder-slate-400 min-h-20"
                  />
                </div>
              </div>

              {/* File Uploads Placeholder */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-emerald-500/30 pb-2">
                  Documents (Coming Soon)
                </h3>
                <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
                  <p className="text-yellow-300 text-sm">
                    📋 Document upload (photo, CV, diplomas) will be available in the next update.
                    For now, please mention your certifications in the bio section above.
                  </p>
                </div>
              </div>

              {/* GDPR Consent */}
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="gdprConsent"
                  checked={formData.gdprConsent}
                  onChange={(e) => setFormData(prev => ({ ...prev, gdprConsent: e.target.checked }))}
                  className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  required
                />
                <Label htmlFor="gdprConsent" className="text-slate-300 text-sm">
                  I agree to the processing of my personal data according to the{' '}
                  <a href="#" className="text-emerald-400 hover:text-emerald-300 underline">
                    privacy policy
                  </a>{' '}
                  and consent to be contacted regarding my application. *
                </Label>
              </div>

              {/* Submit Button */}
              <div className="flex justify-between items-center pt-6 border-t border-white/20">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="border-gray-500 text-slate-300"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Homepage
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !formData.gdprConsent}
                  className="text-white px-8"
                  style={{ backgroundColor: '#046A38' }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" />
                      Submit Application
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}