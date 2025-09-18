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
  Building,
  Plus,
  Edit,
  Trash2,
  Search,
  Save,
  X,
  Star,
  Users,
  DollarSign,
  Clock,
  Image as ImageIcon,
  Loader2,
  Settings,
  PlusCircle,
  Minus
} from 'lucide-react'

export default function RoomsModule() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingRoom, setEditingRoom] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Form state - EXACT same structure as Service Manager
  const [roomForm, setRoomForm] = useState({
    id: null,
    name: '',
    description: '',
    capacity: 1,
    hourlyRateCHF: 40,
    features: [],
    photoUrl: '',
    isActive: true,
    isPopular: false,
    appearOnWebsite: true,
    displayOrder: 0
  })

  // Load data on component mount
  useEffect(() => {
    loadRooms()
  }, [])

  const loadRooms = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/rooms')
      if (response.ok) {
        const data = await response.json()
        setRooms(data)
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingRoom(null)
    setRoomForm({
      id: null,
      name: '',
      description: '',
      capacity: 1,
      hourlyRateCHF: 40,
      features: [],
      photoUrl: '',
      isActive: true,
      isPopular: false,
      appearOnWebsite: true,
      displayOrder: 0
    })
    setShowForm(true)
  }

  const handleEdit = (room) => {
    setEditingRoom(room)
    setRoomForm({
      id: room.id,
      name: room.name || '',
      description: room.description || '',
      capacity: room.capacity || 1,
      hourlyRateCHF: room.hourlyRateCHF || 40,
      features: room.features || [],
      photoUrl: room.photoUrl || '',
      isActive: room.isActive !== false,
      isPopular: room.isPopular || false,
      appearOnWebsite: room.appearOnWebsite !== false,
      displayOrder: room.displayOrder || 0
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = editingRoom 
        ? `/api/admin/rooms/${editingRoom.id}`
        : '/api/admin/rooms'
      
      const method = editingRoom ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomForm)
      })
      
      if (response.ok) {
        await loadRooms()
        setShowForm(false)
        setEditingRoom(null)
        alert(editingRoom ? 'Room updated successfully!' : 'Room created successfully!')
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving room:', error)
      alert('Error saving room')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (room) => {
    setStatusUpdating(room.id)
    try {
      const response = await fetch(`/api/admin/rooms/${room.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...room,
          isActive: !room.isActive
        })
      })
      
      if (response.ok) {
        await loadRooms()
      } else {
        alert('Error updating room status')
      }
    } catch (error) {
      console.error('Error updating room status:', error)
      alert('Error updating room status')
    } finally {
      setStatusUpdating(null)
    }
  }

  const handleDelete = async (room) => {
    if (!confirm(`Delete room "${room.name}"? This action cannot be undone.`)) {
      return
    }

    try {
      const response = await fetch(`/api/admin/rooms/${room.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadRooms()
        alert('Room deleted successfully!')
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting room:', error)
      alert('Error deleting room')
    }
  }

  const addFeature = () => {
    setRoomForm(prev => ({
      ...prev,
      features: [...prev.features, '']
    }))
  }

  const updateFeature = (index, value) => {
    setRoomForm(prev => ({
      ...prev,
      features: prev.features.map((feature, i) => i === index ? value : feature)
    }))
  }

  const removeFeature = (index) => {
    setRoomForm(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }))
  }

  // Filter rooms based on search - SAME as Service Manager
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = !searchTerm || 
      room.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Room Management</h1>
          <p className="text-gray-600">Manage therapy rooms, capacity, and booking settings</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={handleCreate}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Room
        </Button>
      </div>

      {/* Search and Filters - EXACT same as Service Manager */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
            <Input
              placeholder="Search rooms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
        <div className="flex space-x-4">
          <Badge variant="secondary">
            Total: {rooms.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {rooms.filter(r => r.isActive !== false).length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Inactive: {rooms.filter(r => r.isActive === false).length}
          </Badge>
        </div>
      </div>

      {/* Rooms Grid - EXACT same layout as Service Manager */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map(room => (
          <Card key={room.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Room Image - EXACT same as Service Manager */}
              <div className="mb-4">
                {room.photoUrl ? (
                  <img
                    src={room.photoUrl}
                    alt={room.name}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Building className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Room Info - EXACT same structure as Service Manager */}
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-lg">{room.name}</h4>
                  {room.isPopular && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
                
                {/* Capacity Badge - similar to category badge in Service Manager */}
                <Badge variant="secondary" className="mb-2">
                  <Users className="h-3 w-3 mr-1" />
                  Capacity: {room.capacity}
                </Badge>
                
                {room.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {room.description}
                  </p>
                )}
              </div>

              {/* Hourly Rate & Features - EXACT same style as Duration & Pricing */}
              <div className="mb-4">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Rate & Features</Label>
                <div className="space-y-1 mt-1">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center">
                      <DollarSign className="h-3 w-3 mr-1" />
                      Hourly Rate
                    </span>
                    <span className="flex items-center font-medium">
                      CHF {room.hourlyRateCHF || 40}
                    </span>
                  </div>
                  {room.features && room.features.length > 0 && (
                    <div className="mt-2">
                      <div className="flex flex-wrap gap-1">
                        {room.features.slice(0, 2).map((feature, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {room.features.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{room.features.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Status and Actions - EXACT same as Service Manager */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex items-center space-x-2">
                  {statusUpdating === room.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Switch
                      checked={room.isActive !== false}
                      onCheckedChange={() => handleToggleStatus(room)}
                      disabled={loading}
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {room.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(room)}
                    disabled={loading}
                    className="h-8 w-8 p-0 flex items-center justify-center"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(room)}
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

      {/* Empty State - EXACT same as Service Manager */}
      {filteredRooms.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No rooms found' : 'No rooms yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? 'Try adjusting your search criteria'
                : 'Get started by adding your first therapy room'
              }
            </p>
            {!searchTerm && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Room
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Room Modal - EXACT same structure as Service Manager */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </DialogTitle>
              <DialogDescription>
                {editingRoom 
                  ? 'Update room information and settings'
                  : 'Add a new therapy room to your spa'
                }
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Room Name *</Label>
                  <Input
                    id="name"
                    value={roomForm.name}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Emerald Room 1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="capacity">Capacity *</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                    min="1"
                    max="10"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Number of simultaneous bookings allowed
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={roomForm.description}
                  onChange={(e) => setRoomForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the room and its amenities..."
                  rows={3}
                />
              </div>

              {/* Room Image Upload - EXACT same as Service Manager */}
              <AdminImageUpload
                label="Room Image"
                value={roomForm.photoUrl}
                onChange={(photoUrl) => setRoomForm(prev => ({ ...prev, photoUrl }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Hourly Rate */}
              <div>
                <Label htmlFor="hourlyRate">Hourly Rate (CHF) *</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  value={roomForm.hourlyRateCHF}
                  onChange={(e) => setRoomForm(prev => ({ ...prev, hourlyRateCHF: parseFloat(e.target.value) || 40 }))}
                  min="0"
                  step="0.50"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Default rate for professional bookings
                </p>
              </div>

              {/* Features - similar to Service Manager duration options */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <Label>Room Features</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addFeature}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add Feature
                  </Button>
                </div>
                <div className="space-y-3">
                  {roomForm.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                      <div className="flex-1">
                        <Input
                          value={feature}
                          onChange={(e) => updateFeature(index, e.target.value)}
                          placeholder="e.g., Massage Table, Private Bathroom, Sound System"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeFeature(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Settings - EXACT same as Service Manager */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Status & Visibility</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <Label className="font-medium">Room Status</Label>
                      <p className="text-sm text-gray-600">Enable or disable this room for bookings</p>
                    </div>
                    <Switch
                      checked={roomForm.isActive}
                      onCheckedChange={(checked) => setRoomForm(prev => ({ ...prev, isActive: checked }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <Label className="font-medium">Popular Room</Label>
                      <p className="text-sm text-gray-600">Mark as a popular/featured room</p>
                    </div>
                    <Switch
                      checked={roomForm.isPopular}
                      onCheckedChange={(checked) => setRoomForm(prev => ({ ...prev, isPopular: checked }))}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <Label className="font-medium">Appear on Website</Label>
                      <p className="text-sm text-gray-600">Show this room on public booking interface</p>
                    </div>
                    <Switch
                      checked={roomForm.appearOnWebsite}
                      onCheckedChange={(checked) => setRoomForm(prev => ({ ...prev, appearOnWebsite: checked }))}
                    />
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <Label className="font-medium">Display Order</Label>
                    <p className="text-sm text-gray-600 mb-2">Order in which room appears (lower numbers first)</p>
                    <Input
                      type="number"
                      value={roomForm.displayOrder}
                      onChange={(e) => setRoomForm(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Form Actions - EXACT same as Service Manager */}
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {editingRoom ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {editingRoom ? 'Update Room' : 'Create Room'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}