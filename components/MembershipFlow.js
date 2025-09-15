'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogOverlay } from '@/components/ui/dialog'
import { Sparkles, X, Gift, CreditCard, Check } from 'lucide-react'

export default function MembershipFlow({ isOpen, onClose, locale = 'fr' }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedOffer, setSelectedOffer] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: ''
  })

  // VALIDATION STRICTE
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone) => {
    // SIMPLE : si vide c'est OK, sinon doit contenir au moins 8 chiffres
    if (!phone || phone === '') return true
    const digitsOnly = phone.replace(/[^0-9]/g, '')
    return digitsOnly.length >= 8
  }

  const validateField = (fieldName, value) => {
    const errors = {}
    
    switch (fieldName) {
      case 'firstName':
        if (!value) errors.firstName = 'Prénom requis'
        else if (value.length < 2) errors.firstName = 'Prénom trop court'
        break
      case 'lastName':
        if (!value) errors.lastName = 'Nom requis'
        else if (value.length < 2) errors.lastName = 'Nom trop court'
        break
      case 'email':
        if (!value) errors.email = 'Email requis'
        else if (!validateEmail(value)) errors.email = 'Email invalide'
        break
      case 'phone':
        if (value && !validatePhone(value)) errors.phone = 'Format téléphone invalide'
        break
    }
    
    setFieldErrors(prev => ({ ...prev, ...errors }))
    return Object.keys(errors).length === 0
  }

  const getFieldClass = (fieldName, value) => {
    let baseClass = "bg-charcoal/30 border-gold-prestige/20 text-ivory-warm font-medium"
    
    if (fieldErrors[fieldName]) {
      return `${baseClass} form-field-invalid`
    } else if (value && (fieldName === 'firstName' || fieldName === 'lastName' || fieldName === 'email')) {
      return `${baseClass} form-field-valid`
    }
    
    return `${baseClass} form-field-spa`
  }

  useEffect(() => {
    if (isOpen) {
      // Récupérer l'offre sélectionnée
      const offerData = sessionStorage.getItem('selectedMembership')
      if (offerData) {
        setSelectedOffer(JSON.parse(offerData))
      }
    }
  }, [isOpen])

  const t = (key) => {
    const translations = {
      fr: {
        'membership.title': 'Abonnement & Formules',
        'membership.subtitle': 'Votre formule Body Temple',
        'gift.title': 'Carte Cadeau',
        'gift.subtitle': 'Offrir une expérience Body Temple',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Message (cartes cadeaux)',
        'common.loading': 'Traitement...',
        'membership.confirm': 'Confirmer l\'abonnement',
        'gift.confirm': 'Acheter la carte cadeau',
        'membership.summary': 'Récapitulatif'
      },
      en: {
        'membership.title': 'Membership & Packages',
        'membership.subtitle': 'Your Body Temple package',
        'gift.title': 'Gift Card',
        'gift.subtitle': 'Give a Body Temple experience',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Message (gift cards)',
        'common.loading': 'Processing...',
        'membership.confirm': 'Confirm membership',
        'gift.confirm': 'Buy gift card',
        'membership.summary': 'Summary'
      }
    }
    return translations[locale]?.[key] || key
  }

  const handleSubmit = async () => {
    setLoading(true)
    
    try {
      // Validation
      if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email) {
        setError('Veuillez remplir tous les champs obligatoires')
        setLoading(false)
        return
      }
      
      // Préparer données pour la confirmation
      const membershipData = {
        type: selectedOffer?.type,
        offerName: selectedOffer?.name,
        price: selectedOffer?.price,
        customer: customerInfo,
        timestamp: new Date().toISOString(),
        membershipId: `MB-${Date.now().toString().slice(-6)}`
      }
      
      // Stocker pour la page de succès
      localStorage.setItem('bodyTempleMembership', JSON.stringify(membershipData))
      
      // REDIRECTION VERS CONFIRMATION COMME POUR LES RÉSERVATIONS
      window.location.href = `/membership/success?membership_id=${membershipData.membershipId}&amount=${selectedOffer?.price || 0}`
      
    } catch (err) {
      setError('Erreur lors du traitement: ' + err.message)
      setLoading(false)
    }
  }

  const isGiftCard = selectedOffer?.type === 'gift'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-[9998]" />
      <DialogContent className="modal-luxury z-[9999] max-w-2xl">
        <div className="modal-content">
          {/* HEADER DÉDIÉ */}
          <DialogHeader className="text-center py-4 border-b border-gold-prestige/20 px-4">
            <button 
              onClick={onClose}
              className="absolute top-3 right-3 text-gold-prestige hover:text-gold-soft transition-colors z-10"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="flex items-center justify-center gap-2 mb-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg" 
                alt="Body Temple Logo" 
                className="h-10 w-10 object-contain"
              />
              <DialogTitle className="text-xl heading-gold flex items-center gap-2">
                {isGiftCard ? <Gift className="h-5 w-5 text-gold-prestige" /> : <Sparkles className="h-5 w-5 text-gold-prestige" />}
                {isGiftCard ? t('gift.title') : t('membership.title')}
                {isGiftCard ? <Gift className="h-5 w-5 text-gold-prestige" /> : <Sparkles className="h-5 w-5 text-gold-prestige" />}
              </DialogTitle>
            </div>
            
            <DialogDescription className="text-luxury text-sm">
              {isGiftCard ? t('gift.subtitle') : t('membership.subtitle')}
            </DialogDescription>
          </DialogHeader>

          {/* CONTENU */}
          <div className="step-scroll luxury-scroll">
            {error && (
              <div className="bg-red-900/30 border border-red-400/60 text-red-200 p-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            {/* RÉCAPITULATIF OFFRE */}
            {selectedOffer && (
              <div className="card-luxury p-4 mb-6">
                <h4 className="text-lg heading-gold mb-3">{t('membership.summary')}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-luxury font-medium">{selectedOffer.name}</span>
                    {selectedOffer.price && (
                      <span className="text-xl heading-gold font-bold">
                        CHF {selectedOffer.price.toLocaleString()}
                        {selectedOffer.type === 'monthly' && '/mois'}
                      </span>
                    )}
                  </div>
                  <p className="text-luxury text-sm opacity-90">{selectedOffer.description}</p>
                  
                  {selectedOffer.savings && (
                    <div className="bg-emerald-rich/20 p-2 rounded-lg border border-emerald-rich/30">
                      <p className="text-emerald-light font-bold text-center">
                        ✨ Vous économisez CHF {selectedOffer.savings} !
                      </p>
                    </div>
                  )}
                  
                  {selectedOffer.benefits && (
                    <div className="mt-3">
                      <p className="text-emerald-rich font-semibold text-sm mb-2">Inclus :</p>
                      <ul className="space-y-1">
                        {selectedOffer.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex items-center text-luxury text-xs">
                            <Check className="h-3 w-3 text-emerald-rich mr-2 flex-shrink-0" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* FORMULAIRE CLIENT */}
            <div className="space-y-4">
              <h4 className="text-lg heading-emerald mb-4">
                {isGiftCard ? 'Informations Acheteur' : 'Vos Informations'}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-visible mb-2 block text-sm font-semibold">{t('form.firstName')} *</Label>
                  <Input
                    value={customerInfo.firstName}
                    onChange={(e) => {
                      setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))
                      validateField('firstName', e.target.value)
                    }}
                    className={getFieldClass('firstName', customerInfo.firstName)}
                    required
                  />
                  {fieldErrors.firstName && (
                    <p className="field-error">{fieldErrors.firstName}</p>
                  )}
                </div>
                <div>
                  <Label className="text-visible mb-2 block text-sm font-semibold">{t('form.lastName')} *</Label>
                  <Input
                    value={customerInfo.lastName}
                    onChange={(e) => {
                      setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))
                      validateField('lastName', e.target.value)
                    }}
                    className={getFieldClass('lastName', customerInfo.lastName)}
                    required
                  />
                  {fieldErrors.lastName && (
                    <p className="field-error">{fieldErrors.lastName}</p>
                  )}
                </div>
                <div>
                  <Label className="text-visible mb-2 block text-sm font-semibold">{t('form.email')} *</Label>
                  <Input
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => {
                      setCustomerInfo(prev => ({ ...prev, email: e.target.value }))
                      validateField('email', e.target.value)
                    }}
                    className={getFieldClass('email', customerInfo.email)}
                    required
                  />
                  {fieldErrors.email && (
                    <p className="field-error">{fieldErrors.email}</p>
                  )}
                </div>
                <div>
                  <Label className="text-visible mb-2 block text-sm font-semibold">{t('form.phone')}</Label>
                  <Input
                    value={customerInfo.phone}
                    onChange={(e) => {
                      // Permettre uniquement chiffres, espaces, +, -, ()
                      const phoneValue = e.target.value.replace(/[^0-9\s\+\-\(\)]/g, '')
                      setCustomerInfo(prev => ({ ...prev, phone: phoneValue }))
                      validateField('phone', phoneValue)
                    }}
                    className={getFieldClass('phone', customerInfo.phone)}
                    placeholder="+41 79 123 45 67"
                  />
                  {fieldErrors.phone && (
                    <p className="field-error">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>
              
              {isGiftCard && (
                <div>
                  <Label className="text-luxury mb-2 block text-sm font-medium">{t('form.notes')}</Label>
                  <Input
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                    className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    placeholder="Message personnalisé pour le destinataire..."
                  />
                </div>
              )}
            </div>
          </div>

          {/* FOOTER PAIEMENT */}
          <div className="footer-actions">
            <div className="flex items-center text-luxury text-xs">
              <CreditCard className="h-4 w-4 mr-2 text-gold-prestige" />
              Paiement sécurisé Stripe
            </div>
            
            <Button 
              onClick={handleSubmit}
              disabled={loading || !customerInfo.firstName || !customerInfo.lastName || !customerInfo.email}
              className="btn-spa-refined text-xs px-6 py-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-2 border-deep-black border-t-transparent mr-2"></div>
                  {t('common.loading')}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isGiftCard ? t('gift.confirm') : t('membership.confirm')}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}