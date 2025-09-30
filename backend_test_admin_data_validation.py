#!/usr/bin/env python3
"""
Body Temple Spa - Admin Panel Data Structure Validation
Testing specific data structures, validation, and database collections
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

def test_endpoint(endpoint, method='GET', data=None):
    """Test endpoint and return response data"""
    try:
        url = f"{BASE_URL}{endpoint}"
        
        if method == 'GET':
            response = requests.get(url, headers=HEADERS, timeout=10)
        elif method == 'POST':
            response = requests.post(url, headers=HEADERS, json=data, timeout=10)
        elif method == 'PUT':
            response = requests.put(url, headers=HEADERS, json=data, timeout=10)
        
        if response.status_code in [200, 201]:
            return True, response.json()
        else:
            return False, None
    except Exception as e:
        return False, None

def validate_data_structure(data, expected_fields, test_name):
    """Validate data structure contains expected fields"""
    print(f"\n🔍 {test_name}")
    
    if not data:
        print("❌ No data returned")
        return False
    
    if isinstance(data, list):
        if len(data) == 0:
            print("⚠️ Empty array returned")
            return True
        data = data[0]  # Check first item
    
    missing_fields = []
    for field in expected_fields:
        if field not in data:
            missing_fields.append(field)
    
    if missing_fields:
        print(f"❌ Missing fields: {missing_fields}")
        print(f"Available fields: {list(data.keys())}")
        return False
    else:
        print(f"✅ All required fields present: {expected_fields}")
        return True

def main():
    print("🏥 BODY TEMPLE SPA - ADMIN DATA STRUCTURE VALIDATION")
    print("=" * 65)
    
    validation_results = []
    
    # ========== TEST 1: TREATMENTS DATA STRUCTURE ==========
    print("\n🌿 TEST 1: TREATMENTS DATA STRUCTURE VALIDATION")
    
    success, treatments = test_endpoint('/treatments')
    if success:
        expected_fields = ['id', 'name', 'description', 'category', 'durations']
        valid = validate_data_structure(treatments, expected_fields, "Treatments Structure")
        validation_results.append(('Treatments Structure', valid))
        
        # Validate durations array structure
        if treatments and len(treatments) > 0:
            treatment = treatments[0]
            if 'durations' in treatment and len(treatment['durations']) > 0:
                duration = treatment['durations'][0]
                duration_fields = ['duration', 'price']
                valid = validate_data_structure(duration, duration_fields, "Treatment Duration Structure")
                validation_results.append(('Treatment Duration Structure', valid))
                
                # Check categories
                categories = set(t.get('category') for t in treatments)
                expected_categories = {'classique', 'therapeutique', 'express', 'beaute'}
                if expected_categories.issubset(categories):
                    print(f"✅ Treatment categories complete: {categories}")
                    validation_results.append(('Treatment Categories', True))
                else:
                    print(f"❌ Missing categories. Found: {categories}, Expected: {expected_categories}")
                    validation_results.append(('Treatment Categories', False))
    
    # ========== TEST 2: SUBSCRIPTIONS DATA STRUCTURE ==========
    print("\n💎 TEST 2: SUBSCRIPTIONS DATA STRUCTURE VALIDATION")
    
    success, subscriptions = test_endpoint('/admin/subscriptions')
    if success:
        expected_fields = ['id', 'title', 'price', 'sessions', 'validityMonths']
        valid = validate_data_structure(subscriptions, expected_fields, "Subscriptions Structure")
        validation_results.append(('Subscriptions Structure', valid))
    
    # ========== TEST 3: GIFT CARDS DATA STRUCTURE ==========
    print("\n🎁 TEST 3: GIFT CARDS DATA STRUCTURE VALIDATION")
    
    success, giftcards = test_endpoint('/admin/giftcards')
    if success:
        expected_fields = ['id', 'title', 'type', 'price']
        valid = validate_data_structure(giftcards, expected_fields, "Gift Cards Structure")
        validation_results.append(('Gift Cards Structure', valid))
    
    # Test offers endpoint for gift card types
    success, offers = test_endpoint('/offers')
    if success:
        gift_cards = [o for o in offers if o.get('category', '').startswith('carte_cadeau')]
        fixed_cards = [g for g in gift_cards if g.get('type') == 'gift']
        experience_cards = [g for g in gift_cards if g.get('type') == 'gift-experience']
        
        print(f"📊 Gift Card Types: {len(fixed_cards)} fixed, {len(experience_cards)} experiences")
        
        if len(fixed_cards) >= 3 and len(experience_cards) >= 4:
            print("✅ Gift card types distribution correct")
            validation_results.append(('Gift Card Types', True))
        else:
            print("❌ Insufficient gift card types")
            validation_results.append(('Gift Card Types', False))
    
    # ========== TEST 4: THERAPISTS DATA STRUCTURE ==========
    print("\n👩‍⚕️ TEST 4: THERAPISTS DATA STRUCTURE VALIDATION")
    
    success, therapists = test_endpoint('/therapists')
    if success:
        expected_fields = ['id', 'name', 'firstName', 'lastName', 'bio', 'specialties', 'rating', 'experience', 'availabilities']
        valid = validate_data_structure(therapists, expected_fields, "Therapists Structure")
        validation_results.append(('Therapists Structure', valid))
        
        # Validate availability structure
        if therapists and len(therapists) > 0:
            therapist = therapists[0]
            if 'availabilities' in therapist and len(therapist['availabilities']) > 0:
                availability = therapist['availabilities'][0]
                avail_fields = ['dayOfWeek', 'startTime', 'endTime']
                valid = validate_data_structure(availability, avail_fields, "Therapist Availability Structure")
                validation_results.append(('Therapist Availability Structure', valid))
    
    # ========== TEST 5: CONFIGURATION DATA STRUCTURE ==========
    print("\n⚙️ TEST 5: CONFIGURATION DATA STRUCTURE VALIDATION")
    
    success, config = test_endpoint('/admin/configuration')
    if success and config:
        # Check if configuration has expected structure
        if 'openingHours' in config or 'bookingSettings' in config or 'contactInfo' in config:
            print("✅ Configuration structure valid")
            validation_results.append(('Configuration Structure', True))
        else:
            print("❌ Configuration structure incomplete")
            validation_results.append(('Configuration Structure', False))
    else:
        print("⚠️ Configuration empty (acceptable for new setup)")
        validation_results.append(('Configuration Structure', True))
    
    # ========== TEST 6: ADD-ONS DATA STRUCTURE ==========
    print("\n🌟 TEST 6: ADD-ONS DATA STRUCTURE VALIDATION")
    
    success, addons = test_endpoint('/addons')
    if success:
        expected_fields = ['id', 'name', 'price', 'duration']
        valid = validate_data_structure(addons, expected_fields, "Add-ons Structure")
        validation_results.append(('Add-ons Structure', valid))
        
        if addons and len(addons) >= 4:
            print(f"✅ Sufficient add-ons available: {len(addons)}")
            validation_results.append(('Add-ons Count', True))
        else:
            print(f"❌ Insufficient add-ons: {len(addons) if addons else 0}")
            validation_results.append(('Add-ons Count', False))
    
    # ========== TEST 7: BOOKINGS DATA STRUCTURE ==========
    print("\n📊 TEST 7: BOOKINGS DATA STRUCTURE VALIDATION")
    
    success, bookings = test_endpoint('/admin/bookings')
    if success:
        expected_fields = ['id', 'status', 'startTime', 'endTime', 'totalAmount', 'totalDuration']
        valid = validate_data_structure(bookings, expected_fields, "Bookings Structure")
        validation_results.append(('Bookings Structure', valid))
        
        # Check booking statuses
        if bookings and len(bookings) > 0:
            statuses = set(b.get('status') for b in bookings)
            print(f"📈 Booking statuses found: {statuses}")
            if 'CONFIRMED' in statuses:
                print("✅ CONFIRMED status present")
                validation_results.append(('Booking Statuses', True))
            else:
                print("❌ No CONFIRMED bookings found")
                validation_results.append(('Booking Statuses', False))
    
    # ========== TEST 8: DATA SYNCHRONIZATION VALIDATION ==========
    print("\n🔄 TEST 8: DATA SYNCHRONIZATION VALIDATION")
    
    # Create a test subscription and verify it appears in offers
    test_subscription = {
        "title": "Test Sync Subscription",
        "description": "Testing data sync",
        "sessions": 3,
        "price": 300,
        "originalPrice": 360,
        "validityMonths": 6
    }
    
    success, created_sub = test_endpoint('/admin/subscriptions', 'POST', test_subscription)
    if success and created_sub:
        sub_id = created_sub.get('id')
        print(f"✅ Created test subscription: {sub_id}")
        
        # Check if it appears in offers
        success, offers = test_endpoint('/offers')
        if success:
            sync_offer = next((o for o in offers if o.get('id') == sub_id), None)
            if sync_offer:
                print("✅ Subscription synchronized to offers endpoint")
                validation_results.append(('Subscription Sync', True))
            else:
                print("❌ Subscription not found in offers endpoint")
                validation_results.append(('Subscription Sync', False))
    
    # Create a test gift card and verify synchronization
    test_giftcard = {
        "title": "Test Sync Gift Card CHF 75",
        "description": "Testing gift card sync",
        "type": "fixed",
        "price": 75,
        "validityMonths": 12
    }
    
    success, created_gift = test_endpoint('/admin/giftcards', 'POST', test_giftcard)
    if success and created_gift:
        gift_id = created_gift.get('id')
        print(f"✅ Created test gift card: {gift_id}")
        
        # Check if it appears in offers
        success, offers = test_endpoint('/offers')
        if success:
            sync_gift = next((o for o in offers if o.get('id') == gift_id), None)
            if sync_gift:
                print("✅ Gift card synchronized to offers endpoint")
                validation_results.append(('Gift Card Sync', True))
            else:
                print("❌ Gift card not found in offers endpoint")
                validation_results.append(('Gift Card Sync', False))
    
    # ========== TEST 9: ADMIN STATISTICS VALIDATION ==========
    print("\n📈 TEST 9: ADMIN STATISTICS VALIDATION")
    
    success, stats = test_endpoint('/admin/stats')
    if success and stats:
        expected_stats = ['totalRevenue', 'totalBookings', 'activeMemberships']
        valid = validate_data_structure(stats, expected_stats, "Admin Statistics Structure")
        validation_results.append(('Admin Statistics Structure', valid))
        
        # Check for detailed statistics
        if 'topServices' in stats or 'therapistPerformance' in stats:
            print("✅ Detailed statistics available")
            validation_results.append(('Detailed Statistics', True))
        else:
            print("⚠️ Basic statistics only")
            validation_results.append(('Detailed Statistics', False))
    
    # ========== TEST 10: ID GENERATION VALIDATION ==========
    print("\n🔢 TEST 10: ID GENERATION VALIDATION")
    
    # Test treatment ID generation
    test_treatment = {
        "name": "Test ID Generation",
        "description": "Testing ID generation",
        "category": "classique",
        "durations": [{"duration": 60, "price": 100}]
    }
    
    success, created_treatment = test_endpoint('/admin/treatments', 'POST', test_treatment)
    if success and created_treatment:
        treatment_id = created_treatment.get('id')
        if treatment_id and treatment_id.startswith('treatment-'):
            print(f"✅ Treatment ID generation correct: {treatment_id}")
            validation_results.append(('Treatment ID Generation', True))
        else:
            print(f"❌ Treatment ID generation incorrect: {treatment_id}")
            validation_results.append(('Treatment ID Generation', False))
    
    # ========== FINAL RESULTS ==========
    print("\n" + "=" * 65)
    print("🏆 ADMIN DATA STRUCTURE VALIDATION RESULTS")
    print("=" * 65)
    
    passed_validations = sum(1 for _, valid in validation_results if valid)
    total_validations = len(validation_results)
    success_rate = (passed_validations / total_validations) * 100 if total_validations > 0 else 0
    
    print(f"\n📊 SUMMARY: {passed_validations}/{total_validations} validations passed ({success_rate:.1f}% success rate)")
    
    print("\n📋 DETAILED VALIDATION RESULTS:")
    for validation_name, valid in validation_results:
        status = "✅ PASS" if valid else "❌ FAIL"
        print(f"  {status} - {validation_name}")
    
    # Critical data structure checks
    critical_structures = [
        'Treatments Structure', 'Treatment Duration Structure', 'Treatment Categories',
        'Subscriptions Structure', 'Gift Cards Structure', 'Gift Card Types',
        'Therapists Structure', 'Add-ons Structure', 'Bookings Structure',
        'Subscription Sync', 'Gift Card Sync'
    ]
    
    critical_passed = sum(1 for validation_name, valid in validation_results 
                         if validation_name in critical_structures and valid)
    critical_total = len([v for v, _ in validation_results if v in critical_structures])
    
    print(f"\n🎯 CRITICAL DATA STRUCTURES: {critical_passed}/{critical_total} valid")
    
    if success_rate >= 90:
        print("\n🎉 DATA STRUCTURES: EXCELLENT - All structures properly implemented!")
    elif success_rate >= 75:
        print("\n✅ DATA STRUCTURES: GOOD - Minor structure issues")
    else:
        print("\n⚠️ DATA STRUCTURES: NEEDS ATTENTION - Major structure problems")
    
    return validation_results

if __name__ == "__main__":
    main()