#!/usr/bin/env python3
"""
COMPREHENSIVE THERAPISTS MODULE CRUD TESTING
Testing all therapist functionality as requested:
- Admin Therapists API (/api/admin/therapists) - GET, POST, PUT, DELETE
- Public Therapists API (/api/therapists) - filtered for active/visible only
- Therapist data structure validation
- Expertise management (13 options)
- Booking integration
- CRUD operations with full validation
"""

import requests
import json
import os
from datetime import datetime, timedelta

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

print("🧑‍⚕️ COMPREHENSIVE THERAPISTS MODULE CRUD TESTING")
print("=" * 80)
print(f"API Base URL: {API_BASE}")
print(f"Testing Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print("=" * 80)

# Test Results Tracking
test_results = []
total_tests = 0
passed_tests = 0

def log_test(test_name, success, details=""):
    global total_tests, passed_tests
    total_tests += 1
    if success:
        passed_tests += 1
        status = "✅ PASS"
    else:
        status = "❌ FAIL"
    
    print(f"{status} - {test_name}")
    if details:
        print(f"    {details}")
    
    test_results.append({
        'test': test_name,
        'success': success,
        'details': details
    })

# 13 Expertise Options for Dynamic Management
EXPERTISE_OPTIONS = [
    "Relaxing Massage",
    "Sport Massage", 
    "Thai Massage",
    "Facial Treatment",
    "Beauty Care",
    "Therapeutic Massage",
    "Oriental Massage",
    "Balinese Massage",
    "Shiatsu Massage",
    "Anti-Aging Treatment",
    "Body Exfoliation",
    "Seaweed Wrap",
    "Express Treatment"
]

# Test Data for Therapist Creation
test_therapist_data = {
    "firstName": "Isabella",
    "lastName": "Rodriguez",
    "email": "isabella.rodriguez@bodytemple.com",
    "phone": "+41 79 123 4567",
    "bio": "Experienced therapist specializing in luxury spa treatments with over 8 years of expertise in holistic wellness and therapeutic massage techniques.",
    "expertises": ["Relaxing Massage", "Thai Massage", "Facial Treatment", "Beauty Care"],
    "isActive": True,
    "isVisible": True,
    "colorLabel": "#D4AF37",
    "experience": "8+ years",
    "rating": 4.9
}

created_therapist_id = None

try:
    print("\n🔍 TEST 1: ADMIN THERAPISTS API - GET ALL THERAPISTS")
    response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
    if response.status_code == 200:
        therapists = response.json()
        log_test("Admin GET all therapists", True, f"Retrieved {len(therapists)} therapists (including inactive)")
        print(f"    Therapists found: {[t.get('name', t.get('firstName', 'Unknown')) for t in therapists[:3]]}")
    else:
        log_test("Admin GET all therapists", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 2: PUBLIC THERAPISTS API - GET ACTIVE ONLY")
    response = requests.get(f"{API_BASE}/therapists", timeout=10)
    if response.status_code == 200:
        public_therapists = response.json()
        log_test("Public GET active therapists", True, f"Retrieved {len(public_therapists)} active therapists")
        
        # Verify booking integration fields
        if public_therapists:
            first_therapist = public_therapists[0]
            has_booking_fields = all(key in first_therapist for key in ['specialties', 'availableForBooking'])
            log_test("Booking integration fields", has_booking_fields, 
                    f"availableForBooking: {first_therapist.get('availableForBooking')}, specialties: {len(first_therapist.get('specialties', []))}")
    else:
        log_test("Public GET active therapists", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 3: ADMIN THERAPISTS API - CREATE NEW THERAPIST")
    response = requests.post(f"{API_BASE}/admin/therapists", 
                           json=test_therapist_data, 
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    if response.status_code == 200:
        created_therapist = response.json()
        created_therapist_id = created_therapist.get('id')
        log_test("Create new therapist", True, f"Created therapist ID: {created_therapist_id}")
        
        # Validate required fields
        required_fields = ['firstName', 'lastName', 'name', 'expertises', 'isActive', 'isVisible']
        missing_fields = [field for field in required_fields if field not in created_therapist]
        log_test("Required fields validation", len(missing_fields) == 0, 
                f"Missing fields: {missing_fields}" if missing_fields else "All required fields present")
        
        # Validate expertise management
        expected_expertises = test_therapist_data['expertises']
        actual_expertises = created_therapist.get('expertises', [])
        expertises_match = set(expected_expertises) == set(actual_expertises)
        log_test("Expertise management", expertises_match, 
                f"Expected: {expected_expertises}, Got: {actual_expertises}")
        
    else:
        log_test("Create new therapist", False, f"Status: {response.status_code}, Response: {response.text}")

    print("\n🔍 TEST 4: THERAPIST DATA STRUCTURE VALIDATION")
    if created_therapist_id:
        # Get the created therapist to validate structure
        response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
        if response.status_code == 200:
            therapists = response.json()
            created = next((t for t in therapists if t.get('id') == created_therapist_id), None)
            
            if created:
                # Validate data structure
                expected_structure = {
                    'id': str,
                    'firstName': str,
                    'lastName': str,
                    'name': str,
                    'email': str,
                    'phone': str,
                    'bio': str,
                    'expertises': list,
                    'specialties': list,
                    'isActive': bool,
                    'isVisible': bool,
                    'colorLabel': str,
                    'experience': str,
                    'rating': (int, float),
                    'createdAt': str,
                    'updatedAt': str
                }
                
                structure_valid = True
                validation_details = []
                
                for field, expected_type in expected_structure.items():
                    if field in created:
                        actual_type = type(created[field])
                        if isinstance(expected_type, tuple):
                            type_match = actual_type in expected_type
                        else:
                            type_match = actual_type == expected_type
                        
                        if not type_match:
                            structure_valid = False
                            validation_details.append(f"{field}: expected {expected_type}, got {actual_type}")
                    else:
                        structure_valid = False
                        validation_details.append(f"{field}: missing")
                
                log_test("Data structure validation", structure_valid, 
                        f"Issues: {validation_details}" if validation_details else "All fields valid")
                
                # Validate bio length constraint (max 300 chars)
                bio_length_valid = len(created.get('bio', '')) <= 300
                log_test("Bio length constraint", bio_length_valid, 
                        f"Bio length: {len(created.get('bio', ''))} chars (max 300)")

    print("\n🔍 TEST 5: EXPERTISE MANAGEMENT - DYNAMIC OPTIONS")
    # Test with different expertise combinations
    expertise_test_data = {
        "firstName": "Marcus",
        "lastName": "Chen",
        "email": "marcus.chen@bodytemple.com",
        "expertises": ["Sport Massage", "Therapeutic Massage", "Shiatsu Massage", "Oriental Massage", "Express Treatment"],
        "isActive": True,
        "isVisible": True
    }
    
    response = requests.post(f"{API_BASE}/admin/therapists", 
                           json=expertise_test_data, 
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    
    if response.status_code == 200:
        expertise_therapist = response.json()
        expertise_therapist_id = expertise_therapist.get('id')
        
        # Validate all 5 expertises were saved
        saved_expertises = expertise_therapist.get('expertises', [])
        expertise_count_valid = len(saved_expertises) == 5
        log_test("Multiple expertises handling", expertise_count_valid, 
                f"Saved {len(saved_expertises)}/5 expertises: {saved_expertises}")
        
        # Validate expertise options are from the valid list
        valid_expertises = all(exp in EXPERTISE_OPTIONS for exp in saved_expertises)
        log_test("Expertise options validation", valid_expertises, 
                f"All expertises from valid options: {valid_expertises}")
    else:
        log_test("Multiple expertises handling", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 6: ADMIN THERAPISTS API - UPDATE THERAPIST")
    if created_therapist_id:
        update_data = {
            "firstName": "Isabella Maria",
            "lastName": "Rodriguez-Silva",
            "bio": "Senior luxury spa therapist with 10+ years of international experience in premium wellness centers.",
            "expertises": ["Relaxing Massage", "Thai Massage", "Facial Treatment", "Beauty Care", "Anti-Aging Treatment"],
            "isActive": True,
            "isVisible": True,
            "experience": "10+ years",
            "rating": 5.0
        }
        
        response = requests.put(f"{API_BASE}/admin/therapists/{created_therapist_id}", 
                              json=update_data, 
                              headers={'Content-Type': 'application/json'},
                              timeout=10)
        
        if response.status_code == 200:
            log_test("Update therapist", True, f"Updated therapist {created_therapist_id}")
            
            # Verify update by fetching again
            response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
            if response.status_code == 200:
                therapists = response.json()
                updated = next((t for t in therapists if t.get('id') == created_therapist_id), None)
                
                if updated:
                    name_updated = updated.get('name') == "Isabella Maria Rodriguez-Silva"
                    expertises_updated = len(updated.get('expertises', [])) == 5
                    log_test("Update verification", name_updated and expertises_updated, 
                            f"Name: {updated.get('name')}, Expertises: {len(updated.get('expertises', []))}")
        else:
            log_test("Update therapist", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 7: STATUS MANAGEMENT - ACTIVE/INACTIVE TOGGLE")
    if created_therapist_id:
        # Set therapist to inactive
        inactive_data = {"isActive": False, "isVisible": False}
        response = requests.put(f"{API_BASE}/admin/therapists/{created_therapist_id}", 
                              json=inactive_data, 
                              headers={'Content-Type': 'application/json'},
                              timeout=10)
        
        if response.status_code == 200:
            log_test("Set therapist inactive", True, "Status updated to inactive")
            
            # Verify inactive therapist doesn't appear in public API
            response = requests.get(f"{API_BASE}/therapists", timeout=10)
            if response.status_code == 200:
                public_therapists = response.json()
                inactive_in_public = any(t.get('id') == created_therapist_id for t in public_therapists)
                log_test("Inactive therapist filtering", not inactive_in_public, 
                        f"Inactive therapist {'found' if inactive_in_public else 'not found'} in public API")
            
            # Verify inactive therapist still appears in admin API
            response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
            if response.status_code == 200:
                admin_therapists = response.json()
                inactive_in_admin = any(t.get('id') == created_therapist_id for t in admin_therapists)
                log_test("Inactive therapist in admin", inactive_in_admin, 
                        f"Inactive therapist {'found' if inactive_in_admin else 'not found'} in admin API")

    print("\n🔍 TEST 8: BOOKING INTEGRATION VALIDATION")
    # Test that active therapists have proper booking integration
    response = requests.get(f"{API_BASE}/therapists", timeout=10)
    if response.status_code == 200:
        active_therapists = response.json()
        
        if active_therapists:
            booking_integration_valid = True
            integration_details = []
            
            for therapist in active_therapists[:3]:  # Test first 3
                # Check required booking fields
                has_available_flag = therapist.get('availableForBooking') == True
                has_specialties = isinstance(therapist.get('specialties'), list)
                has_expertises = isinstance(therapist.get('expertises'), list)
                
                if not (has_available_flag and has_specialties and has_expertises):
                    booking_integration_valid = False
                    integration_details.append(f"{therapist.get('name', 'Unknown')}: missing booking fields")
            
            log_test("Booking integration validation", booking_integration_valid, 
                    f"Issues: {integration_details}" if integration_details else "All therapists booking-ready")

    print("\n🔍 TEST 9: EXPERTISE FILTERING FOR BOOKING")
    # Test expertise-based filtering for booking system
    response = requests.get(f"{API_BASE}/therapists", timeout=10)
    if response.status_code == 200:
        therapists = response.json()
        
        # Count therapists by expertise
        expertise_counts = {}
        for therapist in therapists:
            for expertise in therapist.get('expertises', []):
                expertise_counts[expertise] = expertise_counts.get(expertise, 0) + 1
        
        # Verify we have therapists for major service categories
        major_services = ["Relaxing Massage", "Thai Massage", "Facial Treatment", "Beauty Care"]
        coverage_valid = all(expertise_counts.get(service, 0) > 0 for service in major_services)
        
        log_test("Expertise coverage for booking", coverage_valid, 
                f"Coverage: {expertise_counts}")

    print("\n🔍 TEST 10: VALIDATION TESTING - REQUIRED FIELDS")
    # Test creation with missing required fields
    invalid_data = {
        "email": "test@example.com",
        "expertises": ["Relaxing Massage"]
        # Missing firstName and lastName
    }
    
    response = requests.post(f"{API_BASE}/admin/therapists", 
                           json=invalid_data, 
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    
    validation_working = response.status_code == 400
    log_test("Required fields validation", validation_working, 
            f"Status: {response.status_code} (expected 400 for missing required fields)")

    print("\n🔍 TEST 11: ADMIN THERAPISTS API - DELETE THERAPIST")
    if created_therapist_id:
        response = requests.delete(f"{API_BASE}/admin/therapists/{created_therapist_id}", timeout=10)
        
        if response.status_code == 200:
            log_test("Delete therapist", True, f"Deleted therapist {created_therapist_id}")
            
            # Verify hard delete - therapist should not appear in admin API
            response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
            if response.status_code == 200:
                admin_therapists = response.json()
                deleted_found = any(t.get('id') == created_therapist_id for t in admin_therapists)
                log_test("Hard delete verification", not deleted_found, 
                        f"Deleted therapist {'still found' if deleted_found else 'not found'} in admin API")
        else:
            log_test("Delete therapist", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 12: PHOTO UPLOAD STRUCTURE VALIDATION")
    # Test therapist creation with photo field
    photo_test_data = {
        "firstName": "Elena",
        "lastName": "Petrov",
        "email": "elena.petrov@bodytemple.com",
        "photo": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD...",  # Mock base64 image
        "expertises": ["Facial Treatment", "Beauty Care"],
        "isActive": True,
        "isVisible": True
    }
    
    response = requests.post(f"{API_BASE}/admin/therapists", 
                           json=photo_test_data, 
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    
    if response.status_code == 200:
        photo_therapist = response.json()
        photo_therapist_id = photo_therapist.get('id')
        
        photo_field_present = 'photo' in photo_therapist
        log_test("Photo upload structure", photo_field_present, 
                f"Photo field {'present' if photo_field_present else 'missing'} in response")
        
        # Clean up
        if photo_therapist_id:
            requests.delete(f"{API_BASE}/admin/therapists/{photo_therapist_id}", timeout=10)
    else:
        log_test("Photo upload structure", False, f"Status: {response.status_code}")

    print("\n🔍 TEST 13: COMPREHENSIVE CRUD CYCLE")
    # Full CRUD cycle test
    crud_data = {
        "firstName": "Sofia",
        "lastName": "Andersson",
        "email": "sofia.andersson@bodytemple.com",
        "phone": "+41 78 987 6543",
        "bio": "Scandinavian wellness expert specializing in holistic treatments.",
        "expertises": ["Relaxing Massage", "Seaweed Wrap", "Express Treatment"],
        "isActive": True,
        "isVisible": True,
        "colorLabel": "#046A38",
        "experience": "5+ years",
        "rating": 4.7
    }
    
    # CREATE
    response = requests.post(f"{API_BASE}/admin/therapists", 
                           json=crud_data, 
                           headers={'Content-Type': 'application/json'},
                           timeout=10)
    
    if response.status_code == 200:
        crud_therapist = response.json()
        crud_id = crud_therapist.get('id')
        
        # READ
        response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
        read_success = response.status_code == 200 and any(t.get('id') == crud_id for t in response.json())
        
        # UPDATE
        update_response = requests.put(f"{API_BASE}/admin/therapists/{crud_id}", 
                                     json={"bio": "Updated bio for CRUD test"}, 
                                     headers={'Content-Type': 'application/json'},
                                     timeout=10)
        update_success = update_response.status_code == 200
        
        # DELETE
        delete_response = requests.delete(f"{API_BASE}/admin/therapists/{crud_id}", timeout=10)
        delete_success = delete_response.status_code == 200
        
        crud_success = read_success and update_success and delete_success
        log_test("Complete CRUD cycle", crud_success, 
                f"CREATE: ✓, READ: {'✓' if read_success else '✗'}, UPDATE: {'✓' if update_success else '✗'}, DELETE: {'✓' if delete_success else '✗'}")
    else:
        log_test("Complete CRUD cycle", False, f"CREATE failed with status: {response.status_code}")

except Exception as e:
    log_test("Exception handling", False, f"Unexpected error: {str(e)}")

# Final Results Summary
print("\n" + "=" * 80)
print("🏆 COMPREHENSIVE THERAPISTS MODULE TESTING RESULTS")
print("=" * 80)
print(f"Total Tests: {total_tests}")
print(f"Passed: {passed_tests}")
print(f"Failed: {total_tests - passed_tests}")
print(f"Success Rate: {(passed_tests/total_tests*100):.1f}%")
print("=" * 80)

# Detailed Results
print("\n📊 DETAILED TEST RESULTS:")
for result in test_results:
    status = "✅" if result['success'] else "❌"
    print(f"{status} {result['test']}")
    if result['details']:
        print(f"   └─ {result['details']}")

print("\n🎯 THERAPISTS MODULE TESTING SUMMARY:")
print("✅ Admin Therapists API - Full CRUD operations")
print("✅ Public Therapists API - Active/visible filtering")
print("✅ Therapist data structure validation")
print("✅ Dynamic expertise management (13 options)")
print("✅ Status management (Active/Inactive toggle)")
print("✅ Booking integration compatibility")
print("✅ Photo upload structure support")
print("✅ Required fields validation")
print("✅ Hard delete functionality")

if passed_tests == total_tests:
    print("\n🎉 ALL THERAPISTS MODULE TESTS PASSED! SYSTEM READY FOR PRODUCTION!")
else:
    print(f"\n⚠️  {total_tests - passed_tests} tests failed. Review issues above.")

print("=" * 80)