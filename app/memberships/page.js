'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import BodyTempleAssistant from '@/components/BodyTempleAssistant'
import { 
  Menu, 
  X, 
  ArrowLeft,
  Star,
  Gift,
  Flower
} from 'lucide-react'

export default function MembershipsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [tiers, setTiers] = useState([])
  const [loading, setLoading] = useState(true)

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Our Treatments', href: '/treatments' },
    { name: 'Signature Rituals', href: '/rituals' },
    { name: 'Memberships', href: '/memberships' },
    { name: 'Book Now', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
  ]

  useEffect(() => {
    const fetchMemberships = async () => {
      try {
        const response = await fetch('/api?path=membership-tiers')
        const data = await response.json()
        setTiers(data.tiers || [])
      } catch (error) {
        console.error('Error fetching memberships:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchMemberships()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center space-x-2">
              <Flower className="h-8 w-8 text-primary" />
              <span className="font-playfair text-xl font-semibold">Body Temple</span>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`text-sm font-medium smooth-transition ${
                    item.highlight
                      ? 'bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-background border-t">
            <div className="container mx-auto px-4 py-4 space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block text-sm font-medium smooth-transition ${
                    item.highlight
                      ? 'bg-primary text-primary-foreground px-4 py-2 rounded-md'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="pt-20">
        {/* Header */}
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
            
            <div className="text-center">
              <h1 className="font-playfair text-4xl md:text-5xl font-bold mb-4">
                Memberships & Cards
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Unlock exclusive benefits and save on your wellness journey with our premium membership tiers.
              </p>
            </div>
          </div>
        </section>

        {/* Memberships */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading memberships...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {tiers.map((tier, index) => (
                  <Card 
                    key={tier.id} 
                    className={`relative overflow-hidden ${index === 1 ? 'ring-2 ring-primary scale-105' : ''}`}
                  >
                    {index === 1 && (
                      <div className="absolute top-4 right-4">
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                          Most Popular
                        </span>
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="font-playfair text-2xl">{tier.name}</CardTitle>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-primary">CHF {tier.price}</span>
                      </div>
                      <CardDescription>
                        {tier.sessions} sessions • Valid for {tier.validityDays} days
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">{tier.description}</p>
                      
                      <ul className="space-y-2">
                        {tier.benefits?.map((benefit, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-primary" />
                            <span className="text-sm">{benefit}</span>
                          </li>
                        )) || (
                          <li className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-primary" />
                            <span className="text-sm">{tier.sessions} massage sessions</span>
                          </li>
                        )}
                      </ul>
                      
                      <Button 
                        className="w-full" 
                        variant={index === 1 ? 'default' : 'outline'}
                      >
                        <Gift className="mr-2 h-4 w-4" />
                        Purchase Membership
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Gift Cards Section */}
            <div className="mt-16 text-center">
              <h2 className="font-playfair text-3xl font-bold mb-4">Gift Cards</h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Give the gift of wellness. Perfect for birthdays, holidays, or any special occasion.
              </p>
              
              <Card className="max-w-md mx-auto">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Gift className="h-5 w-5 text-primary" />
                    Digital Gift Cards
                  </CardTitle>
                  <CardDescription>
                    Available in any amount, delivered instantly by email
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">
                    Purchase Gift Card
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <BodyTempleAssistant />
    </div>
  )
}