'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, Save, Eye, FileText, Image, Palette, Settings, Receipt } from 'lucide-react'
import AdminImageUpload from '../../components/AdminImageUpload'

export default function BillingConfigModule() {
  const [config, setConfig] = useState({
    // Header Configuration
    logoUrl: '',
    headerText: 'Body Temple Massage & Spa',
    headerSlogan: 'Un sanctuaire de bien-être inspiré de la tradition persane',
    headerImageUrl: '',
    
    // Body Configuration
    watermarkUrl: '',
    backgroundLogoUrl: '',
    primaryColor: '#059669', // Emerald-600
    secondaryColor: '#374151', // Gray-700
    textColor: '#1f2937', // Gray-800
    
    // Footer Configuration
    footerText: '© 2024-2025 Body Temple Massage & Spa. Tous droits réservés.\nChemin Louis-Hébert 2\n1213 Petit-Lancy\nTél: +41 22 XXX XX XX',
    footerImageUrl: '',
    
    // Invoice Settings
    invoicePrefix: 'INV',
    showClientDetails: true,
    showProfessionalDetails: true,
    includeQRCode: false,
    templateStyle: 'professional' // 'professional', 'minimal', 'luxury'
  })
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/admin/billing-config')
      if (response.ok) {
        const data = await response.json()
        if (data.config) {
          setConfig(data.config)
        }
      }
    } catch (error) {
      console.error('Failed to fetch billing config:', error)
    }
    setLoading(false)
  }

  const saveConfig = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/admin/billing-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      
      if (response.ok) {
        alert('Configuration saved successfully!')
      } else {
        alert('Failed to save configuration')
      }
    } catch (error) {
      console.error('Failed to save config:', error)
      alert('Error saving configuration')
    }
    setSaving(false)
  }

  const updateConfig = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const generatePreviewPDF = async () => {
    try {
      const response = await fetch('/api/admin/billing-config/preview-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoice-preview-${Date.now()}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Preview generation failed:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Settings className="h-6 w-6 mr-2 text-emerald-600" />
            Billing Configuration
          </h2>
          <p className="text-gray-600">Configure invoice layout, branding, and design</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            onClick={generatePreviewPDF}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center"
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview PDF
          </Button>
          <Button
            onClick={saveConfig}
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Configuration
          </Button>
        </div>
      </div>

      {/* Configuration Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Header Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Image className="h-5 w-5 mr-2 text-blue-600" />
              Header Configuration
            </CardTitle>
            <CardDescription>Logo, branding, and header design</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="headerText" className="text-gray-700 font-medium">Company Name</Label>
              <Input
                id="headerText"
                value={config.headerText}
                onChange={(e) => updateConfig('headerText', e.target.value)}
                className="mt-1"
                placeholder="Body Temple Massage & Spa"
              />
            </div>
            
            <div>
              <Label htmlFor="headerSlogan" className="text-gray-700 font-medium">Company Slogan</Label>
              <Input
                id="headerSlogan"
                value={config.headerSlogan}
                onChange={(e) => updateConfig('headerSlogan', e.target.value)}
                className="mt-1"
                placeholder="Un sanctuaire de bien-être..."
              />
            </div>
            
            <div>
              <Label className="text-gray-700 font-medium">Logo Upload</Label>
              <div className="mt-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        updateConfig('logoUrl', event.target.result)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="mb-2"
                />
                {config.logoUrl && (
                  <div className="border rounded-lg p-2 bg-gray-50">
                    <img src={config.logoUrl} alt="Logo Preview" className="h-16 w-auto mx-auto" />
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <Label className="text-gray-700 font-medium">Header Image (Optional)</Label>
              <div className="mt-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        updateConfig('headerImageUrl', event.target.result)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="mb-2"
                />
                {config.headerImageUrl && (
                  <div className="border rounded-lg p-2 bg-gray-50">
                    <img src={config.headerImageUrl} alt="Header Preview" className="h-16 w-auto mx-auto" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Body & Styling Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Palette className="h-5 w-5 mr-2 text-purple-600" />
              Body & Styling
            </CardTitle>
            <CardDescription>Colors, watermarks, and body design</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="primaryColor" className="text-gray-700 font-medium">Primary Color</Label>
              <div className="flex items-center space-x-2 mt-1">
                <Input
                  id="primaryColor"
                  type="color"
                  value={config.primaryColor}
                  onChange={(e) => updateConfig('primaryColor', e.target.value)}
                  className="w-16 h-10"
                />
                <Input
                  value={config.primaryColor}
                  onChange={(e) => updateConfig('primaryColor', e.target.value)}
                  className="flex-1"
                  placeholder="#059669"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="textColor" className="text-gray-700 font-medium">Text Color</Label>
              <div className="flex items-center space-x-2 mt-1">
                <Input
                  id="textColor"
                  type="color"
                  value={config.textColor}
                  onChange={(e) => updateConfig('textColor', e.target.value)}
                  className="w-16 h-10"
                />
                <Input
                  value={config.textColor}
                  onChange={(e) => updateConfig('textColor', e.target.value)}
                  className="flex-1"
                  placeholder="#1f2937"
                />
              </div>
            </div>
            
            <div>
              <Label className="text-gray-700 font-medium">Watermark/Background Logo</Label>
              <div className="mt-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        updateConfig('watermarkUrl', event.target.result)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="mb-2"
                />
                {config.watermarkUrl && (
                  <div className="border rounded-lg p-2 bg-gray-50">
                    <img src={config.watermarkUrl} alt="Watermark Preview" className="h-16 w-auto mx-auto" />
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <Label htmlFor="templateStyle" className="text-gray-700 font-medium">Template Style</Label>
              <Select value={config.templateStyle} onValueChange={(value) => updateConfig('templateStyle', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                  <SelectItem value="luxury">Luxury</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Footer Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <FileText className="h-5 w-5 mr-2 text-green-600" />
              Footer Configuration
            </CardTitle>
            <CardDescription>Footer text, legal notes, and contact information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="footerText" className="text-gray-700 font-medium">Footer Text</Label>
              <Textarea
                id="footerText"
                value={config.footerText}
                onChange={(e) => updateConfig('footerText', e.target.value)}
                className="mt-1"
                rows={6}
                placeholder="Company information, address, legal notes..."
              />
            </div>
            
            <div>
              <Label className="text-gray-700 font-medium">Footer Image/Logo</Label>
              <div className="mt-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        updateConfig('footerImageUrl', event.target.result)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="mb-2"
                />
                {config.footerImageUrl && (
                  <div className="border rounded-lg p-2 bg-gray-50">
                    <img src={config.footerImageUrl} alt="Footer Preview" className="h-16 w-auto mx-auto" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invoice Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Receipt className="h-5 w-5 mr-2 text-orange-600" />
              Invoice Settings
            </CardTitle>
            <CardDescription>Invoice numbering and content options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="invoicePrefix" className="text-gray-700 font-medium">Invoice Prefix</Label>
              <Input
                id="invoicePrefix"
                value={config.invoicePrefix}
                onChange={(e) => updateConfig('invoicePrefix', e.target.value)}
                className="mt-1"
                placeholder="INV"
              />
            </div>
            
            <div className="space-y-3">
              <Label className="text-gray-700 font-medium">Include in Invoice</Label>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showClientDetails"
                  checked={config.showClientDetails}
                  onChange={(e) => updateConfig('showClientDetails', e.target.checked)}
                  className="w-4 h-4 text-emerald-600"
                />
                <Label htmlFor="showClientDetails" className="text-gray-600">Show Client Details</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showProfessionalDetails"
                  checked={config.showProfessionalDetails}
                  onChange={(e) => updateConfig('showProfessionalDetails', e.target.checked)}
                  className="w-4 h-4 text-emerald-600"
                />
                <Label htmlFor="showProfessionalDetails" className="text-gray-600">Show Professional Details</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeQRCode"
                  checked={config.includeQRCode}
                  onChange={(e) => updateConfig('includeQRCode', e.target.checked)}
                  className="w-4 h-4 text-emerald-600"
                />
                <Label htmlFor="includeQRCode" className="text-gray-600">Include QR Code</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-gray-800">
            <Eye className="h-5 w-5 mr-2 text-blue-600" />
            Invoice Preview
          </CardTitle>
          <CardDescription>Preview how invoices will look with current configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 min-h-[600px]">
            {/* Preview Invoice Layout */}
            <div style={{ color: config.textColor }}>
              {/* Header Preview */}
              <div className="text-center mb-8 pb-4 border-b-2" style={{ borderColor: config.primaryColor }}>
                {config.logoUrl && (
                  <img 
                    src={config.logoUrl} 
                    alt="Logo" 
                    className="h-16 mx-auto mb-4"
                  />
                )}
                <h1 className="text-2xl font-bold" style={{ color: config.primaryColor }}>
                  {config.headerText}
                </h1>
                <p className="text-sm opacity-75">{config.headerSlogan}</p>
              </div>
              
              {/* Invoice Details Preview */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="font-bold text-lg mb-2">FACTURE</h3>
                  <p>Numéro: {config.invoicePrefix}-12345678</p>
                  <p>Date: {new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                {config.showProfessionalDetails && (
                  <div>
                    <h3 className="font-bold text-lg mb-2">Professionnel</h3>
                    <p>Marie Dubois</p>
                    <p>Code: BODY-MD78AB12</p>
                    <p>Email: marie@example.com</p>
                  </div>
                )}
              </div>
              
              {/* Items Preview */}
              <div className="mb-8">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr style={{ backgroundColor: config.primaryColor + '20' }}>
                      <th className="border border-gray-300 p-2 text-left">Description</th>
                      <th className="border border-gray-300 p-2 text-right">Crédits</th>
                      <th className="border border-gray-300 p-2 text-right">Prix</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 p-2">Pack 10h - Forfait professionnel</td>
                      <td className="border border-gray-300 p-2 text-right">10h</td>
                      <td className="border border-gray-300 p-2 text-right">CHF 400</td>
                    </tr>
                  </tbody>
                </table>
                
                <div className="text-right mt-4">
                  <p className="text-xl font-bold" style={{ color: config.primaryColor }}>
                    TOTAL: CHF 400
                  </p>
                </div>
              </div>
              
              {/* Footer Preview */}
              <div className="text-center pt-4 border-t-2" style={{ borderColor: config.primaryColor }}>
                {config.footerImageUrl && (
                  <img 
                    src={config.footerImageUrl} 
                    alt="Footer" 
                    className="h-12 mx-auto mb-4"
                  />
                )}
                <div className="text-sm whitespace-pre-line">
                  {config.footerText}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
