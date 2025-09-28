'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  ArrowLeft, 
  Crown, 
  Bell, 
  Mail, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  Save,
  Globe,
  Moon,
  Sun,
  Palette,
  Languages,
  User
} from 'lucide-react'

export default function ProNotifications() {
  const router = useRouter()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [preferences, setPreferences] = useState({
    bookingConfirmation: true,
    bookingCancellation: true,
    reminder24h: true,
    reminderEmail: true,
    reminderSMS: false,
    language: 'fr',
    emailEnabled: true,
    smsEnabled: false,
    timezone: 'Europe/Zurich',
    theme: 'light'
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Initialize PERSONAL theme and language (affects only this professional)
    const initializePersonalTheme = () => {
      try {
        // Load personal preferences based on professional session
        const currentProCode = localStorage.getItem('current_pro_code') || 'default'
        const savedTheme = localStorage.getItem(`pro_theme_${currentProCode}`) || 'light'
        const savedLanguage = localStorage.getItem(`pro_language_${currentProCode}`) || 'fr'
        
        console.log(`🎨 Loading PERSONAL theme for ${currentProCode}:`, savedTheme)
        console.log(`🌐 Loading PERSONAL language for ${currentProCode}:`, savedLanguage)
        
        // Apply theme only to current session (not globally)
        document.documentElement.setAttribute('data-theme', savedTheme)
        document.body.setAttribute('data-theme', savedTheme)
        
        // Set preferences state
        setPreferences(prev => ({
          ...prev,
          theme: savedTheme,
          language: savedLanguage
        }))
        
        return { savedTheme, savedLanguage }
      } catch (error) {
        console.error('Error loading personal theme:', error)
        return { savedTheme: 'light', savedLanguage: 'fr' }
      }
    }
    
    // Initialize personal theme first
    initializePersonalTheme()
    
    // Then check auth
    checkAuth()
  }, [])

  useEffect(() => {
    if (professional) {
      fetchPreferences()
    }
  }, [professional])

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

  const fetchPreferences = async () => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch('/api/pro/notifications/preferences', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setPreferences(prev => ({ ...prev, ...data.preferences }))
      }
    } catch (error) {
      console.error('Failed to fetch preferences:', error)
    }
  }

  const savePreferences = async () => {
    setSaving(true)
    const token = localStorage.getItem('pro_token')
    
    console.log('Saving PERSONAL preferences:', preferences)
    
    try {
      const response = await fetch('/api/pro/notifications/preferences', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferences)
      })
      
      console.log('Save response status:', response.status)
      const responseText = await response.text()
      console.log('Save response:', responseText)
      
      if (response.ok) {
        const data = JSON.parse(responseText)
        setMessage(preferences.language === 'fr' ? 'Préférences personnelles sauvegardées!' : 'Personal preferences saved!')
        setTimeout(() => setMessage(''), 3000)
        
        // Save PERSONAL theme and language to localStorage (affects only this user)
        localStorage.setItem(`pro_theme_${professional?.proCode}`, preferences.theme)
        localStorage.setItem(`pro_language_${professional?.proCode}`, preferences.language)
        
        // Apply theme only to current session (not globally)
        document.documentElement.setAttribute('data-theme', preferences.theme)
        document.body.setAttribute('data-theme', preferences.theme)
        
        console.log('Personal theme applied for this user only:', preferences.theme)
        console.log('Personal language applied for this user only:', preferences.language)
        
        // NO PAGE RELOAD - preferences are personal only
      } else {
        setMessage(preferences.language === 'fr' ? 'Erreur lors de la sauvegarde' : 'Failed to save preferences')
        console.error('Save failed:', responseText)
      }
    } catch (error) {
      console.error('Save error:', error)
      setMessage(`Error: ${error.message}`)
    }
    
    setSaving(false)
  }

  const updatePreference = (key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))
    
    // If theme is being changed, apply immediately and save
    if (key === 'theme') {
      console.log('🎨 Applying theme immediately:', value)
      localStorage.setItem('pro_theme', value)
      document.documentElement.setAttribute('data-theme', value)
      document.body.setAttribute('data-theme', value)
      
      // Save to API immediately
      savePreferenceToAPI({ ...preferences, theme: value })
    }
    
    // If language is being changed, apply immediately and save
    if (key === 'language') {
      console.log('🌍 Applying language immediately:', value)
      localStorage.setItem('pro_language', value)
      document.documentElement.setAttribute('lang', value)
      
      // Save to API immediately
      savePreferenceToAPI({ ...preferences, language: value })
    }
  }

  const savePreferenceToAPI = async (preferencesToSave) => {
    const token = localStorage.getItem('pro_token')
    if (!token) return
    
    try {
      await fetch('/api/pro/notifications/preferences', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferencesToSave)
      })
      console.log('✅ Preferences auto-saved to API')
    } catch (error) {
      console.error('❌ Auto-save failed:', error)
    }
  }

  const toggleTheme = () => {
    const newTheme = preferences.theme === 'light' ? 'dark' : 'light'
    updatePreference('theme', newTheme)
    
    // Apply immediately
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('pro_theme', newTheme)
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
    <div className={`min-h-screen transition-colors ${preferences.theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900'}`}>
      {/* Header */}
      <header className={`backdrop-blur-sm border-b transition-colors ${preferences.theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-black/30 border-emerald-500/20'}`}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className={`border px-4 py-2 rounded-md transition-colors ${
                  preferences.theme === 'dark' 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                    : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
                }`}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className={`text-xl font-bold ${preferences.theme === 'dark' ? 'text-white' : 'text-white'}`}>
                    {preferences.language === 'fr' ? 'Notifications & Préférences' : 'Notifications & Preferences'}
                  </h1>
                  <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-300'}`}>
                    {preferences.language === 'fr' ? 'Portail Professionnel' : 'Professional Portal'}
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
                <p className={`font-medium text-base ${preferences.theme === 'dark' ? 'text-white' : 'text-white'}`}>
                  {professional?.nameFirst} {professional?.nameLast}
                </p>
                <p className={`text-base font-medium ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-300'}`}>
                  {professional?.proCode}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Email Notifications */}
          <Card className={`shadow-lg border transition-colors ${
            preferences.theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-gray-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                <Bell className="h-6 w-6 mr-2 text-blue-600" />
                {preferences.language === 'fr' ? 'Notifications Email' : 'Email Notifications'}
              </CardTitle>
              <CardDescription className={preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {preferences.language === 'fr' 
                  ? 'Configurez vos préférences de notifications par email'
                  : 'Configure your email notification preferences'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                        {preferences.language === 'fr' ? 'Confirmation de réservation' : 'Booking Confirmation'}
                      </p>
                      <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {preferences.language === 'fr' 
                          ? 'Recevoir un email lors de la confirmation'
                          : 'Receive email when booking is confirmed'
                        }
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.bookingConfirmation}
                    onChange={(e) => updatePreference('bookingConfirmation', e.target.checked)}
                    className="w-5 h-5 text-blue-600"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-red-600" />
                    <div>
                      <p className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                        {preferences.language === 'fr' ? 'Annulation de réservation' : 'Booking Cancellation'}
                      </p>
                      <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {preferences.language === 'fr' 
                          ? 'Recevoir un email lors de l\'annulation'
                          : 'Receive email when booking is cancelled'
                        }
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.bookingCancellation}
                    onChange={(e) => updatePreference('bookingCancellation', e.target.checked)}
                    className="w-5 h-5 text-blue-600"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                        {preferences.language === 'fr' ? 'Rappel 24h avant' : '24h Reminder'}
                      </p>
                      <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {preferences.language === 'fr' 
                          ? 'Recevoir un rappel 24h avant la session'
                          : 'Receive reminder 24h before session'
                        }
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.reminder24h}
                    onChange={(e) => updatePreference('reminder24h', e.target.checked)}
                    className="w-5 h-5 text-blue-600"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language & Theme - PERSONAL ONLY */}
          <Card className={`shadow-lg border transition-colors ${
            preferences.theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-gray-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                <Palette className="h-6 w-6 mr-2 text-purple-600" />
                {preferences.language === 'fr' ? 'Préférences Personnelles' : 'Personal Preferences'}
              </CardTitle>
              <CardDescription className={preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {preferences.language === 'fr' 
                  ? 'Personnalisez votre expérience (affecte seulement votre compte)'
                  : 'Customize your experience (affects only your account)'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Language Selection */}
              <div>
                <Label className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                  <Languages className="h-4 w-4 inline mr-2" />
                  {preferences.language === 'fr' ? 'Langue d\'interface' : 'Interface Language'}
                </Label>
                <Select 
                  value={preferences.language} 
                  onValueChange={(value) => updatePreference('language', value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fr">🇫🇷 Français</SelectItem>
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                  </SelectContent>
                </Select>
                <p className={`text-xs mt-1 ${preferences.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {preferences.language === 'fr' 
                    ? 'Affecte seulement votre compte personnel'
                    : 'Affects only your personal account'
                  }
                </p>
              </div>

              {/* Theme Toggle */}
              <div>
                <Label className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                  <Palette className="h-4 w-4 inline mr-2" />
                  {preferences.language === 'fr' ? 'Thème personnel' : 'Personal Theme'}
                </Label>
                <div className="mt-2 flex items-center space-x-4">
                  <Button
                    onClick={() => updatePreference('theme', 'light')}
                    className={`flex items-center px-4 py-2 rounded-md transition-colors ${
                      preferences.theme === 'light'
                        ? 'bg-yellow-500 text-white shadow-md'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    <Sun className="h-4 w-4 mr-2" />
                    {preferences.language === 'fr' ? 'Clair' : 'Light'}
                  </Button>
                  <Button
                    onClick={() => updatePreference('theme', 'dark')}
                    className={`flex items-center px-4 py-2 rounded-md transition-colors ${
                      preferences.theme === 'dark'
                        ? 'bg-gray-700 text-white shadow-md'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    <Moon className="h-4 w-4 mr-2" />
                    {preferences.language === 'fr' ? 'Sombre' : 'Dark'}
                  </Button>
                </div>
                <p className={`text-xs mt-1 ${preferences.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {preferences.language === 'fr' 
                    ? 'Votre thème personnel - n\'affecte pas les autres utilisateurs'
                    : 'Your personal theme - does not affect other users'
                  }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Communication Channels */}
          <Card className={`shadow-lg border transition-colors ${
            preferences.theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-gray-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                <MessageSquare className="h-6 w-6 mr-2 text-green-600" />
                {preferences.language === 'fr' ? 'Canaux de communication' : 'Communication Channels'}
              </CardTitle>
              <CardDescription className={preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {preferences.language === 'fr' 
                  ? 'Choisissez comment recevoir les notifications'
                  : 'Choose how to receive notifications'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                      {preferences.language === 'fr' ? 'Notifications par email' : 'Email Notifications'}
                    </p>
                    <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      {professional?.email ? professional.email.replace(/(.{2}).*(@.*)/, '$1***$2') : 'No email'}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.emailEnabled}
                  onChange={(e) => updatePreference('emailEnabled', e.target.checked)}
                  className="w-5 h-5 text-blue-600"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <div>
                    <p className={`font-medium ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                      {preferences.language === 'fr' ? 'Notifications SMS' : 'SMS Notifications'}
                    </p>
                    <p className={`text-sm ${preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      {professional?.phone || (preferences.language === 'fr' ? 'Veuillez ajouter un numéro de téléphone' : 'Please add a phone number')}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.smsEnabled}
                  onChange={(e) => updatePreference('smsEnabled', e.target.checked)}
                  disabled={!professional?.phone}
                  className="w-5 h-5 text-blue-600 disabled:opacity-50"
                />
              </div>
            </CardContent>
          </Card>

          {/* Email Preview - READ-ONLY */}
          <Card className={`shadow-lg border transition-colors ${
            preferences.theme === 'dark' 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white/95 border-gray-200'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${preferences.theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                <Mail className="h-6 w-6 mr-2 text-green-600" />
                {preferences.language === 'fr' ? 'Aperçu Email (Lecture Seule)' : 'Email Preview (Read-Only)'}
              </CardTitle>
              <CardDescription className={preferences.theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                {preferences.language === 'fr' 
                  ? 'Exemple de notification que vous recevrez (non modifiable)'
                  : 'Sample notification you will receive (not editable)'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`border rounded-lg p-4 font-mono text-sm ${
                preferences.theme === 'dark' 
                  ? 'bg-gray-900 border-gray-600 text-gray-300' 
                  : 'bg-gray-50 border-gray-200 text-gray-700'
              }`}>
                <div className="mb-4">
                  <strong>
                    {preferences.language === 'fr' 
                      ? 'Sujet: Confirmation de réservation - Wellness Studio'
                      : 'Subject: Booking Confirmation - Wellness Studio'
                    }
                  </strong>
                </div>
                <div className="whitespace-pre-line">
                  {preferences.language === 'fr' ? `Bonjour ${professional?.nameFirst || 'Professionnel'},

Votre réservation a été confirmée avec succès !

📅 Détails de la réservation :
• Salle : Wellness Studio
• Date : ${new Date().toLocaleDateString('fr-FR')}
• Heure : 14:00
• Durée : 2h
• Code de réservation : BT-123456

Nous vous rappelons que cette réservation utilise 2h de vos crédits.

Cordialement,
L'équipe Body Temple

---
REMARQUE: Ce template d'email est configuré par l'Admin.
Les professionnels ne peuvent que voir l'aperçu.` : `Hello ${professional?.nameFirst || 'Professional'},

Your booking has been successfully confirmed!

📅 Booking Details:
• Room: Wellness Studio
• Date: ${new Date().toLocaleDateString('en-US')}
• Time: 14:00
• Duration: 2h
• Booking Code: BT-123456

Please note that this booking uses 2h of your credits.

Best regards,
The Body Temple Team

---
NOTE: This email template is configured by Admin.
Professionals can only view the preview.`}
                </div>
              </div>
              <p className={`text-xs mt-2 ${preferences.theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {preferences.language === 'fr' 
                  ? '📧 Templates configurés par l\'Admin - Aperçu uniquement'
                  : '📧 Templates configured by Admin - Preview only'
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={savePreferences}
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg flex items-center"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
            ) : (
              <Save className="h-5 w-5 mr-3" />
            )}
            {preferences.language === 'fr' ? 'Sauvegarder les Préférences' : 'Save Preferences'}
          </Button>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mt-4 flex justify-center">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              message.includes('Error') || message.includes('Failed')
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-green-50 text-green-600 border border-green-200'
            }`}>
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">{message}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
