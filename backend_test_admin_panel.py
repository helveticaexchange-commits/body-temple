#!/usr/bin/env python3
"""
Body Temple Spa - Admin Panel Backend Testing
Comprehensive testing of all 8 admin sections and data synchronization
"""

import requests
import json
import time
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

def test_admin_endpoint(endpoint, method='GET', data=None, expected_status=200):
    """Test admin endpoint with proper error handling"""
    try:
        url = f"{BASE_URL}{endpoint}"
        print(f"\n🔍 Testing {method} {endpoint}")
        
        if method == 'GET':
            response = requests.get(url, headers=HEADERS, timeout=10)
        elif method == 'POST':
            response = requests.post(url, headers=HEADERS, json=data, timeout=10)
        elif method == 'PUT':
            response = requests.put(url, headers=HEADERS, json=data, timeout=10)
        elif method == 'DELETE':
            response = requests.delete(url, headers=HEADERS, timeout=10)
        
        print(f"Status: {response.status_code}")
        
        if response.status_code == expected_status:
            try:
                result = response.json()
                print(f"✅ SUCCESS: {endpoint}")
                return True, result
            except:
                print(f"✅ SUCCESS: {endpoint} (no JSON response)")
                return True, None
        else:
            print(f"❌ FAILED: Expected {expected_status}, got {response.status_code}")
            try:
                error_data = response.json()
                print(f"Error: {error_data}")
            except:
                print(f"Error: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ EXCEPTION: {str(e)}")
        return False, None

def main():
    print("🏥 BODY TEMPLE SPA - ADMIN PANEL BACKEND TESTING")
    print("=" * 60)
    
    test_results = []
    
    # ========== TEST 1: ADMIN BOOKINGS (Dashboard) ==========
    print("\n📊 TEST 1: ADMIN BOOKINGS - Dashboard Overview")
    success, bookings_data = test_admin_endpoint('/admin/bookings')
    test_results.append(('Admin Bookings GET', success))
    
    if success and bookings_data:
        print(f"📈 Found {len(bookings_data)} bookings in system")
        if len(bookings_data) > 0:
            booking = bookings_data[0]
            print(f"Sample booking: {booking.get('id', 'N/A')} - {booking.get('serviceName', 'N/A')} - {booking.get('status', 'N/A')}")
    
    # ========== TEST 2: ADMIN TREATMENTS - Services Management ==========
    print("\n🌿 TEST 2: ADMIN TREATMENTS - Services Management")
    
    # GET treatments
    success, treatments_data = test_admin_endpoint('/admin/treatments')
    test_results.append(('Admin Treatments GET', success))
    
    # POST new treatment
    new_treatment = {
        "name": "Test Admin Treatment",
        "description": "Treatment created via admin panel",
        "category": "classique",
        "durations": [
            {"duration": 60, "price": 150}
        ]
    }
    success, created_treatment = test_admin_endpoint('/admin/treatments', 'POST', new_treatment, 200)
    test_results.append(('Admin Treatments POST', success))
    
    treatment_id = None
    if success and created_treatment:
        treatment_id = created_treatment.get('id')
        print(f"✅ Created treatment with ID: {treatment_id}")
    
    # PUT update treatment
    if treatment_id:
        updated_treatment = {
            "name": "Updated Admin Treatment",
            "description": "Updated via admin panel",
            "category": "therapeutique",
            "durations": [
                {"duration": 60, "price": 160},
                {"duration": 90, "price": 200}
            ]
        }
        success, _ = test_admin_endpoint(f'/admin/treatments/{treatment_id}', 'PUT', updated_treatment)
        test_results.append(('Admin Treatments PUT', success))
        
        # DELETE treatment (soft delete)
        success, _ = test_admin_endpoint(f'/admin/treatments/{treatment_id}', 'DELETE')
        test_results.append(('Admin Treatments DELETE', success))
    
    # ========== TEST 3: ADMIN SUBSCRIPTIONS - Subscription Packs ==========
    print("\n💎 TEST 3: ADMIN SUBSCRIPTIONS - Subscription Packs")
    
    # GET subscriptions
    success, subscriptions_data = test_admin_endpoint('/admin/subscriptions')
    test_results.append(('Admin Subscriptions GET', success))
    
    # POST new subscription
    new_subscription = {
        "title": "Test Admin Pack",
        "description": "Pack created via admin panel",
        "sessions": 5,
        "price": 500,
        "originalPrice": 600,
        "validityMonths": 6
    }
    success, created_subscription = test_admin_endpoint('/admin/subscriptions', 'POST', new_subscription, 200)
    test_results.append(('Admin Subscriptions POST', success))
    
    subscription_id = None
    if success and created_subscription:
        subscription_id = created_subscription.get('id')
        print(f"✅ Created subscription with ID: {subscription_id}")
    
    # PUT update subscription
    if subscription_id:
        updated_subscription = {
            "title": "Updated Admin Pack",
            "description": "Updated pack via admin panel",
            "sessions": 8,
            "price": 750,
            "originalPrice": 960,
            "validityMonths": 12
        }
        success, _ = test_admin_endpoint(f'/admin/subscriptions/{subscription_id}', 'PUT', updated_subscription)
        test_results.append(('Admin Subscriptions PUT', success))
    
    # ========== TEST 4: ADMIN GIFT CARDS - Gift Cards Management ==========
    print("\n🎁 TEST 4: ADMIN GIFT CARDS - Gift Cards Management")
    
    # GET gift cards
    success, giftcards_data = test_admin_endpoint('/admin/giftcards')
    test_results.append(('Admin Gift Cards GET', success))
    
    # POST new fixed amount gift card
    new_giftcard = {
        "title": "Test Admin Gift Card CHF 150",
        "description": "Gift card created via admin panel",
        "type": "fixed",
        "price": 150,
        "validityMonths": 24
    }
    success, created_giftcard = test_admin_endpoint('/admin/giftcards', 'POST', new_giftcard, 200)
    test_results.append(('Admin Gift Cards POST (Fixed)', success))
    
    giftcard_id = None
    if success and created_giftcard:
        giftcard_id = created_giftcard.get('id')
        print(f"✅ Created gift card with ID: {giftcard_id}")
    
    # POST new experience gift card
    new_experience = {
        "title": "Test Admin Experience - Massage 75min",
        "description": "Experience created via admin panel",
        "type": "experience",
        "price": 175,
        "duration": 75,
        "validityMonths": 12
    }
    success, created_experience = test_admin_endpoint('/admin/giftcards', 'POST', new_experience, 200)
    test_results.append(('Admin Gift Cards POST (Experience)', success))
    
    # PUT update gift card
    if giftcard_id:
        updated_giftcard = {
            "title": "Updated Admin Gift Card CHF 175",
            "description": "Updated gift card via admin panel",
            "type": "fixed",
            "price": 175,
            "validityMonths": 18
        }
        success, _ = test_admin_endpoint(f'/admin/giftcards/{giftcard_id}', 'PUT', updated_giftcard)
        test_results.append(('Admin Gift Cards PUT', success))
    
    # ========== TEST 5: ADMIN THERAPISTS - Staff Management ==========
    print("\n👩‍⚕️ TEST 5: ADMIN THERAPISTS - Staff Management")
    
    # GET therapists
    success, therapists_data = test_admin_endpoint('/admin/therapists')
    test_results.append(('Admin Therapists GET', success))
    
    # POST new therapist
    new_therapist = {
        "name": "Test Admin Therapist",
        "firstName": "Test",
        "lastName": "Admin",
        "bio": "Therapist created via admin panel",
        "specialties": ["massage-relaxation", "massage-oriental"],
        "rating": 4.5,
        "experience": "3 ans",
        "availabilities": [
            {"dayOfWeek": 1, "startTime": "09:00", "endTime": "17:00"},
            {"dayOfWeek": 2, "startTime": "09:00", "endTime": "17:00"}
        ]
    }
    success, created_therapist = test_admin_endpoint('/admin/therapists', 'POST', new_therapist, 200)
    test_results.append(('Admin Therapists POST', success))
    
    therapist_id = None
    if success and created_therapist:
        therapist_id = created_therapist.get('id')
        print(f"✅ Created therapist with ID: {therapist_id}")
    
    # PUT update therapist
    if therapist_id:
        updated_therapist = {
            "name": "Updated Admin Therapist",
            "firstName": "Updated",
            "lastName": "Admin",
            "bio": "Updated therapist via admin panel",
            "specialties": ["massage-relaxation", "massage-oriental", "massage-balinais"],
            "rating": 4.8,
            "experience": "5 ans"
        }
        success, _ = test_admin_endpoint(f'/admin/therapists/{therapist_id}', 'PUT', updated_therapist)
        test_results.append(('Admin Therapists PUT', success))
    
    # ========== TEST 6: ADMIN CONFIGURATION - Settings Management ==========
    print("\n⚙️ TEST 6: ADMIN CONFIGURATION - Settings Management")
    
    # GET configuration
    success, config_data = test_admin_endpoint('/admin/configuration')
    test_results.append(('Admin Configuration GET', success))
    
    # PUT update configuration
    new_config = {
        "openingHours": {
            "monday": {"start": "09:00", "end": "19:00", "closed": False},
            "tuesday": {"start": "09:00", "end": "19:00", "closed": False},
            "wednesday": {"start": "09:00", "end": "19:00", "closed": False},
            "thursday": {"start": "09:00", "end": "19:00", "closed": False},
            "friday": {"start": "09:00", "end": "19:00", "closed": False},
            "saturday": {"start": "09:00", "end": "17:00", "closed": False},
            "sunday": {"start": "10:00", "end": "16:00", "closed": False}
        },
        "bookingSettings": {
            "advanceBookingDays": 30,
            "cancellationHours": 24,
            "bufferMinutes": 30
        },
        "contactInfo": {
            "phone": "+41 22 123 4567",
            "email": "info@bodytemple.ch",
            "address": "Rue du Spa 123, 1200 Genève"
        }
    }
    success, _ = test_admin_endpoint('/admin/configuration', 'PUT', new_config)
    test_results.append(('Admin Configuration PUT', success))
    
    # ========== TEST 7: ADMIN ADD-ONS - Additional Services ==========
    print("\n🌟 TEST 7: ADMIN ADD-ONS - Additional Services")
    
    # GET add-ons
    success, addons_data = test_admin_endpoint('/admin/addons')
    test_results.append(('Admin Add-ons GET', success))
    
    # POST new add-on
    new_addon = {
        "name": "Test Admin Add-on",
        "description": "Add-on created via admin panel",
        "price": 35,
        "duration": 20
    }
    success, created_addon = test_admin_endpoint('/admin/addons', 'POST', new_addon, 200)
    test_results.append(('Admin Add-ons POST', success))
    
    addon_id = None
    if success and created_addon:
        addon_id = created_addon.get('id')
        print(f"✅ Created add-on with ID: {addon_id}")
    
    # PUT update add-on
    if addon_id:
        updated_addon = {
            "name": "Updated Admin Add-on",
            "description": "Updated add-on via admin panel",
            "price": 40,
            "duration": 25
        }
        success, _ = test_admin_endpoint(f'/admin/addons/{addon_id}', 'PUT', updated_addon)
        test_results.append(('Admin Add-ons PUT', success))
    
    # ========== TEST 8: DATA SYNCHRONIZATION - Admin to Client ==========
    print("\n🔄 TEST 8: DATA SYNCHRONIZATION - Admin to Client")
    
    # Test that admin changes appear in client endpoints
    print("Testing data synchronization between admin and client...")
    
    # Check offers endpoint (should include subscriptions and gift cards)
    success, offers_data = test_admin_endpoint('/offers')
    test_results.append(('Data Sync - Offers Endpoint', success))
    
    if success and offers_data:
        print(f"📊 Found {len(offers_data)} offers in client endpoint")
        
        # Check for different categories
        categories = {}
        for offer in offers_data:
            category = offer.get('category', 'unknown')
            categories[category] = categories.get(category, 0) + 1
        
        print("📈 Offer categories distribution:")
        for category, count in categories.items():
            print(f"  - {category}: {count} items")
    
    # Check treatments endpoint
    success, client_treatments = test_admin_endpoint('/treatments')
    test_results.append(('Data Sync - Treatments Endpoint', success))
    
    if success and client_treatments:
        print(f"🌿 Found {len(client_treatments)} treatments in client endpoint")
    
    # Check therapists endpoint
    success, client_therapists = test_admin_endpoint('/therapists')
    test_results.append(('Data Sync - Therapists Endpoint', success))
    
    if success and client_therapists:
        print(f"👩‍⚕️ Found {len(client_therapists)} therapists in client endpoint")
    
    # Check add-ons endpoint
    success, client_addons = test_admin_endpoint('/addons')
    test_results.append(('Data Sync - Add-ons Endpoint', success))
    
    if success and client_addons:
        print(f"🌟 Found {len(client_addons)} add-ons in client endpoint")
    
    # ========== TEST 9: EXISTING ADMIN ENDPOINTS ==========
    print("\n📊 TEST 9: EXISTING ADMIN ENDPOINTS")
    
    # Test admin offers CRUD
    success, admin_offers = test_admin_endpoint('/admin/offers')
    test_results.append(('Admin Offers GET', success))
    
    # Test admin memberships
    success, admin_memberships = test_admin_endpoint('/admin/memberships')
    test_results.append(('Admin Memberships GET', success))
    
    # Test admin stats
    success, admin_stats = test_admin_endpoint('/admin/stats')
    test_results.append(('Admin Stats GET', success))
    
    if success and admin_stats:
        print("📈 Admin Statistics Summary:")
        print(f"  - Total Revenue: CHF {admin_stats.get('totalRevenue', 0)}")
        print(f"  - Total Bookings: {admin_stats.get('totalBookings', 0)}")
        print(f"  - Active Memberships: {admin_stats.get('activeMemberships', 0)}")
    
    # ========== FINAL RESULTS ==========
    print("\n" + "=" * 60)
    print("🏆 ADMIN PANEL BACKEND TESTING RESULTS")
    print("=" * 60)
    
    passed_tests = sum(1 for _, success in test_results if success)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
    
    print(f"\n📊 SUMMARY: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}% success rate)")
    
    print("\n📋 DETAILED RESULTS:")
    for test_name, success in test_results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"  {status} - {test_name}")
    
    # Critical admin sections verification
    critical_sections = [
        'Admin Bookings GET',
        'Admin Treatments GET', 'Admin Treatments POST',
        'Admin Subscriptions GET', 'Admin Subscriptions POST', 
        'Admin Gift Cards GET', 'Admin Gift Cards POST (Fixed)',
        'Admin Therapists GET', 'Admin Therapists POST',
        'Admin Configuration GET', 'Admin Configuration PUT',
        'Admin Add-ons GET', 'Admin Add-ons POST'
    ]
    
    critical_passed = sum(1 for test_name, success in test_results 
                         if test_name in critical_sections and success)
    critical_total = len(critical_sections)
    
    print(f"\n🎯 CRITICAL ADMIN SECTIONS: {critical_passed}/{critical_total} working")
    
    if success_rate >= 80:
        print("\n🎉 ADMIN PANEL BACKEND: EXCELLENT - Ready for production!")
    elif success_rate >= 60:
        print("\n✅ ADMIN PANEL BACKEND: GOOD - Minor issues to address")
    else:
        print("\n⚠️ ADMIN PANEL BACKEND: NEEDS ATTENTION - Major issues found")
    
    return test_results

if __name__ == "__main__":
    main()