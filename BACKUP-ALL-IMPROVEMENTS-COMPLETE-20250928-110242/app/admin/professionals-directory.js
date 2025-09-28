'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import AdminImageUpload from '@/components/AdminImageUpload'
import {
  Users,
  Plus,
  Search,
  Edit,
  Eye,
  MoreVertical,
  Activity,
  Clock,
  CreditCard,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Calendar,
  Trash2,
  DollarSign,
  RefreshCw
} from 'lucide-react'

export default function ProfessionalsDirectory() {
  const [professionals, setProfessionals] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [publicFilter, setPublicFilter] = useState('all')
  const [editingProfessional, setEditingProfessional] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [viewingProfessional, setViewingProfessional] = useState(null)
  const [creditAdjustment, setCreditAdjustment] = useState({ deltaHours: '', reason: 'ADJUSTMENT', note: '' })

  // Form state
  const [formData, setFormData] = useState({
    nameFirst: '',
    nameLast: '',
    email: '', // REQUIRED FIELD
    phone: '',
    bio: '',
    photoUrl: '',
    expertiseServiceIds: [],
    allowedServiceIds: [],
    hourlyRateCHF: 40,
    status: 'active',
    visibilityPublic: false,
    weeklySchedule: {
      monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      wednesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      friday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
      saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
      sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
    },
    exceptions: [],
    notesInternal: ''
  })

  useEffect(() => {
    loadProfessionals()
    loadServices()
  }, [])

  const loadProfessionals = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/professionals?query=${searchTerm}&status=${statusFilter}&public=${publicFilter}`)
      if (response.ok) {
        const data = await response.json()
        setProfessionals(data)
      }
    } catch (error) {
      console.error('Error loading professionals:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadServices = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setServices(data)
      }
    } catch (error) {
      console.error('Error loading services:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingProfessional 
        ? `/api/admin/professionals/${editingProfessional.id}`
        : '/api/admin/professionals'
      
      const method = editingProfessional ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await loadProfessionals()
        setShowForm(false)
        setEditingProfessional(null)
        resetForm()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving professional:', error)
      alert('Error saving professional')
    }
  }

  const handleAdminPasswordReset = async (professional) => {
    // Enhanced confirmation modal
    const confirmMessage = `🔐 RESET PASSWORD CONFIRMATION

Professional: ${professional.nameFirst} ${professional.nameLast}
ProCode: ${professional.proCode}
Email: ${professional.email ? professional.email.replace(/(.{2}).*(@.*)/, '$1***$2') : 'No email on file'}

This will:
• Generate a secure reset token
• Send reset email immediately
• Token expires in 1 hour
• Professional can set new password via secure link

Are you sure you want to proceed?`
    
    if (!confirm(confirmMessage)) {
      return
    }
    
    try {
      const response = await fetch('/api/admin/professionals/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ professionalId: professional.id })
      })
      
      if (response.ok) {
        const data = await response.json()
        
        // Enhanced success notification
        const successMessage = `✅ PASSWORD RESET EMAIL SENT

Professional: ${data.professionalName}
ProCode: ${data.professionalCode}
Email: ${data.email}

The professional will receive a secure reset link that expires in 1 hour.
Action has been logged in admin activity log.`
        
        alert(successMessage)
        
        console.log(`🔐 PASSWORD RESET SUCCESS: ${data.professionalName} (${data.professionalCode})`)
      } else {
        const error = await response.json()
        alert(`❌ PASSWORD RESET FAILED\n\nError: ${error.error}\n\nPlease check the professional's email address and try again.`)
      }
    } catch (error) {
      console.error('Error sending password reset:', error)
      alert(`❌ SYSTEM ERROR\n\nFailed to send password reset email.\nError: ${error.message}\n\nPlease try again or contact system administrator.`)
    }
  }
  const handleCreditAdjustment = async (professionalId) => {
    try {
      const response = await fetch(`/api/admin/professionals/${professionalId}/credits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creditAdjustment)
      })
      
      if (response.ok) {
        // Reload professionals data to refresh credits
        await loadProfessionals()
        
        // Update the viewing professional's credits immediately
        if (viewingProfessional && viewingProfessional.id === professionalId) {
          const updatedProfessionals = await fetch(`/api/admin/professionals?query=&status=all&public=all`)
          const professionalsData = await updatedProfessionals.json()
          const updatedProfessional = professionalsData.find(p => p.id === professionalId)
          if (updatedProfessional) {
            setViewingProfessional(updatedProfessional)
          }
        }
        
        // Reset form
        setCreditAdjustment({ deltaHours: '', reason: 'ADJUSTMENT', note: '' })
        alert('Crédit ajustement appliqué avec succès!')
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.error}`)
      }
    } catch (error) {
      console.error('Error adjusting credits:', error)
      alert('Erreur lors de l\'ajustement des crédits')
    }
  }

  const handleDelete = async (professionalId) => {
    if (!confirm('Are you sure you want to delete this professional? This action cannot be undone.')) {
      return
    }
    
    try {
      const response = await fetch(`/api/admin/professionals/${professionalId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadProfessionals()
      } else {
        const error = await response.json()
        alert(`Cannot delete: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting professional:', error)
      alert('Error deleting professional')
    }
  }

  const resetForm = () => {
    setFormData({
      nameFirst: '',
      nameLast: '',
      email: '', // REQUIRED FIELD
      phone: '',
      bio: '',
      photoUrl: '',
      expertiseServiceIds: [],
      allowedServiceIds: [],
      hourlyRateCHF: 40,
      status: 'active',
      visibilityPublic: false,
      weeklySchedule: {
        monday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        tuesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        wednesday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        thursday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        friday: { isOpen: true, openTime: '09:00', closeTime: '17:00' },
        saturday: { isOpen: false, openTime: '09:00', closeTime: '17:00' },
        sunday: { isOpen: false, openTime: '09:00', closeTime: '17:00' }
      },
      exceptions: [],
      notesInternal: ''
    })
  }

  const editProfessional = (professional) => {
    setFormData({
      nameFirst: professional.nameFirst || '',
      nameLast: professional.nameLast || '',
      email: professional.email || '', // REQUIRED FIELD
      phone: professional.phone || '',
      bio: professional.bio || '',
      photoUrl: professional.photoUrl || '',
      expertiseServiceIds: professional.expertiseServiceIds || [],
      allowedServiceIds: professional.allowedServiceIds || professional.expertiseServiceIds || [],
      hourlyRateCHF: professional.hourlyRateCHF || 40,
      status: professional.status || 'active',
      visibilityPublic: professional.visibilityPublic || false,
      weeklySchedule: professional.weeklySchedule || formData.weeklySchedule,
      exceptions: professional.exceptions || [],
      notesInternal: professional.notesInternal || ''
    })
    setEditingProfessional(professional)
    setShowForm(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-white'
      case 'suspended': return 'bg-yellow-500 text-white'
      case 'disabled': return 'bg-red-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  const filteredProfessionals = professionals.filter(pro => {
    const matchesSearch = !searchTerm || 
      pro.nameFirst?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.nameLast?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.proCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.bio?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || pro.status === statusFilter
    const matchesPublic = publicFilter === 'all' || 
      (publicFilter === 'public' && pro.visibilityPublic) ||
      (publicFilter === 'private' && !pro.visibilityPublic)
    
    return matchesSearch && matchesStatus && matchesPublic
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Professionals Directory</h1>
          <p className="text-gray-600">Manage vetted therapists and their room rental access</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={() => {
            resetForm()
            setEditingProfessional(null)
            setShowForm(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Professional
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search professionals by name, code, or bio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="disabled">Disabled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={publicFilter} onValueChange={setPublicFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{professionals.length}</p>
              </div>
              <Users className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {professionals.filter(p => p.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Public</p>
                <p className="text-2xl font-bold text-blue-600">
                  {professionals.filter(p => p.visibilityPublic).length}
                </p>
              </div>
              <Eye className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Low Credits</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {professionals.filter(p => (p.ledgerBalanceHours || 0) < 10).length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Professionals Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading professionals...</p>
        </div>
      ) : filteredProfessionals.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || statusFilter !== 'all' || publicFilter !== 'all' ? 'No professionals found' : 'No professionals yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || publicFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Get started by adding your first professional'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && publicFilter === 'all' && (
              <Button 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                onClick={() => {
                  resetForm()
                  setEditingProfessional(null)
                  setShowForm(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Professional
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfessionals.map((professional) => (
            <Card key={professional.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {professional.photoUrl ? (
                      <img 
                        src={professional.photoUrl} 
                        alt={`${professional.nameFirst} ${professional.nameLast}`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <Users className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {professional.nameFirst} {professional.nameLast}
                      </h3>
                      <p className="text-sm text-gray-500">{professional.proCode}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(professional.status)}>
                      {professional.status}
                    </Badge>
                    {professional.visibilityPublic && (
                      <Badge variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Public
                      </Badge>
                    )}
                  </div>
                </div>

                {professional.bio && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{professional.bio}</p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Credits:</span>
                    <span className={`font-medium ${(professional.ledgerBalanceHours || 0) < 10 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {professional.ledgerBalanceHours || 0}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Rate:</span>
                    <span className="font-medium">CHF {professional.hourlyRateCHF || 40}/h</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Expertise:</span>
                    <span className="font-medium">{(professional.expertiseServiceIds || []).length} services</span>
                  </div>
                </div>

                <div className="flex justify-between items-center space-x-2">
                  <div className="flex space-x-2 flex-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setViewingProfessional(professional)}
                      className="flex-1"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm" 
                      variant="outline"
                      onClick={() => editProfessional(professional)}
                      className="flex-1"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAdminPasswordReset(professional)}
                      disabled={!professional.email}
                      className="text-yellow-600 hover:text-yellow-700 px-2"
                      title={professional.email ? `Reset password for ${professional.nameFirst} ${professional.nameLast}` : 'No email on file'}
                    >
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(professional.id)}
                      className="text-red-600 hover:text-red-700 px-2"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Professional Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-gray-200 shadow-lg">
          <DialogHeader className="bg-white border-b border-gray-100 p-6">
            <DialogTitle className="text-gray-900">
              {editingProfessional ? 'Edit Professional' : 'Add New Professional'}
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {editingProfessional ? 'Update professional information' : 'Create a new professional profile'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="expertise">Expertise</TabsTrigger>
                <TabsTrigger value="schedule">Schedule</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>First Name *</Label>
                    <Input
                      value={formData.nameFirst}
                      onChange={(e) => setFormData(prev => ({ ...prev, nameFirst: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label>Last Name *</Label>
                    <Input
                      value={formData.nameLast}
                      onChange={(e) => setFormData(prev => ({ ...prev, nameLast: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                
                {/* EMAIL REQUIRED */}
                <div>
                  <Label>Email Address *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="professional@bodytemple.com"
                    required
                  />
                  <p className="text-xs text-red-600 mt-1">
                    * Email is required for password reset functionality
                  </p>
                </div>
                
                {/* PHONE OPTIONAL */}
                <div>
                  <Label>Phone Number</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+41 22 123 45 67"
                  />
                </div>
                
                <div>
                  <Label>Professional Photo</Label>
                  <AdminImageUpload
                    value={formData.photoUrl}
                    onChange={(url) => setFormData(prev => ({ ...prev, photoUrl: url }))}
                    maxSize={2 * 1024 * 1024} // 2MB
                  />
                </div>
                
                <div>
                  <Label>Bio</Label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Professional background and specialties..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Hourly Rate (CHF)</Label>
                  <Input
                    type="number"
                    value={formData.hourlyRateCHF}
                    onChange={(e) => setFormData(prev => ({ ...prev, hourlyRateCHF: parseFloat(e.target.value) || 40 }))}
                    min="0"
                    step="0.50"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="expertise" className="space-y-4">
                <div>
                  <Label>Service Expertise</Label>
                  <p className="text-sm text-gray-600 mb-3">Select services this professional specializes in</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                    {services.map((service) => (
                      <div key={service.id} className="flex items-center space-x-2">
                        <Checkbox
                          checked={formData.expertiseServiceIds.includes(service.id)}
                          onCheckedChange={(checked) => {
                            setFormData(prev => ({
                              ...prev,
                              expertiseServiceIds: checked
                                ? [...prev.expertiseServiceIds, service.id]
                                : prev.expertiseServiceIds.filter(id => id !== service.id),
                              allowedServiceIds: checked
                                ? [...(prev.allowedServiceIds || []), service.id]
                                : (prev.allowedServiceIds || []).filter(id => id !== service.id)
                            }))
                          }}
                        />
                        <label className="text-sm">
                          {service.name} ({service.category})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="schedule" className="space-y-4">
                <div>
                  <Label>Weekly Schedule</Label>
                  <div className="space-y-3 mt-3">
                    {Object.entries(formData.weeklySchedule).map(([day, schedule]) => (
                      <div key={day} className="flex items-center space-x-4 p-3 border rounded-lg">
                        <div className="w-24 capitalize font-medium">{day}</div>
                        <Checkbox
                          checked={schedule.isOpen}
                          onCheckedChange={(checked) => {
                            setFormData(prev => ({
                              ...prev,
                              weeklySchedule: {
                                ...prev.weeklySchedule,
                                [day]: { ...schedule, isOpen: checked }
                              }
                            }))
                          }}
                        />
                        <span className="text-sm">Open</span>
                        {schedule.isOpen && (
                          <>
                            <Input
                              type="time"
                              value={schedule.openTime}
                              onChange={(e) => {
                                setFormData(prev => ({
                                  ...prev,
                                  weeklySchedule: {
                                    ...prev.weeklySchedule,
                                    [day]: { ...schedule, openTime: e.target.value }
                                  }
                                }))
                              }}
                              className="w-32"
                            />
                            <span className="text-sm">to</span>
                            <Input
                              type="time"
                              value={schedule.closeTime}
                              onChange={(e) => {
                                setFormData(prev => ({
                                  ...prev,
                                  weeklySchedule: {
                                    ...prev.weeklySchedule,
                                    [day]: { ...schedule, closeTime: e.target.value }
                                  }
                                }))
                              }}
                              className="w-32"
                            />
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="settings" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="disabled">Disabled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={formData.visibilityPublic}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, visibilityPublic: checked }))}
                    />
                    <Label>Public Visibility</Label>
                    <p className="text-xs text-gray-500">(Show on public website)</p>
                  </div>
                </div>
                
                <div>
                  <Label>Internal Notes</Label>
                  <Textarea
                    value={formData.notesInternal}
                    onChange={(e) => setFormData(prev => ({ ...prev, notesInternal: e.target.value }))}
                    placeholder="Internal admin notes..."
                    rows={3}
                  />
                </div>
              </TabsContent>
            </Tabs>
            
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="text-white" 
                style={{ backgroundColor: '#046A38' }}
                disabled={!formData.nameFirst || !formData.nameLast || !formData.email}
              >
                {editingProfessional ? 'Update Professional' : 'Create Professional'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Professional Dialog */}
      {viewingProfessional && (
        <Dialog open={!!viewingProfessional} onOpenChange={() => setViewingProfessional(null)}>
          <DialogContent className="max-w-2xl bg-white border border-gray-200 shadow-lg">
            <DialogHeader className="bg-white">
              <DialogTitle className="text-gray-900">Professional Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 bg-white p-6">
              <div className="flex items-center space-x-4">
                {viewingProfessional.photoUrl ? (
                  <img 
                    src={viewingProfessional.photoUrl} 
                    alt={`${viewingProfessional.nameFirst} ${viewingProfessional.nameLast}`}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                    <Users className="h-8 w-8 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-semibold">
                    {viewingProfessional.nameFirst} {viewingProfessional.nameLast}
                  </h3>
                  <p className="text-gray-600">{viewingProfessional.proCode}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge className={getStatusColor(viewingProfessional.status)}>
                      {viewingProfessional.status}
                    </Badge>
                    {viewingProfessional.visibilityPublic && (
                      <Badge variant="outline">Public</Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Credits Balance</Label>
                  <p className="font-medium">{viewingProfessional.ledgerBalanceHours || 0} hours</p>
                </div>
                <div>
                  <Label>Hourly Rate</Label>
                  <p className="font-medium">CHF {viewingProfessional.hourlyRateCHF || 40}</p>
                </div>
              </div>

              {viewingProfessional.bio && (
                <div>
                  <Label>Bio</Label>
                  <p className="text-gray-700">{viewingProfessional.bio}</p>
                </div>
              )}

              <div>
                <Label>Expertise ({(viewingProfessional.expertiseServiceIds || []).length} services)</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(viewingProfessional.expertiseServiceIds || []).map(serviceId => {
                    const service = services.find(s => s.id === serviceId)
                    return service ? (
                      <Badge key={serviceId} variant="outline">
                        {service.name}
                      </Badge>
                    ) : null
                  })}
                </div>
              </div>

              {/* Credit Adjustment */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Manual Credit Adjustment</h4>
                <div className="grid grid-cols-3 gap-3">
                  <Input
                    type="number"
                    placeholder="Hours (+/-)"
                    value={creditAdjustment.deltaHours}
                    onChange={(e) => setCreditAdjustment(prev => ({ ...prev, deltaHours: e.target.value }))}
                  />
                  <Select value={creditAdjustment.reason} onValueChange={(value) => setCreditAdjustment(prev => ({ ...prev, reason: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                      <SelectItem value="PROMO">Promotional</SelectItem>
                      <SelectItem value="REFUND">Refund</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={() => handleCreditAdjustment(viewingProfessional.id)}
                    className="text-white"
                    style={{ backgroundColor: '#046A38' }}
                    disabled={!creditAdjustment.deltaHours}
                  >
                    Apply
                  </Button>
                </div>
                <Input
                  placeholder="Note (optional)"
                  value={creditAdjustment.note}
                  onChange={(e) => setCreditAdjustment(prev => ({ ...prev, note: e.target.value }))}
                  className="mt-2"
                />
              </div>

              {/* Admin Password Reset */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Security Actions</h4>
                <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div>
                    <p className="font-medium text-yellow-800">Reset Password</p>
                    <p className="text-sm text-yellow-600">
                      Send secure reset email to: {viewingProfessional.email ? viewingProfessional.email.replace(/(.{2}).*(@.*)/, '$1***$2') : 'No email on file'}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleAdminPasswordReset(viewingProfessional)}
                    disabled={!viewingProfessional.email}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white flex items-center"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Send Reset Email
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}