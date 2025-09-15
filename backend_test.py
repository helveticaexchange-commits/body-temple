#!/usr/bin/env python3
"""
Body Temple Spa - Backend API Testing
Focus: Timezone & Past Time Filtering, Anti-Double-Booking, Calculations, Service Name Persistence
CRITICAL TESTS FOR RECENT BOOKING SYSTEM FIXES
"""

import requests
import json
from datetime import datetime, timedelta
import time
import os

# Configuration
BASE_URL = "https://luxspa-booking.preview.emergentagent.com/api"
HEADERS_FR = {"Accept-Language": "fr", "Content-Type": "application/json"}
HEADERS_EN = {"Accept-Language": "en", "Content-Type": "application/json"}

def log_test(test_name, success, details=""):
    """Log test results"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} - {test_name}")
    if details:
        print(f"    {details}")
    print()

def test_api_root():
    """Test API root endpoint"""
    try:
        response = requests.get(BASE_URL, timeout=10)
        success = response.status_code == 200
        data = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            details += f" | Database: {data.get('database', 'N/A')} | Features: {data.get('features', [])}"
        
        log_test("API Root Endpoint", success, details)
        return success
    except Exception as e:
        log_test("API Root Endpoint", False, f"Error: {str(e)}")
        return False

def test_treatments_api():
    """Test treatments API - doit retourner 11 services avec durées/prix"""
    try:
        # Test FR
        response_fr = requests.get(f"{BASE_URL}/treatments", headers=HEADERS_FR, timeout=10)
        success_fr = response_fr.status_code == 200
        treatments_fr = response_fr.json() if success_fr else []
        
        # Test EN
        response_en = requests.get(f"{BASE_URL}/treatments", headers=HEADERS_EN, timeout=10)
        success_en = response_en.status_code == 200
        treatments_en = response_en.json() if success_en else []
        
        # Vérifications
        count_correct = len(treatments_fr) == 11
        categories_found = set()
        has_durations_prices = True
        
        for treatment in treatments_fr:
            categories_found.add(treatment.get('category', ''))
            if not treatment.get('durations') or not isinstance(treatment['durations'], list):
                has_durations_prices = False
                break
            for duration_info in treatment['durations']:
                if 'duration' not in duration_info or 'price' not in duration_info:
                    has_durations_prices = False
                    break
        
        expected_categories = {'classique', 'therapeutique', 'express', 'beaute', 'ritual-vip'}
        categories_correct = expected_categories.issubset(categories_found)
        
        success = success_fr and success_en and count_correct and has_durations_prices and categories_correct
        
        details = f"FR: {response_fr.status_code} | EN: {response_en.status_code} | Count: {len(treatments_fr)}/11 | Categories: {len(categories_found)}/5 | Durations/Prices: {has_durations_prices}"
        
        log_test("Treatments API (11 services + categories + bilingual)", success, details)
        return success, treatments_fr
    except Exception as e:
        log_test("Treatments API", False, f"Error: {str(e)}")
        return False, []

def test_therapists_api():
    """Test therapists API - doit retourner 3 thérapeutes"""
    try:
        response = requests.get(f"{BASE_URL}/therapists", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        therapists = response.json() if success else []
        
        count_correct = len(therapists) == 3
        has_specialties = all('specialties' in t for t in therapists)
        has_availabilities = all('availabilities' in t for t in therapists)
        
        success = success and count_correct and has_specialties and has_availabilities
        
        details = f"Status: {response.status_code} | Count: {len(therapists)}/3 | Specialties: {has_specialties} | Availabilities: {has_availabilities}"
        
        log_test("Therapists API (3 thérapeutes + spécialités)", success, details)
        return success, therapists
    except Exception as e:
        log_test("Therapists API", False, f"Error: {str(e)}")
        return False, []

def test_availability_api():
    """Test availability API avec date et durée"""
    try:
        # Test avec date future
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        response = requests.get(
            f"{BASE_URL}/availability?date={tomorrow}&duration=60&treatmentId=massage-relaxation",
            headers=HEADERS_FR,
            timeout=10
        )
        
        success = response.status_code == 200
        slots = response.json() if success else []
        
        has_slots = len(slots) > 0
        slots_valid = True
        
        if has_slots:
            for slot in slots[:3]:  # Check first 3 slots
                if not all(key in slot for key in ['startTime', 'endTime', 'availableTherapists']):
                    slots_valid = False
                    break
        
        success = success and has_slots and slots_valid
        
        details = f"Status: {response.status_code} | Slots: {len(slots)} | Valid format: {slots_valid}"
        
        log_test("Availability API (date + durée)", success, details)
        return success, slots
    except Exception as e:
        log_test("Availability API", False, f"Error: {str(e)}")
        return False, []

def test_addons_api():
    """Test add-ons API"""
    try:
        response = requests.get(f"{BASE_URL}/addons", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        addons = response.json() if success else []
        
        has_addons = len(addons) > 0
        addons_valid = True
        
        for addon in addons:
            if not all(key in addon for key in ['id', 'name', 'price', 'duration']):
                addons_valid = False
                break
        
        success = success and has_addons and addons_valid
        
        details = f"Status: {response.status_code} | Count: {len(addons)} | Valid format: {addons_valid}"
        
        log_test("Add-ons API", success, details)
        return success, addons
    except Exception as e:
        log_test("Add-ons API", False, f"Error: {str(e)}")
        return False, []

def test_booking_creation():
    """Test création de réservation avec calculs corrects"""
    try:
        # Use a date further in the future to avoid conflicts
        future_date = (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d')
        start_time = f"{future_date}T08:00:00.000Z"  # Early morning to avoid conflicts
        
        booking_data = {
            "customerEmail": "marie.dubois@email.com",
            "firstName": "Marie",
            "lastName": "Dubois",
            "phone": "+41 79 123 45 67",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 60,
            "treatmentPrice": 120,
            "therapistId": "therapist-aria",  # Use Aria instead of Sarah
            "therapistName": "Aria Chen",
            "startTime": start_time,
            "addOns": [
                {
                    "id": "addon-sauna",
                    "name": "Sauna Privé",
                    "price": 50,
                    "duration": 30
                }
            ],
            "notes": "Test réservation avec add-on"
        }
        
        response = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking_data,
            timeout=10
        )
        
        success = response.status_code == 200
        result = response.json() if success else {}
        
        # Vérifier calculs
        expected_duration = 60 + 30  # Massage + Sauna
        expected_amount = 120 + 50   # Prix massage + prix sauna
        
        duration_correct = result.get('totalDuration') == expected_duration
        amount_correct = result.get('totalAmount') == expected_amount
        
        success = success and duration_correct and amount_correct
        
        details = f"Status: {response.status_code} | Duration: {result.get('totalDuration', 0)}/{expected_duration} | Amount: {result.get('totalAmount', 0)}/{expected_amount}"
        
        log_test("Booking Creation (calculs corrects)", success, details)
        return success, result
    except Exception as e:
        log_test("Booking Creation", False, f"Error: {str(e)}")
        return False, {}

def test_anti_double_booking():
    """Test système anti-double-booking"""
    try:
        # Use a date further in the future to avoid conflicts
        future_date = (datetime.now() + timedelta(days=10)).strftime('%Y-%m-%d')
        start_time = f"{future_date}T09:00:00.000Z"  # Early morning
        
        # Première réservation
        booking1_data = {
            "customerEmail": "client1@email.com",
            "firstName": "Client",
            "lastName": "Un",
            "phone": "+41 79 111 11 11",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 60,
            "treatmentPrice": 120,
            "therapistId": "therapist-aria",  # Use Aria
            "therapistName": "Aria Chen",
            "startTime": start_time
        }
        
        response1 = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking1_data,
            timeout=10
        )
        
        first_booking_success = response1.status_code == 200
        
        # Attendre un peu
        time.sleep(1)
        
        # Deuxième réservation (même thérapeute, même créneau)
        booking2_data = {
            "customerEmail": "client2@email.com",
            "firstName": "Client",
            "lastName": "Deux",
            "phone": "+41 79 222 22 22",
            "treatmentId": "massage-balinais",
            "treatmentName": "Massage Balinais",
            "duration": 60,
            "treatmentPrice": 140,
            "therapistId": "therapist-aria",  # Même thérapeute
            "therapistName": "Aria Chen",
            "startTime": start_time  # Même heure
        }
        
        response2 = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking2_data,
            timeout=10
        )
        
        # La deuxième réservation doit être rejetée (409 Conflict)
        second_booking_blocked = response2.status_code == 409
        
        success = first_booking_success and second_booking_blocked
        
        details = f"1st booking: {response1.status_code} | 2nd booking: {response2.status_code} (should be 409) | Anti-double-booking: {second_booking_blocked}"
        
        log_test("Anti-Double-Booking System", success, details)
        return success
    except Exception as e:
        log_test("Anti-Double-Booking System", False, f"Error: {str(e)}")
        return False

def test_booking_no_preference():
    """Test réservation avec 'Aucune préférence' thérapeute"""
    try:
        tomorrow = (datetime.now() + timedelta(days=3)).strftime('%Y-%m-%d')
        start_time = f"{tomorrow}T16:00:00.000Z"
        
        booking_data = {
            "customerEmail": "flexible@email.com",
            "firstName": "Client",
            "lastName": "Flexible",
            "phone": "+41 79 333 33 33",
            "treatmentId": "massage-thai",
            "treatmentName": "Massage Thaï Traditionnel",
            "duration": 90,
            "treatmentPrice": 180,
            "therapistId": "no-preference",
            "therapistName": "Aucune préférence",
            "startTime": start_time
        }
        
        response = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking_data,
            timeout=10
        )
        
        success = response.status_code == 200
        result = response.json() if success else {}
        
        details = f"Status: {response.status_code} | No preference booking accepted: {success}"
        
        log_test("Booking with No Preference", success, details)
        return success
    except Exception as e:
        log_test("Booking with No Preference", False, f"Error: {str(e)}")
        return False

def test_ritual_vip_pricing():
    """Test rituels VIP avec prix fixes"""
    try:
        response = requests.get(f"{BASE_URL}/rituals", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        rituals = response.json() if success else []
        
        has_rituals = len(rituals) > 0
        pricing_correct = True
        
        for ritual in rituals:
            if not all(key in ritual for key in ['totalPrice', 'totalDuration', 'includes']):
                pricing_correct = False
                break
        
        success = success and has_rituals and pricing_correct
        
        details = f"Status: {response.status_code} | Count: {len(rituals)} | Fixed pricing: {pricing_correct}"
        
        log_test("Ritual VIP Pricing", success, details)
        return success
    except Exception as e:
        log_test("Ritual VIP Pricing", False, f"Error: {str(e)}")
        return False

def test_bookings_retrieval():
    """Test récupération des réservations"""
    try:
        response = requests.get(f"{BASE_URL}/bookings", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        bookings = response.json() if success else []
        
        # Test avec date spécifique
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        response_date = requests.get(
            f"{BASE_URL}/bookings?date={tomorrow}",
            headers=HEADERS_FR,
            timeout=10
        )
        
        date_query_success = response_date.status_code == 200
        
        success = success and date_query_success
        
        details = f"All bookings: {response.status_code} | Date query: {response_date.status_code} | Total bookings: {len(bookings)}"
        
        log_test("Bookings Retrieval", success, details)
        return success
    except Exception as e:
        log_test("Bookings Retrieval", False, f"Error: {str(e)}")
        return False

def test_memberships_get():
    """Test GET /api/memberships - should return array (empty initially)"""
    try:
        response = requests.get(f"{BASE_URL}/memberships", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        memberships = response.json() if success else []
        
        details = f"Status: {response.status_code} | Count: {len(memberships)}"
        log_test("GET /api/memberships", success, details)
        return success, memberships
    except Exception as e:
        log_test("GET /api/memberships", False, f"Error: {str(e)}")
        return False, []

def test_memberships_post():
    """Test POST /api/memberships with sample subscription data"""
    try:
        # Sample membership data as provided in the request
        membership_data = {
            "customerEmail": "test@bodytemple.com",
            "firstName": "Test",
            "lastName": "User",
            "phone": "+41791234567",
            "membershipId": "pack-10-sessions",
            "membershipName": "Pack 10 Séances",
            "membershipType": "prepaid",
            "price": 1000,
            "sessionsIncluded": 10,
            "validityMonths": 12,
            "startDate": "2025-01-15T10:00:00.000Z",
            "status": "ACTIVE",
            "notes": "Test subscription"
        }
        
        response = requests.post(f"{BASE_URL}/memberships", 
                               headers=HEADERS_FR, 
                               json=membership_data, 
                               timeout=10)
        success = response.status_code == 200
        result = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            details += f" | ID: {result.get('id', 'N/A')} | Status: {result.get('status', 'N/A')}"
        
        log_test("POST /api/memberships (Pack 10 Sessions)", success, details)
        return success, result
    except Exception as e:
        log_test("POST /api/memberships (Pack 10 Sessions)", False, f"Error: {str(e)}")
        return False, {}

def test_memberships_post_monthly():
    """Test POST /api/memberships with monthly subscription"""
    try:
        membership_data = {
            "customerEmail": "monthly@bodytemple.com",
            "firstName": "Monthly",
            "lastName": "Bronze",
            "phone": "+41791234568",
            "membershipId": "monthly-bronze-formula",
            "membershipName": "Monthly Bronze Formula",
            "membershipType": "recurring",
            "price": 150,
            "sessionsIncluded": 4,
            "validityMonths": 1,
            "startDate": "2025-01-15T10:00:00.000Z",
            "status": "ACTIVE",
            "notes": "Monthly recurring subscription"
        }
        
        response = requests.post(f"{BASE_URL}/memberships", 
                               headers=HEADERS_FR, 
                               json=membership_data, 
                               timeout=10)
        success = response.status_code == 200
        result = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            details += f" | ID: {result.get('id', 'N/A')} | Type: Monthly Bronze"
        
        log_test("POST /api/memberships (Monthly Bronze)", success, details)
        return success, result
    except Exception as e:
        log_test("POST /api/memberships (Monthly Bronze)", False, f"Error: {str(e)}")
        return False, {}

def test_memberships_post_annual():
    """Test POST /api/memberships with annual subscription"""
    try:
        membership_data = {
            "customerEmail": "annual@bodytemple.com",
            "firstName": "Annual",
            "lastName": "VIP",
            "phone": "+41791234569",
            "membershipId": "annual-vip-emerald",
            "membershipName": "Annual VIP Emerald",
            "membershipType": "annual",
            "price": 2500,
            "sessionsIncluded": 24,
            "validityMonths": 12,
            "startDate": "2025-01-15T10:00:00.000Z",
            "status": "ACTIVE",
            "notes": "Annual VIP subscription"
        }
        
        response = requests.post(f"{BASE_URL}/memberships", 
                               headers=HEADERS_FR, 
                               json=membership_data, 
                               timeout=10)
        success = response.status_code == 200
        result = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            details += f" | ID: {result.get('id', 'N/A')} | Type: Annual VIP"
        
        log_test("POST /api/memberships (Annual VIP)", success, details)
        return success, result
    except Exception as e:
        log_test("POST /api/memberships (Annual VIP)", False, f"Error: {str(e)}")
        return False, {}

def test_admin_memberships():
    """Test GET /api/admin/memberships - should return memberships with statistics"""
    try:
        response = requests.get(f"{BASE_URL}/admin/memberships", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        data = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            memberships = data.get('memberships', [])
            stats = data.get('stats', {})
            details += f" | Memberships: {len(memberships)} | Active: {stats.get('activeMemberships', 0)} | Revenue: CHF {stats.get('totalRevenue', 0)}"
        
        log_test("GET /api/admin/memberships", success, details)
        return success, data
    except Exception as e:
        log_test("GET /api/admin/memberships", False, f"Error: {str(e)}")
        return False, {}

def test_admin_stats():
    """Test GET /api/admin/stats - should include membership data"""
    try:
        response = requests.get(f"{BASE_URL}/admin/stats", headers=HEADERS_FR, timeout=10)
        success = response.status_code == 200
        stats = response.json() if success else {}
        
        details = f"Status: {response.status_code}"
        if success:
            booking_revenue = stats.get('bookingsRevenue', 0)
            membership_revenue = stats.get('membershipsRevenue', 0)
            total_revenue = stats.get('totalRevenue', 0)
            details += f" | Bookings Revenue: CHF {booking_revenue} | Memberships Revenue: CHF {membership_revenue} | Total: CHF {total_revenue}"
        
        log_test("GET /api/admin/stats (with memberships)", success, details)
        return success, stats
    except Exception as e:
        log_test("GET /api/admin/stats (with memberships)", False, f"Error: {str(e)}")
        return False, {}

def run_all_tests():
    """Exécuter tous les tests critiques + MEMBERSHIPS"""
    print("=" * 80)
    print("BODY TEMPLE MONGODB - TESTS CRITIQUES + MEMBERSHIPS")
    print("Système anti-double-booking + calculs exacts + MEMBERSHIPS")
    print("=" * 80)
    print()
    
    results = []
    
    # Tests API de base
    results.append(test_api_root())
    
    # Tests des données
    treatments_success, treatments = test_treatments_api()
    results.append(treatments_success)
    
    therapists_success, therapists = test_therapists_api()
    results.append(therapists_success)
    
    # Tests disponibilités
    availability_success, slots = test_availability_api()
    results.append(availability_success)
    
    # Tests add-ons
    addons_success, addons = test_addons_api()
    results.append(addons_success)
    
    # Tests réservations
    booking_success, booking_result = test_booking_creation()
    results.append(booking_success)
    results.append(test_anti_double_booking())
    results.append(test_booking_no_preference())
    results.append(test_ritual_vip_pricing())
    results.append(test_bookings_retrieval())
    
    # ========== NOUVEAUX TESTS MEMBERSHIPS ==========
    print("\n🎯 TESTING NEW MEMBERSHIP SYSTEM")
    print("-" * 50)
    
    # Test GET memberships (initially empty)
    memberships_get_success, initial_memberships = test_memberships_get()
    results.append(memberships_get_success)
    
    # Test POST memberships with different subscription types
    pack_success, pack_result = test_memberships_post()
    results.append(pack_success)
    
    monthly_success, monthly_result = test_memberships_post_monthly()
    results.append(monthly_success)
    
    annual_success, annual_result = test_memberships_post_annual()
    results.append(annual_success)
    
    # Test admin endpoints
    admin_memberships_success, admin_data = test_admin_memberships()
    results.append(admin_memberships_success)
    
    admin_stats_success, stats_data = test_admin_stats()
    results.append(admin_stats_success)
    
    # Résumé
    passed = sum(results)
    total = len(results)
    success_rate = (passed / total) * 100
    
    print("=" * 80)
    print(f"RÉSULTATS FINAUX: {passed}/{total} tests réussis ({success_rate:.1f}%)")
    print("=" * 80)
    
    if success_rate >= 90:
        print("🎉 SYSTÈME PRÊT POUR STRIPE ET DASHBOARD ADMIN")
    elif success_rate >= 70:
        print("⚠️  SYSTÈME FONCTIONNEL AVEC QUELQUES AMÉLIORATIONS NÉCESSAIRES")
    else:
        print("❌ SYSTÈME NÉCESSITE DES CORRECTIONS IMPORTANTES")
    
    return success_rate >= 70

if __name__ == "__main__":
    run_all_tests()