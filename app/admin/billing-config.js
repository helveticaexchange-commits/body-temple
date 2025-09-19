'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, Save, Eye, FileText, Image, Palette, Settings, Receipt, X, CheckCircle } from 'lucide-react'

export default function BillingConfigModule() {
  const [config, setConfig] = useState({
    header: {
      useBusinessLogo: true,
      logoUrl: "",
      customText: "Body Temple – Luxury Massage & Spa",
      showDate: true,
      showInvoiceNumber: true
    },
    watermark: {
      enabled: false,
      imageUrl: "",
      opacity: 0.1,
      position: "center"
    },
    footer: {
      text: "© 2025 Body Temple Luxury Spa – Chemin Louis-Hubert 2, 1213 Petit-Lancy, Tel: +41 22 123 45 67",
      imageUrl: "",
      showPageNumbers: true
    },
    colors: {
      primary: "#1E2A38",
      secondary: "#4CAF50",
      text: "#333333",
      background: "#FFFFFF"
    },
    fonts: {
      family: "Helvetica Neue, Arial, sans-serif",
      size: 12,
      headerSize: 16,
      footerSize: 10
    },
    invoice: {
      prefix: "BT",
      includeClientDetails: true,
      includePaymentStatus: true,
      includeQRCode: true
    }
  })
  
  const [businessInfo, setBusinessInfo] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([fetchConfig(), fetchBusinessInfo()])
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

  const fetchBusinessInfo = async () => {
    try {
      const response = await fetch('/api/admin/configuration')
      if (response.ok) {
        const data = await response.json()
        setBusinessInfo(data.businessInfo || {})
      }
    } catch (error) {
      console.error('Failed to fetch business info:', error)
    }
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

  const updateConfig = (section, field, value) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
  }

  const updateNestedConfig = (section, field, value) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
  }

  const generatePreviewPDF = async () => {
    try {
      // First save the current configuration
      await saveConfig()
      
      // Then generate preview with saved configuration
      const response = await fetch('/api/admin/billing-config/preview-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...config,
          headerText: config.useBusinessLogo ? businessInfo.name : config.headerText,
          headerSlogan: config.useBusinessLogo ? businessInfo.slogan : config.headerSlogan,
          logoUrl: config.useBusinessLogo ? businessInfo.logoUrl : config.customLogoUrl
        })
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
        
        // Show success message
        alert('PDF preview generated successfully!')
      } else {
        alert('Failed to generate PDF preview. Please save configuration first.')
      }
    } catch (error) {
      console.error('Preview generation failed:', error)
      alert('Error generating PDF preview. Please check your configuration and try again.')
    }
  }

  const removeImage = async (section, field) => {
    updateConfig(section, field, '')
    
    // Also update in database immediately
    const updatedConfig = {
      ...config,
      [section]: {
        ...config[section],
        [field]: ''
      }
    }
    try {
      await fetch('/api/admin/billing-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedConfig)
      })
    } catch (error) {
      console.error('Failed to remove image:', error)
    }
  }

  const handleImageUpload = (section, field, file) => {
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        updateConfig(section, field, event.target.result)
      }
      reader.readAsDataURL(file)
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
            {/* Logo Toggle */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="checkbox"
                  id="useBusinessLogo"
                  checked={config.useBusinessLogo}
                  onChange={(e) => updateConfig('useBusinessLogo', e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <Label htmlFor="useBusinessLogo" className="text-gray-700 font-medium">
                  Use Business Info logo
                </Label>
              </div>
              <p className="text-sm text-gray-600">
                {config.useBusinessLogo 
                  ? 'Using logo from Business Info section' 
                  : 'Using custom logo upload below'
                }
              </p>
            </div>

            {/* Custom Logo Upload - Only show when toggle is OFF */}
            {!config.useBusinessLogo && (
              <div>
                <Label className="text-gray-700 font-medium">Custom Logo Upload</Label>
                <div className="mt-2 space-y-2">
                  {config.customLogoUrl ? (
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Current Logo:</span>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => document.getElementById('customLogoInput').click()}
                          >
                            Change
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeImage('customLogoUrl')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <img src={config.customLogoUrl} alt="Logo Preview" className="h-16 w-auto mx-auto" />
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">No custom logo uploaded</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => document.getElementById('customLogoInput').click()}
                      >
                        Upload Logo
                      </Button>
                    </div>
                  )}
                  <input
                    id="customLogoInput"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload('customLogoUrl', e.target.files?.[0])}
                    className="hidden"
                  />
                </div>
              </div>
            )}
            
            {/* Header Image */}
            <div>
              <Label className="text-gray-700 font-medium">Header Image (Optional)</Label>
              <div className="mt-2 space-y-2">
                {config.headerImageUrl ? (
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Current Header Image:</span>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => document.getElementById('headerImageInput').click()}
                        >
                          Change
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeImage('headerImageUrl')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <img src={config.headerImageUrl} alt="Header Preview" className="h-16 w-auto mx-auto" />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No header image uploaded</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => document.getElementById('headerImageInput').click()}
                    >
                      Upload Header Image
                    </Button>
                  </div>
                )}
                <input
                  id="headerImageInput"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('headerImageUrl', e.target.files?.[0])}
                  className="hidden"
                />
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
            
            {/* Watermark Upload */}
            <div>
              <Label className="text-gray-700 font-medium">Watermark/Background Logo</Label>
              <div className="mt-2 space-y-2">
                {config.watermarkUrl ? (
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Current Watermark:</span>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => document.getElementById('watermarkInput').click()}
                        >
                          Change
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeImage('watermarkUrl')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <img src={config.watermarkUrl} alt="Watermark Preview" className="h-16 w-auto mx-auto" />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No watermark uploaded</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => document.getElementById('watermarkInput').click()}
                    >
                      Upload Watermark
                    </Button>
                  </div>
                )}
                <input
                  id="watermarkInput"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('watermarkUrl', e.target.files?.[0])}
                  className="hidden"
                />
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
            
            {/* Footer Image Upload */}
            <div>
              <Label className="text-gray-700 font-medium">Footer Image/Logo</Label>
              <div className="mt-2 space-y-2">
                {config.footerImageUrl ? (
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Current Footer Image:</span>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => document.getElementById('footerImageInput').click()}
                        >
                          Change
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeImage('footerImageUrl')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <img src={config.footerImageUrl} alt="Footer Preview" className="h-16 w-auto mx-auto" />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No footer image uploaded</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => document.getElementById('footerImageInput').click()}
                    >
                      Upload Footer Image
                    </Button>
                  </div>
                )}
                <input
                  id="footerImageInput"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('footerImageUrl', e.target.files?.[0])}
                  className="hidden"
                />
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

        {/* Live Preview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Eye className="h-5 w-5 mr-2 text-blue-600" />
              Live Invoice Preview
            </CardTitle>
            <CardDescription>Preview how invoices will look with current configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 min-h-[600px]">
              {/* Preview Invoice Layout */}
              <div style={{ color: config.textColor }}>
                {/* Header Preview */}
                <div className="text-center mb-8 pb-4 border-b-2" style={{ borderColor: config.primaryColor }}>
                  {(config.useBusinessLogo ? businessInfo.logoUrl : config.customLogoUrl) && (
                    <img 
                      src={config.useBusinessLogo ? businessInfo.logoUrl : config.customLogoUrl} 
                      alt="Logo" 
                      className="h-16 mx-auto mb-4"
                    />
                  )}
                  <h1 className="text-2xl font-bold" style={{ color: config.primaryColor }}>
                    {businessInfo.name || 'Body Temple Massage & Spa'}
                  </h1>
                  <p className="text-sm opacity-75">{businessInfo.slogan || 'Un sanctuaire de bien-être inspiré de la tradition persane'}</p>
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
    </div>
  )
}
