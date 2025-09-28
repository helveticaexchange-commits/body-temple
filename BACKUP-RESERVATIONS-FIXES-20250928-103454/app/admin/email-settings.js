'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Mail, 
  Send, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye,
  AlertCircle,
  Settings,
  Save,
  TestTube
} from 'lucide-react'

export default function EmailSettingsModule() {
  const [loading, setLoading] = useState(false)
  const [testLoading, setTestLoading] = useState(false)
  const [emailConfig, setEmailConfig] = useState({
    smtp: {
      host: '',
      port: '587',
      secure: false,
      username: '',
      password: '',
      senderEmail: ''
    },
    notifications: {
      confirmationEnabled: true,
      reminderEnabled: true,
      modificationEnabled: true,
      reminderHours: 24
    },
    templates: {
      defaultLanguage: 'fr'
    }
  })
  const [emailLogs, setEmailLogs] = useState([])
  const [connectionStatus, setConnectionStatus] = useState(null)

  useEffect(() => {
    loadEmailConfig()
    loadEmailLogs()
  }, [])

  const loadEmailConfig = async () => {
    try {
      const response = await fetch('/api/admin/email-config')
      if (response.ok) {
        const config = await response.json()
        if (config && Object.keys(config).length > 0) {
          setEmailConfig(prev => ({ ...prev, ...config }))
        }
      }
    } catch (error) {
      console.error('Error loading email config:', error)
    }
  }

  const loadEmailLogs = async () => {
    try {
      const response = await fetch('/api/admin/email-logs')
      if (response.ok) {
        const logs = await response.json()
        setEmailLogs(logs)
      }
    } catch (error) {
      console.error('Error loading email logs:', error)
    }
  }

  const saveEmailConfig = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/email-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig)
      })

      if (response.ok) {
        alert('✅ Configuration email sauvegardée avec succès !')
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

  const testSMTPConnection = async () => {
    setTestLoading(true)
    setConnectionStatus(null)
    
    try {
      const response = await fetch('/api/admin/email-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig.smtp)
      })

      const result = await response.json()
      
      if (result.success) {
        setConnectionStatus({ success: true, message: result.message })
        alert('✅ Test de connexion SMTP réussi !')
      } else {
        setConnectionStatus({ success: false, message: result.message })
        alert('❌ Test de connexion échoué : ' + result.message)
      }
    } catch (error) {
      setConnectionStatus({ success: false, message: error.message })
      alert('❌ Erreur de test : ' + error.message)
    } finally {
      setTestLoading(false)
    }
  }

  const sendTestEmail = async () => {
    const testEmail = prompt('Entrez l\'adresse email pour le test :')
    if (!testEmail) return

    setTestLoading(true)
    try {
      const response = await fetch('/api/admin/send-test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: testEmail,
          language: emailConfig.templates.defaultLanguage
        })
      })

      const result = await response.json()
      
      if (result.success) {
        alert(`✅ Email de test envoyé avec succès à ${testEmail} !`)
        loadEmailLogs() // Refresh logs
      } else {
        alert('❌ Échec de l\'envoi : ' + result.message)
      }
    } catch (error) {
      alert('❌ Erreur : ' + error.message)
    } finally {
      setTestLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />
      case 'pending': return <Clock className="h-4 w-4 text-amber-500" />
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#046A38' }}>Configuration Email</h2>
          <p className="text-gray-600">Configuration SMTP personnalisée avec votre hébergeur</p>
        </div>
        <div className="flex items-center space-x-2">
          {connectionStatus && (
            <Badge className={connectionStatus.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
              {connectionStatus.success ? '✅ Connecté' : '❌ Échec'}
            </Badge>
          )}
        </div>
      </div>

      {/* SMTP Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuration SMTP
          </CardTitle>
          <CardDescription>
            Configurez vos paramètres SMTP (Infomaniak, OVH, etc.) pour l'envoi d'emails automatiques
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="smtpHost">Serveur SMTP (Host) *</Label>
              <Input
                id="smtpHost"
                value={emailConfig.smtp.host}
                onChange={(e) => setEmailConfig(prev => ({
                  ...prev,
                  smtp: { ...prev.smtp, host: e.target.value }
                }))}
                placeholder="mail.infomaniak.com"
              />
            </div>
            <div>
              <Label htmlFor="smtpPort">Port *</Label>
              <Select
                value={emailConfig.smtp.port}
                onValueChange={(value) => setEmailConfig(prev => ({
                  ...prev,
                  smtp: { ...prev.smtp, port: value, secure: value === '465' }
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="587">587 (STARTTLS)</SelectItem>
                  <SelectItem value="465">465 (SSL/TLS)</SelectItem>
                  <SelectItem value="25">25 (Non sécurisé)</SelectItem>
                  <SelectItem value="2525">2525 (Alternative)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="smtpUsername">Nom d'utilisateur *</Label>
              <Input
                id="smtpUsername"
                value={emailConfig.smtp.username}
                onChange={(e) => setEmailConfig(prev => ({
                  ...prev,
                  smtp: { ...prev.smtp, username: e.target.value }
                }))}
                placeholder="votre.email@domaine.com"
              />
            </div>
            <div>
              <Label htmlFor="smtpPassword">Mot de passe *</Label>
              <Input
                id="smtpPassword"
                type="password"
                value={emailConfig.smtp.password}
                onChange={(e) => setEmailConfig(prev => ({
                  ...prev,
                  smtp: { ...prev.smtp, password: e.target.value }
                }))}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="senderEmail">Email expéditeur *</Label>
            <Input
              id="senderEmail"
              type="email"
              value={emailConfig.smtp.senderEmail}
              onChange={(e) => setEmailConfig(prev => ({
                ...prev,
                smtp: { ...prev.smtp, senderEmail: e.target.value }
              }))}
              placeholder="noreply@bodytemple.com"
            />
            <p className="text-sm text-gray-600 mt-1">
              Adresse qui apparaîtra comme expéditeur des emails automatiques
            </p>
          </div>

          <div className="flex items-center space-x-4 pt-4">
            <Button
              onClick={testSMTPConnection}
              disabled={testLoading || !emailConfig.smtp.host}
              variant="outline"
            >
              {testLoading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Test en cours...
                </>
              ) : (
                <>
                  <TestTube className="h-4 w-4 mr-2" />
                  Tester la Connexion
                </>
              )}
            </Button>

            <Button
              onClick={sendTestEmail}
              disabled={testLoading || !connectionStatus?.success}
              variant="outline"
              className="bg-blue-50"
            >
              <Send className="h-4 w-4 mr-2" />
              Envoyer Email de Test
            </Button>

            <Button
              onClick={saveEmailConfig}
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
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Paramètres des Notifications
          </CardTitle>
          <CardDescription>
            Configurez quand et comment les emails automatiques sont envoyés
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Email de Confirmation</Label>
                <p className="text-sm text-gray-600">Envoyé automatiquement lors de la création d'une réservation</p>
              </div>
              <Checkbox
                checked={emailConfig.notifications.confirmationEnabled}
                onCheckedChange={(checked) => setEmailConfig(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, confirmationEnabled: checked }
                }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Email de Rappel</Label>
                <p className="text-sm text-gray-600">Envoyé automatiquement avant le rendez-vous</p>
              </div>
              <Checkbox
                checked={emailConfig.notifications.reminderEnabled}
                onCheckedChange={(checked) => setEmailConfig(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, reminderEnabled: checked }
                }))}
              />
            </div>

            {emailConfig.notifications.reminderEnabled && (
              <div className="ml-6">
                <Label htmlFor="reminderHours">Heures avant le rendez-vous</Label>
                <Select
                  value={emailConfig.notifications.reminderHours?.toString()}
                  onValueChange={(value) => setEmailConfig(prev => ({
                    ...prev,
                    notifications: { ...prev.notifications, reminderHours: parseInt(value) }
                  }))}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 heure avant</SelectItem>
                    <SelectItem value="2">2 heures avant</SelectItem>
                    <SelectItem value="6">6 heures avant</SelectItem>
                    <SelectItem value="24">24 heures avant</SelectItem>
                    <SelectItem value="48">48 heures avant</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <Label>Email de Modification</Label>
                <p className="text-sm text-gray-600">Envoyé lors de changements de réservation</p>
              </div>
              <Checkbox
                checked={emailConfig.notifications.modificationEnabled}
                onCheckedChange={(checked) => setEmailConfig(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, modificationEnabled: checked }
                }))}
              />
            </div>
          </div>

          <div className="pt-4 border-t">
            <Label htmlFor="defaultLanguage">Langue par défaut des emails</Label>
            <Select
              value={emailConfig.templates.defaultLanguage}
              onValueChange={(value) => setEmailConfig(prev => ({
                ...prev,
                templates: { ...prev.templates, defaultLanguage: value }
              }))}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fr">🇫🇷 Français</SelectItem>
                <SelectItem value="en">🇬🇧 English</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Email Logs */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Logs des Emails ({emailLogs.length})
              </CardTitle>
              <CardDescription>
                Historique des emails envoyés par le système
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={loadEmailLogs}>
              Actualiser
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {emailLogs.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {emailLogs.slice(0, 20).map((log, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(log.status)}
                    <div>
                      <div className="font-medium">{log.recipient}</div>
                      <div className="text-sm text-gray-600">{log.subject}</div>
                      <div className="text-xs text-gray-500">
                        Type: {log.type} • {new Date(log.sentAt).toLocaleString('fr-FR')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={log.status === 'sent' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {log.status === 'sent' ? 'Envoyé' : 'Échec'}
                    </Badge>
                    {log.messageId && (
                      <div className="text-xs text-gray-500 mt-1 font-mono">
                        ID: {log.messageId.substring(0, 12)}...
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Aucun email envoyé pour le moment</p>
              <p className="text-sm">Les logs apparaîtront ici après le premier envoi</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SMTP Configuration Help */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">💡 Aide Configuration SMTP</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Infomaniak</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Host: mail.infomaniak.com</li>
                <li>• Port: 587 (STARTTLS)</li>
                <li>• Username: votre.email@domaine.com</li>
                <li>• Password: mot de passe email</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">OVH</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Host: ssl0.ovh.net</li>
                <li>• Port: 587 (STARTTLS)</li>
                <li>• Username: adresse email complète</li>
                <li>• Password: mot de passe email</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Gmail (SMTP)</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Host: smtp.gmail.com</li>
                <li>• Port: 587</li>
                <li>• Username: votre.email@gmail.com</li>
                <li>• Password: mot de passe application</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Hébergeur Generic</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Host: mail.votredomaine.com</li>
                <li>• Port: 587 ou 465</li>
                <li>• Username: selon hébergeur</li>
                <li>• Consultez la documentation</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}