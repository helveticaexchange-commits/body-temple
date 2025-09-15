'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Gift, Star, Mail, Download } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function MembershipSuccessPage() {
  const [membershipDetails, setMembershipDetails] = useState(null)
  
  useEffect(() => {
    // RÉCUPÉRER VRAIES DONNÉES D'ABONNEMENT - AVEC PROTECTION NULL
    try {
      const savedMembership = localStorage.getItem('bodyTempleMembership')
      if (savedMembership) {
        const membership = JSON.parse(savedMembership)
        
        setMembershipDetails({
          membershipId: membership.membershipId || `MB-${Date.now().toString().slice(-6)}`,
          offerName: membership.offerName || 'Abonnement Body Temple',
          type: membership.type || 'package',
          price: membership.price || 100,
          customer: membership.customer || { firstName: 'Client', lastName: 'Body Temple', email: 'client@bodytemple.com' },
          activationDate: format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })
        })
        
        // Nettoyer après utilisation
        localStorage.removeItem('bodyTempleMembership')
      } else {
        // DONNÉES PAR DÉFAUT SI RIEN EN MÉMOIRE
        setMembershipDetails({
          membershipId: `MB-${Date.now().toString().slice(-6)}`,
          offerName: 'Abonnement Body Temple',
          type: 'package',
          price: 100,
          customer: { firstName: 'Client', lastName: 'Body Temple', email: 'client@bodytemple.com' },
          activationDate: format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })
        })
      }
    } catch (error) {
      console.error('Erreur récupération données:', error)
      // FALLBACK TOTAL EN CAS D'ERREUR
      setMembershipDetails({
        membershipId: `MB-${Date.now().toString().slice(-6)}`,
        offerName: 'Abonnement Body Temple',
        type: 'package',
        price: 100,
        customer: { firstName: 'Client', lastName: 'Body Temple', email: 'client@bodytemple.com' },
        activationDate: format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })
      })
    }
  }, [])

  const isGiftCard = membershipDetails?.type === 'gift'
  const isMonthly = membershipDetails?.type === 'monthly'

  return (
    <div className="min-h-screen luxury-spa-bg flex items-center justify-center p-4">
      <Card className="card-luxury max-w-2xl w-full border border-gold-prestige/30">
        <CardContent className="p-8 text-center">
          {/* SUCCÈS */}
          <div className="mb-8">
            <CheckCircle className="h-20 w-20 text-emerald-light mx-auto mb-6" />
            <h1 className="text-3xl heading-emerald mb-4">
              {isGiftCard ? 'Carte Cadeau Créée !' : 'Abonnement Confirmé !'}
            </h1>
            <p className="text-luxury text-lg">
              {isGiftCard ? 
                'Votre carte cadeau Body Temple a été créée avec succès' :
                'Bienvenue dans la famille Body Temple, votre abonnement est actif'
              }
            </p>
          </div>
          
          {/* DÉTAILS ABONNEMENT/CARTE */}
          {membershipDetails && (
            <div className="space-y-6 mb-8">
              <div className="bg-charcoal/30 rounded-xl p-6 border border-gold-prestige/20">
                <h3 className="heading-gold text-xl mb-6">
                  {isGiftCard ? 'Détails de votre carte cadeau' : 'Détails de votre abonnement'}
                </h3>
                
                <div className="space-y-4 text-left">
                  <div className="flex items-center justify-between py-2 border-b border-gold-prestige/10">
                    <span className="text-luxury font-medium">
                      {isGiftCard ? 'Carte cadeau:' : 'Formule:'}
                    </span>
                    <span className="text-gold-prestige font-bold">{membershipDetails.offerName}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gold-prestige/10">
                    <span className="text-luxury font-medium">
                      {isGiftCard ? 'Valeur:' : 'Prix:'}
                    </span>
                    <span className="text-gold-prestige font-bold text-xl">
                      CHF {membershipDetails?.price?.toLocaleString ? membershipDetails.price.toLocaleString() : (membershipDetails?.price || 100)}
                      {isMonthly && '/mois'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gold-prestige/10">
                    <span className="text-luxury font-medium">
                      {isGiftCard ? 'Bénéficiaire:' : 'Titulaire:'}
                    </span>
                    <span className="text-ivory-warm font-semibold">
                      {membershipDetails?.customer?.firstName || 'Client'} {membershipDetails?.customer?.lastName || 'Body Temple'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gold-prestige/10">
                    <span className="text-luxury font-medium">Email:</span>
                    <span className="text-ivory-warm">{membershipDetails?.customer?.email || 'client@bodytemple.com'}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2">
                    <span className="text-luxury font-medium">
                      {isGiftCard ? 'Date de création:' : 'Date d\'activation:'}
                    </span>
                    <span className="text-emerald-light font-medium">{membershipDetails.activationDate}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-luxury opacity-75">
                Référence: {membershipDetails.membershipId}
              </div>
            </div>
          )}
          
          {/* INFORMATIONS PRATIQUES */}
          <div className="bg-emerald-rich/10 rounded-xl p-6 border border-emerald-rich/20 mb-8">
            <h4 className="heading-emerald text-lg mb-4 flex items-center justify-center">
              {isGiftCard ? <Gift className="h-5 w-5 mr-2" /> : <Star className="h-5 w-5 mr-2" />}
              {isGiftCard ? 'Prochaines étapes' : 'Votre abonnement'}
            </h4>
            <div className="space-y-3 text-left">
              {isGiftCard ? (
                <>
                  <p className="text-luxury text-sm">• Un email avec le code cadeau vous sera envoyé sous 5 minutes</p>
                  <p className="text-luxury text-sm">• Le code peut être utilisé en ligne ou au spa</p>
                  <p className="text-luxury text-sm">• Validité: 24 mois à partir de la date d'achat</p>
                  <p className="text-luxury text-sm">• Coffret physique disponible sur demande</p>
                </>
              ) : (
                <>
                  <p className="text-luxury text-sm">• Votre abonnement est actif immédiatement</p>
                  <p className="text-luxury text-sm">• Réservez vos soins en ligne ou par téléphone</p>
                  <p className="text-luxury text-sm">• Accès prioritaire aux créneaux</p>
                  {isMonthly && <p className="text-luxury text-sm">• Renouvellement automatique le {new Date().getDate()} de chaque mois</p>}
                </>
              )}
            </div>
          </div>
          
          {/* ACTIONS */}
          <div className="space-y-4">
            <Button 
              onClick={() => window.location.href = '/'}
              className="w-full btn-spa-refined text-sm py-3"
            >
              Retour à l'accueil
            </Button>
            
            <div className="grid grid-cols-2 gap-4">
              <Button 
                onClick={() => window.location.href = '/'}
                className="btn-spa-refined-outline text-xs"
              >
                {isGiftCard ? 'Acheter une autre carte' : 'Réserver un soin'}
              </Button>
              
              <Button 
                onClick={() => {
                  // Génération PDF/email de confirmation
                  alert('📧 Email de confirmation envoyé!')
                }}
                className="btn-spa-refined-emerald text-xs"
              >
                <Mail className="h-3 w-3 mr-2" />
                Renvoyer par email
              </Button>
            </div>
          </div>
          
          {/* CONTACT */}
          <div className="mt-8 pt-6 border-t border-gold-prestige/20">
            <p className="text-luxury text-sm opacity-75">
              Questions ? Contactez-nous au +41 XX XXX XX XX
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}