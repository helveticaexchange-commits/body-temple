# 🚀 PRE-IMPROVEMENTS BACKUP - ADMIN DASHBOARD
## Date: 2025-09-28 09:33 UTC

### 📋 **CAHIER DES CHARGES À IMPLÉMENTER**

#### **1. RESERVATIONS — TRI & TABLE**
- ✅ **Tri par défaut** : Date & Heure (startAt) ASC
- ✅ **handleSort** : Clic en-tête (Date, Client, Thérapeute, Pièce, Statut, Prix)
- ✅ **Filtres avancés** : Today/This week/Custom range, Status chips, Search multi-critères
- ✅ **Pagination** : 25/50/100 + Export CSV
- ✅ **Persistance** : Conservation tri + filtres au retour
- 🎯 **Performance** : <300ms sur 1'000 réservations

#### **2. AUTO-STATUTS (EUROPE/ZURICH)**
- ✅ **Logic** : Confirmed → Completed si endAt < now() (TZ Europe/Zurich)
- ✅ **Grâce** : 15 min période variable
- ✅ **Scheduling** : Job 5 min + recalcul ouverture Reservations
- ✅ **Historique** : Log "Auto-update Completed (cron)"

#### **3. CALENDRIER**
- ✅ **Duplication** : Corriger (un seul composant)
- ✅ **Vues** : Day/Week/Month
- ✅ **Grouping** : by Room / Therapist (toggle)
- ✅ **Drag & Drop** : Validation collision/horaires/pauses
- ✅ **Légende** : Synchronisée avec table

#### **4. STYLES & BOUTONS "GÉLATINE"**
- ✅ **Toggle réutilisable** : Services/Therapists/Add-ons
- ✅ **Palette Body Temple** : Tokens design
- ✅ **Accessibilité** : AA compliance (hover/focus/disabled)

#### **5. OVERVIEW**
- ✅ **"View All"** : Ouvre Reservations avec paramètres (tri date, 7 jours)
- ✅ **Graphiques** : Réservations & Revenus (7/30j), Occupation salle, Utilisation thérapeute

#### **6. FEATURE FLAG**
- ✅ **Déploiement** : Derrière feature flag pour sécurité

### 🎯 **CRITÈRES D'ACCEPTATION**
- **Performance** : Table <300ms sur 1'000 réservations
- **UX** : Clic "Date & Heure" alterne ASC/DESC
- **Persistance** : État tri/filtre conservé
- **Timezone** : Europe/Zurich auto-statuts
- **Design** : Boutons gélatine + palette Body Temple

### 📦 **ÉTAT ACTUEL SAUVEGARDÉ**
- **Overview** : Totaux corrigés (CHF 2,750)
- **Réservations** : 66 bookings avec dynamic status
- **Email Settings** : APIs fonctionnelles
- **Notifications** : Test/Save opérationnels
- **Calendrier** : Vue interactive
- **Analytics** : Code complet (à réactiver)