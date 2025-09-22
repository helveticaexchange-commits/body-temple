# 🚨 CAHIER DES CHARGES - CORRECTION URGENTE RÉGRESSIONS ADMIN DASHBOARD
## Date: 2025-09-22 01:08 UTC

### 📋 **PROBLÈMES CRITIQUES À CORRIGER IMMÉDIATEMENT**

#### **PRIORITÉ 1 - RÉSERVATIONS (CRITIQUE)**

**1.1 Réservations Manquantes/Invisibles**
- **Bug** : Nouvelle réservation BT864722PU (24 nov, 120 CHF) invisible
- **Reproductibilité** : Création manuelle → réservation n'apparaît pas
- **Impact** : Perte de données business
- **Action** : DEBUG + CORRECTION affichage réservations

**1.2 Tri Réservations Cassé**
- **Bug** : Plus trié par date/heure (récent en premier)
- **Avant** : Tri chronologique DESC (OK)
- **Maintenant** : Ordre aléatoire (CASSÉ)
- **Action** : RESTAURER tri original

**1.3 Prix Incorrect (0 francs au lieu de 120 CHF)**
- **Bug** : Prix réservation affiché "0 francs" 
- **Données** : 120 CHF payé non reflété
- **Impact** : Calculs revenus incorrects
- **Action** : CORRIGER calculs prix + affichage

#### **PRIORITÉ 2 - OVERVIEW DASHBOARD (CRITIQUE)**

**2.1 Totaux Pas à Jour**
- **Bug** : 66 réservations, CHF 2000 pas reflétés temps réel
- **Impact** : Dashboard metrics incorrects
- **Action** : CORRIGER refresh automatique données

**2.2 Recent Bookings Order**
- **Bug** : Tri Recent Bookings pas chronologique
- **Logique** : Aujourd'hui = premier, puis plus récent → plus ancien
- **Action** : CORRIGER tri DESC par date

#### **PRIORITÉ 3 - PAGES NOUVELLES (À CORRIGER OU SUPPRIMER)**

**3.1 Analytics Page Crash**
- **Bug** : Erreur JavaScript `quarterComparison.current.revenue` undefined
- **Options** :
  - CORRIGER : API + interface complète
  - SUPPRIMER : Enlever onglet Analytics
- **Décision** : Corriger ou supprimer (utilisateur préfère stabilité)

**3.2 Notifications Settings Crash**
- **Bug** : "Erreur lors de la sauvegarde - Erreur inconnue"
- **Bug 2** : "Échec de test de notification"
- **APIs** : POST `/admin/notifications/preferences` 404
- **Options** :
  - CORRIGER : Créer APIs manquantes
  - SUPPRIMER : Enlever section settings
- **Décision** : Corriger ou supprimer

#### **PRIORITÉ 4 - AUTRES FONCTIONNALITÉS**

**4.1 Calendrier**
- **Status** : À tester
- **Action** : Vérifier si fonctionnel

**4.2 Email Settings**
- **Status** : À tester
- **Action** : Vérifier si fonctionnel

**4.3 Réservations Récurrentes**
- **Status** : À tester  
- **Action** : Vérifier si fonctionnel

### 🎯 **STRATÉGIE DE CORRECTION**

#### **OPTION A - CORRECTION COMPLÈTE**
1. Corriger API manquantes
2. Restaurer tri réservations original
3. Fixer calculs prix/totaux
4. Debugger toutes régressions
5. Tester exhaustivement

#### **OPTION B - STABILITÉ PRIORITAIRE (RECOMMANDÉE)**
1. **SUPPRIMER** onglets qui crashent (Analytics si pas corrigeable)
2. **RESTAURER** fonctionnalités cassées (tri, prix, totaux)
3. **GARDER** seulement ce qui marche 100%
4. **TESTER** exhaustivement fonctionnalités conservées

### 🚨 **CONTRAINTES UTILISATEUR**

- **"Je veux quelque chose de stable"**
- **"S'il n'arrive pas à le faire, on l'enlève"**
- **"Ne pas toucher aux autres aspects"**
- **Priorité absolue à la stabilité**

### 📋 **PLAN D'ACTION RECOMMANDÉ**

#### **ÉTAPE 1 - DIAGNOSTIC COMPLET**
- Tester chaque onglet individuellement
- Identifier ce qui marche vs ce qui crash
- Lister régressions exactes

#### **ÉTAPE 2 - DÉCISION STRATÉGIQUE**
- Corriger ce qui peut l'être rapidement
- Supprimer ce qui est trop complexe/instable
- Préserver fonctionnalités core

#### **ÉTAPE 3 - CORRECTION & VALIDATION**
- Appliquer corrections une par une
- Tester après chaque modification
- Validation exhaustive finale

### 🎯 **OBJECTIF FINAL**
**Admin Dashboard 100% STABLE avec fonctionnalités qui marchent parfaitement**

### 📞 **DEMANDE UTILISATEUR**
**"Mets tout ça dans un carnet de charge. Il faut qu'il fasse tout ce qu'il faut pour résoudre tous ces problèmes."**

---

## RÉPONSE RECOMMANDÉE

**L'utilisateur a clairement exprimé ses priorités : STABILITÉ avant nouvelles fonctionnalités.**

**Je propose de :**
1. **CORRIGER** les régressions critiques (réservations, tri, prix)
2. **SUPPRIMER** temporairement les onglets qui crashent
3. **RESTAURER** un état stable fonctionnel
4. **TESTER** exhaustivement avant validation

**Question : Voulez-vous que je procède à cette approche de stabilisation ?**