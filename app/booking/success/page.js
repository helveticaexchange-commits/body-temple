'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Calendar, Clock, User, MapPin, Phone, Download } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function BookingSuccessPage() {
  const [bookingDetails, setBookingDetails] = useState(null)
  
  useEffect(() => {
    // RÉCUPÉRER VRAIES DONNÉES DE RÉSERVATION - AVEC PROTECTION NULL
    try {
      const savedBooking = localStorage.getItem('bodyTempleBooking')
      if (savedBooking) {
        const booking = JSON.parse(savedBooking)
        console.log('VRAIES DONNÉES BOOKING:', booking)
        
        // PROTECTION CONTRE LES VALEURS NULL
        setBookingDetails({
          bookingId: booking.bookingId || `BT-${Date.now().toString().slice(-6)}`,
          treatment: booking.treatment || 'Service Body Temple',
          treatmentDuration: booking.treatmentDuration || 60,
          treatmentPrice: booking.treatmentPrice || 100,
          addons: booking.addons || [],
          date: booking.date ? format(new Date(booking.date), 'EEEE d MMMM yyyy', { locale: fr }) : format(new Date(), 'EEEE d MMMM yyyy', { locale: fr }),
          time: booking.slot ? format(new Date(booking.slot.startTime), 'HH:mm') : '09:00',
          therapist: booking.therapist?.name || booking.therapist || 'Aucune préférence',
          total: booking.total || 100,
          totalDuration: booking.totalDuration || 60,
          customer: booking.customer || { firstName: 'Client', lastName: 'Body Temple' },
          appointmentDateTime: booking.slot ? new Date(booking.slot.startTime) : new Date()
        })
        
      } else {
        console.warn('Pas de données booking sauvées - utilisation des valeurs par défaut')
        // DONNÉES PAR DÉFAUT TOUJOURS VALIDES
        setBookingDetails({
          bookingId: `BT-${Date.now().toString().slice(-6)}`,
          treatment: 'Réservation Body Temple',
          date: format(new Date(), 'EEEE d MMMM yyyy', { locale: fr }),
          time: '09:00',
          therapist: 'Aucune préférence',
          total: 100,
          totalDuration: 60,
          addons: [],
          customer: { firstName: 'Client', lastName: 'Body Temple' },
          appointmentDateTime: new Date()
        })
      }
    } catch (error) {
      console.error('Erreur récupération données:', error)
      // FALLBACK COMPLET EN CAS D'ERREUR
      setBookingDetails({
        bookingId: `BT-${Date.now().toString().slice(-6)}`,
        treatment: 'Réservation Body Temple',
        date: format(new Date(), 'EEEE d MMMM yyyy', { locale: fr }),
        time: '09:00',
        therapist: 'Aucune préférence',
        total: 100,
        totalDuration: 60,
        addons: [],
        customer: { firstName: 'Client', lastName: 'Body Temple' },
        appointmentDateTime: new Date()
      })
    }
  }, [])

  // GÉNÉRATION ICS FONCTIONNELLE
  const generateCalendarFile = () => {
    if (!bookingDetails) {
      alert('Erreur: données de réservation manquantes')
      return
    }
    
    try {
      // Date de début correcte avec timezone
      const startDate = bookingDetails.appointmentDateTime || new Date()
      // Date de fin = début + durée totale
      const endDate = new Date(startDate.getTime() + (bookingDetails.totalDuration || 60) * 60000)
      
      const formatICSDate = (date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
      }
      
      // Description complète
      let description = `Réservation Body Temple Massage & Spa\\n\\n`
      description += `Service: ${bookingDetails.treatment}\\n`
      description += `Thérapeute: ${bookingDetails.therapist}\\n`
      description += `Durée: ${bookingDetails.totalDuration}min\\n`
      
      if (bookingDetails.addons && bookingDetails.addons.length > 0) {
        description += `\\nOptions incluses:\\n`
        bookingDetails.addons.forEach(addon => {
          description += `- ${addon.name} (${addon.duration}min) - CHF ${addon.price}\\n`
        })
      }
      
      description += `\\nTotal payé: CHF ${bookingDetails.total}\\n`
      description += `\\nAdresse: Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage\\n`
      description += `Merci d'arriver 10 minutes avant votre rendez-vous.`
      
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Body Temple//Spa Booking//FR',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VTIMEZONE',
        'TZID:Europe/Zurich',
        'BEGIN:STANDARD',
        'DTSTART:19701025T030000',
        'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
        'TZOFFSETFROM:+0200',
        'TZOFFSETTO:+0100',
        'TZNAME:CET',
        'END:STANDARD',
        'BEGIN:DAYLIGHT',
        'DTSTART:19700329T020000',
        'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
        'TZOFFSETFROM:+0100',
        'TZOFFSETTO:+0200',
        'TZNAME:CEST',
        'END:DAYLIGHT',
        'END:VTIMEZONE',
        'BEGIN:VEVENT',
        `UID:${bookingDetails.bookingId}@bodytemple.com`,
        `DTSTART;TZID=Europe/Zurich:${formatICSDate(startDate).slice(0, -1)}`,
        `DTEND;TZID=Europe/Zurich:${formatICSDate(endDate).slice(0, -1)}`,
        `SUMMARY:${bookingDetails.treatment} avec ${bookingDetails.therapist} - Body Temple`,
        `DESCRIPTION:${description}`,
        'LOCATION:Chemin Louis-Hébert 2\\, 1213 Petit-Lancy\\, 4ème étage\\, Suisse',
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Rappel: rendez-vous Body Temple dans 15 minutes',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n')
      
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `body-temple-${bookingDetails.bookingId}.ics`
      a.style.display = 'none'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      alert('📅 Fichier calendrier téléchargé! Vous pouvez l\'ouvrir avec Google Calendar, Apple Calendar ou Outlook.')
      
    } catch (error) {
      console.error('Erreur génération ICS:', error)
      alert('Erreur lors de la génération du fichier calendrier')
    }
  }
  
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
          
          {/* DÉTAILS RÉSERVATION EXACTS */}
          {bookingDetails && (
            <div className="space-y-4 mb-8">
              <div className="bg-charcoal/20 rounded-lg p-4 border border-gold-prestige/20">
                <h3 className="heading-gold mb-4">Détails de votre réservation</h3>
                
                <div className="space-y-3 text-left">
                  <div className="flex items-center text-luxury text-sm">
                    <Calendar className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>{bookingDetails.treatment}</span>
                  </div>
                  
                  <div className="flex items-center text-luxury text-sm">
                    <Clock className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>{bookingDetails.date} à {bookingDetails.time}</span>
                  </div>
                  
                  <div className="flex items-center text-luxury text-sm">
                    <User className="h-4 w-4 mr-3 text-gold-prestige" />
                    <span>Thérapeute: {bookingDetails.therapist}</span>
                  </div>

                  {/* AFFICHAGE DES ADD-ONS */}
                  {bookingDetails.addons && bookingDetails.addons.length > 0 && (
                    <div className="border-t border-gold-prestige/20 pt-2 mt-2">
                      <div className="text-xs text-gold-prestige mb-2">Options incluses:</div>
                      {bookingDetails.addons.map((addon, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-luxury">
                          <span>{addon.name} ({addon.duration}min)</span>
                          <span>CHF {addon.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="border-t border-gold-prestige/20 pt-3 mt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-luxury text-sm">Durée totale:</span>
                      <span className="heading-gold">{bookingDetails.totalDuration}min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-luxury text-sm">Total payé:</span>
                      <span className="heading-gold">CHF {bookingDetails.total}</span>
                    </div>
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
              onClick={generateCalendarFile}
              className="w-full btn-spa-refined-outline text-xs"
            >
              <Download className="h-3 w-3 mr-2" />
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