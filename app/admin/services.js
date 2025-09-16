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
  Scissors,
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  X,
  Star,
  Clock,
  DollarSign,
  Tag,
  Image as ImageIcon,
  Loader2,
  Settings,
  PlusCircle,
  Minus
} from 'lucide-react'

export default function ServicesModule() {
  const [services, setServices] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [editingService, setEditingService] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Default categories
  const defaultCategories = [
    { id: 'classique', name: 'Classic Treatment', slug: 'classique' },
    { id: 'therapeutique', name: 'Therapeutic Treatment', slug: 'therapeutique' },
    { id: 'sport', name: 'Sport Treatment', slug: 'sport' },
    { id: 'beaute', name: 'Beauty Treatment', slug: 'beaute' },
    { id: 'expert', name: 'Expert Treatment', slug: 'expert' },
    { id: 'ritual', name: 'Ritual', slug: 'ritual' }
  ]

  // Form state
  const [serviceForm, setServiceForm] = useState({
    id: null,
    name: '',
    description: '',
    category: 'classique',
    durations: [{ duration: 60, price: 120 }],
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
    loadServices()
    loadCategories()
  }, [])

  const loadServices = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/treatments')
      if (response.ok) {
        const data = await response.json()
        setServices(data)
      }
    } catch (error) {
      console.error('Error loading services:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/admin/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.length > 0 ? data : defaultCategories)
      } else {
        // Use default categories if API fails
        setCategories(defaultCategories)
      }
    } catch (error) {
      console.error('Error loading categories:', error)
      setCategories(defaultCategories)
    }
  }

  const resetForm = () => {
    setServiceForm({
      id: null,
      name: '',
      description: '',
      category: 'classique',
      durations: [{ duration: 60, price: 120 }],
      image: '',
      isActive: true,
      isPopular: false,
      displayOrder: 0
    })
  }

  const handleCreate = () => {
    resetForm()
    setEditingService(null)
    setShowForm(true)
  }

  const handleEdit = (service) => {
    setServiceForm({
      id: service.id,
      name: service.name || '',
      description: service.description || '',
      category: service.category || 'classique',
      durations: service.durations || [{ duration: 60, price: 120 }],
      image: service.image || '',
      isActive: service.isActive !== false,
      isPopular: service.isPopular || false,
      displayOrder: service.displayOrder || 0
    })
    setEditingService(service)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!serviceForm.name.trim()) {
      alert('Service name is required')
      return
    }

    if (serviceForm.durations.length === 0) {
      alert('At least one duration and price is required')
      return
    }

    setLoading(true)
    try {
      const method = editingService ? 'PUT' : 'POST'
      const url = editingService 
        ? `/api/admin/treatments/${editingService.id}` 
        : '/api/admin/treatments'
      
      const serviceData = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim(),
        category: serviceForm.category,
        durations: serviceForm.durations,
        image: serviceForm.image,
        isActive: serviceForm.isActive,
        isPopular: serviceForm.isPopular,
        displayOrder: serviceForm.displayOrder
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData)
      })
      
      if (response.ok) {
        await loadServices()
        setShowForm(false)
        resetForm()
        setEditingService(null)
        alert(editingService ? 'Service updated successfully!' : 'Service created successfully!')
      } else {
        const error = await response.text()
        alert(`Error saving service: ${error}`)
      }
    } catch (error) {
      console.error('Error saving service:', error)
      alert('Error saving service. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (service) => {
    if (!confirm(`Are you sure you want to delete "${service.name}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/treatments/${service.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadServices()
        alert('Service deleted successfully!')
      } else {
        alert('Error deleting service. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting service:', error)
      alert('Error deleting service. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (service) => {
    setStatusUpdating(service.id)
    try {
      const updateData = {
        name: service.name,
        description: service.description || '',
        category: service.category,
        durations: service.durations || [{ duration: 60, price: 120 }],
        image: service.image || '',
        isActive: !service.isActive, // Toggle the status
        isPopular: service.isPopular || false,
        displayOrder: service.displayOrder || 0
      }

      const response = await fetch(`/api/admin/treatments/${service.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      
      if (response.ok) {
        await loadServices()
      } else {
        const errorText = await response.text()
        console.error('Error updating service status:', errorText)
        alert(`Error updating service status: ${errorText}`)
      }
    } catch (error) {
      console.error('Error updating service status:', error)
      alert('Error updating service status. Please try again.')
    } finally {
      setStatusUpdating(null)
    }
  }

  const addDuration = () => {
    setServiceForm(prev => ({
      ...prev,
      durations: [...prev.durations, { duration: 60, price: 120 }]
    }))
  }

  const removeDuration = (index) => {
    if (serviceForm.durations.length > 1) {
      setServiceForm(prev => ({
        ...prev,
        durations: prev.durations.filter((_, i) => i !== index)
      }))
    }
  }

  const updateDuration = (index, field, value) => {
    setServiceForm(prev => ({
      ...prev,
      durations: prev.durations.map((dur, i) => 
        i === index ? { ...dur, [field]: parseInt(value) || 0 } : dur
      )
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

      const response = await fetch('/api/admin/categories', {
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

  // Filter services
  const filteredServices = services.filter(service => {
    let matches = true
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      matches = matches && (
        service.name?.toLowerCase().includes(searchLower) ||
        service.description?.toLowerCase().includes(searchLower)
      )
    }

    if (selectedCategory !== 'all') {
      matches = matches && service.category === selectedCategory
    }

    return matches
  })

  // Get category display name
  const getCategoryName = (categorySlug) => {
    const category = categories.find(cat => cat.id === categorySlug || cat.slug === categorySlug)
    return category ? category.name : categorySlug
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Services Management</h2>
          <p className="text-gray-600">Manage your spa services and treatments</p>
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
            Add New Service
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
            <Input
              placeholder="Search services..."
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
            Total: {services.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {services.filter(s => s.isActive !== false).length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Inactive: {services.filter(s => s.isActive === false).length}
          </Badge>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map(service => (
          <Card key={service.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Service Image */}
              <div className="mb-4">
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Service Info */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-lg">{service.name}</h4>
                  {service.isPopular && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
                <Badge variant="secondary" className="mb-2">
                  {getCategoryName(service.category)}
                </Badge>
                {service.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {service.description}
                  </p>
                )}
              </div>

              {/* Duration & Pricing */}
              <div className="mb-4">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Duration & Pricing</Label>
                <div className="space-y-1 mt-1">
                  {service.durations?.map((dur, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {dur.duration}min
                      </span>
                      <span className="flex items-center font-medium">
                        <DollarSign className="h-3 w-3 mr-1" />
                        CHF {dur.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status and Actions - Consistent with Therapists */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex items-center space-x-2">
                  {statusUpdating === service.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Switch
                      checked={service.isActive !== false}
                      onCheckedChange={() => handleToggleStatus(service)}
                      disabled={loading}
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {service.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(service)}
                    disabled={loading}
                    className="h-8 w-8 p-0"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(service)}
                    disabled={loading}
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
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
      {filteredServices.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Scissors className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || selectedCategory !== 'all' ? 'No services found' : 'No services yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Get started by adding your first service'
              }
            </p>
            {!searchTerm && selectedCategory === 'all' && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Service
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Service Modal */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </DialogTitle>
              <DialogDescription>
                {editingService 
                  ? 'Update service information and pricing'
                  : 'Add a new service to your spa menu'
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="serviceName">Service Name *</Label>
                  <Input
                    id="serviceName"
                    value={serviceForm.name}
                    onChange={(e) => setServiceForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter service name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={serviceForm.category} 
                    onValueChange={(value) => setServiceForm(prev => ({ ...prev, category: value }))}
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
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the service..."
                  rows={3}
                />
              </div>

              {/* Image Upload */}
              <AdminImageUpload
                label="Service Image"
                value={serviceForm.image}
                onChange={(image) => setServiceForm(prev => ({ ...prev, image }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Duration & Pricing */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <Label>Duration & Pricing Options *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addDuration}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add Option
                  </Button>
                </div>
                <div className="space-y-3">
                  {serviceForm.durations.map((duration, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                      <div className="flex-1">
                        <Label className="text-xs">Duration (minutes)</Label>
                        <Input
                          type="number"
                          value={duration.duration}
                          onChange={(e) => updateDuration(index, 'duration', e.target.value)}
                          placeholder="60"
                          min="1"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Price (CHF)</Label>
                        <Input
                          type="number"
                          value={duration.price}
                          onChange={(e) => updateDuration(index, 'price', e.target.value)}
                          placeholder="120"
                          min="0"
                        />
                      </div>
                      {serviceForm.durations.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeDuration(index)}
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
                    <Label>Popular Service</Label>
                    <p className="text-sm text-gray-600">
                      Featured on homepage
                    </p>
                  </div>
                  <Switch
                    checked={serviceForm.isPopular}
                    onCheckedChange={(checked) => setServiceForm(prev => ({ ...prev, isPopular: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Status</Label>
                    <p className="text-sm text-gray-600">
                      Active services appear on website
                    </p>
                  </div>
                  <Switch
                    checked={serviceForm.isActive}
                    onCheckedChange={(checked) => setServiceForm(prev => ({ ...prev, isActive: checked }))}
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
                  disabled={loading || !serviceForm.name.trim() || serviceForm.durations.length === 0}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (editingService ? 'Update Service' : 'Create Service')}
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
              <DialogTitle>Manage Categories</DialogTitle>
              <DialogDescription>
                Add new service categories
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
                      <span>{category.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {services.filter(s => s.category === category.id).length} services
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