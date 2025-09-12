'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import BodyTempleAssistant from '@/components/BodyTempleAssistant'
import { 
  Menu, 
  X, 
  ArrowLeft,
  Calendar,
  Clock,
  Flower
} from 'lucide-react'

export default function RitualsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Our Treatments', href: '/treatments' },
    { name: 'Signature Rituals', href: '/rituals' },
    { name: 'Memberships', href: '/memberships' },
    { name: 'Book Now', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
  ]

  const rituals = [
    {
      name: 'Ultimate Persian Journey',
      duration: '180 min',
      price: 'CHF 350',
      description: 'Complete wellness journey combining massage, facial, and traditional Persian tea ceremony',
      includes: ['Persian Rose Ritual (90 min)', 'Radiance Facial (60 min)', 'Tea Ceremony (30 min)']
    },
    {
      name: 'Couples Sanctuary Experience',
      duration: '150 min', 
      price: 'CHF 450',
      description: 'Intimate couples retreat with side-by-side treatments and champagne',
      includes: ['Couples Massage (90 min)', 'Private Suite Access', 'Champagne Service', 'Rose Petal Bath']
    },
    {
      name: 'Royal Persian Treatment',
      duration: '240 min',
      price: 'CHF 480',
      description: 'The ultimate luxury experience with multiple treatments and services',
      includes: ['Full Body Massage (90 min)', 'Facial Treatment (60 min)', 'Body Wrap (60 min)', 'Tea & Refreshments (30 min)']
    }
  ]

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
                Signature Rituals
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Experience our specially crafted wellness journeys that combine multiple treatments 
                for a transformative and holistic experience.
              </p>
            </div>
          </div>
        </section>

        {/* Rituals */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="space-y-8 max-w-4xl mx-auto">
              {rituals.map((ritual, index) => (
                <Card key={index} className="overflow-hidden hover:shadow-lg smooth-transition">
                  <div className="md:flex">
                    <div className="md:w-1/3">
                      <div className="h-48 md:h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                        <div className="text-center">
                          <Flower className="h-12 w-12 text-primary mx-auto mb-2" />
                          <p className="text-sm font-medium text-primary">{ritual.duration}</p>
                        </div>
                      </div>
                    </div>
                    <div className="md:w-2/3">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="font-playfair text-2xl">{ritual.name}</CardTitle>
                          <span className="text-xl font-bold text-primary">{ritual.price}</span>
                        </div>
                        <CardDescription className="text-base">{ritual.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">This ritual includes:</h4>
                            <ul className="space-y-1">
                              {ritual.includes.map((item, idx) => (
                                <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                                  <Clock className="h-3 w-3" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <Button className="w-full">
                            <Calendar className="mr-2 h-4 w-4" />
                            Book This Ritual
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Custom Ritual Builder */}
            <div className="mt-16 text-center">
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle className="font-playfair text-2xl">Create Your Own Ritual</CardTitle>
                  <CardDescription>
                    Design a personalized wellness experience tailored to your specific needs and preferences.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-6">
                    Our wellness consultants can help you combine treatments to create the perfect ritual for your journey.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button className="flex-1">
                      Consult with Expert
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Chat with Assistant
                    </Button>
                  </div>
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