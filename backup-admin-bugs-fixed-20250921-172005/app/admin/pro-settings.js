'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import {
  Settings,
  DollarSign,
  Clock,
  Calendar,
  Mail,
  MessageSquare,
  Shield,
  AlertTriangle,
  Save,
  Bell,
  FileText,
  Building
} from 'lucide-react'

export default function ProSettingsModule() {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    // Default Rates
    defaultHourlyRateCHF: 40,
    
    // Booking Rules
    bookingGranularityMinutes: 30,
    maxHoursPerDay: 8,
    overlapPolicy: 'strict',
    advanceBookingDays: 30,
    
    // Credit Policies
    lowCreditThreshold: 10,
    refundPolicy: 'full', // full, partial, none
    refundTimeHours: 24,
    
    // Alert Settings
    alertsEnabled: true,
    lowCreditsAlert: true,
    lowCreditsThreshold: 10,
    expiryAlertDays: 7,
    emailNotifications: true,
    smsNotifications: false,
    
    // Invoice Settings
    invoiceCompanyName: 'Body Temple Massage & Spa',
    invoiceAddress: 'Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage',
    invoiceVATNumber: '',
    invoiceEmailTemplate: '',
    invoiceLogo: '',
    
    // Business Rules
    requireApproval: false,
    autoSuspendNegativeCredits: false,
    maxStrikes: 3,
    
    // System Settings
    timezone: 'Europe/Zurich',
    currency: 'CHF',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    
    // Anti-Abuse System
    antiAbuse: {
      enabled: true,
      warningThreshold: 2,
      maxCancellationsPerMonth: 3,
      suspensionDuration: 7
    }
  })

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/configuration')
      if (response.ok) {
        const config = await response.json()
        if (config.proSettings) {
          setSettings(prev => ({ ...prev, ...config.proSettings }))
        }
      }
    } catch (error) {
      console.error('Error loading pro settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/configuration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proSettings: settings
        })
      })
      
      if (response.ok) {
        alert('Pro settings saved successfully!')
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving pro settings:', error)
      alert('Error saving pro settings')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pro Settings & Rules</h1>
          <p className="text-gray-600">Configure professional booking rules, policies, and system settings</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={saveSettings}
          disabled={loading}
        >
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Default Rates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="h-5 w-5 text-center font-bold text-green-600">CHF</span>
              <span>Default Rates</span>
            </CardTitle>
            <CardDescription>Set default pricing for new professionals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Default Hourly Rate (CHF)</Label>
              <Input
                type="number"
                value={settings.defaultHourlyRateCHF}
                onChange={(e) => handleInputChange('defaultHourlyRateCHF', parseFloat(e.target.value) || 40)}
                min="0"
                step="0.50"
              />
              <p className="text-xs text-gray-500 mt-1">
                This rate will be used as default for new professionals
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Booking Rules */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Booking Rules</span>
            </CardTitle>
            <CardDescription>Configure booking constraints and policies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Booking Granularity (Minutes)</Label>
              <Select 
                value={settings.bookingGranularityMinutes.toString()} 
                onValueChange={(value) => handleInputChange('bookingGranularityMinutes', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Maximum Hours Per Day</Label>
              <Input
                type="number"
                value={settings.maxHoursPerDay}
                onChange={(e) => handleInputChange('maxHoursPerDay', parseInt(e.target.value) || 8)}
                min="1"
                max="24"
              />
            </div>
            
            <div>
              <Label>Overlap Policy</Label>
              <Select 
                value={settings.overlapPolicy} 
                onValueChange={(value) => handleInputChange('overlapPolicy', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strict">Strict - No overlaps allowed</SelectItem>
                  <SelectItem value="flexible">Flexible - Allow overlaps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Advance Booking (Days)</Label>
              <Input
                type="number"
                value={settings.advanceBookingDays}
                onChange={(e) => handleInputChange('advanceBookingDays', parseInt(e.target.value) || 30)}
                min="1"
                max="365"
              />
              <p className="text-xs text-gray-500 mt-1">
                How far in advance professionals can book rooms
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Credit Policies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Credit Policies</span>
            </CardTitle>
            <CardDescription>Configure credit management and refund policies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Low Credit Threshold (Hours)</Label>
              <Input
                type="number"
                value={settings.lowCreditThreshold}
                onChange={(e) => handleInputChange('lowCreditThreshold', parseInt(e.target.value) || 10)}
                min="0"
              />
            </div>
            
            <div>
              <Label>Refund Policy</Label>
              <Select 
                value={settings.refundPolicy} 
                onValueChange={(value) => handleInputChange('refundPolicy', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">Full Refund</SelectItem>
                  <SelectItem value="partial">Partial Refund</SelectItem>
                  <SelectItem value="none">No Refund</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Refund Time Limit (Hours)</Label>
              <Input
                type="number"
                value={settings.refundTimeHours}
                onChange={(e) => handleInputChange('refundTimeHours', parseInt(e.target.value) || 24)}
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum hours before booking for refund eligibility
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Alert Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Alert Settings</span>
            </CardTitle>
            <CardDescription>Configure notification and alert preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={settings.alertsEnabled}
                onCheckedChange={(checked) => handleInputChange('alertsEnabled', checked)}
              />
              <Label>Enable Alerts</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={settings.lowCreditsAlert}
                onCheckedChange={(checked) => handleInputChange('lowCreditsAlert', checked)}
              />
              <Label>Low Credits Alert</Label>
            </div>
            
            <div>
              <Label>Expiry Alert (Days Before)</Label>
              <Input
                type="number"
                value={settings.expiryAlertDays}
                onChange={(e) => handleInputChange('expiryAlertDays', parseInt(e.target.value) || 7)}
                min="1"
                max="30"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => handleInputChange('emailNotifications', checked)}
                />
                <Label>Email Notifications</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={settings.smsNotifications}
                  onCheckedChange={(checked) => handleInputChange('smsNotifications', checked)}
                />
                <Label>SMS Notifications</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invoice Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Invoice Settings</span>
            </CardTitle>
            <CardDescription>Configure invoice generation and company details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Company Name</Label>
              <Input
                value={settings.invoiceCompanyName}
                onChange={(e) => handleInputChange('invoiceCompanyName', e.target.value)}
                placeholder="Body Temple Massage & Spa"
              />
            </div>
            
            <div>
              <Label>Company Address</Label>
              <Textarea
                value={settings.invoiceAddress}
                onChange={(e) => handleInputChange('invoiceAddress', e.target.value)}
                placeholder="Complete company address..."
                rows={3}
              />
            </div>
            
            <div>
              <Label>VAT Number (Optional)</Label>
              <Input
                value={settings.invoiceVATNumber}
                onChange={(e) => handleInputChange('invoiceVATNumber', e.target.value)}
                placeholder="CHE-XXX.XXX.XXX"
              />
            </div>
          </CardContent>
        </Card>

        {/* Business Rules with Anti-Abuse System */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>Business Rules & Anti-Abuse</span>
            </CardTitle>
            <CardDescription>Configure professional management policies and anti-abuse system</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={settings.requireApproval}
                onCheckedChange={(checked) => handleInputChange('requireApproval', checked)}
              />
              <Label>Require Admin Approval for New Professionals</Label>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={settings.autoSuspendNegativeCredits}
                  onCheckedChange={(checked) => handleInputChange('autoSuspendNegativeCredits', checked)}
                />
                <Label>Auto-Suspend on Negative Credits</Label>
              </div>
              
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  try {
                    const response = await fetch('/api/admin/pro-business-rules/enforce', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' }
                    })
                    
                    if (response.ok) {
                      const result = await response.json()
                      alert(`Règles appliquées avec succès. ${result.updatedCount} professionnels mis à jour.`)
                    } else {
                      alert('Erreur lors de l\'application des règles')
                    }
                  } catch (error) {
                    console.error('Error enforcing rules:', error)
                    alert('Erreur lors de l\'application des règles')
                  }
                }}
                className="text-sm"
              >
                <Shield className="h-4 w-4 mr-2" />
                Appliquer les Règles Maintenant
              </Button>
            </div>
            
            <div>
              <Label>Maximum Strikes Before Suspension</Label>
              <Input
                type="number"
                value={settings.maxStrikes}
                onChange={(e) => handleInputChange('maxStrikes', parseInt(e.target.value) || 3)}
                min="1"
                max="10"
              />
              <p className="text-xs text-gray-500 mt-1">
                Nombre de strikes avant suspension automatique
              </p>
            </div>
            
            {/* Anti-Abuse System Settings */}
            <div className="bg-red-50 p-4 rounded-lg space-y-4">
              <h4 className="font-medium text-red-800 mb-2 flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4" />
                <span>🚨 Anti-Abuse System</span>
              </h4>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={settings.antiAbuse?.enabled !== false}
                  onCheckedChange={(checked) => handleInputChange('antiAbuse', { ...settings.antiAbuse, enabled: checked })}
                />
                <Label>Enable Anti-Abuse System</Label>
              </div>
              
              <div>
                <Label>Warning Threshold (Cancellations per Month)</Label>
                <Input
                  type="number"
                  value={settings.antiAbuse?.warningThreshold || 2}
                  onChange={(e) => handleInputChange('antiAbuse', { 
                    ...settings.antiAbuse, 
                    warningThreshold: parseInt(e.target.value) || 2 
                  })}
                  min="1"
                  max="10"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Number of cancellations before showing warnings
                </p>
              </div>
              
              <div>
                <Label>Max Cancellations per Month (Before Suspension)</Label>
                <Input
                  type="number"
                  value={settings.antiAbuse?.maxCancellationsPerMonth || 3}
                  onChange={(e) => handleInputChange('antiAbuse', { 
                    ...settings.antiAbuse, 
                    maxCancellationsPerMonth: parseInt(e.target.value) || 3 
                  })}
                  min="2"
                  max="20"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum cancellations before temporary suspension
                </p>
              </div>
              
              <div>
                <Label>Suspension Duration (Days)</Label>
                <Input
                  type="number"
                  value={settings.antiAbuse?.suspensionDuration || 7}
                  onChange={(e) => handleInputChange('antiAbuse', { 
                    ...settings.antiAbuse, 
                    suspensionDuration: parseInt(e.target.value) || 7 
                  })}
                  min="1"
                  max="30"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Days of booking restriction after exceeding limit
                </p>
              </div>
              
              <div className="bg-red-100 p-3 rounded-lg">
                <h5 className="font-medium text-red-800 text-sm mb-2">📋 Anti-Abuse Rules:</h5>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• <strong>Warning:</strong> Alert professionals when they approach cancellation limit</li>
                  <li>• <strong>Suspension:</strong> Temporarily block bookings after too many cancellations</li>
                  <li>• <strong>Tracking:</strong> Count cancellations over the last 30 days</li>
                  <li>• <strong>Automatic:</strong> System prevents abuse without manual intervention</li>
                </ul>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">📋 Comment fonctionnent les Règles Business :</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• <strong>Auto-Suspend :</strong> Suspend automatiquement les professionnels avec crédits négatifs</li>
                <li>• <strong>Strikes :</strong> No-shows et retards de paiement ajoutent des strikes</li>
                <li>• <strong>Require Approval :</strong> Nouveaux professionnels doivent être approuvés par admin</li>
                <li>• <strong>Anti-Abuse :</strong> Prevent frequent cancellations with automatic warnings and suspensions</li>
                <li>• <strong>Appliquer Règles :</strong> Vérifie et applique les règles à tous les professionnels</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>System Settings</span>
            </CardTitle>
            <CardDescription>Configure regional and format settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Timezone</Label>
              <Select 
                value={settings.timezone} 
                onValueChange={(value) => handleInputChange('timezone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Europe/Zurich">Europe/Zurich</SelectItem>
                  <SelectItem value="Europe/Paris">Europe/Paris</SelectItem>
                  <SelectItem value="Europe/London">Europe/London</SelectItem>
                  <SelectItem value="UTC">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Currency</Label>
              <Select 
                value={settings.currency} 
                onValueChange={(value) => handleInputChange('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CHF">CHF - Swiss Franc</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Date Format</Label>
              <Select 
                value={settings.dateFormat} 
                onValueChange={(value) => handleInputChange('dateFormat', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Time Format</Label>
              <Select 
                value={settings.timeFormat} 
                onValueChange={(value) => handleInputChange('timeFormat', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">24 Hour</SelectItem>
                  <SelectItem value="12h">12 Hour (AM/PM)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Important Notes */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-yellow-800">
            <AlertTriangle className="h-5 w-5" />
            <span>Important Notes</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-yellow-700">
          <ul className="space-y-2 text-sm">
            <li>• Changes to booking rules will affect all future bookings</li>
            <li>• Credit policy changes will apply to new bookings only</li>
            <li>• Alert settings require email/SMS service configuration</li>
            <li>• Invoice settings will be used for all future invoices</li>
            <li>• System settings changes may require application restart</li>
          </ul>
        </CardContent>
      </Card>

      {/* Save Button (Bottom) */}
      <div className="flex justify-center pt-6">
        <Button 
          className="text-white px-6 py-2" 
          style={{ backgroundColor: '#046A38' }}
          onClick={saveSettings}
          disabled={loading}
        >
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>
    </div>
  )
}