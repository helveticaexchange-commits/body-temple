'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Clock,
  DollarSign,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Star,
  Zap,
  Gift
} from 'lucide-react'

export default function ProPacksModule() {
  const [proPacks, setProPacks] = useState([])
  const [professionals, setProfessionals] = useState([])
  const [loading, setLoading] = useState(false)
  const [editingPack, setEditingPack] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [selectedPack, setSelectedPack] = useState(null)
  const [selectedProfessional, setSelectedProfessional] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'HOUR_PACK',
    hoursIncluded: 0,
    hoursPerPeriod: 0,
    validityDays: 90,
    priceCHF: 0,
    discountLabel: '',
    autoRenew: false,
    active: true
  })

  useEffect(() => {
    loadProPacks()
    loadProfessionals()
  }, [])

  const loadProPacks = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/propacks')
      if (response.ok) {
        const data = await response.json()
        setProPacks(data)
      }
    } catch (error) {
      console.error('Error loading pro packs:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProfessionals = async () => {
    try {
      const response = await fetch('/api/admin/professionals')
      if (response.ok) {
        const data = await response.json()
        setProfessionals(data.filter(p => p.status === 'active'))
      }
    } catch (error) {
      console.error('Error loading professionals:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingPack 
        ? `/api/admin/propacks/${editingPack.id}`
        : '/api/admin/propacks'
      
      const method = editingPack ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await loadProPacks()
        setShowForm(false)
        setEditingPack(null)
        resetForm()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving pro pack:', error)
      alert('Error saving pro pack')
    }
  }

  const handleAssignPack = async () => {
    if (!selectedProfessional || !selectedPack) return
    
    try {
      const response = await fetch('/api/admin/propurchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          professionalId: selectedProfessional,
          proPackId: selectedPack.id,
          startDate: new Date().toISOString()
        })
      })
      
      if (response.ok) {
        alert('Pack assigned successfully!')
        setShowAssignDialog(false)
        setSelectedProfessional('')
        setSelectedPack(null)
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error assigning pack:', error)
      alert('Error assigning pack')
    }
  }

  const handleDelete = async (packId) => {
    if (!confirm('Are you sure you want to delete this pro pack?')) return
    
    try {
      const response = await fetch(`/api/admin/propacks/${packId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadProPacks()
      } else {
        const error = await response.json()
        alert(`Cannot delete: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting pro pack:', error)
      alert('Error deleting pro pack')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'HOUR_PACK',
      hoursIncluded: 0,
      hoursPerPeriod: 0,
      validityDays: 90,
      priceCHF: 0,
      discountLabel: '',
      autoRenew: false,
      active: true
    })
  }

  const editPack = (pack) => {
    setFormData({
      title: pack.title || '',
      description: pack.description || '',
      type: pack.type || 'HOUR_PACK',
      hoursIncluded: pack.hoursIncluded || 0,
      hoursPerPeriod: pack.hoursPerPeriod || 0,
      validityDays: pack.validityDays || 90,
      priceCHF: pack.priceCHF || 0,
      discountLabel: pack.discountLabel || '',
      autoRenew: pack.autoRenew || false,
      active: pack.active !== false
    })
    setEditingPack(pack)
    setShowForm(true)
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'HOUR_PACK': return <Package className="h-5 w-5" />
      case 'MONTHLY': return <Calendar className="h-5 w-5" />
      case 'ANNUAL': return <Star className="h-5 w-5" />
      default: return <Package className="h-5 w-5" />
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'HOUR_PACK': return 'bg-blue-500 text-white'
      case 'MONTHLY': return 'bg-green-500 text-white'
      case 'ANNUAL': return 'bg-purple-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  const calculateHourlyRate = (pack) => {
    const totalHours = pack.type === 'HOUR_PACK' ? pack.hoursIncluded : pack.hoursPerPeriod
    return totalHours > 0 ? (pack.priceCHF / totalHours).toFixed(2) : 0
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pro Packs & Subscriptions</h1>
          <p className="text-gray-600">Manage hour packs and subscription plans for professionals</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={() => {
            resetForm()
            setEditingPack(null)
            setShowForm(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Pro Pack
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Packs</p>
                <p className="text-2xl font-bold">{proPacks.length}</p>
              </div>
              <Package className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {proPacks.filter(p => p.active).length}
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
                <p className="text-sm text-gray-600">Hour Packs</p>
                <p className="text-2xl font-bold text-blue-600">
                  {proPacks.filter(p => p.type === 'HOUR_PACK').length}
                </p>
              </div>
              <Zap className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Subscriptions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {proPacks.filter(p => p.type === 'MONTHLY' || p.type === 'ANNUAL').length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pro Packs Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading pro packs...</p>
        </div>
      ) : proPacks.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No pro packs yet</h3>
            <p className="text-gray-600 mb-6">Create your first professional pack or subscription</p>
            <Button 
              className="text-white" 
              style={{ backgroundColor: '#046A38' }}
              onClick={() => {
                resetForm()
                setEditingPack(null)
                setShowForm(true)
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create First Pro Pack
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proPacks.map((pack) => (
            <Card key={pack.id} className={`hover:shadow-lg transition-shadow ${!pack.active ? 'opacity-75' : ''}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    {getTypeIcon(pack.type)}
                    <div>
                      <CardTitle className="text-lg">{pack.title}</CardTitle>
                      <Badge className={getTypeColor(pack.type)}>
                        {pack.type.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {!pack.active && (
                      <Badge variant="outline" className="text-red-600">
                        <XCircle className="h-3 w-3 mr-1" />
                        Inactive
                      </Badge>
                    )}
                    {pack.autoRenew && (
                      <Badge variant="outline" className="text-blue-600">
                        Auto-Renew
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {pack.description && (
                  <p className="text-sm text-gray-600">{pack.description}</p>
                )}
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Price:</span>
                    <span className="font-bold text-lg">CHF {pack.priceCHF}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Hours:</span>
                    <span className="font-medium">
                      {pack.type === 'HOUR_PACK' ? pack.hoursIncluded : pack.hoursPerPeriod}h
                      {pack.type !== 'HOUR_PACK' && <span className="text-xs text-gray-500"> /{pack.type.toLowerCase()}</span>}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rate:</span>
                    <span className="font-medium">CHF {calculateHourlyRate(pack)}/h</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Validity:</span>
                    <span className="font-medium">{pack.validityDays} days</span>
                  </div>
                  
                  {pack.discountLabel && (
                    <div className="bg-green-50 text-green-700 px-3 py-2 rounded-lg text-sm font-medium">
                      💰 {pack.discountLabel}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center space-x-2 pt-4 border-t">
                  <div className="flex space-x-2 flex-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedPack(pack)
                        setShowAssignDialog(true)
                      }}
                      className="flex-1"
                    >
                      <Gift className="h-3 w-3 mr-1" />
                      Assign
                    </Button>
                    <Button
                      size="sm" 
                      variant="outline"
                      onClick={() => editPack(pack)}
                      className="flex-1"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(pack.id)}
                    className="text-red-600 hover:text-red-700 px-2"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Pro Pack Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingPack ? 'Edit Pro Pack' : 'Create New Pro Pack'}
            </DialogTitle>
            <DialogDescription>
              {editingPack ? 'Update pro pack details' : 'Create a new professional pack or subscription'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Pack Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., 25 Hours Professional Pack"
                  required
                />
              </div>
              <div>
                <Label>Pack Type *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HOUR_PACK">Hour Pack</SelectItem>
                    <SelectItem value="MONTHLY">Monthly Subscription</SelectItem>
                    <SelectItem value="ANNUAL">Annual Subscription</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Pack description and benefits..."
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {formData.type === 'HOUR_PACK' ? (
                <div>
                  <Label>Hours Included *</Label>
                  <Input
                    type="number"
                    value={formData.hoursIncluded}
                    onChange={(e) => setFormData(prev => ({ ...prev, hoursIncluded: parseInt(e.target.value) || 0 }))}
                    min="1"
                    required
                  />
                </div>
              ) : (
                <div>
                  <Label>Hours Per Period *</Label>
                  <Input
                    type="number"
                    value={formData.hoursPerPeriod}
                    onChange={(e) => setFormData(prev => ({ ...prev, hoursPerPeriod: parseInt(e.target.value) || 0 }))}
                    min="1"
                    required
                  />
                </div>
              )}
              
              <div>
                <Label>Price (CHF) *</Label>
                <Input
                  type="number"
                  value={formData.priceCHF}
                  onChange={(e) => setFormData(prev => ({ ...prev, priceCHF: parseFloat(e.target.value) || 0 }))}
                  min="0"
                  step="0.50"
                  required
                />
              </div>
              
              <div>
                <Label>Validity (Days) *</Label>
                <Input
                  type="number"
                  value={formData.validityDays}
                  onChange={(e) => setFormData(prev => ({ ...prev, validityDays: parseInt(e.target.value) || 90 }))}
                  min="1"
                  required
                />
              </div>
            </div>
            
            <div>
              <Label>Discount Label (Optional)</Label>
              <Input
                value={formData.discountLabel}
                onChange={(e) => setFormData(prev => ({ ...prev, discountLabel: e.target.value }))}
                placeholder="e.g., Save CHF 100"
              />
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={formData.autoRenew}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, autoRenew: checked }))}
                />
                <Label>Auto-Renew</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={formData.active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, active: checked }))}
                />
                <Label>Active</Label>
              </div>
            </div>
            
            {/* Calculated Rate Display */}
            {(formData.hoursIncluded > 0 || formData.hoursPerPeriod > 0) && formData.priceCHF > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Effective Rate:</strong> CHF {(
                    formData.priceCHF / (formData.type === 'HOUR_PACK' ? formData.hoursIncluded : formData.hoursPerPeriod)
                  ).toFixed(2)}/hour
                </p>
              </div>
            )}
            
            <div className="flex justify-end space-x-4 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" className="text-white" style={{ backgroundColor: '#046A38' }}>
                {editingPack ? 'Update Pro Pack' : 'Create Pro Pack'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Pack Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Pack to Professional</DialogTitle>
            <DialogDescription>
              Assign "{selectedPack?.title}" to a professional
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Select Professional</Label>
              <Select value={selectedProfessional} onValueChange={setSelectedProfessional}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a professional..." />
                </SelectTrigger>
                <SelectContent>
                  {professionals.map(pro => (
                    <SelectItem key={pro.id} value={pro.id}>
                      {pro.nameFirst} {pro.nameLast} ({pro.proCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedPack && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Pack Details:</h4>
                <div className="space-y-1 text-sm">
                  <p><strong>Hours:</strong> {selectedPack.type === 'HOUR_PACK' ? selectedPack.hoursIncluded : selectedPack.hoursPerPeriod}</p>
                  <p><strong>Price:</strong> CHF {selectedPack.priceCHF}</p>
                  <p><strong>Validity:</strong> {selectedPack.validityDays} days</p>
                </div>
              </div>
            )}
            
            <div className="flex justify-end space-x-4 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowAssignDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAssignPack}
                className="text-white"
                style={{ backgroundColor: '#046A38' }}
                disabled={!selectedProfessional}
              >
                Assign Pack
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}