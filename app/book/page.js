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
  User,
  MapPin,
  Flower
} from 'lucide-react'

export default function BookPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Our Treatments', href: '/treatments' },
    { name: 'Signature Rituals', href: '/rituals' },
    { name: 'Memberships', href: '/memberships' },
    { name: 'Book Now', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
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
                Book Your Experience
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Begin your wellness journey. Choose from our treatments and rituals to create your perfect sanctuary experience.
              </p>
            </div>
          </div>
        </section>

        {/* Booking Options */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Book by Treatment */}
              <Card className="hover:shadow-lg smooth-transition">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="font-playfair text-2xl">Book by Treatment</CardTitle>
                  <CardDescription>
                    Choose your preferred treatment first, then select date and time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">1</span>
                        Select your treatment
                      </p>
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">2</span>
                        Choose duration and pricing
                      </p>
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">3</span>
                        Pick available date and time
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">4</span>
                        Complete booking and payment
                      </p>
                    </div>
                    <Button className="w-full" size="lg">
                      Browse Treatments
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Book by Time */}
              <Card className="hover:shadow-lg smooth-transition">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="h-8 w-8 text-secondary" />
                  </div>
                  <CardTitle className="font-playfair text-2xl">Book by Time</CardTitle>
                  <CardDescription>
                    Select your preferred date and time first, then choose from available treatments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-xs">1</span>
                        Choose your preferred date
                      </p>
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-xs">2</span>
                        Select available time slot
                      </p>
                      <p className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-xs">3</span>
                        Pick from compatible treatments
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-xs">4</span>
                        Complete booking and payment
                      </p>
                    </div>
                    <Button className="w-full" size="lg" variant="outline">
                      Check Availability
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Info Cards */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <User className="h-8 w-8 text-primary" />
                  <div>
                    <h4 className="font-medium">Expert Therapists</h4>
                    <p className="text-sm text-muted-foreground">Professional certified staff</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <MapPin className="h-8 w-8 text-primary" />
                  <div>
                    <h4 className="font-medium">Private Suites</h4>
                    <p className="text-sm text-muted-foreground">Luxury treatment rooms</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <Calendar className="h-8 w-8 text-primary" />
                  <div>
                    <h4 className="font-medium">Flexible Scheduling</h4>
                    <p className="text-sm text-muted-foreground">7 days a week availability</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Need Help */}
            <div className="text-center mt-12">
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>Need Help Choosing?</CardTitle>
                  <CardDescription>
                    Our AI assistant can help you find the perfect treatment based on your needs and preferences.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Get personalized recommendations for treatments, timing, and add-on services.
                  </p>
                  <Button className="w-full">
                    Chat with Our Assistant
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