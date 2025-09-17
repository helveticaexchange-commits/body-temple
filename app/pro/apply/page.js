'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import AdminImageUpload from '@/components/AdminImageUpload'
import { UserPlus, Mail, Phone, Upload, Check, Crown, ArrowLeft, Clock, Star } from 'lucide-react'

export default function ProApply() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [services, setServices] = useState([])
  const [formData, setFormData] = useState({
    nameFirst: '',
    nameLast: '',
    email: '',
    phone: '',
    bio: '',
    photoUrl: '',
    expertiseServiceIds: [],
    hourlyRateCHF: 40,
    weeklySchedule: {
      monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      wednesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      friday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
      sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
    },
    experience: '',
    certifications: '',
    gdprConsent: false
  })

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setServices(data)
      }
    } catch (error) {
      console.error('Error loading services:', error)
    }
  }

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
        body: JSON.stringify({
          firstName: formData.nameFirst,
          lastName: formData.nameLast,
          email: formData.email,
          phone: formData.phone,
          expertise: formData.expertiseServiceIds.join(', '),
          experience: formData.experience,
          bio: formData.bio,
          photo: formData.photoUrl,
          hourlyRate: formData.hourlyRateCHF,
          schedule: formData.weeklySchedule,
          certifications: formData.certifications
        })
      })

      if (response.ok) {
        setSuccess(true)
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

  const toggleExpertise = (serviceId) => {
    setFormData(prev => ({
      ...prev,
      expertiseServiceIds: prev.expertiseServiceIds.includes(serviceId)
        ? prev.expertiseServiceIds.filter(id => id !== serviceId)
        : [...prev.expertiseServiceIds, serviceId]
    }))
  }

  const resetForm = () => {
    setFormData({
      nameFirst: '',
      nameLast: '',
      email: '',
      phone: '',
      bio: '',
      photoUrl: '',
      expertiseServiceIds: [],
      hourlyRateCHF: 40,
      weeklySchedule: {
        monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        wednesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        friday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
        sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
      },
      experience: '',
      certifications: '',
      gdprConsent: false
    })
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <Card className="shadow-xl border-emerald-200">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Application Submitted!</h2>
              <p className="text-slate-700 mb-6">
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
                  className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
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
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 mt-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" 
               style={{ backgroundColor: '#046A38' }}>
            <Crown className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Body Temple</h1>
          <p className="text-slate-600 text-lg">Professional Application</p>
          <Badge className="bg-emerald-100 text-emerald-800 px-4 py-1 mt-2">
            Join Our Professional Network
          </Badge>
        </div>

        {/* Application Form - UNIFIED WITH ADMIN FORM */}
        <Card className="shadow-xl border-emerald-200">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <UserPlus className="h-6 w-6" style={{ color: '#046A38' }} />
              Professional Application
            </CardTitle>
            <CardDescription className="text-slate-600">
              Apply to become a verified professional at Body Temple and gain access to our premium room rental services.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 border-b border-emerald-200 pb-2">
                  Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-700 font-medium">First Name *</Label>
                    <Input
                      value={formData.nameFirst}
                      onChange={(e) => setFormData(prev => ({ ...prev, nameFirst: e.target.value }))}
                      className="bg-white border-gray-300 text-slate-900"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-slate-700 font-medium">Last Name *</Label>
                    <Input
                      value={formData.nameLast}
                      onChange={(e) => setFormData(prev => ({ ...prev, nameLast: e.target.value }))}
                      className="bg-white border-gray-300 text-slate-900"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-700 font-medium">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-10 bg-white border-gray-300 text-slate-900"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-slate-700 font-medium">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="pl-10 bg-white border-gray-300 text-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {/* Photo Upload */}
                <div>
                  <Label className="text-slate-700 font-medium">Professional Photo</Label>
                  <AdminImageUpload 
                    onUpload={(url) => setFormData(prev => ({ ...prev, photoUrl: url }))}
                    currentImage={formData.photoUrl}
                    placeholder="Upload your professional headshot"
                  />
                  {formData.photoUrl && (
                    <p className="text-emerald-700 text-sm mt-2">✅ Photo uploaded successfully</p>
                  )}
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 border-b border-emerald-200 pb-2">
                  Professional Background
                </h3>
                
                <div>
                  <Label className="text-slate-700 font-medium">Years of Experience *</Label>
                  <Input
                    placeholder="e.g., 3 years, 5+ years, 10 years..."
                    value={formData.experience}
                    onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                    className="bg-white border-gray-300 text-slate-900"
                    required
                  />
                </div>

                <div>
                  <Label className="text-slate-700 font-medium">Professional Bio</Label>
                  <Textarea
                    placeholder="Tell us about your background, training, and approach to wellness..."
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    className="bg-white border-gray-300 text-slate-900 min-h-24"
                  />
                </div>

                <div>
                  <Label className="text-slate-700 font-medium">Certifications & Training</Label>
                  <Textarea
                    placeholder="List your certifications, training programs, licenses..."
                    value={formData.certifications}
                    onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
                    className="bg-white border-gray-300 text-slate-900 min-h-20"
                  />
                </div>

                <div>
                  <Label className="text-slate-700 font-medium">Hourly Rate (CHF)</Label>
                  <Input
                    type="number"
                    min="30"
                    max="200"
                    value={formData.hourlyRateCHF}
                    onChange={(e) => setFormData(prev => ({ ...prev, hourlyRateCHF: parseFloat(e.target.value) || 40 }))}
                    className="bg-white border-gray-300 text-slate-900"
                  />
                  <p className="text-slate-600 text-xs mt-1">Suggested range: CHF 40-120 per hour</p>
                </div>
              </div>

              {/* Expertise Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 border-b border-emerald-200 pb-2">
                  Areas of Expertise
                </h3>
                <p className="text-slate-600 text-sm">Select the services you are qualified to provide:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {services.map((service) => (
                    <div key={service.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`expertise-${service.id}`}
                        checked={formData.expertiseServiceIds.includes(service.id)}
                        onCheckedChange={() => toggleExpertise(service.id)}
                      />
                      <Label 
                        htmlFor={`expertise-${service.id}`} 
                        className="text-slate-700 text-sm cursor-pointer"
                      >
                        {service.name}
                      </Label>
                    </div>
                  ))}
                </div>
                
                {formData.expertiseServiceIds.length > 0 && (
                  <p className="text-emerald-700 text-sm">
                    ✅ {formData.expertiseServiceIds.length} expertise area(s) selected
                  </p>
                )}
              </div>

              {/* Availability Schedule */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 border-b border-emerald-200 pb-2">
                  Availability Schedule
                </h3>
                <p className="text-slate-600 text-sm">When are you typically available to work?</p>
                
                <div className="grid grid-cols-1 gap-3">
                  {Object.entries(formData.weeklySchedule).map(([day, schedule]) => (
                    <div key={day} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                      <div className="w-24">
                        <Label className="text-slate-700 font-medium capitalize">{day}</Label>
                      </div>
                      <Checkbox
                        checked={schedule.isOpen}
                        onCheckedChange={(checked) => 
                          setFormData(prev => ({
                            ...prev,
                            weeklySchedule: {
                              ...prev.weeklySchedule,
                              [day]: { ...prev.weeklySchedule[day], isOpen: checked }
                            }
                          }))
                        }
                      />
                      {schedule.isOpen && (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="time"
                            value={schedule.openTime}
                            onChange={(e) => 
                              setFormData(prev => ({
                                ...prev,
                                weeklySchedule: {
                                  ...prev.weeklySchedule,
                                  [day]: { ...prev.weeklySchedule[day], openTime: e.target.value }
                                }
                              }))
                            }
                            className="w-24 bg-white border-gray-300 text-slate-900"
                          />
                          <span className="text-slate-600">to</span>
                          <Input
                            type="time"
                            value={schedule.closeTime}
                            onChange={(e) => 
                              setFormData(prev => ({
                                ...prev,
                                weeklySchedule: {
                                  ...prev.weeklySchedule,
                                  [day]: { ...prev.weeklySchedule[day], closeTime: e.target.value }
                                }
                              }))
                            }
                            className="w-24 bg-white border-gray-300 text-slate-900"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* GDPR Consent */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="gdprConsent"
                    checked={formData.gdprConsent}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, gdprConsent: checked }))}
                    className="mt-1"
                    required
                  />
                  <Label htmlFor="gdprConsent" className="text-slate-700 text-sm">
                    I agree to the processing of my personal data according to the{' '}
                    <a href="#" className="text-emerald-700 hover:text-emerald-600 underline font-medium">
                      privacy policy
                    </a>{' '}
                    and consent to be contacted regarding my application. *
                  </Label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="border-gray-300 text-slate-700 hover:bg-gray-50"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Homepage
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !formData.gdprConsent}
                  className="text-white px-8 py-3"
                  style={{ backgroundColor: '#046A38' }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span className="text-white">Submitting...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" />
                      <span className="text-white">Submit Application</span>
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