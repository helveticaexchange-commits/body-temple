'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Gift, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Calendar, 
  Users, 
  CreditCard,
  Clock,
  Loader2 
} from 'lucide-react'

export default function GiftCardValidationPage({ params }) {
  const [giftCard, setGiftCard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [redeeming, setRedeeming] = useState(false)
  const [redeemSuccess, setRedeemSuccess] = useState(false)

  const { code } = params

  useEffect(() => {
    if (code) {
      validateGiftCard()
    }
  }, [code])

  const validateGiftCard = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/giftcards/validate/${code}`)
      const data = await response.json()
      
      if (response.ok && data.valid) {
        setGiftCard(data.giftCard)
      } else {
        setError(data.error || 'Gift card not found')
      }
    } catch (err) {
      setError('Error validating gift card')
    } finally {
      setLoading(false)
    }
  }

  const handleRedeem = async () => {
    if (!giftCard || giftCard.status !== 'active') return
    
    setRedeeming(true)
    try {
      const response = await fetch(`/api/giftcards/validate/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionsToRedeem: 1 })
      })
      
      const result = await response.json()
      
      if (response.ok && result.success) {
        setRedeemSuccess(true)
        // Update local state
        setGiftCard(prev => ({
          ...prev,
          remainingSessions: result.remainingSessions,
          status: result.status
        }))
      } else {
        setError(result.error || 'Failed to redeem gift card')
      }
    } catch (err) {
      setError('Error redeeming gift card')
    } finally {
      setRedeeming(false)
    }
  }

  const getStatusDisplay = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return { 
          color: 'bg-green-500 text-white', 
          icon: <CheckCircle className="h-4 w-4" />,
          text: 'Actif'
        }
      case 'used':
        return { 
          color: 'bg-gray-500 text-white', 
          icon: <CheckCircle className="h-4 w-4" />,
          text: 'Utilisé'
        }
      case 'expired':
        return { 
          color: 'bg-red-500 text-white', 
          icon: <XCircle className="h-4 w-4" />,
          text: 'Expiré'
        }
      default:
        return { 
          color: 'bg-gray-400 text-white', 
          icon: <AlertCircle className="h-4 w-4" />,
          text: 'Inactif'
        }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" 
               style={{ backgroundColor: '#046A38' }}>
            <Gift className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Body Temple</h1>
          <p className="text-gray-600">Validation de Carte Cadeau</p>
        </div>

        {/* Loading State */}
        {loading && (
          <Card>
            <CardContent className="p-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
              <p className="text-gray-600">Validation en cours...</p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card>
            <CardContent className="p-12 text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Carte cadeau non valide
              </h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <Button 
                onClick={validateGiftCard}
                className="text-white"
                style={{ backgroundColor: '#046A38' }}
              >
                Réessayer
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Success State */}
        {redeemSuccess && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-800">Carte cadeau utilisée avec succès!</h3>
                  <p className="text-green-700">La séance a été décomptée de la carte cadeau.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Gift Card Details */}
        {giftCard && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{giftCard.title}</CardTitle>
                  <CardDescription>
                    Code: <span className="font-mono font-medium">{giftCard.giftCode}</span>
                  </CardDescription>
                </div>
                <Badge className={getStatusDisplay(giftCard.status).color}>
                  {getStatusDisplay(giftCard.status).icon}
                  <span className="ml-1">{getStatusDisplay(giftCard.status).text}</span>
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Card Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {giftCard.category === 'fixed-amount' ? (
                  <div className="flex items-center space-x-3">
                    <CreditCard className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Valeur</p>
                      <p className="font-semibold">CHF {giftCard.amount}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <Gift className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Expérience</p>
                      <p className="font-semibold">{giftCard.linkedService?.name || 'Service'}</p>
                    </div>
                  </div>
                )}

                {giftCard.category === 'experience' && (
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Séances</p>
                      <p className="font-semibold">
                        {giftCard.remainingSessions}/{giftCard.totalSessions} restantes
                      </p>
                    </div>
                  </div>
                )}

                {giftCard.expiryDate && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Expire le</p>
                      <p className="font-semibold">
                        {new Date(giftCard.expiryDate).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                )}

                {giftCard.holderName && (
                  <div className="flex items-center space-x-3">
                    <div className="h-5 w-5 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-700">
                        {giftCard.holderName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Destinataire</p>
                      <p className="font-semibold">{giftCard.holderName}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              {giftCard.description && (
                <div>
                  <p className="text-gray-700">{giftCard.description}</p>
                </div>
              )}

              {/* Personal Message */}
              {giftCard.personalMessage && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Message personnel</p>
                  <p className="italic">"{giftCard.personalMessage}"</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-4 pt-4 border-t">
                {giftCard.status === 'active' && giftCard.remainingSessions > 0 && (
                  <Button
                    onClick={handleRedeem}
                    disabled={redeeming}
                    className="text-white"
                    style={{ backgroundColor: '#046A38' }}
                  >
                    {redeeming ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Utilisation...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Utiliser une séance
                      </>
                    )}
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={validateGiftCard}
                  disabled={loading}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Actualiser
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>Body Temple Massage & Spa</p>
          <p>Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage</p>
          <p>+41 XX XXX XX XX | info@bodytemple.com</p>
        </div>
      </div>
    </div>
  )
}