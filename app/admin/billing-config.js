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

  // Auto-fill fields when "Use Business Info" is checked
  useEffect(() => {
    if (config.header.useBusinessLogo && businessInfo.name) {
      // Auto-fill header text with business name + slogan
      const headerText = businessInfo.slogan 
        ? `${businessInfo.name} – ${businessInfo.slogan}`
        : businessInfo.name
      
      // Auto-fill footer with business address and copyright
      const footerParts = []
      if (businessInfo.copyrightNotice) footerParts.push(businessInfo.copyrightNotice)
      if (businessInfo.address) footerParts.push(businessInfo.address)
      if (businessInfo.phone) footerParts.push(`Tel: ${businessInfo.phone}`)
      const footerText = footerParts.join('\n')
      
      setConfig(prev => ({
        ...prev,
        header: {
          ...prev.header,
          customText: headerText,
          logoUrl: businessInfo.logoUrl || prev.header.logoUrl
        },
        footer: {
          ...prev.footer,
          text: footerText || prev.footer.text
        }
      }))
    }
  }, [config.header.useBusinessLogo, businessInfo])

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
        const result = await response.json()
        alert('Configuration saved successfully!')
        console.log('Save result:', result)
      } else {
        const errorText = await response.text()
        alert(`Failed to save configuration: ${response.status} - ${errorText}`)
        console.error('Save failed:', response.status, errorText)
      }
    } catch (error) {
      console.error('Save error:', error)
      alert(`Error saving configuration: ${error.message}`)
    } finally {
      setSaving(false)
    }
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
      // Save configuration first
      setSaving(true)
      const saveResponse = await fetch('/api/admin/billing-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      
      if (!saveResponse.ok) {
        setSaving(false)
        alert('Failed to save configuration. Cannot generate PDF.')
        return
      }
      
      setSaving(false)
      
      // Generate PDF
      const response = await fetch('/api/admin/billing-config/preview-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      })
      
      if (response.ok) {
        const blob = await response.blob()
        
        if (blob.size > 0) {
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `body-temple-invoice-preview-${Date.now()}.pdf`
          a.style.display = 'none'
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          window.URL.revokeObjectURL(url)
          
          alert('PDF preview downloaded successfully!')
        } else {
          alert('PDF generation failed: Empty file received')
        }
      } else {
        const errorText = await response.text()
        alert(`PDF generation failed: ${response.status} - ${errorText}`)
        console.error('PDF generation error:', response.status, errorText)
      }
      
    } catch (error) {
      console.error('PDF Preview error:', error)
      alert(`PDF generation error: ${error.message}`)
    } finally {
      setSaving(false)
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
                  checked={config.header.useBusinessLogo}
                  onChange={(e) => updateConfig('header', 'useBusinessLogo', e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <Label htmlFor="useBusinessLogo" className="text-gray-700 font-medium">
                  Use Business Info logo
                </Label>
              </div>
              <p className="text-sm text-gray-600">
                {config.header.useBusinessLogo 
                  ? 'Using logo from Business Info section' 
                  : 'Using custom logo upload below'
                }
              </p>
            </div>

            {/* Custom Logo Upload - Only show when toggle is OFF */}
            {!config.header.useBusinessLogo && (
              <div>
                <Label className="text-gray-700 font-medium">Custom Logo Upload</Label>
                <div className="mt-2 space-y-2">
                  {config.header.logoUrl ? (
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
                            onClick={() => removeImage('header', 'logoUrl')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <img src={config.header.logoUrl} alt="Logo Preview" className="h-16 w-auto mx-auto" />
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
                    onChange={(e) => handleImageUpload('header', 'logoUrl', e.target.files?.[0])}
                    className="hidden"
                  />
                </div>
              </div>
            )}
            
            <div>
              <Label htmlFor="customText" className="text-gray-700 font-medium">
                Header Text {config.header.useBusinessLogo && <span className="text-xs text-blue-600">(Auto-filled from Business Info)</span>}
              </Label>
              <Input
                id="customText"
                value={config.header.customText}
                onChange={(e) => updateConfig('header', 'customText', e.target.value)}
                className="mt-1"
                placeholder="Body Temple – Luxury Massage & Spa"
                disabled={config.header.useBusinessLogo}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showDate"
                  checked={config.header.showDate}
                  onChange={(e) => updateConfig('header', 'showDate', e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <Label htmlFor="showDate" className="text-gray-600">Show Date</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showInvoiceNumber"
                  checked={config.header.showInvoiceNumber}
                  onChange={(e) => updateConfig('header', 'showInvoiceNumber', e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <Label htmlFor="showInvoiceNumber" className="text-gray-600">Show Invoice Number</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Watermark Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Image className="h-5 w-5 mr-2 text-purple-600" />
              Watermark Configuration
            </CardTitle>
            <CardDescription>Background watermark and positioning</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="watermarkEnabled"
                checked={config.watermark.enabled}
                onChange={(e) => updateConfig('watermark', 'enabled', e.target.checked)}
                className="w-4 h-4 text-purple-600"
              />
              <Label htmlFor="watermarkEnabled" className="text-gray-700 font-medium">Enable Watermark</Label>
            </div>
            
            {config.watermark.enabled && (
              <>
                <div>
                  <Label className="text-gray-700 font-medium">Watermark Image</Label>
                  <div className="mt-2 space-y-2">
                    {config.watermark.imageUrl ? (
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
                              onClick={() => removeImage('watermark', 'imageUrl')}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <img src={config.watermark.imageUrl} alt="Watermark Preview" className="h-16 w-auto mx-auto opacity-50" />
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
                      onChange={(e) => handleImageUpload('watermark', 'imageUrl', e.target.files?.[0])}
                      className="hidden"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="opacity" className="text-gray-700 font-medium">Opacity</Label>
                    <Input
                      id="opacity"
                      type="range"
                      min="0.05"
                      max="0.5"
                      step="0.05"
                      value={config.watermark.opacity}
                      onChange={(e) => updateConfig('watermark', 'opacity', parseFloat(e.target.value))}
                      className="mt-1"
                    />
                    <span className="text-xs text-gray-500">{config.watermark.opacity}</span>
                  </div>
                  
                  <div>
                    <Label htmlFor="position" className="text-gray-700 font-medium">Position</Label>
                    <Select value={config.watermark.position} onValueChange={(value) => updateConfig('watermark', 'position', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="top-left">Top Left</SelectItem>
                        <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Colors & Fonts Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Palette className="h-5 w-5 mr-2 text-green-600" />
              Colors & Fonts
            </CardTitle>
            <CardDescription>Typography and color scheme</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primaryColor" className="text-gray-700 font-medium">Primary Color</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={config.colors.primary}
                    onChange={(e) => updateConfig('colors', 'primary', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={config.colors.primary}
                    onChange={(e) => updateConfig('colors', 'primary', e.target.value)}
                    className="flex-1"
                    placeholder="#1E2A38"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="secondaryColor" className="text-gray-700 font-medium">Secondary Color</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={config.colors.secondary}
                    onChange={(e) => updateConfig('colors', 'secondary', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={config.colors.secondary}
                    onChange={(e) => updateConfig('colors', 'secondary', e.target.value)}
                    className="flex-1"
                    placeholder="#4CAF50"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="textColor" className="text-gray-700 font-medium">Text Color</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input
                    id="textColor"
                    type="color"
                    value={config.colors.text}
                    onChange={(e) => updateConfig('colors', 'text', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={config.colors.text}
                    onChange={(e) => updateConfig('colors', 'text', e.target.value)}
                    className="flex-1"
                    placeholder="#333333"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="backgroundColor" className="text-gray-700 font-medium">Background Color</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input
                    id="backgroundColor"
                    type="color"
                    value={config.colors.background}
                    onChange={(e) => updateConfig('colors', 'background', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={config.colors.background}
                    onChange={(e) => updateConfig('colors', 'background', e.target.value)}
                    className="flex-1"
                    placeholder="#FFFFFF"
                  />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="fontSize" className="text-gray-700 font-medium">Font Size</Label>
                <Input
                  id="fontSize"
                  type="number"
                  min="8"
                  max="20"
                  value={config.fonts.size}
                  onChange={(e) => updateConfig('fonts', 'size', parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="headerSize" className="text-gray-700 font-medium">Header Size</Label>
                <Input
                  id="headerSize"
                  type="number"
                  min="12"
                  max="24"
                  value={config.fonts.headerSize}
                  onChange={(e) => updateConfig('fonts', 'headerSize', parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="footerSize" className="text-gray-700 font-medium">Footer Size</Label>
                <Input
                  id="footerSize"
                  type="number"
                  min="6"
                  max="14"
                  value={config.fonts.footerSize}
                  onChange={(e) => updateConfig('fonts', 'footerSize', parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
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
            <CardDescription>Footer text, images, and page numbers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="footerText" className="text-gray-700 font-medium">
                Footer Text {config.header.useBusinessLogo && <span className="text-xs text-blue-600">(Auto-filled from Business Info)</span>}
              </Label>
              <Textarea
                id="footerText"
                value={config.footer.text}
                onChange={(e) => updateConfig('footer', 'text', e.target.value)}
                className="mt-1"
                rows={4}
                placeholder="Company information, address, legal notes..."
                disabled={config.header.useBusinessLogo}
              />
            </div>
            
            {/* Footer Image Upload */}
            <div>
              <Label className="text-gray-700 font-medium">Footer Image/Logo</Label>
              <div className="mt-2 space-y-2">
                {config.footer.imageUrl ? (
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
                          onClick={() => removeImage('footer', 'imageUrl')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <img src={config.footer.imageUrl} alt="Footer Preview" className="h-16 w-auto mx-auto" />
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
                  onChange={(e) => handleImageUpload('footer', 'imageUrl', e.target.files?.[0])}
                  className="hidden"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="showPageNumbers"
                checked={config.footer.showPageNumbers}
                onChange={(e) => updateConfig('footer', 'showPageNumbers', e.target.checked)}
                className="w-4 h-4 text-green-600"
              />
              <Label htmlFor="showPageNumbers" className="text-gray-600">Show Page Numbers</Label>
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
                value={config.invoice.prefix}
                onChange={(e) => updateConfig('invoice', 'prefix', e.target.value)}
                className="mt-1"
                placeholder="BT"
              />
            </div>
            
            <div className="space-y-3">
              <Label className="text-gray-700 font-medium">Include in Invoice</Label>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeClientDetails"
                  checked={config.invoice.includeClientDetails}
                  onChange={(e) => updateConfig('invoice', 'includeClientDetails', e.target.checked)}
                  className="w-4 h-4 text-orange-600"
                />
                <Label htmlFor="includeClientDetails" className="text-gray-600">Include Client Details</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includePaymentStatus"
                  checked={config.invoice.includePaymentStatus}
                  onChange={(e) => updateConfig('invoice', 'includePaymentStatus', e.target.checked)}
                  className="w-4 h-4 text-orange-600"
                />
                <Label htmlFor="includePaymentStatus" className="text-gray-600">Include Payment Status</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="includeQRCode"
                  checked={config.invoice.includeQRCode}
                  onChange={(e) => updateConfig('invoice', 'includeQRCode', e.target.checked)}
                  className="w-4 h-4 text-orange-600"
                />
                <Label htmlFor="includeQRCode" className="text-gray-600">Include QR Code</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 min-h-[600px]"
            style={{ backgroundColor: config.colors.background, color: config.colors.text }}
          >
            {/* Preview Invoice Layout */}
            <div>
              {/* Header Preview */}
              <div className="text-center mb-8 pb-4 border-b-2" style={{ borderColor: config.colors.primary }}>
                {(config.header.useBusinessLogo ? businessInfo.logoUrl : config.header.logoUrl) && (
                  <img 
                    src={config.header.useBusinessLogo ? businessInfo.logoUrl : config.header.logoUrl} 
                    alt="Logo" 
                    className="h-16 mx-auto mb-4"
                  />
                )}
                <h1 
                  className="font-bold mb-2" 
                  style={{ 
                    color: config.colors.primary,
                    fontSize: `${config.fonts.headerSize}px`
                  }}
                >
                  {config.header.customText}
                </h1>
                {config.header.showInvoiceNumber && (
                  <p style={{ fontSize: `${config.fonts.size}px` }}>
                    Invoice: {config.invoice.prefix}-12345678
                  </p>
                )}
                {config.header.showDate && (
                  <p style={{ fontSize: `${config.fonts.size}px` }}>
                    Date: {new Date().toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
              
              {/* Invoice Details Preview */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="font-bold mb-2" style={{ color: config.colors.primary, fontSize: `${config.fonts.headerSize - 2}px` }}>
                    FACTURE
                  </h3>
                  <p style={{ fontSize: `${config.fonts.size}px` }}>Numéro: {config.invoice.prefix}-12345678</p>
                  <p style={{ fontSize: `${config.fonts.size}px` }}>Date: {new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                {config.invoice.includeClientDetails && (
                  <div>
                    <h3 className="font-bold mb-2" style={{ color: config.colors.primary, fontSize: `${config.fonts.headerSize - 2}px` }}>
                      Professionnel
                    </h3>
                    <p style={{ fontSize: `${config.fonts.size}px` }}>Marie Dubois</p>
                    <p style={{ fontSize: `${config.fonts.size}px` }}>Code: BODY-MD78AB12</p>
                    <p style={{ fontSize: `${config.fonts.size}px` }}>Email: marie@example.com</p>
                  </div>
                )}
              </div>
              
              {/* Items Preview */}
              <div className="mb-8">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr style={{ backgroundColor: config.colors.primary + '20' }}>
                      <th 
                        className="border border-gray-300 p-2 text-left font-bold"
                        style={{ color: config.colors.primary, fontSize: `${config.fonts.size}px` }}
                      >
                        Description
                      </th>
                      <th 
                        className="border border-gray-300 p-2 text-right font-bold"
                        style={{ color: config.colors.primary, fontSize: `${config.fonts.size}px` }}
                      >
                        Crédits
                      </th>
                      <th 
                        className="border border-gray-300 p-2 text-right font-bold"
                        style={{ color: config.colors.primary, fontSize: `${config.fonts.size}px` }}
                      >
                        Prix
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 p-2" style={{ fontSize: `${config.fonts.size}px` }}>
                        Pack 10h - Forfait professionnel
                      </td>
                      <td className="border border-gray-300 p-2 text-right" style={{ fontSize: `${config.fonts.size}px` }}>
                        10h
                      </td>
                      <td className="border border-gray-300 p-2 text-right" style={{ fontSize: `${config.fonts.size}px` }}>
                        CHF 400
                      </td>
                    </tr>
                  </tbody>
                </table>
                
                <div className="text-right mt-4">
                  <p 
                    className="font-bold"
                    style={{ 
                      color: config.colors.primary,
                      fontSize: `${config.fonts.headerSize + 2}px`
                    }}
                  >
                    TOTAL: CHF 400
                  </p>
                </div>
              </div>
              
              {config.invoice.includePaymentStatus && (
                <div className="mb-8">
                  <p className="font-bold" style={{ color: config.colors.secondary, fontSize: `${config.fonts.size}px` }}>
                    ✓ STATUT: PAYÉ
                  </p>
                </div>
              )}
              
              {/* Footer Preview */}
              <div className="text-center pt-4 border-t-2" style={{ borderColor: config.colors.primary }}>
                {config.footer.imageUrl && (
                  <img 
                    src={config.footer.imageUrl} 
                    alt="Footer" 
                    className="h-12 mx-auto mb-4"
                  />
                )}
                <div 
                  className="whitespace-pre-line"
                  style={{ fontSize: `${config.fonts.footerSize}px` }}
                >
                  {config.footer.text}
                </div>
                {config.footer.showPageNumbers && (
                  <p className="mt-2" style={{ fontSize: `${config.fonts.footerSize}px` }}>
                    Page 1 of 1
                  </p>
                )}
              </div>
              
              {/* Watermark Preview */}
              {config.watermark.enabled && config.watermark.imageUrl && (
                <div 
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{ opacity: config.watermark.opacity }}
                >
                  <img 
                    src={config.watermark.imageUrl} 
                    alt="Watermark" 
                    className="max-w-full max-h-full"
                  />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
