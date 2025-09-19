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
  
  // Password reset form state
  const [resetForm, setResetForm] = useState({
    proCode: '',
    resetToken: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  
  const [resetStep, setResetStep] = useState(1) // 1: request, 2: confirm
  const [messages, setMessages] = useState({
    profile: '',
    password: '',
    reset: ''
  })

  useEffect(() => {
    checkAuth()
  }, [])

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
        
        // Initialize profile form with current data
        setProfileForm({
          email: data.professional.email || '',
          phone: data.professional.phone || '',
          bio: data.professional.bio || '',
          photoUrl: data.professional.photoUrl || data.professional.photo || ''
        })
        
        setResetForm(prev => ({
          ...prev,
          proCode: data.professional.proCode
        }))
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
    
    try {
      const response = await fetch('/api/pro/profile', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileForm)
      })
      
      if (response.ok) {
        const data = await response.json()
        setMessages(prev => ({ ...prev, profile: 'Profile updated successfully!' }))
        setProfessional(data.profile)
        setTimeout(() => setMessages(prev => ({ ...prev, profile: '' })), 3000)
      } else {
        const error = await response.text()
        setMessages(prev => ({ ...prev, profile: `Failed to update profile: ${error}` }))
      }
    } catch (error) {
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
        body: JSON.stringify({ proCode: resetForm.proCode })
      })
      
      if (response.ok) {
        const data = await response.json()
        setMessages(prev => ({ ...prev, reset: data.message }))
        setResetStep(2)
        // In development, show the reset token
        if (data.resetToken) {
          setResetForm(prev => ({ ...prev, resetToken: data.resetToken }))
        }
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
                  <h1 className="text-xl font-bold text-white">Profile Settings</h1>
                  <p className="text-gray-300 text-sm">Professional Portal</p>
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
          <div className="flex items-center space-x-1 bg-gray-800 rounded-lg p-1">
            <Button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'profile' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Profile
            </Button>
            <Button
              onClick={() => setActiveTab('password')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'password' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Change Password
            </Button>
            <Button
              onClick={() => setActiveTab('reset')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'reset' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              Reset Password
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <Card className="bg-white/95 shadow-lg border border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center">
                  <User className="h-6 w-6 mr-2 text-blue-600" />
                  Profile Information
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Update your profile photo, bio, and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Read-only fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-700 font-medium">Professional Code (Read-only)</Label>
                    <Input
                      value={professional?.proCode || ''}
                      disabled
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700 font-medium">Full Name (Read-only)</Label>
                    <Input
                      value={`${professional?.nameFirst || ''} ${professional?.nameLast || ''}`}
                      disabled
                      className="bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Photo Upload */}
                <div>
                  <Label className="text-gray-700 font-medium">Profile Photo</Label>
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
                            Change Photo
                          </Button>
                          <Button
                            onClick={removePhoto}
                            variant="destructive"
                            size="sm"
                            className="flex items-center"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-4">
                        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="h-12 w-12 text-gray-400" />
                        </div>
                        <Button
                          onClick={() => document.getElementById('photoInput').click()}
                          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Photo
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
                    <Label htmlFor="email" className="text-gray-700 font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-10"
                        placeholder="your.email@bodytemple.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number</Label>
                    <div className="relative">
                      <Phone className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                      <Input
                        id="phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="pl-10"
                        placeholder="+41 22 123 45 67"
                      />
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <Label htmlFor="bio" className="text-gray-700 font-medium">Professional Bio</Label>
                  <Textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                    className="mt-1"
                    rows={4}
                    placeholder="Tell us about your experience, specialties, and approach to wellness..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {profileForm.bio.length}/500 characters
                  </p>
                </div>

                {/* Save Button */}
                <div className="flex justify-between items-center">
                  <div>
                    {messages.profile && (
                      <div className={`flex items-center space-x-2 ${messages.profile.includes('Error') || messages.profile.includes('Failed') ? 'text-red-600' : 'text-green-600'}`}>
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
                    Update Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="space-y-6">
            <Card className="bg-white/95 shadow-lg border border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center">
                  <Key className="h-6 w-6 mr-2 text-purple-600" />
                  Change Password
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Update your password for enhanced security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword" className="text-gray-700 font-medium">Current Password</Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="currentPassword"
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="pl-10 pr-10"
                      placeholder="Enter your current password"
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
                  <Label htmlFor="newPassword" className="text-gray-700 font-medium">New Password</Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                      className="pl-10 pr-10"
                      placeholder="Enter your new password"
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
                  <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">Confirm New Password</Label>
                  <div className="relative">
                    <Key className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="pl-10 pr-10"
                      placeholder="Confirm your new password"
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
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">Password Requirements:</h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Minimum 6 characters</li>
                    <li>• Must match confirmation</li>
                    <li>• Different from current password</li>
                  </ul>
                </div>

                {/* Save Button */}
                <div className="flex justify-between items-center">
                  <div>
                    {messages.password && (
                      <div className={`flex items-center space-x-2 ${messages.password.includes('Error') || messages.password.includes('Failed') || messages.password.includes('incorrect') ? 'text-red-600' : 'text-green-600'}`}>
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
                    Change Password
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'reset' && (
          <div className="space-y-6">
            <Card className="bg-white/95 shadow-lg border border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center">
                  <RefreshCw className="h-6 w-6 mr-2 text-orange-600" />
                  Reset Password by Email
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {resetStep === 1 ? 'Request a password reset token' : 'Enter your reset token and new password'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {resetStep === 1 ? (
                  <>
                    <div>
                      <Label htmlFor="resetProCode" className="text-gray-700 font-medium">Professional Code</Label>
                      <Input
                        id="resetProCode"
                        value={resetForm.proCode}
                        onChange={(e) => setResetForm(prev => ({ ...prev, proCode: e.target.value }))}
                        placeholder="BODY-XXXXXX"
                        className="font-mono"
                      />
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-yellow-800 mb-2">Reset Process:</h4>
                      <ol className="text-sm text-yellow-700 space-y-1">
                        <li>1. Enter your Professional Code</li>
                        <li>2. Click "Request Reset"</li>
                        <li>3. Check your email for reset token</li>
                        <li>4. Return here to set new password</li>
                      </ol>
                    </div>

                    <Button
                      onClick={requestPasswordReset}
                      disabled={saving || !resetForm.proCode}
                      className="bg-orange-600 hover:bg-orange-700 text-white w-full flex items-center justify-center"
                    >
                      {saving ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <Mail className="h-4 w-4 mr-2" />
                      )}
                      Request Password Reset
                    </Button>
                  </>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="resetToken" className="text-gray-700 font-medium">Reset Token</Label>
                      <Input
                        id="resetToken"
                        value={resetForm.resetToken}
                        onChange={(e) => setResetForm(prev => ({ ...prev, resetToken: e.target.value }))}
                        placeholder="Enter reset token from email"
                        className="font-mono"
                      />
                    </div>

                    <div>
                      <Label htmlFor="resetNewPassword" className="text-gray-700 font-medium">New Password</Label>
                      <Input
                        id="resetNewPassword"
                        type="password"
                        value={resetForm.newPassword}
                        onChange={(e) => setResetForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter your new password"
                      />
                    </div>

                    <div>
                      <Label htmlFor="resetConfirmPassword" className="text-gray-700 font-medium">Confirm New Password</Label>
                      <Input
                        id="resetConfirmPassword"
                        type="password"
                        value={resetForm.confirmPassword}
                        onChange={(e) => setResetForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm your new password"
                      />
                    </div>

                    <div className="flex space-x-3">
                      <Button
                        onClick={() => setResetStep(1)}
                        variant="outline"
                        className="flex-1"
                      >
                        Back to Request
                      </Button>
                      <Button
                        onClick={confirmPasswordReset}
                        disabled={saving || !resetForm.resetToken || !resetForm.newPassword || !resetForm.confirmPassword}
                        className="bg-orange-600 hover:bg-orange-700 text-white flex-1 flex items-center justify-center"
                      >
                        {saving ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        ) : (
                          <CheckCircle className="h-4 w-4 mr-2" />
                        )}
                        Reset Password
                      </Button>
                    </div>
                  </>
                )}

                {/* Messages */}
                {messages.reset && (
                  <div className={`flex items-center space-x-2 p-3 rounded-lg ${
                    messages.reset.includes('Error') || messages.reset.includes('Failed') || messages.reset.includes('Invalid') 
                      ? 'bg-red-50 text-red-600 border border-red-200' 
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