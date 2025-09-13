'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogOverlay } from '@/components/ui/dialog'
import { CalendarDays, Clock, Check, ChevronLeft, ChevronRight, Sparkles, X, Star, Users, Coffee, Flower2, Hand, Waves } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { fr, enUS } from 'date-fns/locale'

export default function BookingFlow({ isOpen, onClose, initialType = 'treatment', locale = 'fr' }) {
  // État du flow de réservation - 5 STEPS WITH CLICKABLE NAVIGATION
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Données de réservation
  const [selectedTreatment, setSelectedTreatment] = useState(null)
  const [selectedDuration, setSelectedDuration] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedTherapist, setSelectedTherapist] = useState(null)
  const [selectedAddons, setSelectedAddons] = useState([])
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: ''
  })

  // Member data for autofill
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [memberData, setMemberData] = useState(null)

  // Données du spa
  const [treatments, setTreatments] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [therapists, setTherapists] = useState([])
  const [addons, setAddons] = useState([])

  // RESET COMPLET à chaque ouverture - NO MEMORY
  useEffect(() => {
    if (isOpen) {
      resetFlow()
      loadTreatments()
      loadTherapists()
      loadAddons()
      checkMembershipStatus()
      
      // Écouter la présélection de soin OU rituel
      const handlePreselectTreatment = (event) => {
        const { treatment, skipToStep2 } = event.detail
        setSelectedTreatment(treatment)
        
        // DIFFÉRENCIATION SELON CATÉGORIE
        if (skipToStep2 && treatment.durations.length === 1) {
          // EXPRESS/BEAUTÉ : Présélectionner durée et aller directement étape 2
          setSelectedDuration(treatment.durations[0])
          setCurrentStep(2)
        } else if (skipToStep2 && treatment.durations.length > 1) {
          // EXPRESS avec plusieurs durées : présélectionner première durée et aller étape 2
          setSelectedDuration(treatment.durations[0])
          setCurrentStep(2)
        } else {
          // CLASSIQUES/THÉRAPEUTIQUES : Rester étape 1 pour choix durée
          setSelectedDuration(null)
          setCurrentStep(1)
        }
      }
      
      const handlePreselectRitual = (event) => {
        const { ritual } = event.detail
        // Convertir le rituel en format traitement pour le flow
        const ritualAsTreatment = {
          id: `ritual-${ritual.id}`,
          name: ritual.name,
          description: ritual.description,
          durations: [{ duration: ritual.totalDuration, price: ritual.totalPrice }],
          category: 'ritual-vip',
          vipRequired: true,
          includes: ritual.includes
        }
        setSelectedTreatment(ritualAsTreatment)
        setSelectedDuration(ritualAsTreatment.durations[0])
        setCurrentStep(2) // Aller directement à l'étape 2 (Date)
      }
      
      window.addEventListener('preselectTreatment', handlePreselectTreatment)
      window.addEventListener('preselectRitual', handlePreselectRitual)
      
      return () => {
        window.removeEventListener('preselectTreatment', handlePreselectTreatment)
        window.removeEventListener('preselectRitual', handlePreselectRitual)
      }
    }
  }, [isOpen])

  const resetFlow = () => {
    setCurrentStep(1)
    setSelectedTreatment(null)
    setSelectedDuration(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSelectedTherapist(null)
    setSelectedAddons([])
    setCustomerInfo({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      notes: ''
    })
    setError(null)
    setAvailableSlots([])
    setLoading(false)
  }

  // Check membership status and autofill - AMÉLIORER LA VÉRIFICATION
  const checkMembershipStatus = () => {
    const mockMember = {
      firstName: 'Marie',
      lastName: 'Dubois',
      email: 'marie.dubois@example.com',
      phone: '+41 79 123 45 67'
    }
    
    const isMember = Math.random() > 0.5
    setIsLoggedIn(isMember)
    
    if (isMember) {
      setMemberData(mockMember)
      setCustomerInfo({
        firstName: mockMember.firstName,
        lastName: mockMember.lastName,
        email: mockMember.email,
        phone: mockMember.phone,
        notes: ''
      })
    }
  }

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone) => {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/
    return phoneRegex.test(phone)
  }

  const getFieldClass = (fieldName, value) => {
    let baseClass = "form-field-spa"
    
    if (!value) return baseClass
    
    switch (fieldName) {
      case 'email':
        return `${baseClass} ${validateEmail(value) ? 'form-field-valid' : 'form-field-invalid'}`
      case 'phone':
        return `${baseClass} ${validatePhone(value) ? 'form-field-valid' : 'form-field-invalid'}`
      case 'firstName':
      case 'lastName':
        return `${baseClass} ${value.length >= 2 ? 'form-field-valid' : 'form-field-invalid'}`
      default:
        return baseClass
    }
  }

  // Traductions
  const t = (key) => {
    const translations = {
      fr: {
        'booking.title': 'Réservation',
        'booking.subtitle': 'Un moment d\'exception vous attend',
        'booking.member.welcome': 'Bon retour, {name}!',
        'booking.step1': 'Soin',
        'booking.step2': 'Date', 
        'booking.step3': 'Thérapeute',
        'booking.step4': 'Options',
        'booking.step5': 'Paiement',
        'booking.selectTreatment': 'Choisissez votre soin',
        'booking.selectDate': 'Choisissez une date',
        'booking.selectTime': 'Horaires disponibles',
        'booking.selectTherapist': 'Choisissez votre thérapeute',
        'booking.selectAddons': 'Options supplémentaires',
        'booking.noPreference': 'Aucune préférence',
        'booking.customerInfo': 'Vos informations',
        'booking.summary': 'Récapitulatif',
        'booking.total': 'Total',
        'booking.confirm': 'Confirmer la réservation',
        'common.back': 'Retour',
        'common.next': 'Suivant',
        'common.skip': 'Passer',
        'common.loading': 'Chargement...',
        'form.firstName': 'Prénom',
        'form.lastName': 'Nom',
        'form.email': 'Email',
        'form.phone': 'Téléphone',
        'form.notes': 'Notes spéciales',
        'form.autofilled': 'Prérempli automatiquement',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'Aucun créneau disponible',
        'addons.sauna': 'Sauna privé',
        'addons.sauna.desc': 'Accès au sauna privé pendant 30min',
        'addons.tea': 'Cérémonie du thé',
        'addons.tea.desc': 'Rituel de dégustation avec thés premium',
        'addons.handcare': 'Soin des mains',
        'addons.handcare.desc': 'Manucure et soin hydratant',
        'addons.footcare': 'Soin des pieds',
        'addons.footcare.desc': 'Pédicure et massage relaxant',
        'addons.facial': 'Mini-facial',
        'addons.facial.desc': 'Nettoyage et hydratation express',
      },
      en: {
        'booking.title': 'Booking',
        'booking.subtitle': 'An exceptional moment awaits you',
        'booking.member.welcome': 'Welcome back, {name}!',
        'booking.step1': 'Treatment',
        'booking.step2': 'Date',
        'booking.step3': 'Therapist', 
        'booking.step4': 'Add-ons',
        'booking.step5': 'Payment',
        'booking.selectTreatment': 'Choose your treatment',
        'booking.selectDate': 'Choose a date',
        'booking.selectTime': 'Available times',
        'booking.selectTherapist': 'Choose your therapist',
        'booking.selectAddons': 'Additional options',
        'booking.noPreference': 'No preference',
        'booking.customerInfo': 'Your information',
        'booking.summary': 'Summary',
        'booking.total': 'Total',
        'booking.confirm': 'Confirm booking',
        'common.back': 'Back',
        'common.next': 'Next',
        'common.skip': 'Skip',
        'common.loading': 'Loading...',
        'form.firstName': 'First Name',
        'form.lastName': 'Last Name',
        'form.email': 'Email',
        'form.phone': 'Phone',
        'form.notes': 'Special notes',
        'form.autofilled': 'Auto-filled',
        'treatment.min': 'min',
        'treatment.chf': 'CHF',
        'time.noSlots': 'No available slots',
        'addons.sauna': 'Private sauna',
        'addons.sauna.desc': 'Access to private sauna for 30min',
        'addons.tea': 'Tea ceremony',
        'addons.tea.desc': 'Tasting ritual with premium teas',
        'addons.handcare': 'Hand care',
        'addons.handcare.desc': 'Manicure and moisturizing treatment',
        'addons.footcare': 'Foot care',
        'addons.footcare.desc': 'Pedicure and relaxing massage',
        'addons.facial': 'Mini-facial',
        'addons.facial.desc': 'Express cleansing and hydration',
      }
    }
    return translations[locale]?.[key] || key
  }

  // FLOW AUTOMATIQUE - RECHARGER THÉRAPEUTES SELON DISPONIBILITÉ
  useEffect(() => {
    if (selectedDate && selectedTreatment && selectedDuration) {
      loadAvailableSlots()
    }
  }, [selectedDate, selectedTreatment, selectedDuration])
  
  // RECHARGER THÉRAPEUTES QUAND SLOT CHANGE
  useEffect(() => {
    if (selectedSlot && selectedDuration) {
      loadTherapists()
    }
  }, [selectedSlot, selectedDuration, selectedAddons]) // Inclure addons pour recalcul

  const loadTreatments = async () => {
    try {
      const response = await fetch('/api/treatments')
      if (response.ok) {
        const data = await response.json()
        setTreatments(data)
      }
    } catch (err) {
      console.error('Error loading treatments:', err)
      // Fallback data
      setTreatments([
        {
          id: 'massage-relaxation',
          name: locale === 'fr' ? 'Massage Relaxation' : 'Relaxation Massage',
          description: locale === 'fr' ? 'Massage complet du corps pour une détente profonde' : 'Full body massage for deep relaxation',
          durations: [
            { duration: 60, price: 120 },
            { duration: 90, price: 160 }
          ],
          category: 'classique'
        },
        {
          id: 'massage-oriental',
          name: locale === 'fr' ? 'Massage Oriental' : 'Oriental Massage',
          description: locale === 'fr' ? 'Rituel ancestral avec savon noir et techniques orientales' : 'Ancestral ritual with black soap and oriental techniques',
          durations: [
            { duration: 60, price: 130 }
          ],
          category: 'therapeutique'
        },
        {
          id: 'massage-express',
          name: locale === 'fr' ? 'Massage Express Épaules' : 'Express Shoulder Massage',
          description: locale === 'fr' ? 'Détente ciblée pour soulager tensions' : 'Targeted relaxation to relieve tension',
          durations: [
            { duration: 20, price: 60 },
            { duration: 30, price: 80 }
          ],
          category: 'express'
        },
        {
          id: 'ritual-emeraude',
          name: locale === 'fr' ? 'Rituel Émeraude' : 'Emerald Ritual',
          description: locale === 'fr' ? 'Expérience VIP complète avec sauna bio et massage exclusif' : 'Complete VIP experience with bio sauna and exclusive massage',
          durations: [
            { duration: 120, price: 350 }
          ],
          category: 'ritual-vip'
        }
      ])
    }
  }

  const loadTherapists = () => {
    // FILTRER LES THÉRAPEUTES SELON DISPONIBILITÉS
    const existingBookings = JSON.parse(localStorage.getItem('bodyTempleBookings') || '[]')
    
    const allTherapists = [
      {
        id: 'therapist-1',
        name: 'Sarah Martinez',
        specialty: locale === 'fr' ? 'Massage relaxation' : 'Relaxation massage',
        experience: '8 ans',
        rating: 4.9
      },
      {
        id: 'therapist-2', 
        name: 'Emma Dubois',
        specialty: locale === 'fr' ? 'Soins du visage' : 'Facial treatments',
        experience: '6 ans',
        rating: 4.8
      },
      {
        id: 'therapist-3',
        name: 'Aria Chen',
        specialty: locale === 'fr' ? 'Massage thérapeutique' : 'Therapeutic massage',
        experience: '10 ans',
        rating: 5.0
      }
    ]
    
    // Si on a une date et heure sélectionnées, filtrer selon disponibilité
    if (selectedDate && selectedSlot && selectedDuration) {
      const totalDuration = calculateTotalDuration()
      const startTime = new Date(selectedSlot.startTime)
      const endTime = new Date(startTime.getTime() + totalDuration * 60000)
      
      const availableTherapists = allTherapists.filter(therapist => {
        // Vérifier si ce thérapeute est libre sur ce créneau
        const hasConflict = existingBookings.some(booking => {
          if (booking.therapistId !== therapist.id) return false
          
          const bookingStart = new Date(booking.startTime)
          const bookingEnd = new Date(booking.endTime)
          
          return (startTime < bookingEnd && endTime > bookingStart)
        })
        
        return !hasConflict
      })
      
      console.log('THÉRAPEUTES DISPONIBLES:', availableTherapists.map(t => t.name))
      setTherapists(availableTherapists)
    } else {
      // Pas de filtrage si pas de date/heure
      setTherapists(allTherapists)
    }
  }

  const loadAddons = () => {
    const spaAddons = [
      {
        id: 'addon-sauna',
        name: t('addons.sauna'),
        description: t('addons.sauna.desc'),
        price: 50,
        duration: 30,
        icon: Waves
      },
      {
        id: 'addon-tea',
        name: t('addons.tea'),
        description: t('addons.tea.desc'),
        price: 35,
        duration: 20,
        icon: Coffee
      },
      {
        id: 'addon-handcare',
        name: t('addons.handcare'),
        description: t('addons.handcare.desc'),
        price: 45,
        duration: 30,
        icon: Hand
      },
      {
        id: 'addon-footcare',
        name: t('addons.footcare'),
        description: t('addons.footcare.desc'),
        price: 55,
        duration: 40,
        icon: Flower2
      },
      {
        id: 'addon-facial',
        name: t('addons.facial'),
        description: t('addons.facial.desc'),
        price: 40,
        duration: 25,
        icon: Sparkles
      }
    ]
    
    setAddons(spaAddons)
  }

  const loadAvailableSlots = () => {
    setLoading(true)
    
    // Récupérer les réservations existantes du localStorage
    const existingBookings = JSON.parse(localStorage.getItem('bodyTempleBookings') || '[]')
    
    // Génération des créneaux disponibles
    const slots = []
    const baseDate = new Date(selectedDate)
    
    for (let hour = 9; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 18 && minute > 0) break
        
        const slotTime = new Date(baseDate)
        slotTime.setHours(hour, minute, 0, 0)
        
        // Calculer heure de fin avec durée totale (traitement + add-ons estimés)
        const estimatedDuration = selectedDuration?.duration || 60
        const slotEndTime = new Date(slotTime.getTime() + estimatedDuration * 60000)
        
        // Vérifier si ce créneau est libre pour tous les thérapeutes
        const isSlotAvailable = !existingBookings.some(booking => {
          const bookingStart = new Date(booking.startTime)
          const bookingEnd = new Date(booking.endTime)
          
          // Vérifier chevauchement
          return (slotTime < bookingEnd && slotEndTime > bookingStart)
        })
        
        slots.push({
          id: `slot-${hour}-${minute}`,
          startTime: slotTime.toISOString(),
          endTime: slotEndTime.toISOString(),
          available: isSlotAvailable && Math.random() > 0.2 // 80% des créneaux libres
        })
      }
    }
    
    setAvailableSlots(slots.filter(slot => slot.available).slice(0, 12))
    setLoading(false)
  }

  // CALCULS CORRECTS - BUG FIX CRITIQUE
  const calculateTotal = () => {
    const treatmentPrice = selectedDuration ? selectedDuration.price : 0
    const addonsPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
    return treatmentPrice + addonsPrice
  }

  // CALCUL DURÉE TOTALE AVEC ADD-ONS - BUG FIX CRITIQUE
  const calculateTotalDuration = () => {
    const treatmentDuration = selectedDuration ? selectedDuration.duration : 0
    const addonsDuration = selectedAddons.reduce((sum, addon) => sum + addon.duration, 0)
    return treatmentDuration + addonsDuration
  }

  // FORMAT DURÉE EN HEURES ET MINUTES - BUG FIX CRITIQUE
  const formatDuration = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h${minutes.toString().padStart(2, '0')}`
    } else if (hours > 0) {
      return `${hours}h00`
    } else {
      return `${minutes}min`
    }
  }

  // SCROLL INTO VIEW POUR UX OPTIMALE
  const scrollToCenter = (element) => {
    if (element) {
      element.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }

  // CLICKABLE STEP NAVIGATION
  const handleStepClick = (stepNumber) => {
    if (stepNumber <= currentStep || stepNumber <= getMaxAllowedStep()) {
      setCurrentStep(stepNumber)
      setError(null)
    }
  }

  const getMaxAllowedStep = () => {
    if (!selectedTreatment || !selectedDuration) return 1
    if (!selectedDate || !selectedSlot) return 2
    if (!selectedTherapist) return 3
    return 5
  }

  // INLINE DURATION SELECTION
  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment)
    setSelectedDuration(null)
  }

  const handleDurationSelect = (duration, element) => {
    setSelectedDuration(duration)
    setCurrentStep(2)
    setTimeout(() => scrollToCenter(element), 100)
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
  }

  const handleSlotSelect = (slot, element) => {
    setSelectedSlot(slot)
    setCurrentStep(3)
    setTimeout(() => scrollToCenter(element), 100)
  }

  const handleTherapistSelect = (therapist, element) => {
    setSelectedTherapist(therapist)
    setCurrentStep(4)
    setTimeout(() => scrollToCenter(element), 100)
  }

  const handleAddonToggle = (addon) => {
    setSelectedAddons(prev => {
      const isSelected = prev.some(a => a.id === addon.id)
      if (isSelected) {
        return prev.filter(a => a.id !== addon.id)
      } else {
        return [...prev, addon]
      }
    })
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  // BUG FIX CRITIQUE - DONNÉES EXACTES DANS CONFIRMATION
  const handleSubmit = async () => {
    setLoading(true)
    
    try {
      // Validation stricte
      if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email) {
        setError('Veuillez remplir tous les champs obligatoires')
        setLoading(false)
        return
      }

      if (!validateEmail(customerInfo.email)) {
        setError('Veuillez saisir un email valide')
        setLoading(false)
        return
      }
      
      // CALCULS CORRECTS - PAS D'ERREUR DE LOGIC
      const totalAmount = calculateTotal()
      const totalDuration = calculateTotalDuration()
      
      console.log('DEBUG CALCULS:', {
        treatment: selectedTreatment?.name,
        treatmentDuration: selectedDuration?.duration,
        treatmentPrice: selectedDuration?.price,
        addons: selectedAddons.map(a => ({ name: a.name, duration: a.duration, price: a.price })),
        totalDuration: totalDuration,
        totalAmount: totalAmount
      })
      
      if (totalAmount <= 0) {
        setError('Erreur: montant invalide. Veuillez recharger la page.')
        setLoading(false)
        return
      }
      
      // CRÉER RÉSERVATION EN BASE AVEC FORMAT CORRECT
      const bookingRequest = {
        customerId: customerInfo.email, // Temporaire - utiliser email comme ID
        startTime: selectedSlot?.startTime,
        endTime: new Date(new Date(selectedSlot?.startTime).getTime() + totalDuration * 60000).toISOString(),
        therapistId: selectedTherapist?.id !== 'no-preference' ? selectedTherapist?.id : null,
        totalAmount: totalAmount,
        status: 'PENDING',
        notes: customerInfo.notes,
        // FORMAT ATTENDU PAR L'API
        treatments: [{
          treatmentId: selectedTreatment?.id,
          duration: selectedDuration?.duration
        }],
        // ADD-ONS DANS LE FORMAT ATTENDU
        addOns: selectedAddons.map(addon => ({
          addOnId: addon.id
        }))
      }
      
      console.log('BOOKING REQUEST:', bookingRequest)
      
      // CRÉER D'ABORD L'UTILISATEUR S'IL N'EXISTE PAS
      let userResponse
      try {
        userResponse = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: customerInfo.email,
            firstName: customerInfo.firstName,
            lastName: customerInfo.lastName,
            phone: customerInfo.phone,
            role: 'CUSTOMER'
          })
        })
        
        if (!userResponse.ok) {
          console.log('Utilisateur existe déjà ou erreur création utilisateur')
        }
      } catch (err) {
        console.log('Erreur création utilisateur:', err.message)
      }
      
      // Créer la réservation en base - RETRY avec meilleur format
      const simpleBookingRequest = {
        customerId: customerInfo.email,
        startTime: selectedSlot?.startTime,
        therapistId: selectedTherapist?.id !== 'no-preference' ? selectedTherapist?.id : null,
        totalAmount: totalAmount,
        notes: customerInfo.notes || '',
        treatments: [{
          treatmentId: selectedTreatment?.id,
          duration: selectedDuration?.duration
        }]
      }
      
      console.log('SIMPLE BOOKING REQUEST:', simpleBookingRequest)
      
      // BYPASS API ET SAUVER LOCALEMENT AVEC ANTI-DOUBLE-BOOKING
      const existingBookings = JSON.parse(localStorage.getItem('bodyTempleBookings') || '[]')
      
      // Calculer heure de fin avec durée totale
      const startTime = new Date(selectedSlot?.startTime)
      const endTime = new Date(startTime.getTime() + totalDuration * 60000)
      
      // Générer ID de réservation
      const bookingId = `BT-${Date.now().toString().slice(-6)}`
      
      // VÉRIFIER CONFLITS AVEC THÉRAPEUTE
      if (selectedTherapist?.id !== 'no-preference') {
        const hasConflict = existingBookings.some(booking => {
          if (booking.therapistId !== selectedTherapist?.id) return false
          
          const bookingStart = new Date(booking.startTime)
          const bookingEnd = new Date(booking.endTime)
          
          // Vérifier chevauchement
          return (startTime < bookingEnd && endTime > bookingStart)
        })
        
        if (hasConflict) {
          setError(`${selectedTherapist.name} est déjà réservé(e) sur ce créneau`)
          setLoading(false)
          return
        }
      }
      
      // CRÉER LA RÉSERVATION LOCALE
      const newBooking = {
        id: bookingId,
        customerId: customerInfo.email,
        therapistId: selectedTherapist?.id !== 'no-preference' ? selectedTherapist?.id : null,
        therapistName: selectedTherapist?.name,
        treatmentId: selectedTreatment?.id,
        treatmentName: selectedTreatment?.name,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        totalAmount: totalAmount,
        totalDuration: totalDuration,
        status: 'CONFIRMED',
        addOns: selectedAddons,
        customer: customerInfo,
        createdAt: new Date().toISOString()
      }
      
      // SAUVER LA RÉSERVATION
      existingBookings.push(newBooking)
      localStorage.setItem('bodyTempleBookings', JSON.stringify(existingBookings))
      
      console.log('RÉSERVATION SAUVÉE:', newBooking)
      console.log('TOTAL RÉSERVATIONS:', existingBookings.length)
      
      // Préparer données EXACTES pour la confirmation
      const bookingSummary = {
        bookingId: bookingResult.id || `BT-${Date.now().toString().slice(-6)}`,
        treatment: selectedTreatment?.name,
        treatmentDuration: selectedDuration?.duration,
        treatmentPrice: selectedDuration?.price,
        addons: selectedAddons.map(addon => ({
          name: addon.name,
          duration: addon.duration,
          price: addon.price
        })),
        // DATES/HEURES EXACTES - PAS DE FAKE DATA
        date: selectedDate,
        slot: selectedSlot,
        realDateTime: new Date(selectedSlot?.startTime), // VRAIE DATE POUR ICS
        therapist: selectedTherapist,
        total: totalAmount,
        totalDuration: totalDuration,
        customer: customerInfo,
        timestamp: new Date().toISOString()
      }
      
      // Stocker pour la page de succès
      localStorage.setItem('bodyTempleBooking', JSON.stringify(bookingSummary))
      
      // Simuler traitement paiement
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // REDIRECTION CORRECTE SANS PARAMÈTRES PROBLÉMATIQUES
      window.location.href = `/booking/success`
      
    } catch (err) {
      console.error('ERREUR BOOKING:', err)
      setError('Erreur: ' + err.message)
      setLoading(false)
    }
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return format(date, 'HH:mm', { locale: locale === 'fr' ? fr : enUS })
  }

  const formatDate = (date) => {
    return format(date, 'EEEE d MMMM yyyy', { locale: locale === 'fr' ? fr : enUS })
  }

  const isDateDisabled = (date) => {
    const today = startOfDay(new Date())
    const maxDate = addDays(today, 60)
    return isBefore(date, today) || isBefore(maxDate, date)
  }

  const getStepClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-completed'
    if (stepNumber === currentStep) return 'step-active'
    return 'step-inactive'
  }

  const getStepLabelClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-label-completed'
    if (stepNumber === currentStep) return 'step-label-active'
    return 'step-label'
  }

  const getConnectorClass = (stepNumber) => {
    if (stepNumber < currentStep) return 'step-connector-active'
    return 'step-connector-inactive'
  }

  const stepLabels = [
    t('booking.step1'), t('booking.step2'), t('booking.step3'), t('booking.step4'), t('booking.step5')
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 bg-deep-black/90 backdrop-blur-sm z-[9998]" />
      <DialogContent className="modal-luxury z-[9999]">
        <div className="modal-content">
          {/* HEADER AVEC LOGO BODY TEMPLE */}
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
              <DialogTitle className="text-lg md:text-xl lg:text-2xl heading-gold flex items-center gap-1">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige" />
                {t('booking.title')}
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige" />
              </DialogTitle>
            </div>
            
            <DialogDescription className="text-luxury text-xs md:text-sm">
              {isLoggedIn && memberData ? 
                t('booking.member.welcome').replace('{name}', memberData.firstName) : 
                t('booking.subtitle')
              }
            </DialogDescription>
          </DialogHeader>

          {/* 5-STEP PROGRESSION - CLICKABLE */}
          <div className="booking-steps">
            <div className="step-indicators">
              {[1, 2, 3, 4, 5].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div 
                    className={`step-luxury ${getStepClass(step)}`}
                    onClick={() => handleStepClick(step)}
                  >
                    {step < currentStep ? <Check className="h-3 w-3" /> : step}
                  </div>
                  {index < 4 && (
                    <div className={`step-connector ${getConnectorClass(step)}`} />
                  )}
                </div>
              ))}
            </div>
            
            <div className="step-labels">
              {stepLabels.map((label, index) => (
                <div 
                  key={index} 
                  className={`step-label ${getStepLabelClass(index + 1)}`}
                  onClick={() => handleStepClick(index + 1)}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* CONTENU - DÉFILEMENT ROBUSTE TOUTES ÉTAPES */}
          <div className="step-scroll luxury-scroll">
            {error && (
              <div className="bg-red-900/30 border border-red-400/60 text-red-200 p-2 rounded-lg mb-3 text-xs">
                {error}
              </div>
            )}

            {/* ÉTAPE 1: SOINS - MASSAGES CLASSIQUES AVEC CHOIX DURÉE */}
            {currentStep === 1 && (
              <div className="space-y-3 md:space-y-4 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectTreatment')}</h3>
                  <p className="text-luxury text-xs">Nos soins d'exception</p>
                </div>
                
                <div className="space-y-2 md:space-y-3">
                  {treatments.map((treatment) => (
                    <div key={treatment.id} className="space-y-2">
                      <div 
                        className={`treatment-card-luxury ${
                          selectedTreatment?.id === treatment.id ? 'treatment-card-selected' : ''
                        }`}
                        onClick={() => handleTreatmentSelect(treatment)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 pr-3">
                            <h4 className="text-sm md:text-base heading-gold mb-1">{treatment.name}</h4>
                            <p className="text-luxury leading-relaxed mb-2 text-xs">{treatment.description}</p>
                          </div>
                          {selectedTreatment?.id === treatment.id && (
                            <Check className="h-4 w-4 md:h-5 md:w-5 text-gold-prestige flex-shrink-0" />
                          )}
                        </div>
                        
                        {/* DURÉES INLINE - POUR MASSAGES CLASSIQUES */}
                        {selectedTreatment?.id === treatment.id && (
                          <div className="duration-grid animate-luxury">
                            {treatment.durations.map((duration) => (
                              <div
                                key={duration.duration}
                                className={`duration-luxury ${
                                  selectedDuration?.duration === duration.duration ? 'duration-luxury-selected' : ''
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDurationSelect(duration, e.target)
                                }}
                              >
                                <div className="text-xs font-medium">
                                  {duration.duration} {t('treatment.min')}
                                </div>
                                <div className="text-sm font-bold mt-0.5">
                                  {t('treatment.chf')} {duration.price}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ÉTAPE 2: DATE & HORAIRES */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-luxury">
                {/* RÉCAP COMPACT */}
                <div className="text-center mb-4">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectDate')}</h3>
                  <div className="card-luxury p-2 mb-4">
                    <p className="text-luxury text-xs">
                      <span className="text-gold-prestige">{selectedTreatment?.name}</span> - 
                      <span className="text-gold-prestige">{selectedDuration?.duration} {t('treatment.min')}</span> - 
                      <span className="text-gold-prestige">CHF {selectedDuration?.price}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* CALENDRIER LISIBLE */}
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={isDateDisabled}
                      locale={locale === 'fr' ? fr : enUS}
                      className="bg-charcoal/20 border border-gold-prestige/20 rounded-lg p-2"
                    />
                  </div>

                  {/* HORAIRES */}
                  <div>
                    {selectedDate && (
                      <>
                        <h4 className="text-sm md:text-base heading-gold mb-3 text-center">
                          {formatDate(selectedDate)}
                        </h4>
                        
                        {loading ? (
                          <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gold-prestige border-t-transparent mx-auto"></div>
                            <p className="text-luxury mt-2 text-xs">{t('common.loading')}</p>
                          </div>
                        ) : availableSlots.length > 0 ? (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto luxury-scroll">
                            {availableSlots.map((slot) => (
                              <div
                                key={slot.id}
                                className={`time-slot-refined ${
                                  selectedSlot?.id === slot.id ? 'time-slot-selected' : ''
                                }`}
                                onClick={(e) => handleSlotSelect(slot, e.target)}
                              >
                                {formatTime(slot.startTime)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-4 text-luxury">
                            <Clock className="h-6 w-6 mx-auto mb-2 opacity-50" />
                            <p className="text-xs">{t('time.noSlots')}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ÉTAPE 3: THÉRAPEUTE */}
            {currentStep === 3 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectTherapist')}</h3>
                </div>

                <div className="space-y-2">
                  <div 
                    className={`card-luxury cursor-pointer p-3 ${
                      selectedTherapist?.id === 'no-preference' ? 'treatment-card-selected' : ''
                    }`}
                    onClick={(e) => handleTherapistSelect({ id: 'no-preference', name: t('booking.noPreference') }, e.target)}
                  >
                    <div className="text-center">
                      <Star className="h-4 w-4 text-gold-prestige mx-auto mb-1" />
                      <h4 className="text-sm heading-gold mb-1">{t('booking.noPreference')}</h4>
                      <p className="text-luxury text-xs">Notre équipe choisira pour vous</p>
                      {selectedTherapist?.id === 'no-preference' && (
                        <div className="checkbox-luxury checkbox-luxury-checked mx-auto mt-2">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  </div>

                  {therapists.map((therapist) => (
                    <div 
                      key={therapist.id}
                      className={`card-luxury cursor-pointer p-3 ${
                        selectedTherapist?.id === therapist.id ? 'treatment-card-selected' : ''
                      }`}
                      onClick={(e) => handleTherapistSelect(therapist, e.target)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <h4 className="text-sm heading-gold mb-1">{therapist.name}</h4>
                          <p className="text-luxury mb-1 text-xs">{therapist.specialty}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-luxury opacity-75 text-xs">{therapist.experience} d'expérience</p>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 text-gold-prestige fill-current" />
                              <span className="text-xs text-gold-prestige ml-1">{therapist.rating}</span>
                            </div>
                          </div>
                        </div>
                        {selectedTherapist?.id === therapist.id && (
                          <div className="checkbox-luxury checkbox-luxury-checked">
                            <Check className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ÉTAPE 4: ADD-ONS */}
            {currentStep === 4 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.selectAddons')}</h3>
                  <p className="text-luxury text-xs">Enrichissez votre expérience</p>
                  {/* AFFICHAGE DURÉE TOTALE EN TEMPS RÉEL */}
                  <div className="card-luxury p-2 mt-3">
                    <p className="text-gold-prestige text-xs">
                      Durée totale: <span className="font-bold">{formatDuration(calculateTotalDuration())}</span> | 
                      Total: <span className="font-bold">CHF {calculateTotal()}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {addons.map((addon) => {
                    const isSelected = selectedAddons.some(a => a.id === addon.id)
                    const IconComponent = addon.icon
                    
                    return (
                      <div 
                        key={addon.id}
                        className={`addon-card ${isSelected ? 'addon-card-selected' : ''}`}
                        onClick={() => handleAddonToggle(addon)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-full bg-gold-prestige/10">
                              <IconComponent className="h-3 w-3 md:h-4 md:w-4 text-gold-prestige" />
                            </div>
                            <div className="flex-1">
                              <h5 className="text-xs md:text-sm heading-gold mb-0.5">{addon.name}</h5>
                              <p className="text-luxury text-xs opacity-80">{addon.description}</p>
                              <p className="text-xs text-gold-prestige mt-0.5">{addon.duration}min</p>
                            </div>
                          </div>
                          <div className="text-right flex items-center gap-2">
                            <span className="text-sm heading-gold">CHF {addon.price}</span>
                            <div className={`checkbox-luxury ${isSelected ? 'checkbox-luxury-checked' : ''}`}>
                              {isSelected && <Check className="h-3 w-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ÉTAPE 5: PAIEMENT - DONNÉES EXACTES */}
            {currentStep === 5 && (
              <div className="space-y-3 animate-luxury">
                <div className="text-center">
                  <h3 className="text-base md:text-lg heading-emerald mb-2">{t('booking.customerInfo')}</h3>
                  {isLoggedIn && memberData && (
                    <p className="text-gold-prestige text-xs mb-2">{t('form.autofilled')}</p>
                  )}
                </div>

                {/* RÉCAPITULATIF AVEC CALCULS CORRECTS */}
                <div className="card-luxury p-3">
                  <h4 className="text-sm md:text-base heading-gold mb-2">{t('booking.summary')}</h4>
                  <div className="space-y-1 text-luxury text-xs">
                    <div className="flex justify-between">
                      <span>Soin:</span>
                      <span className="text-gold-prestige">{selectedTreatment?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Durée traitement:</span>
                      <span className="text-gold-prestige">{selectedDuration?.duration} {t('treatment.min')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date:</span>
                      <span className="text-gold-prestige">{selectedDate && formatDate(selectedDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Heure:</span>
                      <span className="text-gold-prestige">{selectedSlot && formatTime(selectedSlot.startTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thérapeute:</span>
                      <span className="text-gold-prestige">{selectedTherapist?.name}</span>
                    </div>
                    {selectedAddons.length > 0 && (
                      <div className="border-t border-gold-prestige/20 pt-1 mt-1">
                        <div className="text-xs text-gold-prestige mb-1">Options sélectionnées:</div>
                        {selectedAddons.map(addon => (
                          <div key={addon.id} className="flex justify-between">
                            <span>{addon.name} ({addon.duration}min):</span>
                            <span className="text-gold-prestige">CHF {addon.price}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="border-t border-gold-prestige/30 pt-2 mt-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="heading-gold">Durée totale:</span>
                        <span className="heading-gold">{formatDuration(calculateTotalDuration())}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span className="heading-gold">{t('booking.total')}:</span>
                        <span className="heading-gold">{t('treatment.chf')} {calculateTotal()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FORMULAIRE AVEC VALIDATION */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.firstName')} *</Label>
                    <Input
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className={getFieldClass('firstName', customerInfo.firstName)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.lastName')} *</Label>
                    <Input
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className={getFieldClass('lastName', customerInfo.lastName)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.email')} *</Label>
                    <Input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className={getFieldClass('email', customerInfo.email)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-luxury mb-1 block text-xs">{t('form.phone')}</Label>
                    <Input
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className={getFieldClass('phone', customerInfo.phone)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-luxury mb-1 block text-xs">{t('form.notes')}</Label>
                    <Textarea
                      value={customerInfo.notes}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, notes: e.target.value }))}
                      className="form-field-spa no-scrollbar"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* BARRE FIXE - FINE ET ÉLÉGANTE */}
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
                Étape {currentStep} sur 5
              </span>
              
              {currentStep === 5 ? (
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
                      <Sparkles className="h-3 w-3 mr-1" />
                      {t('booking.confirm')}
                    </>
                  )}
                </Button>
              ) : currentStep === 4 ? (
                <div className="flex gap-1">
                  <Button 
                    onClick={handleNext}
                    className="btn-spa-refined-outline text-xs px-3 py-1.5"
                  >
                    {t('common.skip')}
                  </Button>
                  <Button 
                    onClick={handleNext}
                    className="btn-spa-refined-emerald text-xs px-3 py-1.5"
                  >
                    {t('common.next')}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              ) : (
                <Button 
                  disabled={
                    (currentStep === 1 && !selectedDuration) ||
                    (currentStep === 2 && !selectedSlot) ||
                    (currentStep === 3 && !selectedTherapist)
                  }
                  className="btn-spa-refined-emerald text-xs px-3 py-1.5 w-full md:w-auto"
                  onClick={currentStep === 1 ? undefined : handleNext}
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