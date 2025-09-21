'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, XCircle, CreditCard, Loader2 } from 'lucide-react'

function TestPaymentContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState(null)
  
  const sessionId = searchParams.get('session_id')
  const amount = searchParams.get('amount')
  
  useEffect(() => {
    // Auto-simulate payment after 2 seconds for demo
    if (sessionId && !result) {
      setTimeout(() => {
        simulatePayment()
      }, 2000)
    }
  }, [sessionId])
  
  const simulatePayment = async () => {
    setProcessing(true)
    
    try {
      // Simulate Stripe payment processing
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      // 90% chance of success for demo
      const success = Math.random() > 0.1
      
      if (success) {
        setResult({
          status: 'success',
          message: 'Paiement réussi !',
          sessionId: sessionId
        })
        
        // Simulate booking confirmation
        setTimeout(() => {
          router.push('/booking/success?session_id=' + sessionId)
        }, 2000)
        
      } else {
        setResult({
          status: 'error',
          message: 'Paiement échoué. Veuillez réessayer.',
          sessionId: sessionId
        })
      }
      
    } catch (error) {
      setResult({
        status: 'error',
        message: 'Erreur technique. Contactez le support.',
        sessionId: sessionId
      })
    } finally {
      setProcessing(false)
    }
  }
  
  return (
    <div className="min-h-screen luxury-spa-bg flex items-center justify-center p-4">
      <Card className="card-luxury max-w-md w-full">
        <CardContent className="p-8 text-center">
          {/* LOGO */}
          <div className="mb-6">
            <img 
              src="https://customer-assets.emergentagent.com/job_massage-bookings-2/artifacts/p1oopyfe_Unknown-2.jpg"
              alt="Body Temple Logo"
              className="h-16 w-16 mx-auto mb-4"
            />
            <h1 className="text-xl heading-gold mb-2">Body Temple</h1>
            <p className="text-gold-prestige text-sm">Paiement Sécurisé</p>
          </div>
          
          {/* MONTANT */}
          <div className="mb-6 p-4 bg-charcoal/20 rounded-lg border border-gold-prestige/20">
            <p className="text-luxury text-sm mb-1">Montant à payer</p>
            <p className="text-2xl heading-gold">CHF {amount}</p>
          </div>
          
          {/* ÉTAT DU PAIEMENT */}
          {!result && !processing && (
            <div className="space-y-4">
              <div className="animate-pulse">
                <CreditCard className="h-12 w-12 text-gold-prestige mx-auto mb-4" />
                <p className="text-luxury">Initialisation du paiement sécurisé...</p>
              </div>
            </div>
          )}
          
          {processing && (
            <div className="space-y-4">
              <Loader2 className="h-12 w-12 text-gold-prestige mx-auto animate-spin" />
              <p className="text-luxury">Traitement du paiement...</p>
              <div className="flex items-center justify-center space-x-2 text-xs text-luxury opacity-75">
                <div className="w-2 h-2 bg-gold-prestige rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gold-prestige rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gold-prestige rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          )}
          
          {result && (
            <div className="space-y-4">
              {result.status === 'success' ? (
                <>
                  <CheckCircle className="h-12 w-12 text-emerald-light mx-auto" />
                  <p className="text-emerald-light font-medium">{result.message}</p>
                  <p className="text-luxury text-sm">Redirection vers la confirmation...</p>
                </>
              ) : (
                <>
                  <XCircle className="h-12 w-12 text-red-400 mx-auto" />
                  <p className="text-red-400 font-medium">{result.message}</p>
                  <Button 
                    onClick={() => router.back()}
                    className="btn-spa-refined-outline text-xs px-4 py-2"
                  >
                    Retour à la réservation
                  </Button>
                </>
              )}
            </div>
          )}
          
          {/* SÉCURITÉ */}
          <div className="mt-6 pt-4 border-t border-gold-prestige/20">
            <p className="text-luxury text-xs opacity-75">
              🔒 Paiement sécurisé par Stripe • CHF • 3D Secure
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function TestPaymentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TestPaymentContent />
    </Suspense>
  )
}