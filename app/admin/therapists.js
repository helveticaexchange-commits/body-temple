'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import AdminImageUpload from '@/components/AdminImageUpload'
import { 
  Users,
  UserPlus,
  Edit,
  Trash2,
  Search,
  Save,
  X,
  Phone,
  Mail,
  Star,
  Award,
  Eye,
  EyeOff,
  User,
  Loader2
} from 'lucide-react'

export default function TherapistsModule() {
  const [therapists, setTherapists] = useState([])
  const [treatments, setTreatments] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingTherapist, setEditingTherapist] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  // Form state
  const [therapistForm, setTherapistForm] = useState({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    photo: '',
    specialties: [],
    expertises: [],
    isActive: true,
    isVisible: true,
    colorLabel: '#046A38',
    experience: '2+ years',
    rating: 4.8,
    availabilities: []
  })

  // Load data on component mount
  useEffect(() => {
    loadTherapists()
    loadTreatments()
  }, [])

  const loadTherapists = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/therapists')
      if (response.ok) {
        const data = await response.json()
        setTherapists(data)
      }
    } catch (error) {
      console.error('Error loading therapists:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data)
      }
    } catch (error) {
      console.error('Error loading treatments:', error)
    }
  }

  // Generate dynamic expertise options from treatments
  const getAvailableExpertises = () => {
    const expertises = new Set()
    
    treatments.forEach(treatment => {
      if (treatment.name) {
        expertises.add(treatment.name)
      }
    })

    // Convert to sorted array
    return Array.from(expertises).sort()
  }

  const resetForm = () => {
    setTherapistForm({
      id: null,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      bio: '',
      photo: '',
      specialties: [],
      expertises: [],
      isActive: true,
      isVisible: true,
      colorLabel: '#046A38',
      experience: '2+ years',
      rating: 4.8,
      availabilities: []
    })
  }

  const handleCreate = () => {
    resetForm()
    setEditingTherapist(null)
    setShowForm(true)
  }

  const handleEdit = (therapist) => {
    setTherapistForm({
      id: therapist.id,
      firstName: therapist.firstName || '',
      lastName: therapist.lastName || '',
      email: therapist.email || '',
      phone: therapist.phone || '',
      bio: therapist.bio || '',
      photo: therapist.photo || '',
      specialties: therapist.specialties || [],
      expertises: therapist.expertises || therapist.specialties || [],
      isActive: therapist.isActive !== false,
      isVisible: therapist.isVisible !== false,
      colorLabel: therapist.colorLabel || '#046A38',
      experience: therapist.experience || '2+ years',
      rating: therapist.rating || 4.8,
      availabilities: therapist.availabilities || []
    })
    setEditingTherapist(therapist)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!therapistForm.firstName.trim() || !therapistForm.lastName.trim()) {
      alert('First name and last name are required')
      return
    }

    if (therapistForm.bio.length > 300) {
      alert('Bio must be 300 characters or less')
      return
    }

    setLoading(true)
    try {
      const method = editingTherapist ? 'PUT' : 'POST'
      const url = editingTherapist 
        ? `/api/admin/therapists/${editingTherapist.id}` 
        : '/api/admin/therapists'
      
      const therapistData = {
        firstName: therapistForm.firstName.trim(),
        lastName: therapistForm.lastName.trim(),
        email: therapistForm.email.trim(),
        phone: therapistForm.phone.trim(),
        bio: therapistForm.bio.trim(),
        photo: therapistForm.photo,
        expertises: therapistForm.expertises,
        specialties: therapistForm.expertises, // Keep in sync
        isActive: therapistForm.isActive,
        isVisible: therapistForm.isVisible,
        colorLabel: therapistForm.colorLabel,
        experience: therapistForm.experience,
        rating: therapistForm.rating,
        availabilities: therapistForm.availabilities
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(therapistData)
      })
      
      if (response.ok) {
        await loadTherapists()
        setShowForm(false)
        resetForm()
        setEditingTherapist(null)
        alert(editingTherapist ? 'Therapist updated successfully!' : 'Therapist created successfully!')
      } else {
        const error = await response.text()
        alert(`Error saving therapist: ${error}`)
      }
    } catch (error) {
      console.error('Error saving therapist:', error)
      alert('Error saving therapist. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (therapist) => {
    if (!confirm(`Are you sure you want to delete ${therapist.firstName} ${therapist.lastName}? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/therapists/${therapist.id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadTherapists()
        alert('Therapist deleted successfully!')
      } else {
        alert('Error deleting therapist. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting therapist:', error)
      alert('Error deleting therapist. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (therapist) => {
    setStatusUpdating(therapist.id)
    try {
      // Prepare only the necessary data for update, excluding MongoDB internal fields
      const updateData = {
        firstName: therapist.firstName,
        lastName: therapist.lastName,
        email: therapist.email || '',
        phone: therapist.phone || '',
        bio: therapist.bio || '',
        photo: therapist.photo || '',
        expertises: therapist.expertises || therapist.specialties || [],
        specialties: therapist.expertises || therapist.specialties || [],
        isActive: !therapist.isActive, // Toggle the status
        isVisible: therapist.isVisible !== false,
        colorLabel: therapist.colorLabel || '#046A38',
        experience: therapist.experience || '2+ years',
        rating: therapist.rating || 4.8,
        availabilities: therapist.availabilities || []
      }

      const response = await fetch(`/api/admin/therapists/${therapist.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })
      
      if (response.ok) {
        await loadTherapists()
      } else {
        const errorText = await response.text()
        console.error('Error updating therapist status:', errorText)
        alert(`Error updating therapist status: ${errorText}`)
      }
    } catch (error) {
      console.error('Error updating therapist status:', error)
      alert('Error updating therapist status. Please try again.')
    } finally {
      setStatusUpdating(null)
    }
  }

  const handleExpertiseChange = (expertise, checked) => {
    setTherapistForm(prev => ({
      ...prev,
      expertises: checked 
        ? [...prev.expertises, expertise]
        : prev.expertises.filter(e => e !== expertise)
    }))
  }

  // Filter therapists based on search term
  const filteredTherapists = therapists.filter(therapist => 
    `${therapist.firstName} ${therapist.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    therapist.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (therapist.expertises || therapist.specialties || []).some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const availableExpertises = getAvailableExpertises()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Therapists Management</h2>
          <p className="text-gray-600">Manage your spa therapists and their expertise</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={handleCreate}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Add New Therapist
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="flex justify-between items-center">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-3 text-gray-500" />
          <Input
            placeholder="Search therapists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-64"
          />
        </div>
        <div className="flex space-x-4">
          <Badge variant="secondary">
            Total: {therapists.length}
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            Active: {therapists.filter(t => t.isActive !== false).length}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800">
            Inactive: {therapists.filter(t => t.isActive === false).length}
          </Badge>
        </div>
      </div>

      {/* Therapists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTherapists.map(therapist => (
          <Card key={therapist.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              {/* Photo and Status */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    {therapist.photo ? (
                      <img
                        src={therapist.photo}
                        alt={`${therapist.firstName} ${therapist.lastName}`}
                        className="w-16 h-16 rounded-full object-cover border-2"
                        style={{ borderColor: therapist.colorLabel || '#046A38' }}
                      />
                    ) : (
                      <div 
                        className="w-16 h-16 rounded-full flex items-center justify-center text-white text-lg font-semibold"
                        style={{ backgroundColor: therapist.colorLabel || '#046A38' }}
                      >
                        {therapist.firstName?.[0]}{therapist.lastName?.[0]}
                      </div>
                    )}
                    <div 
                      className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
                        therapist.isActive !== false ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">
                      {therapist.firstName} {therapist.lastName}
                    </h4>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>{therapist.rating || 4.8}</span>
                      <span>•</span>
                      <span>{therapist.experience || '2+ years'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio */}
              {therapist.bio && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {therapist.bio}
                </p>
              )}

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                {therapist.email && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Mail className="h-3 w-3" />
                    <span>{therapist.email}</span>
                  </div>
                )}
                {therapist.phone && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="h-3 w-3" />
                    <span>{therapist.phone}</span>
                  </div>
                )}
              </div>

              {/* Expertises */}
              <div className="mb-4">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Expertises</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(therapist.expertises || therapist.specialties || []).slice(0, 3).map((expertise, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {expertise}
                    </Badge>
                  ))}
                  {(therapist.expertises || therapist.specialties || []).length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{(therapist.expertises || therapist.specialties || []).length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Status Toggle and Actions - Fixed Alignment */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex items-center space-x-2">
                  {statusUpdating === therapist.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Switch
                      checked={therapist.isActive !== false}
                      onCheckedChange={() => handleToggleStatus(therapist)}
                      disabled={loading}
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {therapist.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(therapist)}
                    disabled={loading}
                    className="h-8 w-8 p-0"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(therapist)}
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
      {filteredTherapists.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No therapists found' : 'No therapists yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Get started by adding your first therapist'
              }
            </p>
            {!searchTerm && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={handleCreate}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add First Therapist
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Therapist Modal */}
      {showForm && (
        <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTherapist ? 'Edit Therapist' : 'Add New Therapist'}
              </DialogTitle>
              <DialogDescription>
                {editingTherapist 
                  ? 'Update therapist information and expertise'
                  : 'Add a new therapist to your spa team'
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={therapistForm.firstName}
                    onChange={(e) => setTherapistForm(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Enter first name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={therapistForm.lastName}
                    onChange={(e) => setTherapistForm(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Enter last name"
                    required
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={therapistForm.email}
                    onChange={(e) => setTherapistForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="therapist@bodytemple.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={therapistForm.phone}
                    onChange={(e) => setTherapistForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+41 XX XXX XX XX"
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <AdminImageUpload
                label="Profile Photo"
                value={therapistForm.photo}
                onChange={(photo) => setTherapistForm(prev => ({ ...prev, photo }))}
                accept="image/jpeg,image/png,image/heic,image/webp"
              />

              {/* Bio */}
              <div>
                <Label htmlFor="bio">Bio / Description (Max 300 characters)</Label>
                <Textarea
                  id="bio"
                  value={therapistForm.bio}
                  onChange={(e) => setTherapistForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Brief description of the therapist's background and approach..."
                  maxLength={300}
                  rows={3}
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {therapistForm.bio.length}/300 characters
                </div>
              </div>

              {/* Expertises - Dynamic from Services */}
              <div>
                <Label>Expertises / Specialties (from Services)</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Select the services this therapist can perform. Options are loaded from your Services section.
                </p>
                <div className="grid grid-cols-2 gap-3 mt-2 max-h-60 overflow-y-auto border rounded-lg p-4">
                  {availableExpertises.length > 0 ? (
                    availableExpertises.map(expertise => (
                      <div key={expertise} className="flex items-center space-x-2">
                        <Checkbox
                          id={`expertise-${expertise}`}
                          checked={therapistForm.expertises.includes(expertise)}
                          onCheckedChange={(checked) => handleExpertiseChange(expertise, checked)}
                        />
                        <Label 
                          htmlFor={`expertise-${expertise}`} 
                          className="text-sm cursor-pointer"
                        >
                          {expertise}
                        </Label>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center text-gray-500 py-4">
                      <p>No services available.</p>
                      <p className="text-xs">Add services in the Services section first.</p>
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Selected: {therapistForm.expertises.length} expertise{therapistForm.expertises.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between">
                <div>
                  <Label>Status</Label>
                  <p className="text-sm text-gray-600">
                    Active therapists will appear in booking selection
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={therapistForm.isActive}
                    onCheckedChange={(checked) => setTherapistForm(prev => ({ ...prev, isActive: checked }))}
                  />
                  <span className="text-sm">
                    {therapistForm.isActive ? 'Active' : 'Inactive'}
                  </span>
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
                  disabled={loading || !therapistForm.firstName.trim() || !therapistForm.lastName.trim()}
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : (editingTherapist ? 'Update Therapist' : 'Create Therapist')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}