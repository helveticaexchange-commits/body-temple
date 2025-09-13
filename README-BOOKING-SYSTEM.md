# Body Temple Massage & Spa - Système de Réservation
## Documentation Technique Complète

### 🎯 CALCULS ET LOGIQUE MÉTIER

#### 1. Calcul Durée Totale
```javascript
// Durée traitement + durée add-ons
const calculateTotalDuration = () => {
  const treatmentDuration = selectedDuration ? selectedDuration.duration : 0
  const addonsDuration = selectedAddons.reduce((sum, addon) => sum + addon.duration, 0)
  return treatmentDuration + addonsDuration
}

// Format élégant: 90min → 1h30, 120min → 2h00
const formatDuration = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  
  if (hours > 0 && minutes > 0) {
    return `${hours}h${minutes.toString().padStart(2, '0')}`
  } else if (hours > 0) {
    return `${hours}h00`
  } else {
    return `${minutes}min`
  }
}
```

#### 2. Calcul Montant Total
```javascript
// Prix traitement + prix add-ons
const calculateTotal = () => {
  const treatmentPrice = selectedDuration ? selectedDuration.price : 0
  const addonsPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
  return treatmentPrice + addonsPrice
}
```

#### 3. Gestion Fuseau Horaire
- **Stockage:** UTC dans la base de données
- **Affichage:** Europe/Zurich (GMT+1/+2)
- **ICS:** TZID:Europe/Zurich avec règles DST

### 🔒 BLOCAGE RESSOURCES & ANTI DOUBLE-BOOKING

#### 1. Logique de Disponibilité
```sql
-- Vérifier disponibilité thérapeute
SELECT * FROM bookings 
WHERE therapist_id = ? 
AND start_time <= ? 
AND end_time >= ?
AND status IN ('CONFIRMED', 'PENDING')

-- Vérifier disponibilité salle VIP (rituels)
SELECT * FROM bookings 
WHERE cabin_id = 'vip-room' 
AND start_time <= ? 
AND end_time >= ?
AND status IN ('CONFIRMED', 'PENDING')
```

#### 2. Blocage Durée Totale
- **Début:** Heure sélectionnée
- **Fin:** Début + durée traitement + durée add-ons
- **Exemple:** Rituel 90min + Sauna 30min = Blocage 120min total

### 📊 STATUTS & ÉTATS

#### 1. Booking Status
- **PENDING:** Réservation créée, paiement en attente
- **CONFIRMED:** Paiement réussi, réservation confirmée
- **COMPLETED:** Service effectué
- **CANCELLED:** Annulé par client/admin
- **NO_SHOW:** Client absent

#### 2. Payment Status  
- **PENDING:** En attente de paiement
- **PAID:** Paiement réussi
- **FAILED:** Paiement échoué
- **REFUNDED:** Remboursé

### 🔄 FLUX DE RÉSERVATION PAR CATÉGORIE

#### 1. Massages Classiques & Thérapeutiques
1. Sélection massage → **Rester étape 1**
2. **Choix durée obligatoire** (60min/90min)
3. Passage étape 2 (calendrier)
4. Reste du flow normal

#### 2. Express & Beauté
1. Sélection service → **Passage direct étape 2**
2. Durée présélectionnée automatiquement
3. Reste du flow normal

#### 3. Rituels Signature
1. Sélection rituel → **Passage direct étape 2**
2. Durée/prix fixes (pas de choix)
3. VIP room automatiquement réservée

### 📝 GÉNÉRATION ICS (Calendrier)

#### Structure Fichier
```ics
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Body Temple//Spa Booking//FR
CALSCALE:GREGORIAN
TZID:Europe/Zurich
BEGIN:VEVENT
UID:BT-123456@bodytemple.com
DTSTART;TZID=Europe/Zurich:20240915T090000
DTEND;TZID=Europe/Zurich:20240915T110000
SUMMARY:Massage Oriental - Body Temple
DESCRIPTION:Service + add-ons + thérapeute + total
LOCATION:Chemin Louis-Hébert 2, 1213 Petit-Lancy, 4ème étage
STATUS:CONFIRMED
ALARM:-PT15M (rappel 15min avant)
END:VEVENT
END:VCALENDAR
```

### 🗄️ STRUCTURE BASE DE DONNÉES

#### Tables Principales
- **treatments:** Services avec durées multiples
- **rituals:** Packages VIP fixes
- **addons:** Options supplémentaires
- **bookings:** Réservations clients
- **therapists:** Équipe avec disponibilités
- **cabins:** Salles (standard/VIP)
- **payments:** Transactions Stripe

#### Relations Critiques
- booking → treatment (via booking_treatments)
- booking → therapist (exclusivité temporelle)
- booking → cabin (salle VIP pour rituels)
- booking → payment (statut paiement)

### 🚨 POINTS CRITIQUES

#### 1. Persistance Session
- **localStorage:** Données booking entre étapes
- **Nettoyage:** Suppression après confirmation
- **Sécurité:** Pas de données sensibles côté client

#### 2. Validation Données
- **Email:** Regex strict
- **Téléphone:** Format international
- **Dates:** Futur uniquement (max 60 jours)
- **Montants:** Toujours > 0

#### 3. Gestion Erreurs
- **Network:** Retry automatique
- **Validation:** Messages clairs
- **Fallback:** Données par défaut
- **Logs:** Console détaillés pour debug

### 📱 RESPONSIVE & UX

#### 1. Mobile First
- Viewport: 390x844 (iPhone)
- Touch targets: min 44px
- Scroll: Pas de contenu caché

#### 2. Feedback Visuel
- Loading states
- Error states  
- Success animations
- Validation colors (vert/rouge)

### 💳 INTÉGRATION STRIPE

#### 1. Packages
- **treatment:** Calcul dynamique
- **ritual:** Prix fixes
- **membership:** Récurrent
- **gift_card:** Montant libre

#### 2. Metadata
```json
{
  "booking_id": "BT-123456",
  "treatment_id": "uuid",
  "duration": "90",
  "add_ons": "[\"sauna\",\"tea\"]",
  "therapist_id": "uuid",
  "appointment_date": "2024-09-15T09:00:00Z"
}
```

### 🛠️ MAINTENANCE & MONITORING

#### 1. Logs à Surveiller
- Payment failures
- Double bookings
- API timeouts
- Validation errors

#### 2. Métriques Clés
- Taux de conversion booking
- Abandon par étape
- Erreurs de paiement
- Utilisation add-ons

---

**Dernière mise à jour:** 13 septembre 2024
**Version:** 1.0.0
**Environnement:** Production Ready