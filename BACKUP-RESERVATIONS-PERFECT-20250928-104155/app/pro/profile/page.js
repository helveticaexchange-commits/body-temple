'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTranslation } from '@/hooks/useTranslation'
import { 
  Settings, 
  ArrowLeft, 
  Crown, 
  User, 
  Mail, 
  Phone, 
  Camera, 
  Save, 
  Key, 
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Upload,
  X
} from 'lucide-react'

export default function ProProfile() {
  const router = useRouter()
  const { t, language, theme } = useTranslation()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    email: '',
    phone: '',
    bio: '',
    photoUrl: ''
  })
  
  // Password change form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  // Password reset form state - SIMPLIFIED (no token handling in UI)
  const [resetForm, setResetForm] = useState({
    proCode: ''
  })
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  
  const [messages, setMessages] = useState({
    profile: '',
    password: '',
    reset: ''
  })

  useEffect(() => {
    checkAuth()
  }, [])

  // Apply theme and language from useTranslation hook consistently
  useEffect(() => {
    if (!theme || !language) return
    
    // Apply theme and language globally to this page
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', language)
    
    console.log('🎨 Profile theme applied:', theme)
    console.log('🌍 Profile language applied:', language)
  }, [theme, language])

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
        setProfessional(data.professional)
        
        console.log('Professional data for notifications:', data.professional)
        console.log('Phone number:', data.professional.phone)
        
        // Initialize profile form with current data
        setProfileForm({
          email: data.professional.email || '',
          phone: data.professional.phone || '',
          bio: data.professional.bio || '',
          photoUrl: data.professional.photoUrl || data.professional.photo || ''
        })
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

  const updateProfile = async () => {
    setSaving(true)
    const token = localStorage.getItem('pro_token')
    
    console.log('Updating profile with data:', profileForm)
    
    try {
      const response = await fetch('/api/pro/profile', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileForm)
      })
      
      console.log('Profile update response status:', response.status)
      const responseText = await response.text()
      console.log('Profile update response:', responseText)
      
      if (response.ok) {
        const data = JSON.parse(responseText)
        setMessages(prev => ({ ...prev, profile: 'Profile updated successfully!' }))
        
        // Update professional state with fresh data
        setProfessional(data.profile)
        
        // Update form with confirmed data from database
        setProfileForm({
          email: data.profile.email || '',
          phone: data.profile.phone || '',
          bio: data.profile.bio || '',
          photoUrl: data.profile.photoUrl || ''
        })
        
        console.log('Profile updated successfully:', data.profile)
        setTimeout(() => setMessages(prev => ({ ...prev, profile: '' })), 3000)
      } else {
        setMessages(prev => ({ ...prev, profile: `Failed to update profile: ${responseText}` }))
      }
    } catch (error) {
      console.error('Profile update error:', error)
      setMessages(prev => ({ ...prev, profile: `Error: ${error.message}` }))
    }
    
    setSaving(false)
  }

  const changePassword = async () => {
    setSaving(true)
    const token = localStorage.getItem('pro_token')
    
    try {
      const response = await fetch('/api/pro/profile/change-password', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(passwordForm)
      })
      
      if (response.ok) {
        setMessages(prev => ({ ...prev, password: 'Password changed successfully!' }))
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setTimeout(() => setMessages(prev => ({ ...prev, password: '' })), 3000)
      } else {
        const error = await response.json()
        setMessages(prev => ({ ...prev, password: error.error || 'Failed to change password' }))
      }
    } catch (error) {
      setMessages(prev => ({ ...prev, password: `Error: ${error.message}` }))
    }
    
    setSaving(false)
  }

  const requestPasswordReset = async () => {
    setSaving(true)
    
    try {
      const response = await fetch('/api/pro/profile/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proCode: professional?.proCode })
      })
      
      if (response.ok) {
        const data = await response.json()
        setMessages(prev => ({ 
          ...prev, 
          reset: `Password reset email sent to ${data.email}. Please check your email and click the secure reset link.` 
        }))
        // Do NOT set reset token in UI - security issue
      } else {
        const error = await response.json()
        setMessages(prev => ({ ...prev, reset: error.error || 'Failed to request reset' }))
      }
    } catch (error) {
      setMessages(prev => ({ ...prev, reset: `Error: ${error.message}` }))
    }
    
    setSaving(false)
  }

  const confirmPasswordReset = async () => {
    setSaving(true)
    
    try {
      const response = await fetch('/api/pro/profile/reset-password/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken: resetForm.resetToken,
          newPassword: resetForm.newPassword,
          confirmPassword: resetForm.confirmPassword
        })
      })
      
      if (response.ok) {
        setMessages(prev => ({ ...prev, reset: 'Password reset successfully! You can now login with your new password.' }))
        setResetForm({ proCode: professional?.proCode || '', resetToken: '', newPassword: '', confirmPassword: '' })
        setResetStep(1)
        setTimeout(() => setMessages(prev => ({ ...prev, reset: '' })), 5000)
      } else {
        const error = await response.json()
        setMessages(prev => ({ ...prev, reset: error.error || 'Failed to reset password' }))
      }
    } catch (error) {
      setMessages(prev => ({ ...prev, reset: `Error: ${error.message}` }))
    }
    
    setSaving(false)
  }

  const handlePhotoUpload = (file) => {
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileForm(prev => ({
          ...prev,
          photoUrl: e.target.result
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removePhoto = () => {
    setProfileForm(prev => ({
      ...prev,
      photoUrl: ''
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-emerald-500/20">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className="bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 px-4 py-2 rounded-md transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
                    {t('profileSettings')}
                  </h1>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-300'}`}>
                    {t('professionalPortal')}
                  </p>
                </div>
              </div>
            </div>
            <div className="text-right flex items-center space-x-3">
              {/* Profile Photo */}
              <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                {professional?.photoUrl ? (
                  <img 
                    src={professional.photoUrl} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 text-gray-300" />
                )}
              </div>
              <div className="text-right">
                <p className="text-white font-medium text-base">
                  {professional?.nameFirst} {professional?.nameLast}
                </p>
                <p className="text-gray-300 text-base font-medium">{professional?.proCode}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex justify-center mb-6">
          <div className={`flex items-center space-x-1 rounded-lg p-1 ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-800'
          }`}>
            <Button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'profile' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('profile')}
            </Button>
            <Button
              onClick={() => setActiveTab('password')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'password' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('changePassword')}
            </Button>
            <Button
              onClick={() => setActiveTab('reset')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'reset' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('resetPassword')}
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  <User className="h-6 w-6 mr-2 text-blue-600" />
                  {t('profileInformation')}
                </CardTitle>
                <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {t('updateProfilePhoto')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Read-only fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                      {t('professionalCode')} ({t('readOnly')})
                    </Label>
                    <Input
                      value={professional?.proCode || ''}
                      disabled
                      className={`cursor-not-allowed ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-gray-300 border-gray-600' 
                          : 'bg-gray-100 text-gray-500 border-gray-300'
                      }`}
                    />
                  </div>
                  <div>
                    <Label className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                      {t('fullName')} ({t('readOnly')})
                    </Label>
                    <Input
                      value={`${professional?.nameFirst || ''} ${professional?.nameLast || ''}`}
                      disabled
                      className={`cursor-not-allowed ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-gray-300 border-gray-600' 
                          : 'bg-gray-100 text-gray-500 border-gray-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Photo Upload */}
                <div>
                  <Label className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {language === 'fr' ? 'Photo de Profil' : 'Profile Photo'}
                  </Label>
                  <div className="mt-2 space-y-4">
                    {profileForm.photoUrl ? (
                      <div className="flex items-center space-x-4">
                        <img 
                          src={profileForm.photoUrl} 
                          alt="Profile" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-emerald-200"
                        />
                        <div className="space-y-2">
                          <Button
                            onClick={() => document.getElementById('photoInput').click()}
                            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center"
                          >
                            <Camera className="h-4 w-4 mr-2" />
                            {t('changePhoto')}
                          </Button>
                          <Button
                            onClick={removePhoto}
                            variant="destructive"
                            size="sm"
                            className="flex items-center"
                          >
                            <X className="h-4 w-4 mr-2" />
                            {t('remove')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-4">
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                        }`}>
                          <User className="h-12 w-12 text-gray-400" />
                        </div>
                        <Button
                          onClick={() => document.getElementById('photoInput').click()}
                          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {t('uploadPhoto')}
                        </Button>
                      </div>
                    )}
                    <input
                      id="photoInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Editable fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                      {t('emailAddress')}
                    </Label>
                    <div className="relative">
                      <Mail className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        className={`pl-10 ${
                          theme === 'dark' 
                            ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                            : 'bg-white text-gray-900 border-gray-300'
                        }`}
                        placeholder={language === 'fr' ? 'votre.email@bodytemple.com' : 'your.email@bodytemple.com'}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                      {t('phoneNumber')}
                    </Label>
                    <div className="relative">
                      <Phone className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        id="phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                        className={`pl-10 ${
                          theme === 'dark' 
                            ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                            : 'bg-white text-gray-900 border-gray-300'
                        }`}
                        placeholder="+41 22 123 45 67"
                      />
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <Label htmlFor="bio" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {t('professionalBio')}
                  </Label>
                  <Textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                    className={`mt-1 ${
                      theme === 'dark' 
                        ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                        : 'bg-white text-gray-900 border-gray-300'
                    }`}
                    rows={4}
                    placeholder={language === 'fr' 
                      ? 'Parlez-nous de votre expérience, spécialités et approche du bien-être...'
                      : 'Tell us about your experience, specialties, and approach to wellness...'
                    }
                  />
                  <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {profileForm.bio.length}/500 {language === 'fr' ? 'caractères' : 'characters'}
                  </p>
                </div>

                {/* Save Button */}
                <div className="flex justify-between items-center">
                  <div>
                    {messages.profile && (
                      <div className={`flex items-center space-x-2 ${
                        messages.profile.includes('Error') || messages.profile.includes('Failed') 
                          ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {messages.profile.includes('Error') || messages.profile.includes('Failed') ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        <span className="text-sm">{messages.profile}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={updateProfile}
                    disabled={saving}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center"
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {t('updateProfile')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="space-y-6">
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  <Key className="h-6 w-6 mr-2 text-purple-600" />
                  {t('changePassword')}
                </CardTitle>
                <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {t('updatePassword')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {t('currentPassword')}
                  </Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="currentPassword"
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className={`pl-10 pr-10 ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                          : 'bg-white text-gray-900 border-gray-300'
                      }`}
                      placeholder={language === 'fr' 
                        ? 'Entrez votre mot de passe actuel'
                        : 'Enter your current password'
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                    >
                      {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="newPassword" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {t('newPassword')}
                  </Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                      className={`pl-10 pr-10 ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                          : 'bg-white text-gray-900 border-gray-300'
                      }`}
                      placeholder={language === 'fr' 
                        ? 'Entrez votre nouveau mot de passe'
                        : 'Enter your new password'
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                    >
                      {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {t('confirmPassword')}
                  </Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className={`pl-10 pr-10 ${
                        theme === 'dark' 
                          ? 'bg-gray-700 text-white border-gray-600 placeholder-gray-400' 
                          : 'bg-white text-gray-900 border-gray-300'
                      }`}
                      placeholder={language === 'fr' 
                        ? 'Confirmez votre nouveau mot de passe'
                        : 'Confirm your new password'
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                    >
                      {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {/* Password requirements */}
                <div className={`border rounded-lg p-4 ${
                  theme === 'dark' 
                    ? 'bg-blue-900/20 border-blue-600' 
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <h4 className={`text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-blue-300' : 'text-blue-800'
                  }`}>
                    {t('passwordRequirements')}:
                  </h4>
                  <ul className={`text-sm space-y-1 ${
                    theme === 'dark' ? 'text-blue-200' : 'text-blue-700'
                  }`}>
                    <li>• {t('minimum6Characters')}</li>
                    <li>• {t('mustMatchConfirmation')}</li>
                    <li>• {t('differentFromCurrent')}</li>
                  </ul>
                </div>

                {/* Save Button */}
                <div className="flex justify-between items-center">
                  <div>
                    {messages.password && (
                      <div className={`flex items-center space-x-2 ${
                        messages.password.includes('Error') || messages.password.includes('Failed') || messages.password.includes('incorrect') 
                          ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {messages.password.includes('Error') || messages.password.includes('Failed') || messages.password.includes('incorrect') ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        <span className="text-sm">{messages.password}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={changePassword}
                    disabled={saving || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                    className="bg-purple-600 hover:bg-purple-700 text-white flex items-center"
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Key className="h-4 w-4 mr-2" />
                    )}
                    {t('changePassword')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'reset' && (
          <div className="space-y-6">
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  <RefreshCw className="h-6 w-6 mr-2 text-orange-600" />
                  {t('resetPasswordByEmail')}
                </CardTitle>
                <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {t('requestPasswordReset')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="resetProCode" className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                    {t('professionalCode')} ({t('readOnly')})
                  </Label>
                  <Input
                    id="resetProCode"
                    value={professional?.proCode || ''}
                    disabled
                    className={`cursor-not-allowed font-mono ${
                      theme === 'dark' 
                        ? 'bg-gray-700 text-gray-300 border-gray-600' 
                        : 'bg-gray-100 text-gray-500 border-gray-300'
                    }`}
                  />
                  <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {language === 'fr' 
                      ? 'Votre code professionnel ne peut pas être modifié pour des raisons de sécurité.'
                      : 'Your Professional Code cannot be changed for security reasons.'
                    }
                  </p>
                </div>

                <div className={`border rounded-lg p-4 ${
                  theme === 'dark' 
                    ? 'bg-yellow-900/20 border-yellow-600' 
                    : 'bg-yellow-50 border-yellow-200'
                }`}>
                  <h4 className={`text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'
                  }`}>
                    {t('secureResetProcess')}:
                  </h4>
                  <ol className={`text-sm space-y-1 ${
                    theme === 'dark' ? 'text-yellow-200' : 'text-yellow-700'
                  }`}>
                    <li>1. {language === 'fr' ? 'Cliquez sur "Envoyer Email de Réinitialisation" ci-dessous' : 'Click "Send Reset Email" below'}</li>
                    <li>2. {language === 'fr' ? 'Vérifiez votre adresse email enregistrée' : 'Check your registered email address'}</li>
                    <li>3. {language === 'fr' ? 'Cliquez sur le lien sécurisé dans l\'email' : 'Click the secure reset link in the email'}</li>
                    <li>4. {language === 'fr' ? 'Définissez votre nouveau mot de passe sur la page sécurisée' : 'Set your new password on the secure page'}</li>
                  </ol>
                  <p className={`text-xs mt-2 ${
                    theme === 'dark' ? 'text-yellow-300' : 'text-yellow-600'
                  }`}>
                    {language === 'fr' 
                      ? 'Pour des raisons de sécurité, aucun token de réinitialisation n\'est affiché ici.'
                      : 'For security, no reset tokens or codes are displayed here.'
                    }
                  </p>
                </div>

                {/* Show registered email (masked) */}
                {professional?.email && (
                  <div className={`border rounded-lg p-4 ${
                    theme === 'dark' 
                      ? 'bg-blue-900/20 border-blue-600' 
                      : 'bg-blue-50 border-blue-200'
                  }`}>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-blue-300' : 'text-blue-800'
                    }`}>
                      <strong>{t('registeredEmail')}:</strong> {professional.email.replace(/(.{2}).*(@.*)/, '$1***$2')}
                    </p>
                    <p className={`text-xs mt-1 ${
                      theme === 'dark' ? 'text-blue-200' : 'text-blue-600'
                    }`}>
                      {language === 'fr' 
                        ? 'Le lien de réinitialisation sera envoyé à cette adresse email.'
                        : 'The reset link will be sent to this email address.'
                      }
                    </p>
                  </div>
                )}

                <Button
                  onClick={requestPasswordReset}
                  disabled={saving}
                  className="bg-orange-600 hover:bg-orange-700 text-white w-full flex items-center justify-center"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <Mail className="h-4 w-4 mr-2" />
                  )}
                  {t('sendResetEmail')}
                </Button>

                {/* Messages */}
                {messages.reset && (
                  <div className={`flex items-center space-x-2 p-3 rounded-lg ${
                    messages.reset.includes('Error') || messages.reset.includes('Failed') || messages.reset.includes('Invalid') 
                      ? theme === 'dark'
                        ? 'bg-red-900/20 text-red-300 border border-red-600'
                        : 'bg-red-50 text-red-600 border border-red-200'
                      : theme === 'dark'
                        ? 'bg-green-900/20 text-green-300 border border-green-600'
                        : 'bg-green-50 text-green-600 border border-green-200'
                  }`}>
                    {messages.reset.includes('Error') || messages.reset.includes('Failed') || messages.reset.includes('Invalid') ? (
                      <AlertCircle className="h-4 w-4" />
                    ) : (
                      <CheckCircle className="h-4 w-4" />
                    )}
                    <span className="text-sm">{messages.reset}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}