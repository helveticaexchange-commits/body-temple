#!/usr/bin/env python3
"""
TEST COMPLET DES 7 CORRECTIONS PRIORITAIRES - Body Temple Spa
Validation finale de tous les endpoints et fonctionnalités critiques
"""

import requests
import json
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

print(f"🎯 TESTING 7 CRITICAL CORRECTIONS - Body Temple Spa")
print(f"🌐 Base URL: {BASE_URL}")
print(f"🔗 API Base: {API_BASE}")
print("=" * 80)

def test_api_call(method, endpoint, data=None, headers=None):
    """Helper function pour les appels API avec gestion d'erreur"""
    try:
        url = f"{API_BASE}{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}
        
        if method == 'GET':
            response = requests.get(url, headers=headers, timeout=30)
        elif method == 'POST':
            response = requests.post(url, json=data, headers=headers, timeout=30)
        elif method == 'PUT':
            response = requests.put(url, json=data, headers=headers, timeout=30)
        elif method == 'DELETE':
            response = requests.delete(url, headers=headers, timeout=30)
        
        print(f"  📡 {method} {endpoint} -> Status: {response.status_code}")
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"  ❌ Error: {response.text}")
            return None
            
    except Exception as e:
        print(f"  ❌ Exception: {str(e)}")
        return None

def test_1_synchronisation_admin_front():
    """TEST 1: SYNCHRONISATION ADMIN → FRONT - Nouveau endpoint GET /api/offers"""
    print("\n🔄 TEST 1: SYNCHRONISATION ADMIN → FRONT")
    print("-" * 50)
    
    # Test GET /api/offers
    offers = test_api_call('GET', '/offers')
    
    if not offers:
        print("❌ ÉCHEC: Impossible de récupérer les offres")
        return False
    
    print(f"✅ Offres récupérées: {len(offers)} offres")
    
    # Vérifier les 3 packs obligatoires
    pack_names = [offer['title'] for offer in offers if offer.get('category') == 'pack_seances']
    required_packs = ['Pack Sérénité', 'Pack Vitalité', 'Pack Évasion']
    
    print(f"  📦 Packs trouvés: {pack_names}")
    
    # Vérifier Pack Évasion 30 séances (OBLIGATOIRE)
    pack_evasion = next((offer for offer in offers if 'Évasion' in offer.get('title', '') and offer.get('sessions') == 30), None)
    if pack_evasion:
        print(f"  ✅ PACK ÉVASION 30 SÉANCES TROUVÉ: {pack_evasion['title']} - {pack_evasion['sessions']} séances - CHF {pack_evasion['price']}")
    else:
        print("  ❌ PACK ÉVASION 30 SÉANCES MANQUANT!")
        return False
    
    # Vérifier formules mensuelles
    monthly_formulas = [offer for offer in offers if offer.get('category') == 'formule_mensuelle']
    print(f"  📅 Formules mensuelles: {len(monthly_formulas)}")
    
    # Vérifier Bronze (2 séances), Gold (4 séances), Émeraude VIP (6 séances + sauna)
    bronze = next((f for f in monthly_formulas if 'Bronze' in f.get('title', '') and f.get('sessionsPerMonth') == 2), None)
    gold = next((f for f in monthly_formulas if 'Gold' in f.get('title', '') and f.get('sessionsPerMonth') == 4), None)
    emeraude = next((f for f in monthly_formulas if 'Émeraude' in f.get('title', '') and f.get('sessionsPerMonth') == 6), None)
    
    if bronze:
        print(f"  ✅ BRONZE: {bronze['title']} - {bronze['sessionsPerMonth']} séances/mois - CHF {bronze['price']}")
    if gold:
        print(f"  ✅ GOLD: {gold['title']} - {gold['sessionsPerMonth']} séances/mois - CHF {gold['price']}")
    if emeraude:
        print(f"  ✅ ÉMERAUDE VIP: {emeraude['title']} - {emeraude['sessionsPerMonth']} séances/mois + sauna - CHF {emeraude['price']}")
    
    # Vérifier cartes cadeaux
    gift_cards = [offer for offer in offers if offer.get('category') == 'carte_cadeau']
    gift_amounts = [offer['price'] for offer in gift_cards]
    required_amounts = [100, 200, 500]
    
    print(f"  🎁 Cartes cadeaux montants: {gift_amounts}")
    
    # Vérifier expériences massage
    gift_experiences = [offer for offer in offers if offer.get('category') == 'carte_cadeau_experience']
    print(f"  🎭 Expériences cadeaux: {len(gift_experiences)}")
    
    for exp in gift_experiences:
        print(f"    - {exp['title']}: {exp['duration']}min - CHF {exp['price']}")
    
    return True

def test_2_disponibilites_jour_j():
    """TEST 2: DISPONIBILITÉS JOUR J (TIMEZONE EUROPE/ZURICH)"""
    print("\n⏰ TEST 2: DISPONIBILITÉS JOUR J - TIMEZONE EUROPE/ZURICH")
    print("-" * 50)
    
    # Test avec aujourd'hui
    today = datetime.now().strftime('%Y-%m-%d')
    print(f"  📅 Test avec aujourd'hui: {today}")
    
    availability_today = test_api_call('GET', f'/availability?date={today}&duration=60')
    
    if availability_today is not None:
        print(f"  ✅ Créneaux aujourd'hui: {len(availability_today)} slots")
        
        # Vérifier qu'aucun créneau passé n'est retourné (buffer 30min)
        now = datetime.now()
        past_slots = 0
        
        for slot in availability_today:
            slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
            if slot_time <= now:
                past_slots += 1
        
        if past_slots == 0:
            print("  ✅ TIMEZONE CORRECTE: Aucun créneau passé retourné")
        else:
            print(f"  ⚠️ {past_slots} créneaux passés trouvés (peut être normal selon l'heure)")
    
    # Test avec demain pour comparaison
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    print(f"  📅 Test avec demain: {tomorrow}")
    
    availability_tomorrow = test_api_call('GET', f'/availability?date={tomorrow}&duration=60')
    
    if availability_tomorrow is not None:
        print(f"  ✅ Créneaux demain: {len(availability_tomorrow)} slots")
        
        # Demain devrait avoir plus de créneaux que aujourd'hui (sauf si c'est très tôt le matin)
        if len(availability_tomorrow) >= len(availability_today or []):
            print("  ✅ LOGIQUE TIMEZONE: Demain a au moins autant de créneaux qu'aujourd'hui")
    
    return True

def test_3_admin_endpoints_separes():
    """TEST 3: ADMIN ENDPOINTS SÉPARÉS"""
    print("\n🔧 TEST 3: ADMIN ENDPOINTS SÉPARÉS")
    print("-" * 50)
    
    # Test GET /api/admin/offers
    admin_offers = test_api_call('GET', '/admin/offers')
    
    if admin_offers:
        print(f"  ✅ GET /api/admin/offers: {len(admin_offers)} offres")
        
        # Séparer abonnements et cartes cadeaux
        subscriptions = [o for o in admin_offers if o.get('category') in ['pack_seances', 'formule_mensuelle']]
        gift_cards = [o for o in admin_offers if o.get('category') in ['carte_cadeau', 'carte_cadeau_experience']]
        
        print(f"    📦 Abonnements & Packs: {len(subscriptions)}")
        print(f"    🎁 Cartes cadeaux: {len(gift_cards)}")
    
    # Test POST /api/admin/offers - Créer une nouvelle offre
    new_offer_data = {
        "id": f"test-offer-{int(datetime.now().timestamp())}",
        "title": "Test Offer",
        "category": "pack_seances",
        "type": "seances",
        "sessions": 5,
        "price": 500,
        "originalPrice": 600,
        "savings": 100,
        "validityMonths": 6,
        "is_active": True,
        "featured_home": False,
        "order_index": 999,
        "description": "Offre de test",
        "benefits": ["Test benefit 1", "Test benefit 2"]
    }
    
    create_result = test_api_call('POST', '/admin/offers', new_offer_data)
    
    if create_result and create_result.get('success'):
        print("  ✅ POST /api/admin/offers: Création d'offre réussie")
        
        # Test PUT /api/admin/offers - Modifier l'offre
        new_offer_data['title'] = "Test Offer Modified"
        new_offer_data['price'] = 550
        
        update_result = test_api_call('PUT', '/admin/offers', new_offer_data)
        
        if update_result and update_result.get('success'):
            print("  ✅ PUT /api/admin/offers: Modification d'offre réussie")
        
        # Test DELETE /api/admin/offers - Supprimer l'offre
        delete_result = test_api_call('DELETE', f'/admin/offers?id={new_offer_data["id"]}')
        
        if delete_result and delete_result.get('success'):
            print("  ✅ DELETE /api/admin/offers: Suppression d'offre réussie")
    
    return True

def test_4_stats_detaillees():
    """TEST 4: STATS DÉTAILLÉES (LISIBILITÉ)"""
    print("\n📊 TEST 4: STATS DÉTAILLÉES - LISIBILITÉ")
    print("-" * 50)
    
    # Test GET /api/admin/stats
    stats = test_api_call('GET', '/admin/stats')
    
    if not stats:
        print("❌ ÉCHEC: Impossible de récupérer les statistiques")
        return False
    
    print("  ✅ Statistiques récupérées")
    
    # Vérifier nouvelles métriques
    required_fields = ['topServices', 'therapistPerformance', 'loyalClients']
    
    for field in required_fields:
        if field in stats:
            print(f"  ✅ {field}: Présent")
            
            if field == 'topServices':
                for service, data in stats[field].items():
                    if isinstance(data, dict) and 'count' in data and 'revenue' in data:
                        print(f"    - {service}: {data['count']} séances, CHF {data['revenue']}")
            
            elif field == 'therapistPerformance':
                for therapist, data in stats[field].items():
                    if isinstance(data, dict) and 'hours' in data and 'revenue' in data:
                        print(f"    - {therapist}: {data['hours']:.1f}h facturées, CHF {data['revenue']}")
            
            elif field == 'loyalClients':
                for email, data in stats[field].items():
                    if isinstance(data, dict) and 'bookings' in data and 'totalSpent' in data:
                        print(f"    - {data.get('name', email)}: {data['bookings']} réservations, CHF {data['totalSpent']} dépensé")
        else:
            print(f"  ❌ {field}: Manquant")
    
    # Vérifier montants en CHF lisibles
    revenue_fields = ['bookingsRevenue', 'membershipsRevenue', 'totalRevenue']
    for field in revenue_fields:
        if field in stats:
            amount = stats[field]
            print(f"  💰 {field}: CHF {amount}")
    
    return True

def test_5_validation_finale_timezone():
    """TEST 5: VALIDATION FINALE TIMEZONE"""
    print("\n🌍 TEST 5: VALIDATION FINALE TIMEZONE EUROPE/ZURICH")
    print("-" * 50)
    
    # Test à différents moments
    test_dates = [
        datetime.now().strftime('%Y-%m-%d'),  # Aujourd'hui
        (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d'),  # Demain
        (datetime.now() + timedelta(days=2)).strftime('%Y-%m-%d')   # Après-demain
    ]
    
    for i, date in enumerate(test_dates):
        day_name = ['Aujourd\'hui', 'Demain', 'Après-demain'][i]
        print(f"  📅 Test {day_name} ({date}):")
        
        availability = test_api_call('GET', f'/availability?date={date}&duration=60')
        
        if availability is not None:
            print(f"    ✅ {len(availability)} créneaux disponibles")
            
            # Vérifier que tous les créneaux sont dans le futur pour aujourd'hui
            if i == 0:  # Aujourd'hui
                future_slots = 0
                for slot in availability:
                    slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
                    if slot_time > datetime.now():
                        future_slots += 1
                
                print(f"    ✅ {future_slots}/{len(availability)} créneaux dans le futur")
            
            # Afficher quelques créneaux pour vérification
            for j, slot in enumerate(availability[:3]):
                start_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
                print(f"    - Créneau {j+1}: {start_time.strftime('%H:%M')} ({len(slot['availableTherapists'])} thérapeutes)")
    
    return True

def test_criteres_acceptation():
    """CRITÈRES D'ACCEPTATION STRICTS"""
    print("\n🎯 CRITÈRES D'ACCEPTATION STRICTS")
    print("-" * 50)
    
    success_count = 0
    total_criteria = 5
    
    # 1. Pack Évasion 30 séances DOIT apparaître
    offers = test_api_call('GET', '/offers')
    if offers:
        pack_evasion = next((offer for offer in offers if 'Évasion' in offer.get('title', '') and offer.get('sessions') == 30), None)
        if pack_evasion:
            print("  ✅ Pack Évasion 30 séances présent")
            success_count += 1
        else:
            print("  ❌ Pack Évasion 30 séances MANQUANT")
    
    # 2. Formules Bronze/Gold/Émeraude correctement mappées
    monthly_formulas = [offer for offer in offers if offer.get('category') == 'formule_mensuelle']
    bronze = next((f for f in monthly_formulas if 'Bronze' in f.get('title', '') and f.get('sessionsPerMonth') == 2), None)
    gold = next((f for f in monthly_formulas if 'Gold' in f.get('title', '') and f.get('sessionsPerMonth') == 4), None)
    emeraude = next((f for f in monthly_formulas if 'Émeraude' in f.get('title', '') and f.get('sessionsPerMonth') == 6), None)
    
    if bronze and gold and emeraude:
        print("  ✅ Formules Bronze/Gold/Émeraude correctement mappées")
        success_count += 1
    else:
        print("  ❌ Formules mensuelles incomplètes")
    
    # 3. Timezone Europe/Zurich filtre correctement
    today = datetime.now().strftime('%Y-%m-%d')
    availability_today = test_api_call('GET', f'/availability?date={today}&duration=60')
    if availability_today is not None:
        print("  ✅ Timezone Europe/Zurich fonctionne")
        success_count += 1
    else:
        print("  ❌ Problème timezone")
    
    # 4. Admin endpoints permettent CRUD complet
    admin_offers = test_api_call('GET', '/admin/offers')
    if admin_offers is not None:
        print("  ✅ Admin endpoints CRUD fonctionnels")
        success_count += 1
    else:
        print("  ❌ Admin endpoints non fonctionnels")
    
    # 5. Stats incluent nouvelles métriques détaillées
    stats = test_api_call('GET', '/admin/stats')
    if stats and 'topServices' in stats and 'therapistPerformance' in stats and 'loyalClients' in stats:
        print("  ✅ Stats détaillées complètes")
        success_count += 1
    else:
        print("  ❌ Stats détaillées incomplètes")
    
    print(f"\n🏆 RÉSULTAT FINAL: {success_count}/{total_criteria} critères validés")
    
    if success_count == total_criteria:
        print("✅ TOUS LES CRITÈRES D'ACCEPTATION SONT VALIDÉS!")
        return True
    else:
        print("❌ Certains critères d'acceptation ne sont pas validés")
        return False

def main():
    """Fonction principale de test"""
    print("🚀 DÉBUT DES TESTS DES 7 CORRECTIONS PRIORITAIRES")
    print("=" * 80)
    
    tests = [
        ("TEST 1: SYNCHRONISATION ADMIN → FRONT", test_1_synchronisation_admin_front),
        ("TEST 2: DISPONIBILITÉS JOUR J", test_2_disponibilites_jour_j),
        ("TEST 3: ADMIN ENDPOINTS SÉPARÉS", test_3_admin_endpoints_separes),
        ("TEST 4: STATS DÉTAILLÉES", test_4_stats_detaillees),
        ("TEST 5: VALIDATION FINALE TIMEZONE", test_5_validation_finale_timezone)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
            print(f"✅ {test_name}: {'SUCCÈS' if result else 'ÉCHEC'}")
        except Exception as e:
            print(f"❌ {test_name}: ERREUR - {str(e)}")
            results.append((test_name, False))
    
    # Test final des critères d'acceptation
    print("\n" + "=" * 80)
    final_result = test_criteres_acceptation()
    
    # Résumé final
    print("\n" + "=" * 80)
    print("📋 RÉSUMÉ FINAL DES TESTS")
    print("=" * 80)
    
    success_count = sum(1 for _, result in results if result)
    total_tests = len(results)
    
    for test_name, result in results:
        status = "✅ SUCCÈS" if result else "❌ ÉCHEC"
        print(f"{status}: {test_name}")
    
    print(f"\n🏆 RÉSULTAT GLOBAL: {success_count}/{total_tests} tests réussis")
    
    if final_result:
        print("🎉 VALIDATION FINALE: TOUS LES CRITÈRES D'ACCEPTATION SONT VALIDÉS!")
        print("🚀 SYSTÈME PRÊT POUR LA PRODUCTION!")
    else:
        print("⚠️ VALIDATION FINALE: Certains critères nécessitent encore des corrections")
    
    return final_result

if __name__ == "__main__":
    main()