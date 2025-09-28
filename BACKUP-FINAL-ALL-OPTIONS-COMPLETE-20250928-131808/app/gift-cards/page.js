'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Gift, ArrowLeft, Check } from 'lucide-react'
import MembershipFlow from '@/components/MembershipFlow'

export default function GiftCardsPage() {
  const [membershipModalOpen, setMembershipModalOpen] = useState(false)
  const [giftCards, setGiftCards] = useState([])
  const [giftExperiences, setGiftExperiences] = useState([])
  const [currentLanguage, setCurrentLanguage] = useState('fr')

  useEffect(() => {
    loadGiftCards()
  }, [currentLanguage])

  const loadGiftCards = async () => {
    try {
      const response = await fetch('/api/offers', {
        headers: { 'Accept-Language': currentLanguage }
      })
      
      if (response.ok) {
        const offers = await response.json()
        
        // Séparer montants fixes et expériences
        const fixedAmounts = offers.filter(offer => 
          offer.category === 'carte_cadeau' && offer.is_active
        )
        const experiences = offers.filter(offer => 
          offer.category === 'carte_cadeau_experience' && offer.is_active
        )
        
        setGiftCards(fixedAmounts.sort((a, b) => a.order_index - b.order_index))
        setGiftExperiences(experiences.sort((a, b) => a.order_index - b.order_index))
        
        console.log('CARTES CADEAUX CHARGÉES:', fixedAmounts.length, 'montants +', experiences.length, 'expériences')
      }
    } catch (error) {
      console.error('Erreur chargement cartes cadeaux:', error)
    }
  }

  const openGiftCardFlow = (giftCard) => {
    // Pré-sélectionner la carte cadeau dans le flux
    sessionStorage.setItem('selectedMembership', JSON.stringify(giftCard))
    setMembershipModalOpen(true)
  }

  const t = (key) => {
    const translations = {
      fr: {
        'giftcards.title': 'Cartes Cadeaux',
        'giftcards.subtitle': 'Offrez un moment d\'exception',
        'giftcards.fixedAmounts': 'Montants Fixes',
        'giftcards.experiences': 'Expériences Cadeaux',
        'giftcards.select': 'Choisir cette carte',
        'giftcards.backHome': 'Retour à l\'accueil',
        'giftcards.validity': 'Validité',
        'giftcards.months': 'mois',
        'giftcards.minutes': 'minutes'
      },
      en: {
        'giftcards.title': 'Gift Cards',
        'giftcards.subtitle': 'Give the gift of exceptional moments',
        'giftcards.fixedAmounts': 'Fixed Amounts',
        'giftcards.experiences': 'Gift Experiences',
        'giftcards.select': 'Choose this card',
        'giftcards.backHome': 'Back to home',
        'giftcards.validity': 'Valid for',
        'giftcards.months': 'months',
        'giftcards.minutes': 'minutes'
      }
    }
    return translations[currentLanguage]?.[key] || key
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-charcoal via-deep-black to-charcoal">
      {/* Header */}
      <div className="bg-charcoal/95 border-b border-gold-prestige/20 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => window.location.href = '/'}
                variant="ghost"
                className="text-gold-prestige hover:text-gold-soft"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('giftcards.backHome')}
              </Button>
              <div className="flex items-center gap-2">
                <Gift className="h-6 w-6 text-gold-prestige" />
                <h1 className="text-2xl heading-gold">{t('giftcards.title')}</h1>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')}
              className="text-gold-prestige"
            >
              {currentLanguage === 'fr' ? 'EN' : 'FR'}
            </Button>
          </div>
          <p className="text-luxury text-center mt-2">{t('giftcards.subtitle')}</p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 space-y-12">
        
        {/* MONTANTS FIXES */}
        <section>
          <h2 className="text-xl md:text-2xl heading-emerald text-center mb-8">
            {t('giftcards.fixedAmounts')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {giftCards.map((card) => (
              <Card key={card.id} className="card-luxury hover:scale-105 transition-transform duration-300">
                <CardContent className="p-6 text-center">
                  <Gift className="h-12 w-12 text-gold-prestige mx-auto mb-4" />
                  <CardTitle className="text-xl heading-gold mb-2">{card.title}</CardTitle>
                  <CardDescription className="text-luxury mb-4">{card.description}</CardDescription>
                  
                  <div className="text-3xl heading-gold font-bold mb-4">
                    CHF {card.price}
                  </div>
                  
                  <div className="space-y-2 text-xs text-luxury mb-6">
                    {card.benefits?.map((benefit, idx) => (
                      <div key={idx} className="flex items-center justify-center gap-2">
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="text-xs text-gold-prestige mb-4">
                    {t('giftcards.validity')}: {card.validityMonths} {t('giftcards.months')}
                  </div>
                  
                  <Button 
                    className="btn-spa-refined w-full"
                    onClick={() => openGiftCardFlow(card)}
                  >
                    {t('giftcards.select')}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* EXPÉRIENCES CADEAUX */}
        <section>
          <h2 className="text-xl md:text-2xl heading-emerald text-center mb-8">
            {t('giftcards.experiences')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {giftExperiences.map((experience) => (
              <Card key={experience.id} className="card-luxury hover:scale-105 transition-transform duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Gift className="h-8 w-8 text-gold-prestige flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <CardTitle className="text-lg heading-gold mb-2">{experience.title}</CardTitle>
                      <CardDescription className="text-luxury mb-4">{experience.description}</CardDescription>
                      
                      <div className="flex justify-between items-center mb-4">
                        <div className="text-2xl heading-gold font-bold">
                          CHF {experience.price}
                        </div>
                        {experience.duration && (
                          <div className="text-sm text-gold-prestige">
                            {experience.duration} {t('giftcards.minutes')}
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-2 text-xs text-luxury mb-6">
                        {experience.benefits?.map((benefit, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="text-xs text-gold-prestige mb-4">
                        {t('giftcards.validity')}: {experience.validityMonths} {t('giftcards.months')}
                      </div>
                      
                      <Button 
                        className="btn-spa-refined-emerald w-full"
                        onClick={() => openGiftCardFlow(experience)}
                      >
                        {t('giftcards.select')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>

      {/* MEMBERSHIP MODAL POUR CARTES CADEAUX */}
      <MembershipFlow 
        isOpen={membershipModalOpen}
        onClose={() => setMembershipModalOpen(false)}
        locale={currentLanguage}
      />
    </div>
  )
}