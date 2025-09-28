'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogOverlay } from '@/components/ui/dialog'
import { Crown, Users, Clock, Check, ChevronLeft, ChevronRight, Sparkles, X, Star, Gift, CalendarDays, Zap } from 'lucide-react'

export default function MembershipFlow({ isOpen, onClose, locale = 'fr' }) {
  // État du flow membership - 3 STEPS SEULEMENT
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Données de membership
  const [selectedMembership, setSelectedMembership] = useState(null)
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: ''
  })

  // RESET COMPLET
  useEffect(() => {
    if (isOpen) {
      resetFlow()
      
      // VÉRIFIER PRÉ-SÉLECTION DEPUIS HOMEPAGE
      const preselectedMembership = sessionStorage.getItem('selectedMembership')
      if (preselectedMembership) {
        try {
          const membership = JSON.parse(preselectedMembership)
          
          // MAPPER L'OFFRE VERS UNE FORMULE MEMBERSHIP
          const membershipId = mapOfferToMembershipId(membership)
          const matchingPlan = membershipPlans.find(plan => plan.id === membershipId)
          
          if (matchingPlan) {
            setSelectedMembership(matchingPlan)
            setCurrentStep(2) // Aller directement à l'étape 2 (Information)
            console.log('PRÉ-SÉLECTION MEMBERSHIP:', matchingPlan.name)
          }
          
          // Nettoyer après utilisation
          sessionStorage.removeItem('selectedMembership')
        } catch (error) {
          console.error('Erreur pré-sélection membership:', error)
        }
      }
    }
  }, [isOpen])

  // FONCTION MAPPER OFFRE VERS MEMBERSHIP ID
  const mapOfferToMembershipId = (offer) => {
    // Pack Sérénité (10 séances) → pack-10-sessions
    if (offer.id === 1 || offer.name?.includes('Sérénité')) return 'pack-10-sessions'
    // Pack Vitalité (20 séances) → pack-20-sessions
    if (offer.id === 2 || offer.name?.includes('Vitalité')) return 'pack-20-sessions'  
    // Pack Évasion (30 séances) → pack-30-sessions
    if (offer.id === 3 || offer.name?.includes('Évasion')) return 'pack-30-sessions'
    // Formule Bronze → monthly-bronze
    if (offer.id === 4 || offer.name?.includes('Bronze')) return 'monthly-bronze'
    // Formule Gold → monthly-gold
    if (offer.id === 5 || offer.name?.includes('Gold')) return 'monthly-gold'
    // Formule Émeraude → monthly-emerald-vip
    if (offer.id === 6 || offer.name?.includes('Émeraude')) return 'monthly-emerald-vip'
    // Cartes cadeaux montants fixes
    if (offer.id === 7 || (offer.type === 'gift' && offer.price === 100)) return 'gift-card-100'
    if (offer.id === 8 || (offer.type === 'gift' && offer.price === 200)) return 'gift-card-200'
    if (offer.id === 9 || (offer.type === 'gift' && offer.price === 500)) return 'gift-card-500'
    // Expériences cadeaux
    if (offer.id === 10) return 'gift-experience-massage-60'
    if (offer.id === 11) return 'gift-experience-massage-90'
    if (offer.id === 12) return 'gift-experience-therapeutic-90'
    if (offer.id === 13) return 'gift-experience-emerald-duo'
    
    return null
  }

  const resetFlow = () => {
    setCurrentStep(1)
    setSelectedMembership(null)
    setCustomerInfo({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      notes: ''
    })
    setError(null)
    setLoading(false)
  }

  // Traductions
  const t = (key) => {
    const translations = {
      fr: {
        'membership.title': 'Abonnements & Formules',
        'membership.subtitle': 'Choisissez votre formule bien-être',
        'membership.step1': 'Formule',
        'membership.step2': 'Information',
        'membership.step3': 'Paiement',
        'membership.selectPlan': 'Choisissez votre formule',
        'membership.customerInfo': 'Vos informations',
        'membership.summary': 'Récapitulatif',
        'membership.total': 'Total',
        'membership.confirm': 'Confirmer l\'abonnement',
        'membership.session': 'séance',
        'membership.sessions': 'séances',
        'membership.month': 'mois',
        'membership.year': 'an',
        'membership.save': 'Économisez',
        'membership.valid': 'Valable',
        'membership.perMonth': 'par mois',
        'membership.perYear': 'par an',
        'membership.includes': 'Inclut',
        'common.back': 'Retour',
        'common.next': 'Suivant',
        'common.loading': 'Chargement...',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Notes spéciales',
        'treatment.chf': 'CHF'
      },
      en: {
        'membership.title': 'Subscriptions & Formulas',
        'membership.subtitle': 'Choose your wellness formula',
        'membership.step1': 'Formula',
        'membership.step2': 'Information',
        'membership.step3': 'Payment',
        'membership.selectPlan': 'Choose your formula',
        'membership.customerInfo': 'Your information',
        'membership.summary': 'Summary',
        'membership.total': 'Total',
        'membership.confirm': 'Confirm subscription',
        'membership.session': 'session',
        'membership.sessions': 'sessions',
        'membership.month': 'month',
        'membership.year': 'year',
        'membership.save': 'Save',
        'membership.valid': 'Valid for',
        'membership.perMonth': 'per month',
        'membership.perYear': 'per year',
        'membership.includes': 'Includes',
        'common.back': 'Back',
        'common.next': 'Next',
        'common.loading': 'Loading...',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Special notes',
        'treatment.chf': 'CHF'
      }
    }
    return translations[locale]?.[key] || key
  }

  // FORMULES DÉFINIES SELON REQUIREMENTS
  const membershipPlans = [
    // SESSION FORMULAS
    {
      id: 'pack-10-sessions',
      name: locale === 'fr' ? 'Pack 10 Séances' : '10 Sessions Pack',
      category: 'sessions',
      type: 'prepaid',
      sessions: 10,
      validityMonths: 12,
      price: 1000,
      originalPrice: 1200,
      savings: 200,
      features: [
        locale === 'fr' ? '10 séances de massage au choix' : '10 massage sessions of choice',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months',
        locale === 'fr' ? 'Transferable' : 'Transferable'
      ],
      icon: Clock
    },
    {
      id: 'pack-20-sessions',
      name: locale === 'fr' ? 'Pack 20 Séances' : '20 Sessions Pack',
      category: 'sessions',
      type: 'prepaid',
      sessions: 20,
      validityMonths: 18,
      price: 1800,
      originalPrice: 2400,
      savings: 600,
      features: [
        locale === 'fr' ? '20 séances de massage au choix' : '20 massage sessions of choice',
        locale === 'fr' ? 'Valable 18 mois' : 'Valid for 18 months',
        locale === 'fr' ? 'Économie maximale' : 'Maximum savings'
      ],
      icon: Crown
    },
    {
      id: 'pack-30-sessions',
      name: locale === 'fr' ? 'Pack Évasion 30 Séances' : 'Escape Pack 30 Sessions',
      category: 'sessions',
      type: 'prepaid',
      sessions: 30,
      validityMonths: 24,
      price: 2800,
      originalPrice: 3600,
      savings: 800,
      features: [
        locale === 'fr' ? '30 séances tous services' : '30 sessions all services',
        locale === 'fr' ? 'Valable 24 mois' : 'Valid for 24 months',
        locale === 'fr' ? 'Rituels inclus' : 'Rituals included',
        locale === 'fr' ? 'Économie CHF 800' : 'Save CHF 800'
      ],
      icon: Sparkles
    },
    {
      id: 'duo-pack',
      name: locale === 'fr' ? 'Pack Duo' : 'Duo Pack',
      category: 'sessions',
      type: 'prepaid',
      sessions: 10,
      validityMonths: 12,
      price: 1400,
      originalPrice: 1600,
      savings: 200,
      features: [
        locale === 'fr' ? '10 séances pour deux personnes' : '10 sessions for two people',
        locale === 'fr' ? 'Parfait pour couples' : 'Perfect for couples',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months'
      ],
      icon: Users
    },
    {
      id: 'express-discovery',
      name: locale === 'fr' ? 'Pack Express Découverte' : 'Express Discovery Pack',
      category: 'sessions',
      type: 'prepaid',
      sessions: 5,
      validityMonths: 6,
      price: 350,
      originalPrice: 400,
      savings: 50,
      duration: 30,
      features: [
        locale === 'fr' ? '5 séances de 30 minutes' : '5 sessions of 30 minutes',
        locale === 'fr' ? 'Idéal pour découvrir' : 'Ideal for discovery',
        locale === 'fr' ? 'Valable 6 mois' : 'Valid for 6 months'
      ],
      icon: Zap
    },
    
    // MONTHLY FORMULAS
    {
      id: 'monthly-bronze',
      name: locale === 'fr' ? 'Formule Bronze Mensuelle' : 'Monthly Bronze Formula',
      category: 'monthly',
      type: 'subscription',
      sessionsPerMonth: 2,
      price: 180,
      originalPrice: 240,
      savings: 60,
      features: [
        locale === 'fr' ? '2 séances par mois' : '2 sessions per month',
        locale === 'fr' ? 'Engagement 6 mois minimum' : '6-month minimum commitment',
        locale === 'fr' ? 'Résiliation simple' : 'Easy cancellation'
      ],
      icon: Star
    },
    {
      id: 'monthly-gold',
      name: locale === 'fr' ? 'Formule Gold Mensuelle' : 'Monthly Gold Formula',
      category: 'monthly',
      type: 'subscription',
      sessionsPerMonth: 4,
      price: 320,
      originalPrice: 480,
      savings: 160,
      features: [
        locale === 'fr' ? '4 séances par mois' : '4 sessions per month',
        locale === 'fr' ? 'Économie importante' : 'Significant savings',
        locale === 'fr' ? 'Priorité de réservation' : 'Booking priority'
      ],
      icon: Crown
    },
    {
      id: 'monthly-emerald-vip',
      name: locale === 'fr' ? 'Formule Émeraude VIP Mensuelle' : 'Monthly Emerald VIP Formula',
      category: 'monthly',
      type: 'subscription',
      sessionsPerMonth: 6,
      price: 450,
      originalPrice: 720,
      savings: 270,
      features: [
        locale === 'fr' ? '6 séances par mois' : '6 sessions per month',
        locale === 'fr' ? 'Accès sauna privé inclus' : 'Private sauna access included',
        locale === 'fr' ? '1 rituel spa par mois offert' : '1 spa ritual per month included'
      ],
      icon: Sparkles
    },

    // ANNUAL FORMULAS
    {
      id: 'loyalty-annual',
      name: locale === 'fr' ? 'Abonnement Fidélité Annuel' : 'Annual Loyalty Subscription',
      category: 'annual',
      type: 'subscription',
      sessionsPerYear: 30,
      price: 2400,
      originalPrice: 3600,
      savings: 1200,
      features: [
        locale === 'fr' ? '30 séances par an' : '30 sessions per year',
        locale === 'fr' ? 'Économie maximale' : 'Maximum savings',
        locale === 'fr' ? 'Carte membre VIP' : 'VIP member card'
      ],
      icon: Crown
    },
    {
      id: 'vip-emerald-annual',
      name: locale === 'fr' ? 'VIP Émeraude Annuel' : 'Annual VIP Emerald',
      category: 'annual',
      type: 'subscription',
      sessionsPerYear: 60,
      price: 4800,
      originalPrice: 7200,
      savings: 2400,
      features: [
        locale === 'fr' ? '60 séances par an' : '60 sessions per year',
        locale === 'fr' ? 'Sauna privé illimité' : 'Unlimited private sauna',
        locale === 'fr' ? 'Service conciergerie' : 'Concierge service'
      ],
      icon: Sparkles
    },
    {
      id: 'student-discount',
      name: locale === 'fr' ? 'Réduction Étudiante' : 'Student Discount',
      category: 'annual',
      type: 'discount',
      discount: 10,
      price: 50,
      originalPrice: 0,
      savings: 0,
      features: [
        locale === 'fr' ? '10% de réduction sur toutes réservations' : '10% discount on all bookings',
        locale === 'fr' ? 'Carte étudiante requise' : 'Student ID required',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months'
      ],
      icon: Gift
    },

    // CARTES CADEAUX MONTANTS FIXES
    {
      id: 'gift-card-100',
      name: locale === 'fr' ? 'Carte Cadeau CHF 100' : 'Gift Card CHF 100',
      category: 'gift',
      type: 'gift-card',
      price: 100,
      validityMonths: 24,
      features: [
        locale === 'fr' ? 'Montant CHF 100' : 'Amount CHF 100',
        locale === 'fr' ? 'Valable 24 mois' : 'Valid for 24 months',
        locale === 'fr' ? 'Code unique + QR Code' : 'Unique code + QR Code',
        locale === 'fr' ? 'PDF téléchargeable' : 'Downloadable PDF'
      ],
      icon: Gift
    },
    {
      id: 'gift-card-200',
      name: locale === 'fr' ? 'Carte Cadeau CHF 200' : 'Gift Card CHF 200',
      category: 'gift',
      type: 'gift-card',
      price: 200,
      validityMonths: 24,
      features: [
        locale === 'fr' ? 'Montant CHF 200' : 'Amount CHF 200',
        locale === 'fr' ? 'Valable 24 mois' : 'Valid for 24 months',
        locale === 'fr' ? 'Code unique + QR Code' : 'Unique code + QR Code',
        locale === 'fr' ? 'PDF téléchargeable' : 'Downloadable PDF'
      ],
      icon: Gift
    },
    {
      id: 'gift-card-500',
      name: locale === 'fr' ? 'Carte Cadeau CHF 500' : 'Gift Card CHF 500',
      category: 'gift',
      type: 'gift-card',
      price: 500,
      validityMonths: 24,
      features: [
        locale === 'fr' ? 'Montant CHF 500' : 'Amount CHF 500',
        locale === 'fr' ? 'Valable 24 mois' : 'Valid for 24 months',
        locale === 'fr' ? 'Code unique + QR Code' : 'Unique code + QR Code',
        locale === 'fr' ? 'PDF téléchargeable' : 'Downloadable PDF'
      ],
      icon: Gift
    },

    // EXPÉRIENCES CADEAUX
    {
      id: 'gift-experience-massage-60',
      name: locale === 'fr' ? 'Massage Relaxant (60 min)' : 'Relaxing Massage (60 min)',
      category: 'gift-experience',
      type: 'gift-experience',
      price: 120,
      duration: 60,
      validityMonths: 12,
      features: [
        locale === 'fr' ? 'Massage relaxant 60 minutes' : '60-minute relaxing massage',
        locale === 'fr' ? 'Thérapeute au choix' : 'Therapist of choice',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months',
        locale === 'fr' ? 'Coffret premium' : 'Premium gift box'
      ],
      icon: Gift
    },
    {
      id: 'gift-experience-massage-90',
      name: locale === 'fr' ? 'Massage Relaxant (90 min)' : 'Relaxing Massage (90 min)',
      category: 'gift-experience',
      type: 'gift-experience',
      price: 160,
      duration: 90,
      validityMonths: 12,
      features: [
        locale === 'fr' ? 'Massage relaxant 90 minutes' : '90-minute relaxing massage',
        locale === 'fr' ? 'Thérapeute au choix' : 'Therapist of choice',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months',
        locale === 'fr' ? 'Coffret premium' : 'Premium gift box'
      ],
      icon: Gift
    },
    {
      id: 'gift-experience-therapeutic-90',
      name: locale === 'fr' ? 'Massage Thérapeutique (90 min)' : 'Therapeutic Massage (90 min)',
      category: 'gift-experience',
      type: 'gift-experience',
      price: 180,
      duration: 90,
      validityMonths: 12,
      features: [
        locale === 'fr' ? 'Massage thérapeutique 90 minutes' : '90-minute therapeutic massage',
        locale === 'fr' ? 'Techniques spécialisées' : 'Specialized techniques',
        locale === 'fr' ? 'Valable 12 mois' : 'Valid for 12 months',
        locale === 'fr' ? 'Consultation incluse' : 'Consultation included'
      ],
      icon: Gift
    },
    {
      id: 'gift-experience-emerald-duo',
      name: locale === 'fr' ? 'Rituel Émeraude Duo (120 min)' : 'Emerald Duo Ritual (120 min)',
      category: 'gift-experience',
      type: 'gift-experience',
      price: 350,
      duration: 120,
      validityMonths: 12,
      features: [
        locale === 'fr' ? 'Rituel duo 120 minutes' : '120-minute duo ritual',
        locale === 'fr' ? 'Sauna privé inclus' : 'Private sauna included',
        locale === 'fr' ? 'Cérémonie du thé' : 'Tea ceremony',
        locale === 'fr' ? 'Salle VIP exclusive' : 'Exclusive VIP room'
      ],
      icon: Sparkles
    }
  ]

  const handleMembershipSelect = (membership) => {
    setSelectedMembership(membership)
    setCurrentStep(2)
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    
    try {
      // VALIDATION
      if (!customerInfo.firstName || !customerInfo.email) {
        setError('Nom et email requis')
        setLoading(false)
        return
      }
      
      // ENREGISTRER EN BASE MONGODB POUR MEMBERSHIPS
      const membershipData = {
        customerEmail: customerInfo.email,
        firstName: customerInfo.firstName,
        lastName: customerInfo.lastName,
        phone: customerInfo.phone,
        membershipId: selectedMembership?.id,
        membershipName: selectedMembership?.name,
        membershipType: selectedMembership?.type,
        price: selectedMembership?.price,
        sessionsIncluded: selectedMembership?.sessions || selectedMembership?.sessionsPerMonth || selectedMembership?.sessionsPerYear,
        validityMonths: selectedMembership?.validityMonths || 12,
        startDate: new Date().toISOString(),
        status: 'ACTIVE',
        notes: customerInfo.notes
      }

      console.log('ENVOI MEMBERSHIP EN BASE:', membershipData)

      const response = await fetch('/api/memberships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(membershipData)
      })

      let membershipResult = null
      if (response.ok) {
        membershipResult = await response.json()
        console.log('MEMBERSHIP EN BASE:', membershipResult)
      } else {
        console.warn('Erreur sauvegarde membership')
      }
      
      // PRÉPARER DONNÉES POUR PAGE DE SUCCÈS
      const confirmationData = {
        membershipId: membershipResult?.id || `MT-${Date.now().toString().slice(-6)}`,
        membership: selectedMembership?.name,
        price: selectedMembership?.price,
        savings: selectedMembership?.savings,
        customer: customerInfo,
        timestamp: new Date().toISOString()
      }
      
      localStorage.setItem('bodyTempleMembership', JSON.stringify(confirmationData))
      
      // SIMULATION PAIEMENT
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      alert(`✨ Abonnement confirmé!\n${selectedMembership?.name}\nTotal: CHF ${selectedMembership?.price}\nÉconomies: CHF ${selectedMembership?.savings || 0}`)
      
      // ALLER AU SUCCÈS
      window.location.href = '/membership/success'
      
    } catch (err) {
      setError('Erreur: ' + err.message)
      setLoading(false)
    }
  }

  const getStepClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-completed'
    if (stepNumber === currentStep) return 'step-active'
    return 'step-inactive'
  }

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'sessions': return Clock
      case 'monthly': return CalendarDays
      case 'annual': return Crown
      default: return Star
    }
  }

  const stepLabels = [
    t('membership.step1'), t('membership.step2'), t('membership.step3')
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-[9998]" />
      <DialogContent className="modal-luxury z-[9999] max-w-4xl">
        <div className="modal-content">
          {/* HEADER */}
          <DialogHeader className="text-center py-3 md:py-4 border-b border-gold-prestige/20 px-3 md:px-4">
            <button 
              onClick={onClose}
              className="absolute top-2 right-2 md:top-3 md:right-3 text-gold-prestige hover:text-gold-soft transition-colors z-10"
            >
              <X className="h-4 w-4 md:h-5 md:w-5" />
            </button>
            
            <div className="flex items-center justify-center gap-2 mb-2">
              <img 
                src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg" 
                alt="Body Temple Logo" 
                className="h-8 w-8 md:h-10 md:w-10 object-contain"
              />
              <DialogTitle className="text-lg md:text-xl heading-gold">
                <Crown className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige inline mr-1" />
                {t('membership.title')}
                <Crown className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige inline ml-1" />
              </DialogTitle>
            </div>
            
            <DialogDescription className="text-luxury text-xs md:text-sm">
              {t('membership.subtitle')}
            </DialogDescription>
          </DialogHeader>

          {/* STEPS - 3 SEULEMENT */}
          <div className="booking-steps">
            <div className="step-indicators">
              {[1, 2, 3].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div 
                    className={`step-luxury ${getStepClass(step)} cursor-pointer`}
                    onClick={() => {
                      if (step <= currentStep || step === 1) {
                        setCurrentStep(step)
                      }
                    }}
                  >
                    {step < currentStep ? <Check className="h-3 w-3" /> : step}
                  </div>
                  {index < 2 && (
                    <div className={`step-connector ${step < currentStep ? 'step-connector-active' : 'step-connector-inactive'}`} />
                  )}
                </div>
              ))}
            </div>
            
            <div className="step-labels">
              {stepLabels.map((label, index) => (
                <div key={index} className={`step-label ${index + 1 === currentStep ? 'step-label-active' : ''}`}>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* CONTENU */}
          <div className="step-scroll luxury-scroll max-h-96">
            {error && (
              <div className="bg-red-900/30 border border-red-400/60 text-red-200 p-2 rounded-lg mb-3 text-xs">
                {error}
              </div>
            )}

            {/* ÉTAPE 1: FORMULES */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('membership.selectPlan')}</h3>
                </div>
                
                {/* SESSION FORMULAS */}
                <div className="space-y-3">
                  <h4 className="text-sm heading-gold">Formules Séances</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {membershipPlans.filter(plan => plan.category === 'sessions').map((plan) => {
                      const IconComponent = plan.icon
                      return (
                        <div 
                          key={plan.id}
                          className={`membership-card ${selectedMembership?.id === plan.id ? 'membership-card-selected' : ''}`}
                          onClick={() => handleMembershipSelect(plan)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-5 w-5 text-gold-prestige" />
                              <h5 className="text-sm heading-gold">{plan.name}</h5>
                            </div>
                            {selectedMembership?.id === plan.id && (
                              <Check className="h-4 w-4 text-gold-prestige" />
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs text-luxury mb-3">
                            {plan.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="text-lg heading-gold">CHF {plan.price}</div>
                              {plan.savings > 0 && (
                                <div className="text-xs text-emerald-400">Économisez CHF {plan.savings}</div>
                              )}
                            </div>
                            <Badge className="bg-gold-prestige/20 text-gold-prestige">
                              {plan.sessions} {t('membership.sessions')}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* MONTHLY FORMULAS */}
                <div className="space-y-3">
                  <h4 className="text-sm heading-gold">Formules Mensuelles</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {membershipPlans.filter(plan => plan.category === 'monthly').map((plan) => {
                      const IconComponent = plan.icon
                      return (
                        <div 
                          key={plan.id}
                          className={`membership-card ${selectedMembership?.id === plan.id ? 'membership-card-selected' : ''}`}
                          onClick={() => handleMembershipSelect(plan)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-5 w-5 text-gold-prestige" />
                              <h5 className="text-sm heading-gold">{plan.name}</h5>
                            </div>
                            {selectedMembership?.id === plan.id && (
                              <Check className="h-4 w-4 text-gold-prestige" />
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs text-luxury mb-3">
                            {plan.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="text-lg heading-gold">CHF {plan.price}</div>
                              <div className="text-xs text-emerald-400">Économisez CHF {plan.savings}</div>
                            </div>
                            <Badge className="bg-gold-prestige/20 text-gold-prestige">
                              {plan.sessionsPerMonth}/{t('membership.month')}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* ANNUAL FORMULAS */}
                <div className="space-y-3">
                  <h4 className="text-sm heading-gold">Formules Annuelles</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {membershipPlans.filter(plan => plan.category === 'annual').map((plan) => {
                      const IconComponent = plan.icon
                      return (
                        <div 
                          key={plan.id}
                          className={`membership-card ${selectedMembership?.id === plan.id ? 'membership-card-selected' : ''}`}
                          onClick={() => handleMembershipSelect(plan)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-5 w-5 text-gold-prestige" />
                              <h5 className="text-sm heading-gold">{plan.name}</h5>
                            </div>
                            {selectedMembership?.id === plan.id && (
                              <Check className="h-4 w-4 text-gold-prestige" />
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs text-luxury mb-3">
                            {plan.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="text-lg heading-gold">CHF {plan.price}</div>
                              {plan.savings > 0 && (
                                <div className="text-xs text-emerald-400">Économisez CHF {plan.savings}</div>
                              )}
                            </div>
                            <Badge className="bg-gold-prestige/20 text-gold-prestige">
                              {plan.type === 'discount' ? `${plan.discount}%` : `${plan.sessionsPerYear}/${t('membership.year')}`}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* CARTES CADEAUX MONTANTS FIXES */}
                <div className="space-y-3">
                  <h4 className="text-sm heading-gold">Cartes Cadeaux</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {membershipPlans.filter(plan => plan.category === 'gift').map((plan) => {
                      const IconComponent = plan.icon
                      return (
                        <div 
                          key={plan.id}
                          className={`membership-card ${selectedMembership?.id === plan.id ? 'membership-card-selected' : ''}`}
                          onClick={() => handleMembershipSelect(plan)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-5 w-5 text-gold-prestige" />
                              <h5 className="text-sm heading-gold">{plan.name}</h5>
                            </div>
                            {selectedMembership?.id === plan.id && (
                              <Check className="h-4 w-4 text-gold-prestige" />
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs text-luxury mb-3">
                            {plan.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="text-center">
                            <div className="text-lg heading-gold">CHF {plan.price}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* EXPÉRIENCES CADEAUX */}
                <div className="space-y-3">
                  <h4 className="text-sm heading-gold">Expériences Cadeaux</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {membershipPlans.filter(plan => plan.category === 'gift-experience').map((plan) => {
                      const IconComponent = plan.icon
                      return (
                        <div 
                          key={plan.id}
                          className={`membership-card ${selectedMembership?.id === plan.id ? 'membership-card-selected' : ''}`}
                          onClick={() => handleMembershipSelect(plan)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2 mb-2">
                              <IconComponent className="h-5 w-5 text-gold-prestige" />
                              <h5 className="text-sm heading-gold">{plan.name}</h5>
                            </div>
                            {selectedMembership?.id === plan.id && (
                              <Check className="h-4 w-4 text-gold-prestige" />
                            )}
                          </div>
                          
                          <div className="space-y-1 text-xs text-luxury mb-3">
                            {plan.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="text-lg heading-gold">CHF {plan.price}</div>
                            </div>
                            <Badge className="bg-gold-prestige/20 text-gold-prestige">
                              {plan.duration}min
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ÉTAPE 2: INFORMATION CLIENT */}
            {currentStep === 2 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('membership.customerInfo')}</h3>
                </div>

                {/* RÉCAPITULATIF FORMULE */}
                <div className="card-luxury p-3 mb-4">
                  <h4 className="text-sm md:text-base heading-gold mb-2">Formule Sélectionnée</h4>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm text-gold-prestige">{selectedMembership?.name}</div>
                      <div className="text-xs text-luxury">
                        {selectedMembership?.sessions && `${selectedMembership.sessions} séances`}
                        {selectedMembership?.sessionsPerMonth && `${selectedMembership.sessionsPerMonth} séances/mois`}
                        {selectedMembership?.sessionsPerYear && `${selectedMembership.sessionsPerYear} séances/an`}
                        {selectedMembership?.discount && `${selectedMembership.discount}% de réduction`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg heading-gold">CHF {selectedMembership?.price}</div>
                      {selectedMembership?.savings > 0 && (
                        <div className="text-xs text-emerald-400">Économie: CHF {selectedMembership.savings}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* FORMULAIRE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.firstName')} *</Label>
                    <Input
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.lastName')} *</Label>
                    <Input
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.email')} *</Label>
                    <Input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.phone')}</Label>
                    <Input
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-charcoal/30 border-gold-prestige/20 text-ivory-warm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ÉTAPE 3: CONFIRMATION & PAIEMENT */}
            {currentStep === 3 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('membership.summary')}</h3>
                </div>

                {/* RÉCAPITULATIF FINAL */}
                <div className="card-luxury p-3">
                  <div className="space-y-2 text-xs text-luxury">
                    <div className="flex justify-between">
                      <span>Formule:</span>
                      <span className="text-gold-prestige">{selectedMembership?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Client:</span>
                      <span className="text-gold-prestige">{customerInfo.firstName} {customerInfo.lastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span className="text-gold-prestige">{customerInfo.email}</span>
                    </div>
                    {selectedMembership?.savings > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Économies:</span>
                        <span>CHF {selectedMembership.savings}</span>
                      </div>
                    )}
                    <div className="border-t border-gold-prestige/30 pt-2 mt-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="heading-gold">{t('membership.total')}:</span>
                        <span className="heading-gold">CHF {selectedMembership?.price}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="footer-actions">
            <Button 
              onClick={handleBack}
              disabled={currentStep === 1 || loading}
              className="btn-spa-refined-outline text-xs px-3 py-1.5"
            >
              <ChevronLeft className="h-3 w-3 mr-1" />
              {t('common.back')}
            </Button>
            
            <div className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2">
              <span className="text-luxury text-xs">
                Étape {currentStep} sur 3
              </span>
              
              {currentStep === 3 ? (
                <Button 
                  onClick={handleSubmit}
                  disabled={loading || !customerInfo.firstName || !customerInfo.lastName || !customerInfo.email}
                  className="btn-spa-refined text-xs px-4 py-1.5 w-full md:w-auto"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-deep-black border-t-transparent mr-1"></div>
                      {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <Crown className="h-3 w-3 mr-1" />
                      {t('membership.confirm')}
                    </>
                  )}
                </Button>
              ) : (
                <Button 
                  disabled={
                    (currentStep === 1 && !selectedMembership) ||
                    (currentStep === 2 && (!customerInfo.firstName || !customerInfo.email))
                  }
                  className="btn-spa-refined-emerald text-xs px-3 py-1.5 w-full md:w-auto"
                  onClick={handleNext}
                >
                  {t('common.next')}
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}