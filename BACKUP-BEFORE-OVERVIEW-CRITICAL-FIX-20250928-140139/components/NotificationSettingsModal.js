'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Settings, 
  Bell, 
  Mail, 
  MessageSquare, 
  Smartphone,
  Clock,
  Volume2,
  VolumeX,
  Save,
  TestTube,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

export default function NotificationSettingsModal({ isOpen, onClose, onSave }) {
  const [loading, setLoading] = useState(false)
  const [testLoading, setTestLoading] = useState(false)
  const [settings, setSettings] = useState({
    // Email Notifications
    emailNotifications: {
      enabled: true,
      newBookings: true,
      pendingBookings: true,
      cancellations: true,
      modifications: true,
      urgentAlerts: true,
      dailySummary: false
    },
    
    // Push Notifications (Browser)
    pushNotifications: {
      enabled: true,
      newBookings: true,
      pendingBookings: true,
      urgentOnly: false
    },
    
    // SMS Notifications (Future)
    smsNotifications: {
      enabled: false,
      phoneNumber: '',
      urgentOnly: true,
      businessHours: true
    },
    
    // Sound & Visual
    soundSettings: {
      enabled: true,
      volume: 70,
      urgentSound: true,
      standardSound: false
    },
    
    // Timing Settings
    timingSettings: {
      urgentThreshold: 24, // hours before booking
      overdueThreshold: 4, // hours since creation
      reminderInterval: 30, // minutes
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00'
    },
    
    // Display Settings
    displaySettings: {
      showBadge: true,
      showPopup: true,
      autoMarkRead: false,
      maxNotifications: 50
    }
  })

  useEffect(() => {
    if (isOpen) {
      loadSettings()
    }
  }, [isOpen])

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/admin/notifications/preferences')
      if (response.ok) {
        const data = await response.json()
        if (data && Object.keys(data).length > 0) {
          setSettings(prev => ({ ...prev, ...data }))
        }
      }
    } catch (error) {
      console.error('Error loading notification settings:', error)
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/notifications/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })

      if (response.ok) {
        alert('✅ Paramètres de notifications sauvegardés avec succès !')
        onSave && onSave(settings)
        onClose()
      } else {
        const error = await response.json()
        alert('❌ Erreur lors de la sauvegarde : ' + (error.message || 'Erreur inconnue'))
      }
    } catch (error) {
      alert('❌ Erreur : ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const testNotification = async () => {
    setTestLoading(true)
    try {
      const response = await fetch('/api/admin/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'test',
          settings: settings
        })
      })

      if (response.ok) {
        alert('🔔 Notification de test envoyée ! Vérifiez vos canaux configurés.')
      } else {
        alert('❌ Échec du test de notification')
      }
    } catch (error) {
      alert('❌ Erreur de test : ' + error.message)
    } finally {
      setTestLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Paramètres des Notifications
          </DialogTitle>
          <DialogDescription>
            Configurez comment et quand vous souhaitez recevoir les alertes du système
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Email Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Mail className="h-5 w-5 text-blue-600" />
                Notifications Email
              </CardTitle>
              <CardDescription>
                Alertes envoyées par email selon votre configuration SMTP
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Activer les notifications email</Label>
                  <p className="text-sm text-gray-600">Maître commutateur pour tous les emails</p>
                </div>
                <Checkbox
                  checked={settings.emailNotifications.enabled}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    emailNotifications: { ...prev.emailNotifications, enabled: checked }
                  }))}
                />
              </div>

              {settings.emailNotifications.enabled && (
                <div className="ml-6 space-y-3 border-l-2 border-blue-200 pl-4">
                  <div className="flex items-center justify-between">
                    <Label>Nouvelles réservations</Label>
                    <Checkbox
                      checked={settings.emailNotifications.newBookings}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, newBookings: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Réservations en attente</Label>
                    <Checkbox
                      checked={settings.emailNotifications.pendingBookings}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, pendingBookings: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Annulations</Label>
                    <Checkbox
                      checked={settings.emailNotifications.cancellations}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, cancellations: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Modifications</Label>
                    <Checkbox
                      checked={settings.emailNotifications.modifications}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, modifications: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Alertes urgentes</Label>
                    <Checkbox
                      checked={settings.emailNotifications.urgentAlerts}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, urgentAlerts: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Résumé quotidien</Label>
                    <Checkbox
                      checked={settings.emailNotifications.dailySummary}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        emailNotifications: { ...prev.emailNotifications, dailySummary: checked }
                      }))}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Push Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Bell className="h-5 w-5 text-green-600" />
                Notifications Push (Navigateur)
              </CardTitle>
              <CardDescription>
                Alertes instantanées dans le navigateur
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Activer les notifications push</Label>
                  <p className="text-sm text-gray-600">Alertes dans le navigateur même fermé</p>
                </div>
                <Checkbox
                  checked={settings.pushNotifications.enabled}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    pushNotifications: { ...prev.pushNotifications, enabled: checked }
                  }))}
                />
              </div>

              {settings.pushNotifications.enabled && (
                <div className="ml-6 space-y-3 border-l-2 border-green-200 pl-4">
                  <div className="flex items-center justify-between">
                    <Label>Nouvelles réservations</Label>
                    <Checkbox
                      checked={settings.pushNotifications.newBookings}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        pushNotifications: { ...prev.pushNotifications, newBookings: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Réservations en attente</Label>
                    <Checkbox
                      checked={settings.pushNotifications.pendingBookings}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        pushNotifications: { ...prev.pushNotifications, pendingBookings: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Urgentes uniquement</Label>
                    <Checkbox
                      checked={settings.pushNotifications.urgentOnly}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        pushNotifications: { ...prev.pushNotifications, urgentOnly: checked }
                      }))}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* SMS Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Smartphone className="h-5 w-5 text-purple-600" />
                Notifications SMS (Optionnel)
              </CardTitle>
              <CardDescription>
                Alertes par SMS pour les urgences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Activer les SMS</Label>
                  <p className="text-sm text-gray-600">Requiert configuration Twilio/autre</p>
                </div>
                <Checkbox
                  checked={settings.smsNotifications.enabled}
                  onCheckedChange={(checked) => setSettings(prev => ({
                    ...prev,
                    smsNotifications: { ...prev.smsNotifications, enabled: checked }
                  }))}
                />
              </div>

              {settings.smsNotifications.enabled && (
                <div className="ml-6 space-y-3 border-l-2 border-purple-200 pl-4">
                  <div>
                    <Label htmlFor="smsPhone">Numéro de téléphone</Label>
                    <Input
                      id="smsPhone"
                      value={settings.smsNotifications.phoneNumber}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        smsNotifications: { ...prev.smsNotifications, phoneNumber: e.target.value }
                      }))}
                      placeholder="+41 XX XXX XX XX"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Urgentes uniquement</Label>
                    <Checkbox
                      checked={settings.smsNotifications.urgentOnly}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        smsNotifications: { ...prev.smsNotifications, urgentOnly: checked }
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label>Heures d'ouverture seulement</Label>
                    <Checkbox
                      checked={settings.smsNotifications.businessHours}
                      onCheckedChange={(checked) => setSettings(prev => ({
                        ...prev,
                        smsNotifications: { ...prev.smsNotifications, businessHours: checked }
                      }))}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sound & Timing Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sound Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {settings.soundSettings.enabled ? (
                    <Volume2 className="h-5 w-5 text-green-600" />
                  ) : (
                    <VolumeX className="h-5 w-5 text-gray-400" />
                  )}
                  Sons & Alertes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Activer les sons</Label>
                  <Checkbox
                    checked={settings.soundSettings.enabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      soundSettings: { ...prev.soundSettings, enabled: checked }
                    }))}
                  />
                </div>

                {settings.soundSettings.enabled && (
                  <>
                    <div>
                      <Label htmlFor="volume">Volume ({settings.soundSettings.volume}%)</Label>
                      <Input
                        id="volume"
                        type="range"
                        min="0"
                        max="100"
                        value={settings.soundSettings.volume}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          soundSettings: { ...prev.soundSettings, volume: parseInt(e.target.value) }
                        }))}
                        className="w-full"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label>Son pour urgences</Label>
                      <Checkbox
                        checked={settings.soundSettings.urgentSound}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          soundSettings: { ...prev.soundSettings, urgentSound: checked }
                        }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label>Son pour notifications standard</Label>
                      <Checkbox
                        checked={settings.soundSettings.standardSound}
                        onCheckedChange={(checked) => setSettings(prev => ({
                          ...prev,
                          soundSettings: { ...prev.soundSettings, standardSound: checked }
                        }))}
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Timing Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  Paramètres de Timing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="urgentThreshold">Seuil urgent (heures avant RDV)</Label>
                  <Select
                    value={settings.timingSettings.urgentThreshold?.toString()}
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      timingSettings: { ...prev.timingSettings, urgentThreshold: parseInt(value) }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6">6 heures</SelectItem>
                      <SelectItem value="12">12 heures</SelectItem>
                      <SelectItem value="24">24 heures</SelectItem>
                      <SelectItem value="48">48 heures</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="overdueThreshold">Seuil retard (heures depuis création)</Label>
                  <Select
                    value={settings.timingSettings.overdueThreshold?.toString()}
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      timingSettings: { ...prev.timingSettings, overdueThreshold: parseInt(value) }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 heure</SelectItem>
                      <SelectItem value="2">2 heures</SelectItem>
                      <SelectItem value="4">4 heures</SelectItem>
                      <SelectItem value="8">8 heures</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quietStart">Début heures silencieuses</Label>
                    <Input
                      id="quietStart"
                      type="time"
                      value={settings.timingSettings.quietHoursStart}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        timingSettings: { ...prev.timingSettings, quietHoursStart: e.target.value }
                      }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="quietEnd">Fin heures silencieuses</Label>
                    <Input
                      id="quietEnd"
                      type="time"
                      value={settings.timingSettings.quietHoursEnd}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        timingSettings: { ...prev.timingSettings, quietHoursEnd: e.target.value }
                      }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Display Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-indigo-600" />
                Affichage & Comportement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center justify-between">
                  <Label>Afficher badge rouge</Label>
                  <Checkbox
                    checked={settings.displaySettings.showBadge}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      displaySettings: { ...prev.displaySettings, showBadge: checked }
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Afficher popup</Label>
                  <Checkbox
                    checked={settings.displaySettings.showPopup}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      displaySettings: { ...prev.displaySettings, showPopup: checked }
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Marquer comme lu automatiquement</Label>
                  <Checkbox
                    checked={settings.displaySettings.autoMarkRead}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      displaySettings: { ...prev.displaySettings, autoMarkRead: checked }
                    }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="maxNotifications">Notifications max à afficher</Label>
                  <Select
                    value={settings.displaySettings.maxNotifications?.toString()}
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      displaySettings: { ...prev.displaySettings, maxNotifications: parseInt(value) }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 notifications</SelectItem>
                      <SelectItem value="25">25 notifications</SelectItem>
                      <SelectItem value="50">50 notifications</SelectItem>
                      <SelectItem value="100">100 notifications</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-6 border-t">
            <Button
              variant="outline"
              onClick={testNotification}
              disabled={testLoading}
            >
              {testLoading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Test en cours...
                </>
              ) : (
                <>
                  <TestTube className="h-4 w-4 mr-2" />
                  Tester Notifications
                </>
              )}
            </Button>
            
            <div className="flex space-x-3">
              <Button variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button
                onClick={saveSettings}
                disabled={loading}
                className="text-white"
                style={{ backgroundColor: '#046A38' }}
              >
                {loading ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Sauvegarde...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}