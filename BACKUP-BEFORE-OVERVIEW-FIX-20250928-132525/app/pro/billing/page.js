'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from '@/hooks/useTranslation'
import { CreditCard, ArrowLeft, Crown, Download, Receipt, FileText, Package, TrendingUp, TrendingDown, Clock, CheckCircle, User } from 'lucide-react'

export default function ProBilling() {
  const router = useRouter()
  const { t, language, theme } = useTranslation()
  const [professional, setProfessional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [creditHistory, setCreditHistory] = useState([])
  const [invoices, setInvoices] = useState([])
  const [summary, setSummary] = useState(null)
  const [activeTab, setActiveTab] = useState('overview') // 'overview', 'history', 'invoices'
  const [loadingData, setLoadingData] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (professional) {
      fetchCreditHistory()
      fetchInvoices()
    }
  }, [professional])

  // Apply theme and language from useTranslation hook consistently
  useEffect(() => {
    if (!theme || !language) return
    
    // Apply theme and language globally to this page
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', language)
    
    console.log('🎨 Billing theme applied:', theme)
    console.log('🌍 Billing language applied:', language)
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

  const fetchCreditHistory = async () => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch('/api/pro/billing/credit-history', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setCreditHistory(data.entries)
        setSummary(data)
      }
    } catch (error) {
      console.error('Failed to fetch credit history:', error)
    }
  }

  const fetchInvoices = async () => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch('/api/pro/billing/invoices', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setInvoices(data.invoices)
      }
    } catch (error) {
      console.error('Failed to fetch invoices:', error)
    }
  }

  const downloadInvoice = async (invoiceId) => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch(`/api/pro/billing/invoice/${invoiceId}/pdf`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoice-${invoiceId}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  const downloadAllInvoices = async () => {
    const token = localStorage.getItem('pro_token')
    try {
      const response = await fetch('/api/pro/billing/download-all', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        alert(data.message + '\n\nThis feature will generate a ZIP file with all your invoices.')
      }
    } catch (error) {
      console.error('Download all failed:', error)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getEntryTypeIcon = (type) => {
    switch (type) {
      case 'PURCHASE':
        return <Package className="h-4 w-4 text-green-600" />
      case 'BOOKING':
        return <Clock className="h-4 w-4 text-blue-600" />
      case 'ADJUSTMENT':
        return <TrendingUp className="h-4 w-4 text-purple-600" />
      default:
        return <Receipt className="h-4 w-4 text-gray-600" />
    }
  }

  const getEntryTypeColor = (type) => {
    switch (type) {
      case 'PURCHASE':
        return 'text-green-600 bg-green-50'
      case 'BOOKING':
        return 'text-blue-600 bg-blue-50'
      case 'ADJUSTMENT':
        return 'text-purple-600 bg-purple-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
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
    <div className={`min-h-screen transition-colors ${
      theme === 'dark' 
        ? 'bg-gray-900' 
        : 'bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900'
    }`}>
      {/* Header */}
      <header className={`backdrop-blur-sm border-b transition-colors ${
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-black/30 border-emerald-500/20'
      }`}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => router.push('/pro/dashboard')}
                className={`border px-4 py-2 rounded-md transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' 
                    : 'bg-gray-800 hover:bg-gray-700 text-white border-gray-600'
                }`}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('dashboard')}
              </Button>
              <div className="flex items-center space-x-3">
                <Crown className="h-6 w-6 text-emerald-400" />
                <div>
                  <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
                    {t('billingInvoices')}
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
                <p className={`font-medium text-base ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
                  {professional?.nameFirst} {professional?.nameLast}
                </p>
                <p className={`text-base font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-300'}`}>
                  {professional?.proCode}
                </p>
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
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'overview' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('overview')}
            </Button>
            <Button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'history' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('creditHistory')}
            </Button>
            <Button
              onClick={() => setActiveTab('invoices')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'invoices' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : theme === 'dark'
                    ? 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
                    : 'bg-transparent text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {t('invoices')}
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className={`shadow-lg border transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white/95 border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <CreditCard className="h-8 w-8 text-emerald-600" />
                    <div className="ml-3">
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {summary?.currentBalance || 0}h
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {t('currentBalance')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`shadow-lg border transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white/95 border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div className="ml-3">
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {summary?.totalPurchases || 0}h
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {t('totalPurchased')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`shadow-lg border transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white/95 border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingDown className="h-8 w-8 text-blue-600" />
                    <div className="ml-3">
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {summary?.totalUsage || 0}h
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {t('totalUsed')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`shadow-lg border transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700' 
                  : 'bg-white/95 border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Receipt className="h-8 w-8 text-purple-600" />
                    <div className="ml-3">
                      <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {invoices?.length || 0}
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {t('totalInvoices')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={theme === 'dark' ? 'text-white' : 'text-gray-800'}>
                  {language === 'fr' ? 'Actions Rapides' : 'Quick Actions'}
                </CardTitle>
                <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {language === 'fr' 
                    ? 'Téléchargez vos factures et gérez vos informations de facturation'
                    : 'Download invoices and manage your billing information'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-4">
                  <Button
                    onClick={downloadAllInvoices}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-md transition-colors flex items-center"
                  >
                    <Download className="h-5 w-5 mr-2" />
                    {t('downloadAllZip')}
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('invoices')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md transition-colors flex items-center"
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    {language === 'fr' ? 'Voir les Factures Individuelles' : 'View Individual Invoices'}
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('history')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-md transition-colors flex items-center"
                  >
                    <Receipt className="h-5 w-5 mr-2" />
                    {language === 'fr' ? 'Voir l\'Historique des Crédits' : 'View Credit History'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                  <Receipt className="h-6 w-6 mr-2 text-purple-600" />
                  {t('creditHistory')}
                </CardTitle>
                <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                  {t('completeLedger')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {creditHistory.length > 0 ? (
                  <div className="space-y-3">
                    {creditHistory.map((entry, index) => (
                      <div key={index} className={`flex items-center justify-between p-4 border rounded-lg hover:bg-opacity-50 transition-colors ${
                        theme === 'dark' 
                          ? 'border-gray-600 hover:bg-gray-700' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center space-x-4">
                          {getEntryTypeIcon(entry.type)}
                          <div className="flex-1">
                            <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              {entry.enhancedDescription || entry.description || entry.reason}
                            </p>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                              {formatDate(entry.createdAt)} • {entry.type}
                            </p>
                            {/* Show booking details if available */}
                            {entry.bookingDetails && (
                              <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                📅 {formatDate(entry.bookingDetails.date)} • 🕐 {entry.bookingDetails.startTime}–{entry.bookingDetails.endTime} • 🏠 {entry.bookingDetails.roomName}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold text-lg ${entry.deltaHours >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {entry.deltaHours >= 0 ? '+' : ''}{entry.deltaHours}h
                          </p>
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                            {language === 'fr' ? 'Solde' : 'Balance'}: {entry.runningBalance}h
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {t('noCreditHistory')}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <Card className={`shadow-lg border transition-colors ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white/95 border-gray-200'
            }`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className={`flex items-center ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                      <FileText className="h-6 w-6 mr-2 text-blue-600" />
                      {t('invoicesPdfDownloads')}
                    </CardTitle>
                    <CardDescription className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {t('downloadIndividualInvoices')}
                    </CardDescription>
                  </div>
                  <Button
                    onClick={downloadAllInvoices}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md transition-colors flex items-center"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {t('downloadAllZip')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {invoices.length > 0 ? (
                  <div className="space-y-3">
                    {invoices.map((invoice, index) => (
                      <div key={index} className={`flex items-center justify-between p-4 border rounded-lg hover:bg-opacity-50 transition-colors ${
                        theme === 'dark' 
                          ? 'border-gray-600 hover:bg-gray-700' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <FileText className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              {invoice.invoiceNumber}
                            </p>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                              {invoice.description}
                            </p>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                              {formatDate(invoice.date)} • {invoice.hoursIncluded}h
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex items-center space-x-4">
                          <div>
                            <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              CHF {invoice.priceCHF}
                            </p>
                            <div className="flex items-center">
                              <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                              <span className="text-sm text-green-600">{t('paid')}</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => downloadInvoice(invoice.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors flex items-center"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            PDF
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                      {t('noInvoicesAvailable')}
                    </p>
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