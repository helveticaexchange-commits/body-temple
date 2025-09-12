'use client'

import { useState } from 'react'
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
  Gift, 
  Users,
  Clock,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Heart,
  Flower
} from 'lucide-react'

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Our Treatments', href: '/treatments' },
    { name: 'Signature Rituals', href: '/rituals' },
    { name: 'Memberships', href: '/memberships' },
    { name: 'Book Now', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
  ]

  const treatments = [
    {
      name: 'Persian Rose Ritual',
      duration: '90 min',
      price: 'CHF 180',
      description: 'A transformative journey with rose oil and healing stones',
      image: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwyfHxzcGElMjB0cmVhdG1lbnR8ZW58MHx8fHwxNzU3NzEzMDU3fDA&ixlib=rb-4.1.0&q=85'
    },
    {
      name: 'Deep Tissue Therapy',
      duration: '60 min',
      price: 'CHF 120',
      description: 'Professional therapeutic massage for muscle recovery',
      image: 'https://images.unsplash.com/photo-1630595632518-8217c0bceb8f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwzfHxzcGElMjB0cmVhdG1lbnR8ZW58MHx8fHwxNzU3NzEzMDU3fDA&ixlib=rb-4.1.0&q=85'
    },
    {
      name: 'Couples Sanctuary',
      duration: '120 min',
      price: 'CHF 320',
      description: 'Intimate couples experience in our private suite',
      image: 'https://images.pexels.com/photos/33852650/pexels-photo-33852650.jpeg'
    }
  ]

  const memberships = [
    {
      name: 'Silver Serenity',
      sessions: 5,
      price: 'CHF 450',
      original: 'CHF 600',
      benefits: ['5 Massage Sessions', 'Priority Booking', '15% Product Discount']
    },
    {
      name: 'Gold Harmony',
      sessions: 10,
      price: 'CHF 800',
      original: 'CHF 1200',
      benefits: ['10 Massage Sessions', 'Free Add-ons', 'VIP Lounge Access', '25% Product Discount']
    },
    {
      name: 'Platinum Bliss',
      sessions: 15,
      price: 'CHF 1050',
      original: 'CHF 1800',
      benefits: ['15 Massage Sessions', 'Monthly Free Facial', 'Concierge Service', '35% Product Discount']
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Flower className="h-8 w-8 text-primary" />
              <span className="font-playfair text-xl font-semibold">Body Temple</span>
            </div>

            {/* Desktop Navigation */}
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

            {/* Mobile menu button */}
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

        {/* Mobile Navigation */}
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

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1703108783854-a3f23dbaab95?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBzcGF8ZW58MHx8fHRlYWx8MTc1NzcxMzAwMnww&ixlib=rb-4.1.0&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="font-playfair text-4xl md:text-6xl lg:text-7xl font-bold mb-6 hero-text-shadow">
            A sanctuary. An experience. An art.
          </h1>
          <p className="text-lg md:text-xl lg:text-2xl mb-8 hero-text-shadow max-w-2xl mx-auto">
            Immerse yourself in Persian-inspired luxury where every touch tells a story and every moment becomes a sacred ritual.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="gold-gradient text-black font-semibold px-8 py-3 rounded-full smooth-transition hover:scale-105"
            >
              <Calendar className="mr-2 h-5 w-5" />
              Book Your Experience
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white/10 border-white/30 text-white backdrop-blur-sm hover:bg-white/20"
            >
              Explore Treatments
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/50 rounded-full mt-2"></div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">50+</div>
              <div className="text-muted-foreground">Signature Treatments</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">15+</div>
              <div className="text-muted-foreground">Expert Therapists</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">5000+</div>
              <div className="text-muted-foreground">Happy Clients</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">7</div>
              <div className="text-muted-foreground">Private Suites</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Treatments */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
              Signature Treatments
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover our collection of healing rituals and transformative experiences
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {treatments.map((treatment, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg smooth-transition">
                <div 
                  className="h-48 bg-cover bg-center"
                  style={{ backgroundImage: `url(${treatment.image})` }}
                >
                  <div className="h-full bg-black/20 flex items-end p-4">
                    <Badge className="bg-white/90 text-black">
                      {treatment.duration}
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="font-playfair text-xl">{treatment.name}</CardTitle>
                    <span className="text-lg font-semibold text-primary">{treatment.price}</span>
                  </div>
                  <CardDescription>{treatment.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Book This Treatment
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Memberships */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
              Memberships & Cards
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Unlock exclusive benefits and save on your wellness journey
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {memberships.map((membership, index) => (
              <Card key={index} className={`relative overflow-hidden ${index === 1 ? 'ring-2 ring-primary scale-105' : ''}`}>
                {index === 1 && (
                  <div className="absolute top-4 right-4">
                    <Badge className="gold-gradient text-black">Most Popular</Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="font-playfair text-xl">{membership.name}</CardTitle>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-primary">{membership.price}</span>
                    <span className="text-sm text-muted-foreground line-through">{membership.original}</span>
                  </div>
                  <CardDescription>{membership.sessions} sessions included</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {membership.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-accent" />
                        <span className="text-sm">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full" variant={index === 1 ? 'default' : 'outline'}>
                    <Gift className="mr-2 h-4 w-4" />
                    Purchase Membership
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 persian-gradient">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Step into a world where ancient wisdom meets modern luxury. Your sanctuary awaits.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gold-gradient text-black font-semibold">
              <Calendar className="mr-2 h-5 w-5" />
              Book Your Experience
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
              <Gift className="mr-2 h-5 w-5" />
              Gift Cards Available
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Flower className="h-6 w-6 text-primary" />
                <span className="font-playfair text-lg font-semibold">Body Temple</span>
              </div>
              <p className="text-sm text-muted-foreground">
                A sanctuary. An experience. An art. Where Persian-inspired luxury meets modern wellness.
              </p>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h4 className="font-semibold">Contact</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>123 Wellness Street, Geneva, CH</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>+41 22 123 4567</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>hello@bodytemple.ch</span>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className="space-y-4">
              <h4 className="font-semibold">Hours</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Monday - Friday</span>
                  <span>9:00 - 20:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday</span>
                  <span>9:00 - 18:00</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday</span>
                  <span>10:00 - 17:00</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="font-semibold">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <Link href="/treatments" className="block text-muted-foreground hover:text-foreground smooth-transition">
                  Our Treatments
                </Link>
                <Link href="/memberships" className="block text-muted-foreground hover:text-foreground smooth-transition">
                  Memberships
                </Link>
                <Link href="/gift-cards" className="block text-muted-foreground hover:text-foreground smooth-transition">
                  Gift Cards
                </Link>
                <Link href="/about" className="block text-muted-foreground hover:text-foreground smooth-transition">
                  About Us
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Body Temple Massage & Spa. All rights reserved. | Privacy Policy | Terms of Service</p>
          </div>
        </div>
      </footer>

      {/* Body Temple Assistant */}
      <BodyTempleAssistant />
    </div>
  )
}