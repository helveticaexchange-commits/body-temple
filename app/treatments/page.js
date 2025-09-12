'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import BodyTempleAssistant from '@/components/BodyTempleAssistant'
import { 
  Menu, 
  X, 
  Calendar, 
  Star, 
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Heart,
  Flower
} from 'lucide-react'

export default function TreatmentsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [treatments, setTreatments] = useState([])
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
    const fetchTreatments = async () => {
      try {
        const response = await fetch('/api?path=treatments')
        const data = await response.json()
        setTreatments(data.treatments || [])
      } catch (error) {
        console.error('Error fetching treatments:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchTreatments()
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
                Our Treatments
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Discover our collection of healing rituals and transformative experiences, 
                each crafted to restore your body, mind, and spirit.
              </p>
            </div>
          </div>
        </section>

        {/* Treatments Grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading treatments...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {treatments.map((treatment) => (
                  <Card key={treatment.id} className="overflow-hidden hover:shadow-lg smooth-transition">
                    <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <Sparkles className="h-12 w-12 text-primary" />
                    </div>
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <CardTitle className="font-playfair text-xl">{treatment.name}</CardTitle>
                        <Badge variant="secondary" className="ml-2">
                          {treatment.category?.name}
                        </Badge>
                      </div>
                      <CardDescription>{treatment.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {treatment.durations?.map((duration) => (
                          <div key={duration.id} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{duration.duration} min</span>
                            </div>
                            <span className="font-semibold text-primary">CHF {duration.price}</span>
                          </div>
                        ))}
                        <Button className="w-full mt-4">
                          <Calendar className="mr-2 h-4 w-4" />
                          Book This Treatment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <BodyTempleAssistant />
    </div>
  )
}