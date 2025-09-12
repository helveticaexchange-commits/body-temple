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
  ArrowLeft,
  Star,
  Clock,
  Crown,
  Gem,
  Sparkles,
  Calendar,
  Flower2
} from 'lucide-react'

export default function TreatmentsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [treatments, setTreatments] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')

  const navigation = [
    { name: 'Accueil', href: '/' },
    { name: 'Nos Soins', href: '/treatments' },
    { name: 'Rituels Signature', href: '/rituals' },
    { name: 'Abonnements', href: '/memberships' },
    { name: 'Réserver', href: '/book', highlight: true },
    { name: 'Contact', href: '/contact' },
  ]

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [treatmentsRes, categoriesRes] = await Promise.all([
          fetch('/api?path=treatments'),
          fetch('/api?path=treatment-categories')
        ])
        
        const treatmentsData = await treatmentsRes.json()
        const categoriesData = await categoriesRes.json()
        
        setTreatments(treatmentsData.treatments || [])
        setCategories(categoriesData.categories || [])
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])

  const filteredTreatments = selectedCategory === 'all' 
    ? treatments 
    : treatments.filter(t => t.categoryId === selectedCategory)

  const handleBookTreatment = (treatmentId) => {
    // En attendant la page de booking complète
    window.location.href = `/book?treatment=${treatmentId}`
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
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

      {/* Main Content */}
      <main className="pt-24">
        {/* Header Luxueux */}
        <section className="section-padding bg-muted/30">
          <div className="container-luxury">
            <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-12 group">
              <ArrowLeft className="h-5 w-5 mr-2 group-hover:-translate-x-1 smooth-luxury" />
              <span className="font-light">Retour à l'Accueil</span>
            </Link>
            
            <div className="text-center">
              <div className="mb-8">
                <Sparkles className="h-16 w-16 text-accent mx-auto" />
              </div>
              <h1 className="display-2 font-playfair-light mb-6">
                Nos <span className="text-luxury">Soins</span>
              </h1>
              <p className="body-luxury text-muted-foreground max-w-3xl mx-auto">
                Découvrez notre collection de rituels thérapeutiques et d'expériences transformatrices, 
                chacun conçu pour restaurer votre corps, votre esprit et votre âme dans un cadre d'exception.
              </p>
            </div>
          </div>
        </section>

        {/* Filtres par Catégorie */}
        <section className="py-8 border-b border-border/50">
          <div className="container-luxury">
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('all')}
                className="rounded-full font-light"
              >
                Tous les Soins
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                  className="rounded-full font-light"
                >
                  {category.nameFr || category.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Grille des Soins */}
        <section className="section-padding">
          <div className="container-luxury">
            {loading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
                <p className="mt-6 text-muted-foreground font-light">Chargement des soins...</p>
              </div>
            ) : filteredTreatments.length === 0 ? (
              <div className="text-center py-16">
                <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-50" />
                <h3 className="font-playfair-medium text-2xl mb-4">Aucun soin trouvé</h3>
                <p className="text-muted-foreground">Essayez de sélectionner une autre catégorie.</p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredTreatments.map((treatment) => (
                  <Card key={treatment.id} className="overflow-hidden elevation-luxury luxury-hover smooth-luxury group">
                    <div className="relative">
                      <div className="h-64 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                        <div className="text-center">
                          <Crown className="h-16 w-16 text-accent mx-auto mb-4 group-hover:scale-110 smooth-luxury" />
                          <Badge className="glass-luxury border-accent/20 text-accent">
                            {treatment.category?.nameFr || treatment.category?.name}
                          </Badge>
                        </div>
                      </div>
                      {treatment.isSignature && (
                        <div className="absolute top-4 right-4">
                          <Badge className="gold-gradient text-foreground text-xs">
                            Signature
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    <CardHeader className="pb-4">
                      <CardTitle className="font-playfair-medium text-xl mb-2">
                        {treatment.nameFr || treatment.name}
                      </CardTitle>
                      <CardDescription className="body-luxury text-sm leading-relaxed">
                        {treatment.descriptionFr || treatment.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="space-y-4">
                        <div className="space-y-3">
                          {treatment.durations?.map((duration) => (
                            <div key={duration.id} className="flex justify-between items-center py-3 border-b border-border/30 last:border-0">
                              <div className="flex items-center gap-3">
                                <Clock className="h-4 w-4 text-accent" />
                                <span className="font-light">{duration.duration} min</span>
                              </div>
                              <span className="font-playfair-medium text-lg text-accent">
                                {duration.price} CHF
                              </span>
                            </div>
                          )) || (
                            <div className="flex justify-between items-center py-3">
                              <div className="flex items-center gap-3">
                                <Clock className="h-4 w-4 text-accent" />
                                <span className="font-light">60 min</span>
                              </div>
                              <span className="font-playfair-medium text-lg text-accent">Prix sur demande</span>
                            </div>
                          )}
                        </div>
                        
                        <Button 
                          className="w-full gold-gradient text-foreground font-medium luxury-hover"
                          onClick={() => handleBookTreatment(treatment.id)}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          Réserver ce Soin
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section Conseils */}
        <section className="section-padding bg-muted/30">
          <div className="container-luxury">
            <div className="text-center">
              <Card className="max-w-2xl mx-auto elevation-luxury">
                <CardHeader>
                  <div className="mb-4">
                    <Gem className="h-12 w-12 text-accent mx-auto" />
                  </div>
                  <CardTitle className="font-playfair-medium text-2xl">Besoin d'Aide pour Choisir ?</CardTitle>
                  <CardDescription className="body-luxury">
                    Notre assistant IA peut vous aider à trouver le soin parfait selon vos besoins et préférences.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground font-light mb-6">
                    Obtenez des recommandations personnalisées pour les soins, les horaires et les services complémentaires.
                  </p>
                  <Button className="w-full gold-gradient text-foreground font-medium luxury-hover">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Consulter Notre Assistant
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