'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import AdminImageUpload from '@/components/AdminImageUpload'
import { 
  Gift,
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  Settings,
  Image as ImageIcon,
  Loader2,
  QrCode,
  Download,
  Eye,
  Calendar,
  Users,
  CreditCard,
  Star,
  Clock,
  DollarSign,
  Hash,
  Mail,
  FileText,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react'

export default function GiftCardsModule() {
  const [giftCards, setGiftCards] = useState([])
  const [services, setServices] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  
  // Gift Cards Module loaded
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [editingGiftCard, setEditingGiftCard] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Default gift card categories
  const defaultCategories = [
    { id: 'fixed-amount', name: 'Fixed Amount', slug: 'fixed-amount' },
    { id: 'experience', name: 'Experience', slug: 'experience' }
  ]

  // Form state
  const [giftCardForm, setGiftCardForm] = useState({
    id: null,
    title: '',
    description: '',
    category: 'fixed-amount',
    amount: 100,
    linkedServiceId: '',
    linkedService: null,
    totalSessions: 1,
    usedSessions: 0,
    remainingSessions: 1,
    giftCode: '',
    qrCode: '',
    expiryDate: '',
    holderName: '',
    holderEmail: '',
    personalMessage: '',
    status: 'active',
    image: '',
    isActive: true,
    displayOrder: 0
  })

  // Category management state
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: ''
  })

  // Load data on component mount
  useEffect(() => {
    loadGiftCards()
    loadServices()
    loadCategories()
  }, [])

  const loadGiftCards = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/giftcards')
      if (response.ok) {
        const data = await response.json()
        setGiftCards(data)
      }
    } catch (error) {
      console.error('Error loading gift cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadServices = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setServices(data.filter(service => service.isActive !== false))
      }
    } catch (error) {
      console.error('Error loading services:', error)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/admin/giftcard-categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.length > 0 ? data : defaultCategories)
      } else {
        setCategories(defaultCategories)
      }
    } catch (error) {
      console.error('Error loading categories:', error)
      setCategories(defaultCategories)
    }
  }

  const generateGiftCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = ''
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  const resetForm = () => {
    const newCode = generateGiftCode()
    setGiftCardForm({
      id: null,
      title: '',
      description: '',
      category: 'fixed-amount',
      amount: 100,
      linkedServiceId: '',
      linkedService: null,
      totalSessions: 1,
      usedSessions: 0,
      remainingSessions: 1,
      giftCode: newCode,
      qrCode: `https://spa.bodytemple.com/validate/${newCode}`,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
      holderName: '',
      holderEmail: '',
      personalMessage: '',
      status: 'active',
      image: '',
      isActive: true,
      displayOrder: 0
    })
  }

  const handleCreate = () => {
    resetForm()
    setEditingGiftCard(null)
    setShowForm(true)
  }

  const handleEdit = (giftCard) => {
    setGiftCardForm({
      id: giftCard.id,
      title: giftCard.title || '',
      description: giftCard.description || '',
      category: giftCard.category || 'fixed-amount',
      amount: giftCard.amount || 100,
      linkedServiceId: giftCard.linkedServiceId || '',
      linkedService: giftCard.linkedService || null,
      totalSessions: giftCard.totalSessions || 1,
      usedSessions: giftCard.usedSessions || 0,
      remainingSessions: giftCard.remainingSessions || 1,
      giftCode: giftCard.giftCode || '',
      qrCode: giftCard.qrCode || '',
      expiryDate: giftCard.expiryDate ? giftCard.expiryDate.split('T')[0] : '',
      holderName: giftCard.holderName || '',
      holderEmail: giftCard.holderEmail || '',
      personalMessage: giftCard.personalMessage || '',
      status: giftCard.status || 'active',
      image: giftCard.image || '',
      isActive: giftCard.isActive !== false,
      displayOrder: giftCard.displayOrder || 0
    })
    setEditingGiftCard(giftCard)
    setShowForm(true)
  }

  const handleServiceChange = (serviceId) => {
    const service = services.find(s => s.id === serviceId)
    if (service) {
      const primaryDuration = service.durations?.[0] || { duration: 60, price: 120 }
      setGiftCardForm(prev => ({
        ...prev,
        linkedServiceId: serviceId,
        linkedService: service,
        title: service.name,
        description: service.description,
        amount: primaryDuration.price,
        totalSessions: 1,
        remainingSessions: 1
      }))
    }
  }

  const handleSave = async () => {
    if (!giftCardForm.title.trim()) {
      alert('Gift card title is required')
      return
    }

    if (giftCardForm.category === 'experience' && !giftCardForm.linkedServiceId) {
      alert('Please select a service for experience gift cards')
      return
    }

    if (giftCardForm.category === 'fixed-amount' && (!giftCardForm.amount || giftCardForm.amount <= 0)) {
      alert('Amount must be greater than 0 for fixed amount gift cards')
      return
    }

    setLoading(true)
    try {
      const method = editingGiftCard ? 'PUT' : 'POST'
      const url = editingGiftCard 
        ? `/api/admin/giftcards/${editingGiftCard.id}` 
        : '/api/admin/giftcards'
      
      // Calculate remaining sessions
      const remainingSessions = Math.max(0, giftCardForm.totalSessions - giftCardForm.usedSessions)
      
      const giftCardData = {
        title: giftCardForm.title.trim(),
        description: giftCardForm.description.trim(),
        category: giftCardForm.category,
        amount: giftCardForm.category === 'fixed-amount' ? parseInt(giftCardForm.amount) : 0,
        linkedServiceId: giftCardForm.linkedServiceId || null,
        linkedService: giftCardForm.linkedService,
        totalSessions: parseInt(giftCardForm.totalSessions),
        usedSessions: parseInt(giftCardForm.usedSessions),
        remainingSessions: remainingSessions,
        giftCode: giftCardForm.giftCode,
        qrCode: giftCardForm.qrCode,
        expiryDate: giftCardForm.expiryDate ? new Date(giftCardForm.expiryDate).toISOString() : null,
        holderName: giftCardForm.holderName.trim(),
        holderEmail: giftCardForm.holderEmail.trim(),
        personalMessage: giftCardForm.personalMessage.trim(),
        status: remainingSessions <= 0 ? 'used' : 
                (giftCardForm.expiryDate && new Date(giftCardForm.expiryDate) < new Date()) ? 'expired' : 
                'active',
        image: giftCardForm.image,
        isActive: giftCardForm.isActive,
        displayOrder: giftCardForm.displayOrder
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(giftCardData)
      })
      
      if (response.ok) {
        await loadGiftCards()
        setShowForm(false)
        resetForm()
        setEditingGiftCard(null)
        alert(editingGiftCard ? 'Gift card updated successfully!' : 'Gift card created successfully!')
      } else {
        const error = await response.text()
        alert(`Error saving gift card: ${error}`)
      }
    } catch (error) {
      console.error('Error saving gift card:', error)
      alert('Error saving gift card. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (giftCard) => {
    if (!confirm(`Are you sure you want to delete gift card "${giftCard.title}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/giftcards/${giftCard.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadGiftCards()
        alert('Gift card deleted successfully!')
      } else {
        alert('Error deleting gift card. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting gift card:', error)
      alert('Error deleting gift card. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGeneratePDF = async (giftCard) => {
    try {
      const response = await fetch(`/api/giftcards/${giftCard.id}/pdf`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `gift-card-${giftCard.giftCode}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        alert('PDF downloaded successfully!')
      } else {
        alert('Error generating PDF. Please try again.')
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error generating PDF. Please try again.')
    }
  }

  const handleSendEmail = async (giftCard) => {
    const recipientEmail = prompt('Enter recipient email address:')
    if (!recipientEmail) return
    
    const recipientName = prompt('Enter recipient name (optional):') || ''
    const senderName = prompt('Enter sender name (optional):') || ''
    const customMessage = prompt('Enter custom message (optional):') || ''
    
    try {
      const response = await fetch(`/api/giftcards/${giftCard.id}/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail,
          recipientName,
          senderName,
          customMessage
        })
      })
      
      if (response.ok) {
        const result = await response.json()
        alert(`Email functionality ready! ${result.message}`)
      } else {
        const error = await response.json()
        alert(`Error sending email: ${error.error}`)
      }
    } catch (error) {
      console.error('Error sending email:', error)
      alert('Error sending email. Please try again.')
    }
  }

  const saveCategory = async () => {
    if (!categoryForm.name.trim()) {
      alert('Category name is required')
      return
    }

    try {
      const slug = categoryForm.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      const newCategory = {
        id: slug,
        name: categoryForm.name.trim(),
        slug: slug
      }

      const response = await fetch('/api/admin/giftcard-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategory)
      })

      if (response.ok) {
        await loadCategories()
        setCategoryForm({ name: '', slug: '' })
        alert('Category added successfully!')
      } else {
        alert('Error adding category. Please try again.')
      }
    } catch (error) {
      console.error('Error adding category:', error)
      alert('Error adding category. Please try again.')
    }
  }

  // Filter gift cards
  const filteredGiftCards = giftCards.filter(giftCard => {
    let matches = true
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      matches = matches && (
        giftCard.title?.toLowerCase().includes(searchLower) ||
        giftCard.giftCode?.toLowerCase().includes(searchLower) ||
        giftCard.holderName?.toLowerCase().includes(searchLower) ||
        giftCard.holderEmail?.toLowerCase().includes(searchLower)
      )
    }

    if (selectedCategory !== 'all') {
      matches = matches && giftCard.category === selectedCategory
    }

    if (selectedStatus !== 'all') {
      matches = matches && giftCard.status === selectedStatus
    }

    if (typeFilter !== 'all') {
      if (typeFilter === 'gift') {
        matches = matches && giftCard.category === 'fixed-amount'
      } else if (typeFilter === 'gift-experience') {
        matches = matches && giftCard.category === 'experience'
      }
    }

    return matches
  })

  // Get category display name
  const getCategoryName = (categorySlug) => {
    const category = categories.find(cat => cat.id === categorySlug || cat.slug === categorySlug)
    return category ? category.name : categorySlug
  }

  // Get status color and icon
  const getStatusDisplay = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return { color: 'bg-green-500 text-white', icon: <CheckCircle className="h-3 w-3" /> }
      case 'used':
        return { color: 'bg-gray-500 text-white', icon: <CheckCircle className="h-3 w-3" /> }
      case 'expired':
        return { color: 'bg-red-500 text-white', icon: <XCircle className="h-3 w-3" /> }
      default:
        return { color: 'bg-blue-500 text-white', icon: <AlertCircle className="h-3 w-3" /> }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gift Cards Management</h2>
          <p className="text-gray-600">Manage gift cards and experience vouchers</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={() => setShowCategoryManager(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Manage Categories
          </Button>
          <Button 
            className="text-white" 
            style={{ backgroundColor: '#046A38' }}
            onClick={handleCreate}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Gift Card
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
            <Input
              placeholder="Search gift cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="used">Used</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="gift">Gift Cards</SelectItem>
              <SelectItem value="gift-experience">Experience Cards</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex space-x-4">
          <Badge variant="secondary">
            Total: {giftCards.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {giftCards.filter(g => g.status === 'active').length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Used: {giftCards.filter(g => g.status === 'used').length}
          </Badge>
          <Badge className="bg-red-100 text-red-800">
            Expired: {giftCards.filter(g => g.status === 'expired').length}
          </Badge>
        </div>
      </div>

      {/* Gift Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGiftCards.map(giftCard => {
          const statusDisplay = getStatusDisplay(giftCard.status)
          
          return (
            <Card key={giftCard.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                {/* Gift Card Image */}
                <div className="mb-4">
                  {giftCard.image ? (
                    <img
                      src={giftCard.image}
                      alt={giftCard.title}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Gift className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Gift Card Info */}
                <div className="mb-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-lg">{giftCard.title}</h4>
                    <Badge className={statusDisplay.color}>
                      {statusDisplay.icon}
                      <span className="ml-1 capitalize">{giftCard.status}</span>
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="secondary">
                      {giftCard.category === 'fixed-amount' ? <CreditCard className="h-3 w-3 mr-1" /> : <Star className="h-3 w-3 mr-1" />}
                      {getCategoryName(giftCard.category)}
                    </Badge>
                  </div>

                  {giftCard.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {giftCard.description}
                    </p>
                  )}
                </div>

                {/* Gift Card Details */}
                <div className="mb-4 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center">
                      <Hash className="h-3 w-3 mr-1" />
                      Code:
                    </span>
                    <span className="font-mono font-medium">{giftCard.giftCode}</span>
                  </div>
                  
                  {giftCard.category === 'fixed-amount' ? (
                    <div className="flex justify-between items-center text-sm">
                      <span>Amount:</span>
                      <span className="font-medium">CHF {giftCard.amount}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-sm">
                      <span className="flex items-center">
                        <Users className="h-3 w-3 mr-1" />
                        Sessions:
                      </span>
                      <span className="font-medium">{giftCard.remainingSessions}/{giftCard.totalSessions}</span>
                    </div>
                  )}

                  {giftCard.expiryDate && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        Expires:
                      </span>
                      <span className="font-medium">
                        {new Date(giftCard.expiryDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  )}

                  {giftCard.holderName && (
                    <div className="flex justify-between items-center text-sm">
                      <span>Holder:</span>
                      <span className="font-medium">{giftCard.holderName}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleGeneratePDF(giftCard)}
                      className="h-8 px-2"
                      title="Download PDF"
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSendEmail(giftCard)}
                      className="h-8 px-2"
                      title="Send by Email"
                    >
                      <Mail className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => alert(`QR Code URL: ${giftCard.qrCode}\n\nScan this QR code to validate the gift card.`)}
                      className="h-8 px-2"
                      title="Show QR Code"
                    >
                      <QrCode className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(giftCard)}
                      disabled={loading}
                      className="h-8 w-8 p-0 flex items-center justify-center"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(giftCard)}
                      disabled={loading}
                      className="h-8 w-8 p-0 flex items-center justify-center text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredGiftCards.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Gift className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' || typeFilter !== 'all' ? 'No gift cards found' : 'No gift cards yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Get started by creating your first gift card'
              }
            </p>
            {!searchTerm && selectedCategory === 'all' && selectedStatus === 'all' && typeFilter === 'all' && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Gift Card
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Gift Card Modal */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingGiftCard ? 'Edit Gift Card' : 'Create New Gift Card'}
              </DialogTitle>
              <DialogDescription>
                {editingGiftCard 
                  ? 'Update gift card information and settings'
                  : 'Create a new gift card or experience voucher'
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="giftCardTitle">Title *</Label>
                  <Input
                    id="giftCardTitle"
                    value={giftCardForm.title}
                    onChange={(e) => setGiftCardForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter gift card title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={giftCardForm.category} 
                    onValueChange={(value) => setGiftCardForm(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={giftCardForm.description}
                  onChange={(e) => setGiftCardForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the gift card..."
                  rows={3}
                />
              </div>

              {/* Category-specific fields */}
              {giftCardForm.category === 'fixed-amount' ? (
                <div>
                  <Label htmlFor="amount">Amount (CHF) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={giftCardForm.amount}
                    onChange={(e) => setGiftCardForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="100"
                    min="1"
                    required
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="linkedService">Linked Service *</Label>
                  <Select 
                    value={giftCardForm.linkedServiceId} 
                    onValueChange={handleServiceChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a service" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map(service => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} - CHF {service.durations?.[0]?.price || 0}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Gift Code and QR */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="giftCode">Gift Code *</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="giftCode"
                      value={giftCardForm.giftCode}
                      onChange={(e) => setGiftCardForm(prev => ({ ...prev, giftCode: e.target.value.toUpperCase() }))}
                      placeholder="AUTO123"
                      maxLength={10}
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const newCode = generateGiftCode()
                        setGiftCardForm(prev => ({ 
                          ...prev, 
                          giftCode: newCode, 
                          qrCode: `https://spa.bodytemple.com/validate/${newCode}`
                        }))
                      }}
                    >
                      Generate
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="qrCode">QR Code URL</Label>
                  <Input
                    id="qrCode"
                    value={giftCardForm.qrCode}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
              </div>

              {/* Sessions and Expiry */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="totalSessions">Total Sessions</Label>
                  <Input
                    id="totalSessions"
                    type="number"
                    value={giftCardForm.totalSessions}
                    onChange={(e) => {
                      const total = parseInt(e.target.value) || 0
                      const used = giftCardForm.usedSessions
                      setGiftCardForm(prev => ({ 
                        ...prev, 
                        totalSessions: total,
                        remainingSessions: Math.max(0, total - used)
                      }))
                    }}
                    placeholder="1"
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="usedSessions">Used Sessions</Label>
                  <Input
                    id="usedSessions"
                    type="number"
                    value={giftCardForm.usedSessions}
                    onChange={(e) => {
                      const used = parseInt(e.target.value) || 0
                      const total = giftCardForm.totalSessions
                      setGiftCardForm(prev => ({ 
                        ...prev, 
                        usedSessions: used,
                        remainingSessions: Math.max(0, total - used)
                      }))
                    }}
                    placeholder="0"
                    min="0"
                    max={giftCardForm.totalSessions}
                  />
                </div>
                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={giftCardForm.expiryDate}
                    onChange={(e) => setGiftCardForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                  />
                </div>
              </div>

              {/* Holder Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="holderName">Holder Name</Label>
                  <Input
                    id="holderName"
                    value={giftCardForm.holderName}
                    onChange={(e) => setGiftCardForm(prev => ({ ...prev, holderName: e.target.value }))}
                    placeholder="Gift recipient name"
                  />
                </div>
                <div>
                  <Label htmlFor="holderEmail">Holder Email</Label>
                  <Input
                    id="holderEmail"
                    type="email"
                    value={giftCardForm.holderEmail}
                    onChange={(e) => setGiftCardForm(prev => ({ ...prev, holderEmail: e.target.value }))}
                    placeholder="recipient@example.com"
                  />
                </div>
              </div>

              {/* Personal Message */}
              <div>
                <Label htmlFor="personalMessage">Personal Message</Label>
                <Textarea
                  id="personalMessage"
                  value={giftCardForm.personalMessage}
                  onChange={(e) => setGiftCardForm(prev => ({ ...prev, personalMessage: e.target.value }))}
                  placeholder="Personal message for the gift card..."
                  rows={2}
                />
              </div>

              {/* Image Upload */}
              <AdminImageUpload
                label="Gift Card Image"
                value={giftCardForm.image}
                onChange={(image) => setGiftCardForm(prev => ({ ...prev, image }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Status */}
              <div className="flex items-center justify-between">
                <div>
                  <Label>Status</Label>
                  <p className="text-sm text-gray-600">
                    Active gift cards can be used for bookings
                  </p>
                </div>
                <Switch
                  checked={giftCardForm.isActive}
                  onCheckedChange={(checked) => setGiftCardForm(prev => ({ ...prev, isActive: checked }))}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowForm(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={loading || !giftCardForm.title.trim() || !giftCardForm.giftCode.trim()}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (editingGiftCard ? 'Update Gift Card' : 'Create Gift Card')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Category Manager Modal */}
      {showCategoryManager && (
        <Dialog open={showCategoryManager} onOpenChange={() => setShowCategoryManager(false)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Manage Gift Card Categories</DialogTitle>
              <DialogDescription>
                Add new gift card categories
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Add New Category */}
              <div>
                <Label htmlFor="categoryName">New Category Name</Label>
                <Input
                  id="categoryName"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter category name"
                />
              </div>

              {/* Current Categories */}
              <div>
                <Label>Current Categories</Label>
                <div className="space-y-2 mt-2 max-h-48 overflow-y-auto">
                  {categories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center">
                        {category.id === 'fixed-amount' ? <CreditCard className="h-3 w-3 mr-2" /> : <Star className="h-3 w-3 mr-2" />}
                        <span>{category.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {giftCards.filter(g => g.category === category.id).length} cards
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCategoryManager(false)}
                >
                  Close
                </Button>
                <Button 
                  onClick={saveCategory}
                  disabled={!categoryForm.name.trim()}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}