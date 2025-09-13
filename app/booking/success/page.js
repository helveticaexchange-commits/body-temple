'use client'

import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Calendar, Clock, User, MapPin, Phone } from 'lucide-react'

export default function BookingSuccessPage() {
  const generateCalendarFile = () => {
    if (!bookingDetails) return
    
    const startDate = new Date(bookingDetails.date + ' ' + bookingDetails.time)
    const endDate = new Date(startDate.getTime() + (bookingDetails.totalDuration || 60) * 60000)
    
    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    }
    
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Body Temple//Spa Booking//FR',
      'BEGIN:VEVENT',
      `UID:${bookingDetails.bookingId}@bodytemple.com`,
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${bookingDetails.treatment} - Body Temple`,
      `DESCRIPTION:Réservation confirmée\\nThérapeute: ${bookingDetails.therapist}\\nTotal: ${bookingDetails.total}`,
      'LOCATION:Chemin Louis-Hébert 2\\, 1213 Petit-Lancy\\, 4ème étage',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n')
    
    const blob = new Blob([icsContent], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `body-temple-${bookingDetails.bookingId}.ics`
    a.click()
    URL.revokeObjectURL(url)
  }
  
  useEffect(() => {
    // Récupérer les vraies données de réservation
    if (sessionId) {
      const lastBookingData = sessionStorage.getItem('lastBooking')
      if (lastBookingData) {
        const booking = JSON.parse(lastBookingData)
        setBookingDetails({
          bookingId: `BT-${Date.now().toString().slice(-6)}`,
          treatment: booking.treatment,
          duration: booking.duration + 'min',
          addons: booking.addons,
          date: booking.date ? new Intl.DateTimeFormat('fr-FR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }).format(new Date(booking.date)) : '',
          time: booking.slot ? new Date(booking.slot.startTime).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }) : '',
          therapist: booking.therapist?.name || 'À confirmer',
          total: booking.total + ' CHF',
          totalDuration: booking.totalDuration,
          status: 'Confirmée'
        })
        
        // Nettoyer le sessionStorage
        sessionStorage.removeItem('lastBooking')
      }
    }
  }, [sessionId])
  
  return (
    <div className="min-h-screen luxury-spa-bg flex items-center justify-center p-4">
      <Card className="card-luxury max-w-lg w-full">
        <CardContent className="p-8 text-center">
          {/* SUCCÈS */}
          <div className="mb-8">
            <CheckCircle className="h-16 w-16 text-emerald-light mx-auto mb-4" />
            <h1 className="text-2xl heading-emerald mb-2">Réservation Confirmée !</h1>
            <p className="text-luxury">Nous avons hâte de vous accueillir au Body Temple</p>
          </div>
          
          {/* DÉTAILS RÉSERVATION */}
          {bookingDetails && (
            <div className="space-y-4 mb-8">
              <div className="bg-charcoal/20 rounded-lg p-4 border border-gold-prestige/20">
                <h3 className="heading-gold mb-4">Détails de votre réservation</h3>
                
                <div className="space-y-3 text-left">
                  <div className="flex items-center text-luxury text-sm">
                    <Calendar className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>{bookingDetails.treatment} - {bookingDetails.duration}</span>
                  </div>
                  
                  <div className="flex items-center text-luxury text-sm">
                    <Clock className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>{bookingDetails.date} à {bookingDetails.time}</span>
                  </div>
                  
                  <div className="flex items-center text-luxury text-sm">
                    <User className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>Thérapeute: {bookingDetails.therapist}</span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gold-prestige/20">
                    <span className="text-luxury text-sm">Total payé:</span>
                    <span className="heading-gold">{bookingDetails.total}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-luxury opacity-75">
                Référence: {bookingDetails.bookingId}
              </div>
            </div>
          )}
          
          {/* INFORMATIONS PRATIQUES */}
          <div className="bg-emerald-rich/10 rounded-lg p-4 border border-emerald-rich/20 mb-6">
            <h4 className="heading-emerald text-sm mb-3">Informations pratiques</h4>
            <div className="space-y-2 text-left">
              <div className="flex items-center text-luxury text-xs">
                <MapPin className="h-3 w-3 mr-2 text-emerald-rich" />
                <span>Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage</span>
              </div>
              <div className="flex items-center text-luxury text-xs">
                <Phone className="h-3 w-3 mr-2 text-emerald-rich" />
                <span>+41 XX XXX XX XX</span>
              </div>
              <div className="text-luxury text-xs mt-2">
                Merci d'arriver 10 minutes avant votre rendez-vous.
              </div>
            </div>
          </div>
          
          {/* ACTIONS */}
          <div className="space-y-3">
            <Button 
              onClick={() => window.location.href = '/'}
              className="w-full btn-spa-refined text-xs"
            >
              Retour à l'accueil
            </Button>
            
            <Button 
              onClick={() => window.location.href = '/booking/calendar'}
              className="w-full btn-spa-refined-outline text-xs"
            >
              Ajouter au calendrier
            </Button>
          </div>
          
          {/* EMAIL CONFIRMATION */}
          <div className="mt-6 pt-4 border-t border-gold-prestige/20">
            <p className="text-luxury text-xs opacity-75">
              📧 Un email de confirmation vous a été envoyé
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}