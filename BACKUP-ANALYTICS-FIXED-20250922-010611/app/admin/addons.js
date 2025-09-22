'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import AdminImageUpload from '@/components/AdminImageUpload'
import { 
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  Clock,
  Image as ImageIcon,
  Loader2,
  Star
} from 'lucide-react'

export default function AddonsModule() {
  const [addons, setAddons] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingAddon, setEditingAddon] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Form state
  const [addonForm, setAddonForm] = useState({
    id: null,
    name: '',
    description: '',
    duration: 30,
    price: 50,
    image: '',
    isActive: true,
    isPopular: false,
    displayOrder: 0
  })

  // Load data on component mount
  useEffect(() => {
    loadAddons()
  }, [])

  const loadAddons = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/addons')
      if (response.ok) {
        const data = await response.json()
        setAddons(data)
      }
    } catch (error) {
      console.error('Error loading add-ons:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setAddonForm({
      id: null,
      name: '',
      description: '',
      duration: 30,
      price: 50,
      image: '',
      isActive: true,
      isPopular: false,
      displayOrder: 0
    })
  }

  const handleCreate = () => {
    resetForm()
    setEditingAddon(null)
    setShowForm(true)
  }

  const handleEdit = (addon) => {
    setAddonForm({
      id: addon.id,
      name: addon.name || '',
      description: addon.description || '',
      duration: addon.duration || 30,
      price: addon.price || 50,
      image: addon.image || '',
      isActive: addon.isActive !== false,
      isPopular: addon.isPopular || false,
      displayOrder: addon.displayOrder || 0
    })
    setEditingAddon(addon)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!addonForm.name.trim()) {
      alert('Add-on name is required')
      return
    }

    if (!addonForm.duration || addonForm.duration <= 0) {
      alert('Duration must be greater than 0')
      return
    }

    if (!addonForm.price || addonForm.price <= 0) {
      alert('Price must be greater than 0')
      return
    }

    setLoading(true)
    try {
      const method = editingAddon ? 'PUT' : 'POST'
      const url = editingAddon 
        ? `/api/admin/addons/${editingAddon.id}` 
        : '/api/admin/addons'
      
      const addonData = {
        name: addonForm.name.trim(),
        description: addonForm.description.trim(),
        duration: parseInt(addonForm.duration),
        price: parseInt(addonForm.price),
        image: addonForm.image,
        isActive: addonForm.isActive,
        isPopular: addonForm.isPopular,
        displayOrder: addonForm.displayOrder
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addonData)
      })
      
      if (response.ok) {
        await loadAddons()
        setShowForm(false)
        resetForm()
        setEditingAddon(null)
        alert(editingAddon ? 'Add-on updated successfully!' : 'Add-on created successfully!')
      } else {
        const error = await response.text()
        alert(`Error saving add-on: ${error}`)
      }
    } catch (error) {
      console.error('Error saving add-on:', error)
      alert('Error saving add-on. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (addon) => {
    if (!confirm(`Are you sure you want to delete "${addon.name}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/addons/${addon.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadAddons()
        alert('Add-on deleted successfully!')
      } else {
        alert('Error deleting add-on. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting add-on:', error)
      alert('Error deleting add-on. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (addon) => {
    setStatusUpdating(addon.id)
    try {
      const updateData = {
        name: addon.name,
        description: addon.description || '',
        duration: addon.duration || 30,
        price: addon.price || 50,
        image: addon.image || '',
        isActive: !addon.isActive, // Toggle the status
        isPopular: addon.isPopular || false,
        displayOrder: addon.displayOrder || 0
      }

      const response = await fetch(`/api/admin/addons/${addon.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      
      if (response.ok) {
        await loadAddons()
      } else {
        const errorText = await response.text()
        console.error('Error updating add-on status:', errorText)
        alert(`Error updating add-on status: ${errorText}`)
      }
    } catch (error) {
      console.error('Error updating add-on status:', error)
      alert('Error updating add-on status. Please try again.')
    } finally {
      setStatusUpdating(null)
    }
  }

  // Filter add-ons
  const filteredAddons = addons.filter(addon => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        addon.name?.toLowerCase().includes(searchLower) ||
        addon.description?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Add-ons Management</h2>
          <p className="text-gray-600">Manage additional services and treatments</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={handleCreate}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add New Add-on
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="flex justify-between items-center">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
          <Input
            placeholder="Search add-ons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-64"
          />
        </div>
        <div className="flex space-x-4">
          <Badge variant="secondary">
            Total: {addons.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {addons.filter(a => a.isActive !== false).length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Inactive: {addons.filter(a => a.isActive === false).length}
          </Badge>
        </div>
      </div>

      {/* Add-ons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAddons.map(addon => (
          <Card key={addon.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Add-on Image */}
              <div className="mb-4">
                {addon.image ? (
                  <img
                    src={addon.image}
                    alt={addon.name}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Add-on Info */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-lg">{addon.name}</h4>
                  {addon.isPopular && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
                {addon.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {addon.description}
                  </p>
                )}
              </div>

              {/* Duration & Pricing */}
              <div className="mb-4">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Duration & Price</Label>
                <div className="flex justify-between items-center mt-1">
                  <span className="flex items-center text-sm">
                    <Clock className="h-3 w-3 mr-1" />
                    {addon.duration}min
                  </span>
                  <span className="flex items-center font-medium text-lg">
                    CHF {addon.price}
                  </span>
                </div>
              </div>

              {/* Status and Actions - Fixed Alignment */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex items-center space-x-2">
                  {statusUpdating === addon.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Switch
                      checked={addon.isActive !== false}
                      onCheckedChange={() => handleToggleStatus(addon)}
                      disabled={loading}
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {addon.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(addon)}
                    disabled={loading}
                    className="h-8 w-8 p-0 flex items-center justify-center"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(addon)}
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
      {filteredAddons.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No add-ons found' : 'No add-ons yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? 'Try adjusting your search terms'
                : 'Get started by adding your first add-on service'
              }
            </p>
            {!searchTerm && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Add-on
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Add-on Modal */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAddon ? 'Edit Add-on' : 'Add New Add-on'}
              </DialogTitle>
              <DialogDescription>
                {editingAddon 
                  ? 'Update add-on information and pricing'
                  : 'Add a new add-on service to your spa menu'
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <Label htmlFor="addonName">Add-on Name *</Label>
                <Input
                  id="addonName"
                  value={addonForm.name}
                  onChange={(e) => setAddonForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter add-on name"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={addonForm.description}
                  onChange={(e) => setAddonForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the add-on service..."
                  rows={3}
                />
              </div>

              {/* Image Upload */}
              <AdminImageUpload
                label="Add-on Image"
                value={addonForm.image}
                onChange={(image) => setAddonForm(prev => ({ ...prev, image }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Duration & Pricing */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration">Duration (minutes) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={addonForm.duration}
                    onChange={(e) => setAddonForm(prev => ({ ...prev, duration: e.target.value }))}
                    placeholder="30"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price (CHF) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={addonForm.price}
                    onChange={(e) => setAddonForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="50"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Popular Add-on</Label>
                    <p className="text-sm text-gray-600">
                      Featured in booking flow
                    </p>
                  </div>
                  <Switch
                    checked={addonForm.isPopular}
                    onCheckedChange={(checked) => setAddonForm(prev => ({ ...prev, isPopular: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Status</Label>
                    <p className="text-sm text-gray-600">
                      Active add-ons appear in booking
                    </p>
                  </div>
                  <Switch
                    checked={addonForm.isActive}
                    onCheckedChange={(checked) => setAddonForm(prev => ({ ...prev, isActive: checked }))}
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
                  disabled={loading || !addonForm.name.trim() || !addonForm.duration || !addonForm.price}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (editingAddon ? 'Update Add-on' : 'Create Add-on')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}