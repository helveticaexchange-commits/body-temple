'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { X } from 'lucide-react'

export default function ManualBookingModal({ isOpen, onClose, onBookingCreated }) {
  const [loading, setLoading] = useState(false)
  const [treatments, setTreatments] = useState([])
  const [therapists, setTherapists] = useState([])
  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    treatmentId: '',
    therapistId: 'no_preference',
    date: '',
    time: '',
    duration: 60,
    totalPrice: 0,
    notes: '',
    paymentStatus: 'paid_onsite'
  })

  useEffect(() => {
    if (isOpen) {
      loadTreatments()
      loadTherapists()
    }
  }, [isOpen])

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

  const loadTherapists = async () => {
    try {
      const response = await fetch('/api/therapists')
      if (response.ok) {
        const data = await response.json()
        setTherapists(data.filter(t => t.isActive))
      }
    } catch (error) {
      console.error('Error loading therapists:', error)
    }
  }

  const handleSubmit = async () => {
    console.log('🔍 DEBUGGING FORM DATA COMPLET:', {
      formData,
      clientNameValue: formData.clientName,
      clientEmailValue: formData.clientEmail,
      dateValue: formData.date,
      timeValue: formData.time,
      clientNameEmpty: !formData.clientName,
      clientEmailEmpty: !formData.clientEmail,
      dateEmpty: !formData.date,
      timeEmpty: !formData.time
    })

    // Enhanced validation with specific field checking
    const missingFields = []
    if (!formData.clientName || formData.clientName.trim() === '') missingFields.push('Client Name')
    if (!formData.clientEmail || formData.clientEmail.trim() === '') missingFields.push('Client Email')
    if (!formData.date || formData.date.trim() === '') missingFields.push('Date')
    if (!formData.time || formData.time.trim() === '') missingFields.push('Time')

    if (missingFields.length > 0) {
      console.log('❌ VALIDATION FAILED - Missing fields:', missingFields)
      alert(`Veuillez remplir tous les champs obligatoires:\n\n${missingFields.join('\n')}`)
      return
    }

    console.log('✅ VALIDATION PASSED - All required fields present')
    setLoading(true)
    try {
      console.log('🎯 CREATING MANUAL BOOKING:', formData)

      const response = await fetch('/api/admin/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientName: formData.clientName,
          clientEmail: formData.clientEmail,
          clientPhone: formData.clientPhone,
          treatmentId: formData.treatmentId,
          therapistId: formData.therapistId === 'no_preference' ? null : formData.therapistId,
          date: formData.date,
          time: formData.time,
          duration: formData.duration,
          totalPrice: formData.totalPrice,
          notes: formData.notes,
          paymentStatus: formData.paymentStatus,
          source: 'admin_manual'
        })
      })

      if (response.ok) {
        const result = await response.json()
        console.log('✅ MANUAL BOOKING SUCCESS:', result)
        alert('Booking created successfully!')
        
        // Reset form
        setFormData({
          clientName: '',
          clientEmail: '',
          clientPhone: '',
          treatmentId: '',
          therapistId: 'no_preference',
          date: '',
          time: '',
          duration: 60,
          totalPrice: 0,
          notes: '',
          paymentStatus: 'paid_onsite'
        })
        
        onBookingCreated()
        onClose()
      } else {
        const errorData = await response.json()
        console.error('❌ MANUAL BOOKING FAILED:', errorData)
        alert(`Failed to create booking: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('❌ MANUAL BOOKING ERROR:', error)
      alert('Error creating booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Manual Booking</DialogTitle>
          <DialogDescription>Create a new booking for a client</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientName">Client Name *</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => {
                  console.log('📝 CLIENTNAME CHANGE:', e.target.value)
                  setFormData(prev => ({ ...prev, clientName: e.target.value }))
                }}
                placeholder="Jean Dupont"
                required
                className="border-2 border-blue-200 focus:border-blue-500"
              />
              {!formData.clientName && (
                <p className="text-red-500 text-xs mt-1">⚠️ Nom client requis</p>
              )}
            </div>
            <div>
              <Label htmlFor="clientEmail">Client Email *</Label>
              <Input
                id="clientEmail"
                type="email"
                value={formData.clientEmail}
                onChange={(e) => {
                  console.log('📧 EMAIL CHANGE:', e.target.value)
                  setFormData(prev => ({ ...prev, clientEmail: e.target.value }))
                }}
                placeholder="jean@example.com"
                required
                className="border-2 border-blue-200 focus:border-blue-500"
              />
              {!formData.clientEmail && (
                <p className="text-red-500 text-xs mt-1">⚠️ Email requis</p>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientPhone">Client Phone</Label>
              <Input
                id="clientPhone"
                value={formData.clientPhone}
                onChange={(e) => setFormData(prev => ({ ...prev, clientPhone: e.target.value }))}
                placeholder="+41 XX XXX XX XX"
              />
            </div>
            <div>
              <Label htmlFor="treatment">Treatment</Label>
              <Select 
                value={formData.treatmentId}
                onValueChange={(value) => {
                  console.log('✂️ TREATMENT SELECTED:', value)
                  
                  // Find selected treatment to get price
                  const selectedTreatment = treatments.find(t => t.id === value)
                  
                  if (selectedTreatment) {
                    const price = selectedTreatment.durations?.[0]?.price || selectedTreatment.price || 0
                    const duration = selectedTreatment.durations?.[0]?.duration || selectedTreatment.duration || 60
                    
                    console.log('💰 AUTO-SETTING PRICE:', price, 'CHF, DURATION:', duration, 'min')
                    
                    setFormData(prev => ({ 
                      ...prev, 
                      treatmentId: value,
                      totalPrice: price,
                      duration: duration
                    }))
                  } else {
                    setFormData(prev => ({ ...prev, treatmentId: value }))
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select treatment..." />
                </SelectTrigger>
                <SelectContent>
                  {treatments.map(treatment => (
                    <SelectItem key={treatment.id} value={treatment.id}>
                      {treatment.name?.fr || treatment.name} - CHF {treatment.durations?.[0]?.price || treatment.price || 0}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="therapist">Therapist</Label>
              <Select 
                value={formData.therapistId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, therapistId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select therapist..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no_preference">Any therapist</SelectItem>
                  {therapists.map(therapist => (
                    <SelectItem key={therapist.id} value={therapist.id}>
                      {therapist.name || `${therapist.firstName} ${therapist.lastName}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="paymentStatus">Payment Status</Label>
              <Select 
                value={formData.paymentStatus}
                onValueChange={(value) => setFormData(prev => ({ ...prev, paymentStatus: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid_onsite">Paid Onsite</SelectItem>
                  <SelectItem value="paid_online">Paid Online</SelectItem>
                  <SelectItem value="pending">Pending Payment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div>
              <Label htmlFor="time">Time *</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                min="30"
                step="30"
              />
            </div>
            <div>
              <Label htmlFor="totalPrice">Total Price (CHF)</Label>
              <Input
                id="totalPrice"
                type="number"
                value={formData.totalPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, totalPrice: parseFloat(e.target.value) }))}
                min="0"
                step="0.50"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes for this booking..."
              rows={3}
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              className="text-white px-6" 
              style={{ backgroundColor: '#046A38' }}
              onClick={handleSubmit}
              disabled={loading || !formData.clientName || !formData.clientEmail || !formData.date || !formData.time}
            >
              {loading ? 'Creating...' : 'Create Booking'}
              {(!formData.clientName || !formData.clientEmail || !formData.date || !formData.time) && (
                <span className="ml-2 text-red-200">⚠️</span>
              )}
            </Button>
            
            {/* Debug Info Panel */}
            <div className="absolute bottom-4 left-4 bg-gray-100 p-2 rounded text-xs font-mono">
              <div>Debug: {formData.clientName ? '✅ Name' : '❌ Name'} | {formData.clientEmail ? '✅ Email' : '❌ Email'} | {formData.date ? '✅ Date' : '❌ Date'} | {formData.time ? '✅ Time' : '❌ Time'}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}