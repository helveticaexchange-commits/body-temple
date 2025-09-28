'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Repeat, 
  Plus, 
  Calendar as CalendarIcon,
  Clock,
  User,
  Mail,
  Phone,
  Scissors,
  Edit,
  Trash2,
  Play,
  Pause,
  Eye,
  AlertTriangle,
  CheckCircle,
  Save
} from 'lucide-react'

export default function RecurringBookingsModule() {
  const [loading, setLoading] = useState(false)
  const [templates, setTemplates] = useState([])
  const [treatments, setTreatments] = useState([])
  const [therapists, setTherapists] = useState([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [generateLoading, setGenerateLoading] = useState(false)

  const [formData, setFormData] = useState({
    templateName: '',
    clientEmail: '',
    clientName: '',
    clientPhone: '',
    treatmentId: '',
    therapistId: 'no_preference',
    duration: 60,
    totalPrice: 0,
    recurrenceType: 'weekly',
    dayOfWeek: 1, // Monday
    time: '14:00',
    startDate: '',
    endDate: '',
    exceptions: [],
    notes: ''
  })

  useEffect(() => {
    loadTemplates()
    loadTreatments()
    loadTherapists()
  }, [])

  const loadTemplates = async () => {
    try {
      const response = await fetch('/api/admin/recurring-bookings')
      if (response.ok) {
        const data = await response.json()
        setTemplates(data)
      }
    } catch (error) {
      console.error('Error loading recurring templates:', error)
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

  const createTemplate = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/recurring-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const result = await response.json()
        alert('✅ Modèle de réservation récurrente créé avec succès !')
        setShowCreateModal(false)
        resetForm()
        loadTemplates()
      } else {
        const error = await response.json()
        alert('❌ Erreur : ' + (error.error || 'Erreur inconnue'))
      }
    } catch (error) {
      alert('❌ Erreur : ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const generateBookings = async (templateId, months = 1) => {
    setGenerateLoading(true)
    try {
      const response = await fetch('/api/admin/recurring-bookings/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, generateMonths: months })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`✅ ${result.generatedCount} réservations créées avec succès !\n\nDates créées :\n${result.bookings.map(b => `• ${b.date} à ${b.time}`).join('\n')}`)
        loadTemplates()
      } else {
        const error = await response.json()
        alert('❌ Erreur génération : ' + (error.error || 'Erreur inconnue'))
      }
    } catch (error) {
      alert('❌ Erreur : ' + error.message)
    } finally {
      setGenerateLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      templateName: '',
      clientEmail: '',
      clientName: '',
      clientPhone: '',
      treatmentId: '',
      therapistId: 'no_preference',
      duration: 60,
      totalPrice: 0,
      recurrenceType: 'weekly',
      dayOfWeek: 1,
      time: '14:00',
      startDate: '',
      endDate: '',
      exceptions: [],
      notes: ''
    })
  }

  const getRecurrenceLabel = (type) => {
    switch (type) {
      case 'weekly': return 'Hebdomadaire'
      case 'biweekly': return 'Bi-hebdomadaire'
      case 'monthly': return 'Mensuel'
      default: return type
    }
  }

  const getDayName = (dayOfWeek) => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
    return days[dayOfWeek] || 'Jour inconnu'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#046A38' }}>Réservations Récurrentes</h2>
          <p className="text-gray-600">Modèles pour clients réguliers - réservations automatiques</p>
        </div>
        <Button 
          className="text-white" 
          style={{ backgroundColor: '#046A38' }}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouveau Modèle
        </Button>
      </div>

      {/* Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{template.templateName}</CardTitle>
                  <CardDescription>{template.clientName}</CardDescription>
                </div>
                <Badge className="bg-blue-100 text-blue-800">
                  <Repeat className="h-3 w-3 mr-1" />
                  {getRecurrenceLabel(template.recurrenceType)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span>{template.clientEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-gray-500" />
                  <span>{getDayName(template.dayOfWeek)} à {template.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Scissors className="h-4 w-4 text-gray-500" />
                  <span>{template.treatmentId || 'Service non spécifié'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>{template.totalBookingsCreated || 0} réservations créées</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <div className="text-xs text-gray-500">
                  Jusqu'au {new Date(template.endDate).toLocaleDateString('fr-FR')}
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => generateBookings(template.id, 1)}
                    disabled={generateLoading}
                    title="Générer les réservations pour le mois suivant"
                  >
                    <Play className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedTemplate(template)}
                    title="Voir les détails"
                  >
                    <Eye className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {templates.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Repeat className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Aucun modèle récurrent</p>
            <p className="text-sm">Créez votre premier modèle pour automatiser les réservations de clients réguliers</p>
          </div>
        )}
      </div>

      {/* Create Template Modal */}
      {showCreateModal && (
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Créer un Modèle Récurrent</DialogTitle>
              <DialogDescription>
                Configurez un modèle pour générer automatiquement des réservations répétées
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Template Info */}
              <div className="border rounded-lg p-4 bg-blue-50">
                <h3 className="font-semibold mb-3 text-blue-800">Informations du Modèle</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="templateName">Nom du Modèle *</Label>
                    <Input
                      id="templateName"
                      value={formData.templateName}
                      onChange={(e) => setFormData(prev => ({ ...prev, templateName: e.target.value }))}
                      placeholder="Marie - Massage hebdomadaire"
                    />
                  </div>
                  <div>
                    <Label htmlFor="clientName">Nom du Client *</Label>
                    <Input
                      id="clientName"
                      value={formData.clientName}
                      onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                      placeholder="Marie Dubois"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label htmlFor="clientEmail">Email Client *</Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, clientEmail: e.target.value }))}
                      placeholder="marie@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="clientPhone">Téléphone Client</Label>
                    <Input
                      id="clientPhone"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, clientPhone: e.target.value }))}
                      placeholder="+41 XX XXX XX XX"
                    />
                  </div>
                </div>
              </div>

              {/* Service Details */}
              <div className="border rounded-lg p-4 bg-green-50">
                <h3 className="font-semibold mb-3 text-green-800">Détails du Service</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="treatmentId">Service *</Label>
                    <Select 
                      value={formData.treatmentId}
                      onValueChange={(value) => {
                        const treatment = treatments.find(t => t.id === value)
                        setFormData(prev => ({
                          ...prev,
                          treatmentId: value,
                          duration: treatment?.durations?.[0]?.duration || prev.duration,
                          totalPrice: treatment?.durations?.[0]?.price || prev.totalPrice
                        }))
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner service..." />
                      </SelectTrigger>
                      <SelectContent>
                        {treatments.map(treatment => (
                          <SelectItem key={treatment.id} value={treatment.id}>
                            {treatment.name?.fr || treatment.name} - CHF {treatment.durations?.[0]?.price || 0}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="therapistId">Thérapeute</Label>
                    <Select 
                      value={formData.therapistId}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, therapistId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner thérapeute..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no_preference">Aucun thérapeute préféré</SelectItem>
                        {therapists.map(therapist => (
                          <SelectItem key={therapist.id} value={therapist.id}>
                            {therapist.name || `${therapist.firstName} ${therapist.lastName}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label htmlFor="duration">Durée (minutes)</Label>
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
                    <Label htmlFor="totalPrice">Prix (CHF)</Label>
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
              </div>

              {/* Recurrence Settings */}
              <div className="border rounded-lg p-4 bg-purple-50">
                <h3 className="font-semibold mb-3 text-purple-800">Paramètres de Récurrence</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="recurrenceType">Type de Récurrence *</Label>
                    <Select 
                      value={formData.recurrenceType}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, recurrenceType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Hebdomadaire (chaque semaine)</SelectItem>
                        <SelectItem value="biweekly">Bi-hebdomadaire (toutes les 2 semaines)</SelectItem>
                        <SelectItem value="monthly">Mensuel (chaque mois)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="dayOfWeek">Jour de la Semaine *</Label>
                    <Select 
                      value={formData.dayOfWeek.toString()}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, dayOfWeek: parseInt(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Lundi</SelectItem>
                        <SelectItem value="2">Mardi</SelectItem>
                        <SelectItem value="3">Mercredi</SelectItem>
                        <SelectItem value="4">Jeudi</SelectItem>
                        <SelectItem value="5">Vendredi</SelectItem>
                        <SelectItem value="6">Samedi</SelectItem>
                        <SelectItem value="0">Dimanche</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div>
                    <Label htmlFor="time">Heure *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="startDate">Date de Début *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">Date de Fin *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notes spéciales pour ce modèle récurrent..."
                  rows={3}
                />
              </div>

              {/* Preview */}
              {formData.recurrenceType && formData.dayOfWeek && formData.time && (
                <div className="border rounded-lg p-4 bg-yellow-50">
                  <h3 className="font-semibold mb-2 text-yellow-800">📋 Aperçu du Modèle</h3>
                  <p className="text-sm text-gray-700">
                    <strong>{formData.templateName}</strong> pour <strong>{formData.clientName}</strong><br/>
                    Répétition : <strong>{getRecurrenceLabel(formData.recurrenceType)}</strong> le <strong>{getDayName(formData.dayOfWeek)}</strong> à <strong>{formData.time}</strong><br/>
                    Période : {formData.startDate} → {formData.endDate}
                  </p>
                </div>
              )}
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                  Annuler
                </Button>
                <Button 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  onClick={createTemplate}
                  disabled={loading || !formData.templateName || !formData.clientEmail}
                >
                  {loading ? 'Création...' : 'Créer le Modèle'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Template Details Modal */}
      {selectedTemplate && (
        <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedTemplate.templateName}</DialogTitle>
              <DialogDescription>Détails du modèle récurrent</DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Client</Label>
                  <div className="font-medium">{selectedTemplate.clientName}</div>
                  <div className="text-sm text-gray-600">{selectedTemplate.clientEmail}</div>
                </div>
                <div>
                  <Label>Récurrence</Label>
                  <div className="font-medium">{getRecurrenceLabel(selectedTemplate.recurrenceType)}</div>
                  <div className="text-sm text-gray-600">{getDayName(selectedTemplate.dayOfWeek)} à {selectedTemplate.time}</div>
                </div>
              </div>
              
              <div>
                <Label>Période</Label>
                <div className="font-medium">
                  {new Date(selectedTemplate.startDate).toLocaleDateString('fr-FR')} → {new Date(selectedTemplate.endDate).toLocaleDateString('fr-FR')}
                </div>
              </div>
              
              <div>
                <Label>Statistiques</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="bg-green-50 p-3 rounded">
                    <div className="text-2xl font-bold text-green-700">{selectedTemplate.totalBookingsCreated || 0}</div>
                    <div className="text-sm text-green-600">Réservations créées</div>
                  </div>
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="text-sm text-blue-600">
                      {selectedTemplate.lastBookingCreated ? 
                        `Dernière génération : ${new Date(selectedTemplate.lastBookingCreated).toLocaleDateString('fr-FR')}` :
                        'Aucune génération'
                      }
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  className="text-red-600 border-red-200"
                  onClick={async () => {
                    if (confirm('Êtes-vous sûr de vouloir supprimer ce modèle ?')) {
                      try {
                        const response = await fetch(`/api/admin/recurring-bookings/${selectedTemplate.id}`, {
                          method: 'DELETE'
                        })
                        if (response.ok) {
                          alert('Modèle supprimé')
                          setSelectedTemplate(null)
                          loadTemplates()
                        }
                      } catch (error) {
                        alert('Erreur : ' + error.message)
                      }
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
                
                <Button 
                  className="text-white" 
                  style={{ backgroundColor: '#046A38' }}
                  onClick={() => {
                    const months = parseInt(prompt('Générer pour combien de mois ? (1-6)', '1'))
                    if (months > 0 && months <= 6) {
                      generateBookings(selectedTemplate.id, months)
                      setSelectedTemplate(null)
                    }
                  }}
                  disabled={generateLoading}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Générer Réservations
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}