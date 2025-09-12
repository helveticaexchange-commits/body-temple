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
  Clock,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Crown,
  Gem,
  Flower2
} from 'lucide-react'

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Accueil', href: '/' },
    { name: 'Nos Soins', href: '/treatments' },
    { name: 'Rituels Signature', href: '/rituals' },
    { name: 'Abonnements', href: '/memberships' },
    { name: 'Réserver', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
  ]

  const treatments = [
    {
      name: 'Rituel Rose Persane',
      duration: '90 min',
      price: '180 CHF',
      description: 'Un voyage transformateur avec huile de rose et pierres thérapeutiques',
      image: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2',
      category: 'Signature'
    },
    {
      name: 'Thérapie Tissus Profonds',
      duration: '60 min',
      price: '120 CHF',
      description: 'Massage thérapeutique professionnel pour la récupération musculaire',
      image: 'https://images.unsplash.com/photo-1630595632518-8217c0bceb8f',
      category: 'Thérapeutique'
    },
    {
      name: 'Sanctuaire Couples',
      duration: '120 min',
      price: '320 CHF',
      description: 'Expérience intime en couple dans notre suite privée',
      image: 'https://images.pexels.com/photos/33852650/pexels-photo-33852650.jpeg',
      category: 'Couple'
    }
  ]

  const memberships = [
    {
      name: 'Sérénité Argent',
      sessions: 5,
      price: '450 CHF',
      original: '600 CHF',
      benefits: ['5 Séances Massage', 'Réservation Prioritaire', '15% Réduction Produits'],
      tier: 'silver'
    },
    {
      name: 'Harmonie Or',
      sessions: 10,
      price: '800 CHF',
      original: '1200 CHF',
      benefits: ['10 Séances Massage', 'Services Complémentaires', 'Accès Salon VIP', '25% Réduction'],
      tier: 'gold',
      popular: true
    },
    {
      name: 'Béatitude Platine',
      sessions: 15,
      price: '1050 CHF',
      original: '1800 CHF',
      benefits: ['15 Séances Massage', 'Facial Mensuel Gratuit', 'Service Conciergerie', '35% Réduction'],
      tier: 'platinum'
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Luxueuse */}
      <nav className="fixed top-0 w-full z-50 glass-luxury border-b border-white/10">
        <div className="container-luxury">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="p-2 rounded-full bg-gradient-to-br from-accent/20 to-accent/10">
                <Flower2 className="h-8 w-8 text-accent" />
              </div>
              <div>
                <span className="font-playfair-medium text-2xl text-foreground">Body Temple</span>
                <p className="text-xs text-muted-foreground -mt-1">Massage & Spa</p>
              </div>
            </Link>

            <div className="hidden lg:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`font-light smooth-luxury ${
                    item.highlight
                      ? 'gold-gradient text-foreground px-6 py-3 rounded-full elevation-gold hover:scale-105'
                      : 'text-muted-foreground hover:text-foreground relative group'
                  }`}
                >
                  {item.name}
                  {!item.highlight && (
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 gold-gradient group-hover:w-full smooth-luxury"></span>
                  )}
                </Link>
              ))}
            </div>

            <div className="lg:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden glass-luxury border-t border-white/10">
            <div className="container-luxury py-6 space-y-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block font-light smooth-luxury ${
                    item.highlight
                      ? 'gold-gradient text-foreground px-6 py-3 rounded-full text-center'
                      : 'text-muted-foreground hover:text-foreground py-2'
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

      {/* Hero Luxueux */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'linear-gradient(135deg, rgba(30, 41, 59, 0.6), rgba(30, 41, 59, 0.4)), url(https://images.unsplash.com/photo-1703108783854-a3f23dbaab95)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
          }}
        />

        <div className="relative z-10 text-center text-white container-luxury animate-fade-in-up">
          <div className="mb-6">
            <Crown className="h-16 w-16 text-accent mx-auto mb-4 opacity-80" />
          </div>
          
          <h1 className="font-playfair-light display-1 mb-8 hero-text-shadow">
            Un sanctuaire.<br />
            <span className="text-luxury">Une expérience.</span><br />
            Un art.
          </h1>
          
          <p className="body-luxury max-w-3xl mx-auto mb-12 hero-text-shadow opacity-90">
            Plongez-vous dans le luxe d'inspiration persane où chaque toucher raconte une histoire 
            et chaque moment devient un rituel sacré de bien-être et de sérénité absolue.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button 
              size="lg" 
              className="gold-gradient text-foreground px-10 py-4 rounded-full font-medium elevation-gold luxury-hover text-lg"
            >
              <Calendar className="mr-3 h-5 w-5" />
              Réserver Votre Expérience
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="glass-luxury border-white/30 text-white hover:bg-white/10 px-10 py-4 rounded-full font-light text-lg"
            >
              Découvrir Nos Soins
            </Button>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="animate-bounce">
            <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistiques Prestige */}
      <section className="section-padding bg-muted/30">
        <div className="container-luxury">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: '15+', label: 'Années d\'Excellence', icon: Crown },
              { number: '50+', label: 'Soins Signature', icon: Sparkles },
              { number: '5000+', label: 'Clients Satisfaits', icon: Star },
              { number: '7', label: 'Suites Privées', icon: Gem }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="mb-4">
                  <stat.icon className="h-8 w-8 text-accent mx-auto group-hover:scale-110 smooth-luxury" />
                </div>
                <div className="display-2 font-playfair-light text-foreground mb-2">{stat.number}</div>
                <div className="text-muted-foreground font-light">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Soins Signature */}
      <section className="section-padding">
        <div className="container-luxury">
          <div className="text-center mb-16 animate-fade-in-up">
            <div className="mb-6">
              <Sparkles className="h-12 w-12 text-accent mx-auto" />
            </div>
            <h2 className="display-2 font-playfair-light mb-6">
              Soins <span className="text-luxury">Signature</span>
            </h2>
            <p className="body-luxury text-muted-foreground max-w-3xl mx-auto">
              Découvrez notre collection de rituels thérapeutiques et d'expériences transformatrices, 
              chacun conçu pour restaurer votre corps, votre esprit et votre âme.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {treatments.map((treatment, index) => (
              <Card key={index} className="overflow-hidden elevation-luxury luxury-hover smooth-luxury group">
                <div 
                  className="h-64 bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${treatment.image})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent">
                    <div className="absolute bottom-4 left-4">
                      <Badge className="glass-luxury text-white border-white/20 mb-2">
                        {treatment.category}
                      </Badge>
                      <div className="flex items-center gap-2 text-white">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm">{treatment.duration}</span>
                      </div>
                    </div>
                    <div className="absolute bottom-4 right-4">
                      <span className="text-2xl font-playfair-medium text-accent">{treatment.price}</span>
                    </div>
                  </div>
                </div>
                <CardHeader className="pb-4">
                  <CardTitle className="font-playfair-medium text-xl">{treatment.name}</CardTitle>
                  <CardDescription className="body-luxury text-sm leading-relaxed">
                    {treatment.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full gold-gradient text-foreground font-medium luxury-hover">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Réserver ce Soin
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Abonnements Prestige */}
      <section className="section-padding bg-muted/30">
        <div className="container-luxury">
          <div className="text-center mb-16">
            <div className="mb-6">
              <Crown className="h-12 w-12 text-accent mx-auto" />
            </div>
            <h2 className="display-2 font-playfair-light mb-6">
              Abonnements <span className="text-luxury">Prestige</span>
            </h2>
            <p className="body-luxury text-muted-foreground max-w-3xl mx-auto">
              Débloquez des avantages exclusifs et économisez sur votre parcours bien-être 
              avec nos formules d'abonnement de luxe.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {memberships.map((membership, index) => (
              <Card 
                key={index} 
                className={`relative overflow-hidden elevation-luxury luxury-hover smooth-luxury ${
                  membership.popular ? 'ring-2 ring-accent scale-105' : ''
                }`}
              >
                {membership.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="gold-gradient text-foreground px-4 py-1 text-sm font-medium">
                      Plus Populaire
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-6">
                  <div className="mb-4">
                    {membership.tier === 'platinum' && <Crown className="h-8 w-8 text-accent mx-auto" />}
                    {membership.tier === 'gold' && <Gem className="h-8 w-8 text-accent mx-auto" />}
                    {membership.tier === 'silver' && <Star className="h-8 w-8 text-accent mx-auto" />}
                  </div>
                  <CardTitle className="font-playfair-medium text-2xl mb-4">{membership.name}</CardTitle>
                  <div className="mb-2">
                    <span className="display-2 font-playfair-light text-accent">{membership.price}</span>
                    <span className="text-lg text-muted-foreground line-through ml-3">{membership.original}</span>
                  </div>
                  <CardDescription className="body-luxury">
                    {membership.sessions} séances incluses
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {membership.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-accent"></div>
                        <span className="font-light">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className={`w-full font-medium luxury-hover ${
                      membership.popular 
                        ? 'gold-gradient text-foreground' 
                        : 'border border-accent/20 hover:bg-accent/5'
                    }`}
                    variant={membership.popular ? 'default' : 'outline'}
                  >
                    <Gift className="mr-2 h-4 w-4" />
                    Choisir cet Abonnement
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Appel à l'Action Luxueux */}
      <section className="section-padding luxury-gradient">
        <div className="container-luxury text-center text-white">
          <div className="mb-8">
            <Gem className="h-16 w-16 text-accent mx-auto opacity-80" />
          </div>
          <h2 className="display-2 font-playfair-light mb-6">
            Prêt à Commencer Votre Voyage ?
          </h2>
          <p className="body-luxury max-w-3xl mx-auto mb-12 opacity-90">
            Entrez dans un monde où la sagesse ancienne rencontre le luxe moderne. 
            Votre sanctuaire de bien-être vous attend.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button size="lg" className="gold-gradient text-foreground px-10 py-4 rounded-full font-medium elevation-gold luxury-hover">
              <Calendar className="mr-3 h-5 w-5" />
              Réserver Votre Expérience
            </Button>
            <Button size="lg" variant="outline" className="glass-luxury border-white/30 text-white hover:bg-white/10 px-10 py-4 rounded-full font-light">
              <Gift className="mr-3 h-5 w-5" />
              Cartes Cadeaux Disponibles
            </Button>
          </div>
        </div>
      </section>

      {/* Footer Luxueux */}
      <footer className="bg-card border-t border-border/50">
        <div className="container-luxury py-16">
          <div className="grid lg:grid-cols-4 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-gradient-to-br from-accent/20 to-accent/10">
                  <Flower2 className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <span className="font-playfair-medium text-xl">Body Temple</span>
                  <p className="text-xs text-muted-foreground -mt-1">Massage & Spa</p>
                </div>
              </div>
              <p className="body-luxury text-muted-foreground leading-relaxed max-w-md">
                Un sanctuaire. Une expérience. Un art. Là où le luxe d'inspiration persane 
                rencontre le bien-être moderne dans une atmosphère de sérénité absolue.
              </p>
            </div>

            <div className="space-y-6">
              <h4 className="font-playfair-medium text-lg">Contact</h4>
              <div className="space-y-4 text-muted-foreground">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-accent" />
                  <span className="font-light">123 Rue du Bien-être, Genève</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-accent" />
                  <span className="font-light">+41 22 123 4567</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-accent" />
                  <span className="font-light">hello@bodytemple.ch</span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="font-playfair-medium text-lg">Horaires</h4>
              <div className="space-y-3 text-muted-foreground font-light">
                <div className="flex justify-between">
                  <span>Lundi - Vendredi</span>
                  <span>9h00 - 20h00</span>
                </div>
                <div className="flex justify-between">
                  <span>Samedi</span>
                  <span>9h00 - 18h00</span>
                </div>
                <div className="flex justify-between">
                  <span>Dimanche</span>
                  <span>10h00 - 17h00</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border/50 mt-12 pt-8 text-center text-muted-foreground font-light">
            <p>&copy; 2024 Body Temple Massage & Spa. Tous droits réservés. | Politique de Confidentialité | Conditions d'Utilisation</p>
          </div>
        </div>
      </footer>

      <BodyTempleAssistant />
    </div>
  )
}