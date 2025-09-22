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
  Star,
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  Settings,
  Image as ImageIcon,
  Loader2,
  PlusCircle,
  Minus,
  Calendar,
  Users,
  Award,
  TrendingUp
} from 'lucide-react'

export default function SubscriptionsModule() {
  const [subscriptions, setSubscriptions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [editingSubscription, setEditingSubscription] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Default subscription categories
  const defaultCategories = [
    { id: 'monthly', name: 'Monthly Subscriptions', slug: 'monthly' },
    { id: 'annual', name: 'Annual Subscriptions', slug: 'annual' },
    { id: 'pack', name: 'Packs', slug: 'pack' }
  ]

  // Form state
  const [subscriptionForm, setSubscriptionForm] = useState({
    id: null,
    title: '',
    description: '',
    category: 'pack',
    sessions: 10,
    validityMonths: 12,
    priceOptions: [{ sessions: 10, price: 1000, originalPrice: 1200, savings: 200 }],
    image: '',
    isActive: true,
    isPopular: false,
    displayOrder: 0
  })

  // Category management state
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: ''
  })

  // Load data on component mount
  useEffect(() => {
    loadSubscriptions()
    loadCategories()
  }, [])

  const loadSubscriptions = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data)
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/admin/subscription-categories')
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

  const resetForm = () => {
    setSubscriptionForm({
      id: null,
      title: '',
      description: '',
      category: 'pack',
      sessions: 10,
      validityMonths: 12,
      priceOptions: [{ sessions: 10, price: 1000, originalPrice: 1200, savings: 200 }],
      image: '',
      isActive: true,
      isPopular: false,
      displayOrder: 0
    })
  }

  const handleCreate = () => {
    resetForm()
    setEditingSubscription(null)
    setShowForm(true)
  }

  const handleEdit = (subscription) => {
    setSubscriptionForm({
      id: subscription.id,
      title: subscription.title || '',
      description: subscription.description || '',
      category: subscription.category || 'pack',
      sessions: subscription.sessions || 10,
      validityMonths: subscription.validityMonths || 12,
      priceOptions: subscription.priceOptions || [{ sessions: 10, price: 1000, originalPrice: 1200, savings: 200 }],
      image: subscription.image || '',
      isActive: subscription.isActive !== false,
      isPopular: subscription.isPopular || false,
      displayOrder: subscription.displayOrder || 0
    })
    setEditingSubscription(subscription)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!subscriptionForm.title.trim()) {
      alert('Subscription title is required')
      return
    }

    if (subscriptionForm.priceOptions.length === 0) {
      alert('At least one price option is required')
      return
    }

    setLoading(true)
    try {
      const method = editingSubscription ? 'PUT' : 'POST'
      const url = editingSubscription 
        ? `/api/admin/subscriptions/${editingSubscription.id}` 
        : '/api/admin/subscriptions'
      
      const subscriptionData = {
        title: subscriptionForm.title.trim(),
        description: subscriptionForm.description.trim(),
        category: subscriptionForm.category,
        sessions: subscriptionForm.sessions,
        validityMonths: subscriptionForm.validityMonths,
        priceOptions: subscriptionForm.priceOptions,
        image: subscriptionForm.image,
        isActive: subscriptionForm.isActive,
        isPopular: subscriptionForm.isPopular,
        displayOrder: subscriptionForm.displayOrder
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscriptionData)
      })
      
      if (response.ok) {
        await loadSubscriptions()
        setShowForm(false)
        resetForm()
        setEditingSubscription(null)
        alert(editingSubscription ? 'Subscription updated successfully!' : 'Subscription created successfully!')
      } else {
        const error = await response.text()
        alert(`Error saving subscription: ${error}`)
      }
    } catch (error) {
      console.error('Error saving subscription:', error)
      alert('Error saving subscription. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (subscription) => {
    if (!confirm(`Are you sure you want to delete "${subscription.title}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/subscriptions/${subscription.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadSubscriptions()
        alert('Subscription deleted successfully!')
      } else {
        alert('Error deleting subscription. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting subscription:', error)
      alert('Error deleting subscription. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (subscription) => {
    setStatusUpdating(subscription.id)
    try {
      const updateData = {
        title: subscription.title,
        description: subscription.description || '',
        category: subscription.category,
        sessions: subscription.sessions || 10,
        validityMonths: subscription.validityMonths || 12,
        priceOptions: subscription.priceOptions || [{ sessions: 10, price: 1000, originalPrice: 1200, savings: 200 }],
        image: subscription.image || '',
        isActive: !subscription.isActive,
        isPopular: subscription.isPopular || false,
        displayOrder: subscription.displayOrder || 0
      }

      const response = await fetch(`/api/admin/subscriptions/${subscription.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      
      if (response.ok) {
        await loadSubscriptions()
      } else {
        const errorText = await response.text()
        console.error('Error updating subscription status:', errorText)
        alert(`Error updating subscription status: ${errorText}`)
      }
    } catch (error) {
      console.error('Error updating subscription status:', error)
      alert('Error updating subscription status. Please try again.')
    } finally {
      setStatusUpdating(null)
    }
  }

  const addPriceOption = () => {
    setSubscriptionForm(prev => ({
      ...prev,
      priceOptions: [...prev.priceOptions, { sessions: 20, price: 1800, originalPrice: 2200, savings: 400 }]
    }))
  }

  const removePriceOption = (index) => {
    if (subscriptionForm.priceOptions.length > 1) {
      setSubscriptionForm(prev => ({
        ...prev,
        priceOptions: prev.priceOptions.filter((_, i) => i !== index)
      }))
    }
  }

  const updatePriceOption = (index, field, value) => {
    setSubscriptionForm(prev => ({
      ...prev,
      priceOptions: prev.priceOptions.map((option, i) => {
        if (i === index) {
          const updated = { ...option, [field]: parseInt(value) || 0 }
          // Auto-calculate savings when originalPrice or price changes
          if (field === 'originalPrice' || field === 'price') {
            updated.savings = Math.max(0, (updated.originalPrice || 0) - (updated.price || 0))
          }
          return updated
        }
        return option
      })
    }))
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

      const response = await fetch('/api/admin/subscription-categories', {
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

  // Filter subscriptions
  const filteredSubscriptions = subscriptions.filter(subscription => {
    let matches = true
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      matches = matches && (
        subscription.title?.toLowerCase().includes(searchLower) ||
        subscription.description?.toLowerCase().includes(searchLower)
      )
    }

    if (selectedCategory !== 'all') {
      matches = matches && subscription.category === selectedCategory
    }

    return matches
  })

  // Get category display name
  const getCategoryName = (categorySlug) => {
    const category = categories.find(cat => cat.id === categorySlug || cat.slug === categorySlug)
    return category ? category.name : categorySlug
  }

  // Get category icon
  const getCategoryIcon = (categorySlug) => {
    switch (categorySlug) {
      case 'monthly': return <Calendar className="h-3 w-3" />
      case 'annual': return <Award className="h-3 w-3" />
      case 'pack': return <Users className="h-3 w-3" />
      default: return <Star className="h-3 w-3" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Subscriptions & Packs Management</h2>
          <p className="text-gray-600">Manage subscription plans and service packages</p>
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
            Add New Subscription
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
            <Input
              placeholder="Search subscriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by category" />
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
        </div>
        <div className="flex space-x-4">
          <Badge variant="secondary">
            Total: {subscriptions.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {subscriptions.filter(s => s.isActive !== false).length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Inactive: {subscriptions.filter(s => s.isActive === false).length}
          </Badge>
        </div>
      </div>

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSubscriptions.map(subscription => (
          <Card key={subscription.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Subscription Image */}
              <div className="mb-4">
                {subscription.image ? (
                  <img
                    src={subscription.image}
                    alt={subscription.title}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Subscription Info */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-lg">{subscription.title}</h4>
                  <div className="flex space-x-1">
                    {subscription.isPopular && (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Star className="h-3 w-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <Badge variant="secondary" className="flex items-center">
                    {getCategoryIcon(subscription.category)}
                    <span className="ml-1">{getCategoryName(subscription.category)}</span>
                  </Badge>
                </div>
                {subscription.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {subscription.description}
                  </p>
                )}
              </div>

              {/* Price Options */}
              <div className="mb-4">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Price Options</Label>
                <div className="space-y-1 mt-1">
                  {subscription.priceOptions?.map((option, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <span className="flex items-center">
                        <Users className="h-3 w-3 mr-1" />
                        {option.sessions} sessions
                      </span>
                      <div className="text-right">
                        <span className="font-medium">CHF {option.price}</span>
                        {option.savings > 0 && (
                          <div className="text-xs text-green-600">
                            <TrendingUp className="h-2 w-2 inline mr-1" />
                            Save CHF {option.savings}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Valid for {subscription.validityMonths} months
                </div>
              </div>

              {/* Status and Actions - Fixed Alignment */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex items-center space-x-2">
                  {statusUpdating === subscription.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Switch
                      checked={subscription.isActive !== false}
                      onCheckedChange={() => handleToggleStatus(subscription)}
                      disabled={loading}
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {subscription.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(subscription)}
                    disabled={loading}
                    className="h-8 w-8 p-0 flex items-center justify-center"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(subscription)}
                    disabled={loading}
                    className="h-8 w-8 p-0 flex items-center justify-center text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredSubscriptions.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || selectedCategory !== 'all' ? 'No subscriptions found' : 'No subscriptions yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Get started by adding your first subscription or pack'
              }
            </p>
            {!searchTerm && selectedCategory === 'all' && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Subscription
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Subscription Modal */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSubscription ? 'Edit Subscription' : 'Add New Subscription'}
              </DialogTitle>
              <DialogDescription>
                {editingSubscription 
                  ? 'Update subscription information and pricing'
                  : 'Add a new subscription or pack to your offerings'
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subscriptionTitle">Title *</Label>
                  <Input
                    id="subscriptionTitle"
                    value={subscriptionForm.title}
                    onChange={(e) => setSubscriptionForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter subscription title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={subscriptionForm.category} 
                    onValueChange={(value) => setSubscriptionForm(prev => ({ ...prev, category: value }))}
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
                  value={subscriptionForm.description}
                  onChange={(e) => setSubscriptionForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the subscription or pack..."
                  rows={3}
                />
              </div>

              {/* Image Upload */}
              <AdminImageUpload
                label="Subscription Image"
                value={subscriptionForm.image}
                onChange={(image) => setSubscriptionForm(prev => ({ ...prev, image }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Duration & Validity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="validityMonths">Validity (months) *</Label>
                  <Input
                    id="validityMonths"
                    type="number"
                    value={subscriptionForm.validityMonths}
                    onChange={(e) => setSubscriptionForm(prev => ({ ...prev, validityMonths: e.target.value }))}
                    placeholder="12"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sessions">Default Sessions</Label>
                  <Input
                    id="sessions"
                    type="number"
                    value={subscriptionForm.sessions}
                    onChange={(e) => setSubscriptionForm(prev => ({ ...prev, sessions: e.target.value }))}
                    placeholder="10"
                    min="1"
                  />
                </div>
              </div>

              {/* Price Options */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <Label>Price Options *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addPriceOption}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add Option
                  </Button>
                </div>
                <div className="space-y-3">
                  {subscriptionForm.priceOptions.map((option, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                      <div className="flex-1">
                        <Label className="text-xs">Sessions</Label>
                        <Input
                          type="number"
                          value={option.sessions}
                          onChange={(e) => updatePriceOption(index, 'sessions', e.target.value)}
                          placeholder="10"
                          min="1"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Price (CHF)</Label>
                        <Input
                          type="number"
                          value={option.price}
                          onChange={(e) => updatePriceOption(index, 'price', e.target.value)}
                          placeholder="1000"
                          min="0"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Original Price (CHF)</Label>
                        <Input
                          type="number"
                          value={option.originalPrice}
                          onChange={(e) => updatePriceOption(index, 'originalPrice', e.target.value)}
                          placeholder="1200"
                          min="0"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Savings (auto)</Label>
                        <Input
                          type="number"
                          value={option.savings}
                          readOnly
                          className="bg-gray-50"
                        />
                      </div>
                      {subscriptionForm.priceOptions.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removePriceOption(index)}
                          className="mt-6"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Popular Subscription</Label>
                    <p className="text-sm text-gray-600">
                      Featured on homepage
                    </p>
                  </div>
                  <Switch
                    checked={subscriptionForm.isPopular}
                    onCheckedChange={(checked) => setSubscriptionForm(prev => ({ ...prev, isPopular: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Status</Label>
                    <p className="text-sm text-gray-600">
                      Active subscriptions appear on website
                    </p>
                  </div>
                  <Switch
                    checked={subscriptionForm.isActive}
                    onCheckedChange={(checked) => setSubscriptionForm(prev => ({ ...prev, isActive: checked }))}
                  />
                </div>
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
                  disabled={loading || !subscriptionForm.title.trim() || subscriptionForm.priceOptions.length === 0}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (editingSubscription ? 'Update Subscription' : 'Create Subscription')}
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
              <DialogTitle>Manage Subscription Categories</DialogTitle>
              <DialogDescription>
                Add new subscription categories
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
                        {getCategoryIcon(category.id)}
                        <span className="ml-2">{category.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {subscriptions.filter(s => s.category === category.id).length} items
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