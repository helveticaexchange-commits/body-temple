// Body Temple Massage & Spa - Seed Data Complet
// Tous les services, rituels, adhésions selon le catalogue premium

import { PrismaClient } from './generated/prisma/index.js';

const prisma = new PrismaClient();

async function seedBodyTempleSpa() {
  console.log('🌱 Seeding Body Temple Massage & Spa avec catalogue complet...');

  try {
    // ====== THÉRAPEUTES FICTIFS ======
    console.log('Création des thérapeutes...');
    
    // Création des utilisateurs thérapeutes
    const therapistUsers = await Promise.all([
      prisma.user.create({
        data: {
          email: 'sarah.martinez@bodytemple.com',
          firstName: 'Sarah',
          lastName: 'Martinez',
          phone: '+41 79 123 45 67',
          role: 'THERAPIST',
          language: 'fr'
        }
      }),
      prisma.user.create({
        data: {
          email: 'emma.dubois@bodytemple.com',
          firstName: 'Emma',
          lastName: 'Dubois',
          phone: '+41 79 234 56 78',
          role: 'THERAPIST',
          language: 'fr'
        }
      }),
      prisma.user.create({
        data: {
          email: 'aria.chen@bodytemple.com',
          firstName: 'Aria',
          lastName: 'Chen',
          phone: '+41 79 345 67 89',
          role: 'THERAPIST',
          language: 'en'
        }
      })
    ]);

    // Création des profils thérapeutes
    const therapists = await Promise.all([
      prisma.therapist.create({
        data: {
          userId: therapistUsers[0].id,
          bioFr: 'Spécialiste en massages relaxants et thérapeutiques, 8 ans d\'expérience',
          bioEn: 'Specialist in relaxing and therapeutic massages, 8 years experience',
          specialties: ['massage-relaxation', 'massage-oriental', 'massage-balinais'],
          isActive: true
        }
      }),
      prisma.therapist.create({
        data: {
          userId: therapistUsers[1].id,
          bioFr: 'Experte en soins du visage et beauté, formation internationale',
          bioEn: 'Expert in facial and beauty treatments, international training',
          specialties: ['soin-visage', 'soin-mains', 'soin-pieds', 'massage-express'],
          isActive: true
        }
      }),
      prisma.therapist.create({
        data: {
          userId: therapistUsers[2].id,
          bioFr: 'Maître en techniques asiatiques traditionnelles et massage thérapeutique',
          bioEn: 'Master in traditional Asian techniques and therapeutic massage',
          specialties: ['massage-thai', 'massage-shiatsu', 'massage-sportif', 'ventouses'],
          isActive: true
        }
      })
    ]);

    // ====== MASSAGES CLASSIQUES & THÉRAPEUTIQUES ======
    console.log('Création des massages classiques & thérapeutiques...');
    
    const classicTreatments = [
      {
        nameEn: 'Relaxation Massage',
        nameFr: 'Massage Relaxation',
        descriptionEn: 'A soothing experience that dissolves stress, releases muscle tension and restores body and mind balance',
        descriptionFr: 'Une expérience apaisante qui dissout le stress, libère les tensions musculaires et restaure l\'équilibre du corps et de l\'esprit',
        category: 'classique',
        tags: ['relaxation', 'body', 'stress-relief'],
        durations: [
          { duration: 60, price: 120 },
          { duration: 90, price: 160 }
        ]
      },
      {
        nameEn: 'Couples Relaxation Massage',
        nameFr: 'Massage Relaxation Duo',
        descriptionEn: 'Share a relaxing experience in our premium double room',
        descriptionFr: 'Partagez une expérience relaxante dans notre salle double premium',
        category: 'classique',
        tags: ['relaxation', 'couple', 'premium'],
        durations: [
          { duration: 60, price: 220 }
        ]
      },
      {
        nameEn: 'Oriental Massage',
        nameFr: 'Massage Oriental',
        descriptionEn: 'Inspired by ancestral traditions, combining deep pressure and warm scented oils to reharmonize vital energy',
        descriptionFr: 'Inspiré des traditions ancestrales, ce soin associe pressions profondes et huiles chaudes parfumées pour réharmoniser l\'énergie vitale',
        category: 'therapeutique',
        tags: ['oriental', 'energy', 'traditional'],
        durations: [
          { duration: 60, price: 130 }
        ]
      },
      {
        nameEn: 'Balinese Massage',
        nameFr: 'Massage Balinais',
        descriptionEn: 'A subtle alliance of fluid movements, stretching and aromatherapy, ideal for revitalizing and deeply soothing',
        descriptionFr: 'Une alliance subtile de mouvements fluides, d\'étirements et d\'aromathérapie, idéal pour revitaliser et apaiser en profondeur',
        category: 'therapeutique',
        tags: ['balinese', 'aromatherapy', 'revitalizing'],
        durations: [
          { duration: 60, price: 140 }
        ]
      },
      {
        nameEn: 'Japanese Back & Shoulder Massage',
        nameFr: 'Massage Japonais du Dos et des Épaules',
        descriptionEn: 'Specifically designed to release accumulated cervical and dorsal tensions, provides immediate and lasting relaxation',
        descriptionFr: 'Spécifiquement conçu pour relâcher les tensions cervicales et dorsales accumulées, procure une détente immédiate et durable',
        category: 'therapeutique',
        tags: ['japanese', 'back', 'shoulders'],
        durations: [
          { duration: 45, price: 90 }
        ]
      },
      {
        nameEn: 'Hot Stone Massage',
        nameFr: 'Massage aux Pierres Chaudes',
        descriptionEn: 'The warmth of volcanic stones penetrates muscles and soothes the nervous system for intense and enveloping relaxation',
        descriptionFr: 'La chaleur des pierres volcaniques pénètre les muscles et apaise le système nerveux, pour une relaxation intense et enveloppante',
        category: 'therapeutique',
        tags: ['hot-stones', 'deep-relaxation', 'therapeutic'],
        durations: [
          { duration: 90, price: 170 }
        ]
      }
    ];

    // ====== MASSAGES EXPRESS ======
    console.log('Création des massages express...');
    
    const expressTreatments = [
      {
        nameEn: 'Express Neck & Shoulders Massage',
        nameFr: 'Massage Nuque & Épaules',
        descriptionEn: 'Ideal for a quick wellness break, instantly relieves work and posture-related tension',
        descriptionFr: 'Idéal pour une pause bien-être rapide, ce soin soulage instantanément les tensions liées au travail et à la posture',
        category: 'express',
        tags: ['express', 'neck', 'shoulders'],
        durations: [
          { duration: 20, price: 60 },
          { duration: 30, price: 80 }
        ]
      },
      {
        nameEn: 'Express Hand & Forearm Massage',
        nameFr: 'Massage des Mains & Avant-bras',
        descriptionEn: 'A gentle and refined treatment that stimulates circulation and relaxes joints, perfect after a long day',
        descriptionFr: 'Un soin doux et raffiné qui stimule la circulation et détend les articulations, parfait après une longue journée',
        category: 'express',
        tags: ['express', 'hands', 'circulation'],
        durations: [
          { duration: 20, price: 55 }
        ]
      },
      {
        nameEn: 'Express Foot & Reflexology Massage',
        nameFr: 'Massage des Pieds & Réflexologie',
        descriptionEn: 'Inspired by plantar reflexology, promotes energy balance and offers immediate lightness',
        descriptionFr: 'Inspiré de la réflexologie plantaire, ce massage favorise l\'équilibre énergétique et offre une sensation de légèreté immédiate',
        category: 'express',
        tags: ['express', 'feet', 'reflexology'],
        durations: [
          { duration: 30, price: 75 }
        ]
      },
      {
        nameEn: 'Express Face Massage',
        nameFr: 'Massage Visage Express',
        descriptionEn: 'An anti-fatigue treatment that illuminates complexion, smooths features and stimulates facial microcirculation',
        descriptionFr: 'Un soin anti-fatigue qui illumine le teint, défroisse les traits et stimule la microcirculation du visage',
        category: 'express',
        tags: ['express', 'face', 'anti-fatigue'],
        durations: [
          { duration: 20, price: 65 }
        ]
      }
    ];

    // ====== SOINS VISAGE & CORPS ======
    console.log('Création des soins visage & corps...');
    
    const beautyTreatments = [
      {
        nameEn: 'Hydrating Facial Treatment',
        nameFr: 'Soin Visage Hydratant',
        descriptionEn: 'A complete ritual that deeply nourishes, restores radiance and vitality to skin with natural active ingredients',
        descriptionFr: 'Un rituel complet qui nourrit en profondeur, redonne éclat et vitalité à la peau grâce à des actifs naturels',
        category: 'beaute',
        tags: ['facial', 'hydrating', 'natural'],
        durations: [
          { duration: 60, price: 120 }
        ]
      },
      {
        nameEn: 'Black Soap Detox Treatment',
        nameFr: 'Soin Détox au Savon Noir',
        descriptionEn: 'Inspired by oriental hammam, this scrub purifies skin, making it soft and luminous',
        descriptionFr: 'Inspiré du hammam oriental, ce gommage purifie la peau, la rend douce et lumineuse',
        category: 'beaute',
        tags: ['detox', 'scrub', 'purifying'],
        durations: [
          { duration: 45, price: 110 }
        ]
      },
      {
        nameEn: 'Radiance Body Scrub',
        nameFr: 'Gommage Corps Éclat',
        descriptionEn: 'A delicate exfoliating ritual that renews skin and prepares it to receive precious oil benefits',
        descriptionFr: 'Un rituel exfoliant délicat qui renouvelle la peau et la prépare à recevoir les bienfaits des huiles précieuses',
        category: 'beaute',
        tags: ['scrub', 'exfoliating', 'radiance'],
        durations: [
          { duration: 45, price: 100 }
        ]
      }
    ];

    // Créer tous les traitements
    const allTreatmentData = [...classicTreatments, ...expressTreatments, ...beautyTreatments];
    
    for (const treatmentData of allTreatmentData) {
      const { durations, ...treatmentInfo } = treatmentData;
      
      const treatment = await prisma.treatment.create({
        data: treatmentInfo
      });

      // Créer les durées pour chaque traitement
      for (const duration of durations) {
        await prisma.treatmentDuration.create({
          data: {
            treatmentId: treatment.id,
            duration: duration.duration,
            price: duration.price
          }
        });
      }
    }

    // ====== RITUELS SIGNATURE VIP ======
    console.log('Création des rituels signature...');
    
    const rituals = [
      {
        nameEn: 'Silver Ritual',
        nameFr: 'Rituel Argent',
        descriptionEn: 'Complete relaxation with bio sauna, black soap scrub and 60-minute relaxing massage',
        descriptionFr: 'Détente complète avec sauna bio, gommage au savon noir et massage relaxant de 60 min',
        totalPrice: 250,
        totalDuration: 120
      },
      {
        nameEn: 'Gold Ritual',
        nameFr: 'Rituel Or',
        descriptionEn: 'Holistic experience including bio sauna, scrub, warm oil body wrap and oriental massage',
        descriptionFr: 'Expérience holistique incluant sauna bio, gommage, enveloppement corporel aux huiles chaudes et massage oriental',
        totalPrice: 320,
        totalDuration: 150
      },
      {
        nameEn: 'Emerald Ritual',
        nameFr: 'Rituel Émeraude',
        descriptionEn: 'The ultimate premium experience: access to marble VIP room, bio sauna, black soap treatment, rare oil massage and Persian tea ceremony',
        descriptionFr: 'L\'ultime expérience premium : accès à la salle VIP en marbre, sauna bio, soin au savon noir, massage aux huiles rares et cérémonie du thé persan',
        totalPrice: 390,
        totalDuration: 180
      },
      {
        nameEn: 'Couples Ritual',
        nameFr: 'Rituel Duo',
        descriptionEn: 'Share a unique moment together in our private VIP room with bio sauna and couples relaxing massage',
        descriptionFr: 'Partagez un moment unique à deux dans notre salle VIP privée avec sauna bio et massage relaxant en duo',
        totalPrice: 450,
        totalDuration: 120
      }
    ];

    for (const ritual of rituals) {
      await prisma.ritual.create({
        data: ritual
      });
    }

    // ====== ADD-ONS ======
    console.log('Création des add-ons...');
    
    const addOns = [
      {
        nameEn: 'Private Sauna',
        nameFr: 'Sauna Privé',
        descriptionEn: 'Access to private bio sauna for 30 minutes',
        descriptionFr: 'Accès au sauna bio privé pendant 30 minutes',
        price: 50,
        duration: 30
      },
      {
        nameEn: 'Persian Tea Ceremony',
        nameFr: 'Cérémonie du Thé Persan',
        descriptionEn: 'Tasting ritual with premium Persian teas',
        descriptionFr: 'Rituel de dégustation avec thés persans premium',
        price: 35,
        duration: 20
      },
      {
        nameEn: 'Hand Care Add-on',
        nameFr: 'Soin des Mains',
        descriptionEn: 'Express manicure and moisturizing treatment',
        descriptionFr: 'Manucure express et soin hydratant',
        price: 45,
        duration: 30
      },
      {
        nameEn: 'Foot Care Add-on',
        nameFr: 'Soin des Pieds',
        descriptionEn: 'Express pedicure and relaxing massage',
        descriptionFr: 'Pédicure express et massage relaxant',
        price: 55,
        duration: 40
      }
    ];

    for (const addOn of addOns) {
      await prisma.addOn.create({
        data: addOn
      });
    }

    // ====== CABINES ======
    console.log('Création des cabines...');
    
    const cabins = [
      {
        name: 'Cabine Classique 1',
        descriptionFr: 'Cabine standard avec équipement de base',
        descriptionEn: 'Standard cabin with basic equipment',
        capacity: 1,
        amenities: ['music', 'aromatherapy'],
        hourlyRate: 30
      },
      {
        name: 'Cabine Classique 2',
        descriptionFr: 'Cabine standard avec équipement de base',
        descriptionEn: 'Standard cabin with basic equipment',
        capacity: 1,
        amenities: ['music', 'aromatherapy'],
        hourlyRate: 30
      },
      {
        name: 'Suite Duo Premium',
        descriptionFr: 'Suite double premium pour massages en duo',
        descriptionEn: 'Premium double suite for couples massages',
        capacity: 2,
        amenities: ['music', 'aromatherapy', 'shower'],
        hourlyRate: 50
      },
      {
        name: 'VIP Room Marbre',
        descriptionFr: 'Salle VIP avec tables en marbre et sauna bio privé',
        descriptionEn: 'VIP room with marble tables and private bio sauna',
        capacity: 2,
        amenities: ['music', 'aromatherapy', 'private_sauna', 'luxury_amenities'],
        hourlyRate: 80
      }
    ];

    for (const cabin of cabins) {
      await prisma.cabin.create({
        data: cabin
      });
    }

    // ====== DISPONIBILITÉS THÉRAPEUTES ======
    console.log('Création des disponibilités...');
    
    // Disponibilités standard (Lun-Ven 9h-19h, Sam 9h-17h)
    for (const therapist of therapists) {
      // Lundi à Vendredi
      for (let day = 1; day <= 5; day++) {
        await prisma.availability.create({
          data: {
            therapistId: therapist.id,
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '19:00'
          }
        });
      }
      
      // Samedi
      await prisma.availability.create({
        data: {
          therapistId: therapist.id,
          dayOfWeek: 6,
          startTime: '09:00',
          endTime: '17:00'
        }
      });
    }

    // ====== FORFAITS MEMBERSHIP ======
    console.log('Création des forfaits...');
    
    const membershipTiers = [
      {
        nameEn: '10 Sessions Card',
        nameFr: 'Carte 10 Séances',
        descriptionEn: 'Relaxation massage - Save CHF 100',
        descriptionFr: 'Massage relaxation - Économisez CHF 100',
        price: 1100,
        creditsPerMonth: 10,
        benefits: ['10 massages relaxation 60min', 'Validité 12 mois', 'Réservation prioritaire', 'Économie CHF 100']
      },
      {
        nameEn: '20 Mixed Sessions Card',
        nameFr: 'Carte 20 Séances Mixte',
        descriptionEn: 'All types of massages - Save CHF 400',
        descriptionFr: 'Tous types de massages - Économisez CHF 400',
        price: 2000,
        creditsPerMonth: 20,
        benefits: ['20 massages au choix', 'Validité 18 mois', 'Accès rituels réduits', 'Économie CHF 400']
      },
      {
        nameEn: 'Monthly Couples Formula',
        nameFr: 'Formule Duo Mensuelle',
        descriptionEn: '1 couples massage per month',
        descriptionFr: '1 massage couple par mois',
        price: 200,
        creditsPerMonth: 1,
        benefits: ['1 massage duo/mois', 'Salle double premium', 'Réservation flexible', 'Engagement 6 mois']
      },
      {
        nameEn: 'Unlimited Express',
        nameFr: 'Express Illimité',
        descriptionEn: 'Unlimited 20-30min express massages',
        descriptionFr: 'Massages express 20-30min illimités',
        price: 390,
        creditsPerMonth: 999, // Illimité
        benefits: ['Accès illimité 3x/semaine', 'Massages 20-30min', 'Parfait busy lifestyle', 'Engagement 3 mois']
      }
    ];

    for (const tier of membershipTiers) {
      await prisma.membershipTier.create({
        data: tier
      });
    }

    // ====== PARAMÈTRES SYSTÈME ======
    console.log('Création des paramètres...');
    
    const settings = [
      { key: 'spa_name', value: 'Body Temple Massage & Spa' },
      { key: 'spa_address', value: 'Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage' },
      { key: 'spa_phone', value: '+41 XX XXX XX XX' },
      { key: 'spa_email', value: 'info@bodytemple.com' },
      { key: 'opening_hours_weekday', value: '09:00-19:00' },
      { key: 'opening_hours_saturday', value: '09:00-17:00' },
      { key: 'opening_hours_sunday', value: 'Fermé ou sur réservation' },
      { key: 'booking_advance_days', value: '60' },
      { key: 'cancellation_hours', value: '24' }
    ];

    for (const setting of settings) {
      await prisma.setting.create({
        data: setting
      });
    }

    console.log('✅ Seed complet Body Temple Massage & Spa terminé !');
    console.log(`📊 Résumé :`);
    console.log(`   - ${classicTreatments.length} massages classiques & thérapeutiques`);
    console.log(`   - ${expressTreatments.length} massages express`);
    console.log(`   - ${beautyTreatments.length} soins beauté`);
    console.log(`   - ${rituals.length} rituels signature VIP`);
    console.log(`   - ${addOns.length} add-ons`);
    console.log(`   - ${cabins.length} cabines/salles`);
    console.log(`   - ${therapists.length} thérapeutes`);
    console.log(`   - ${membershipTiers.length} forfaits membership`);

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Fonction de nettoyage pour redémarrer proprement
async function cleanDatabase() {
  console.log('🧹 Nettoyage de la base de données...');
  
  // Supprimer dans l'ordre inverse des dépendances
  await prisma.bookingAddOn.deleteMany();
  await prisma.bookingTreatment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.membershipTier.deleteMany();
  await prisma.giftCard.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.therapistTreatment.deleteMany();
  await prisma.ritualAddOn.deleteMany();
  await prisma.ritualTreatment.deleteMany();
  await prisma.ritual.deleteMany();
  await prisma.treatmentDuration.deleteMany();
  await prisma.treatment.deleteMany();
  await prisma.addOn.deleteMany();
  await prisma.cabin.deleteMany();
  await prisma.therapist.deleteMany();
  await prisma.professional.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  
  console.log('✅ Base de données nettoyée');
}

// Script principal
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--clean')) {
    await cleanDatabase();
  }
  
  await seedBodyTempleSpa();
}

main()
  .catch((e) => {
    console.error('💥 Erreur fatale:', e);
    process.exit(1);
  });