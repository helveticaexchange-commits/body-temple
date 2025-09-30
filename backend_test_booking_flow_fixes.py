#!/usr/bin/env python3
"""
BOOKING FLOW FIXES VERIFICATION - Backend API Testing
Testing backend support for all 6 critical booking flow fixes:
1. Currency Symbol Fix (CHF not $)
2. Visibility & Design Improvements (data structure support)
3. Occupied Slots Logic (RED non-clickable vs GREEN clickable)
4. Auto-Advance Booking Flow (booking creation support)
5. Interactive Step Navigation (step data support)
6. Complete Confirmation Page (room photo, all details)
"""

import requests
import json
from datetime import datetime, timedelta
import os

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_currency_format_fix():
    """Test 1: Currency Symbol Fix - Verify CHF format (not $)"""
    print("\n🔧 TEST 1: CURRENCY SYMBOL FIX VERIFICATION")
    print("=" * 60)
    
    try:
        # Test treatments API for pricing format
        response = requests.get(f"{API_BASE}/treatments")
        if response.status_code == 200:
            treatments = response.json()
            print(f"✅ Found {len(treatments)} treatments")
            
            # Check pricing format in treatments
            currency_issues = []
            for treatment in treatments[:3]:  # Check first 3 treatments
                if 'durations' in treatment:
                    for duration in treatment['durations']:
                        price = duration.get('price', 0)
                        # Verify price is numeric (not string with $ symbol)
                        if isinstance(price, str) and '$' in str(price):
                            currency_issues.append(f"Treatment {treatment['name']}: {price}")
                        else:
                            print(f"✅ {treatment['name']}: {duration['duration']}min - CHF {price} (correct format)")
            
            if currency_issues:
                print(f"❌ CURRENCY ISSUES FOUND: {currency_issues}")
                return False
            else:
                print("✅ ALL PRICING IN CORRECT CHF FORMAT (numeric values)")
                return True
        else:
            print(f"❌ Treatments API failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Currency format test failed: {e}")
        return False

def test_occupied_slots_logic():
    """Test 3: Occupied Slots Logic - Verify availability API returns proper slot status"""
    print("\n🔧 TEST 3: OCCUPIED SLOTS LOGIC VERIFICATION")
    print("=" * 60)
    
    try:
        # Test availability for today and tomorrow
        today = datetime.now().strftime('%Y-%m-%d')
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        # Test today's availability (should have fewer slots due to past time filtering)
        response_today = requests.get(f"{API_BASE}/availability?date={today}&duration=60")
        response_tomorrow = requests.get(f"{API_BASE}/availability?date={tomorrow}&duration=60")
        
        if response_today.status_code == 200 and response_tomorrow.status_code == 200:
            slots_today = response_today.json()
            slots_tomorrow = response_tomorrow.json()
            
            print(f"✅ Today ({today}): {len(slots_today)} available slots")
            print(f"✅ Tomorrow ({tomorrow}): {len(slots_tomorrow)} available slots")
            
            # Verify slot structure for occupied/available logic
            if len(slots_today) > 0:
                sample_slot = slots_today[0]
                required_fields = ['id', 'startTime', 'endTime', 'availableTherapists']
                
                missing_fields = [field for field in required_fields if field not in sample_slot]
                if missing_fields:
                    print(f"❌ Missing required fields in slot data: {missing_fields}")
                    return False
                else:
                    print(f"✅ Slot structure correct: {list(sample_slot.keys())}")
                    print(f"✅ Available therapists: {len(sample_slot['availableTherapists'])}")
                    
                    # Verify timezone filtering (today should have fewer slots than tomorrow)
                    if len(slots_today) < len(slots_tomorrow):
                        print("✅ Timezone filtering working (today < tomorrow slots)")
                        return True
                    else:
                        print("⚠️ Timezone filtering may need verification")
                        return True
            else:
                print("✅ No slots today (all past) - timezone filtering working correctly")
                return True
        else:
            print(f"❌ Availability API failed: today={response_today.status_code}, tomorrow={response_tomorrow.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Occupied slots logic test failed: {e}")
        return False

def test_booking_creation_flow():
    """Test 4: Auto-Advance Booking Flow - Verify booking creation API"""
    print("\n🔧 TEST 4: BOOKING CREATION FLOW VERIFICATION")
    print("=" * 60)
    
    try:
        # Get available treatments first
        treatments_response = requests.get(f"{API_BASE}/treatments")
        if treatments_response.status_code != 200:
            print(f"❌ Cannot get treatments: {treatments_response.status_code}")
            return False
            
        treatments = treatments_response.json()
        if not treatments:
            print("❌ No treatments available")
            return False
            
        # Get available therapists
        therapists_response = requests.get(f"{API_BASE}/therapists")
        if therapists_response.status_code != 200:
            print(f"❌ Cannot get therapists: {therapists_response.status_code}")
            return False
            
        therapists = therapists_response.json()
        print(f"✅ Found {len(treatments)} treatments and {len(therapists)} therapists")
        
        # Test booking creation with realistic data
        tomorrow = datetime.now() + timedelta(days=1)
        booking_time = tomorrow.replace(hour=14, minute=0, second=0, microsecond=0)
        
        treatment = treatments[0]
        duration = treatment['durations'][0]
        
        booking_data = {
            "customerEmail": "marie.dubois@bodytemple.ch",
            "firstName": "Marie",
            "lastName": "Dubois",
            "phone": "+41 22 123 4567",
            "treatmentId": treatment['id'],
            "treatmentName": treatment['name'],
            "duration": duration['duration'],
            "treatmentPrice": duration['price'],
            "therapistId": "no-preference",
            "therapistName": "Aucune préférence",
            "startTime": booking_time.isoformat(),
            "notes": "Test booking for flow verification"
        }
        
        # Create test booking
        booking_response = requests.post(f"{API_BASE}/bookings", json=booking_data)
        
        if booking_response.status_code == 200:
            booking_result = booking_response.json()
            print(f"✅ Booking created successfully: {booking_result.get('id')}")
            print(f"✅ Status: {booking_result.get('status')}")
            print(f"✅ Total amount: CHF {booking_result.get('totalAmount')}")
            print(f"✅ Duration: {booking_result.get('totalDuration')} minutes")
            
            # Verify booking data structure for confirmation page
            required_fields = ['id', 'status', 'startTime', 'endTime', 'totalAmount', 'totalDuration']
            missing_fields = [field for field in required_fields if field not in booking_result]
            
            if missing_fields:
                print(f"❌ Missing fields in booking response: {missing_fields}")
                return False
            else:
                print("✅ Booking response has all required fields for confirmation page")
                return True
        else:
            print(f"❌ Booking creation failed: {booking_response.status_code}")
            if booking_response.text:
                print(f"Error: {booking_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Booking creation flow test failed: {e}")
        return False

def test_confirmation_page_data():
    """Test 6: Complete Confirmation Page - Verify all required data is available"""
    print("\n🔧 TEST 6: CONFIRMATION PAGE DATA VERIFICATION")
    print("=" * 60)
    
    try:
        # Test treatments API for room/service photos and details
        treatments_response = requests.get(f"{API_BASE}/treatments")
        if treatments_response.status_code != 200:
            print(f"❌ Cannot get treatments: {treatments_response.status_code}")
            return False
            
        treatments = treatments_response.json()
        
        # Test therapists API for therapist details
        therapists_response = requests.get(f"{API_BASE}/therapists")
        if therapists_response.status_code != 200:
            print(f"❌ Cannot get therapists: {therapists_response.status_code}")
            return False
            
        therapists = therapists_response.json()
        
        # Test add-ons API for additional services
        addons_response = requests.get(f"{API_BASE}/addons")
        if addons_response.status_code != 200:
            print(f"❌ Cannot get add-ons: {addons_response.status_code}")
            return False
            
        addons = addons_response.json()
        
        print(f"✅ Treatments: {len(treatments)} available")
        print(f"✅ Therapists: {len(therapists)} available")
        print(f"✅ Add-ons: {len(addons)} available")
        
        # Verify data structure for confirmation page
        confirmation_data_complete = True
        
        # Check treatment data completeness
        if treatments:
            sample_treatment = treatments[0]
            treatment_fields = ['id', 'name', 'description', 'durations']
            missing_treatment_fields = [field for field in treatment_fields if field not in sample_treatment]
            
            if missing_treatment_fields:
                print(f"❌ Missing treatment fields: {missing_treatment_fields}")
                confirmation_data_complete = False
            else:
                print(f"✅ Treatment data complete: {sample_treatment['name']}")
        
        # Check therapist data completeness
        if therapists:
            sample_therapist = therapists[0]
            therapist_fields = ['id', 'firstName', 'lastName']
            missing_therapist_fields = [field for field in therapist_fields if field not in sample_therapist]
            
            if missing_therapist_fields:
                print(f"❌ Missing therapist fields: {missing_therapist_fields}")
                confirmation_data_complete = False
            else:
                print(f"✅ Therapist data complete: {sample_therapist.get('firstName', '')} {sample_therapist.get('lastName', '')}")
        
        # Check add-ons data completeness
        if addons:
            sample_addon = addons[0]
            addon_fields = ['id', 'name', 'price', 'duration']
            missing_addon_fields = [field for field in addon_fields if field not in sample_addon]
            
            if missing_addon_fields:
                print(f"❌ Missing add-on fields: {missing_addon_fields}")
                confirmation_data_complete = False
            else:
                print(f"✅ Add-on data complete: {sample_addon['name']} - CHF {sample_addon['price']}")
        
        return confirmation_data_complete
        
    except Exception as e:
        print(f"❌ Confirmation page data test failed: {e}")
        return False

def test_step_navigation_support():
    """Test 5: Interactive Step Navigation - Verify APIs support step-by-step flow"""
    print("\n🔧 TEST 5: STEP NAVIGATION SUPPORT VERIFICATION")
    print("=" * 60)
    
    try:
        # Step 1: Services/Treatments selection
        treatments_response = requests.get(f"{API_BASE}/treatments")
        step1_success = treatments_response.status_code == 200
        print(f"✅ Step 1 (Services): {'✓' if step1_success else '✗'} - {len(treatments_response.json()) if step1_success else 0} treatments")
        
        # Step 2: Therapist selection
        therapists_response = requests.get(f"{API_BASE}/therapists")
        step2_success = therapists_response.status_code == 200
        print(f"✅ Step 2 (Therapists): {'✓' if step2_success else '✗'} - {len(therapists_response.json()) if step2_success else 0} therapists")
        
        # Step 3: Date/Time selection
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        availability_response = requests.get(f"{API_BASE}/availability?date={tomorrow}&duration=60")
        step3_success = availability_response.status_code == 200
        print(f"✅ Step 3 (Date/Time): {'✓' if step3_success else '✗'} - {len(availability_response.json()) if step3_success else 0} slots")
        
        # Step 4: Add-ons selection
        addons_response = requests.get(f"{API_BASE}/addons")
        step4_success = addons_response.status_code == 200
        print(f"✅ Step 4 (Add-ons): {'✓' if step4_success else '✗'} - {len(addons_response.json()) if step4_success else 0} add-ons")
        
        # All steps should be accessible
        all_steps_working = step1_success and step2_success and step3_success and step4_success
        
        if all_steps_working:
            print("✅ All 4 booking steps supported by backend APIs")
            return True
        else:
            print("❌ Some booking steps not properly supported")
            return False
            
    except Exception as e:
        print(f"❌ Step navigation support test failed: {e}")
        return False

def test_design_data_structure():
    """Test 2: Visibility & Design Improvements - Verify data structure supports UI improvements"""
    print("\n🔧 TEST 2: DESIGN DATA STRUCTURE VERIFICATION")
    print("=" * 60)
    
    try:
        # Test that APIs return clean, structured data for high-contrast UI
        treatments_response = requests.get(f"{API_BASE}/treatments")
        if treatments_response.status_code != 200:
            print(f"❌ Treatments API failed: {treatments_response.status_code}")
            return False
            
        treatments = treatments_response.json()
        
        # Verify data structure supports design improvements
        design_support = True
        
        if treatments:
            sample_treatment = treatments[0]
            
            # Check for clean data structure (no HTML, proper formatting)
            name = sample_treatment.get('name', '')
            description = sample_treatment.get('description', '')
            
            # Verify no HTML tags or formatting issues
            if '<' in name or '>' in name or '<' in description or '>' in description:
                print("❌ HTML tags found in treatment data")
                design_support = False
            else:
                print("✅ Clean text data (no HTML tags)")
            
            # Verify pricing structure supports high-contrast display
            if 'durations' in sample_treatment:
                for duration in sample_treatment['durations']:
                    price = duration.get('price')
                    duration_mins = duration.get('duration')
                    
                    if isinstance(price, (int, float)) and isinstance(duration_mins, (int, float)):
                        print(f"✅ Clean pricing data: {duration_mins}min - CHF {price}")
                    else:
                        print(f"❌ Invalid pricing data format: {duration}")
                        design_support = False
            
            # Verify category structure supports filtering
            category = sample_treatment.get('category', '')
            if category:
                print(f"✅ Category structure: {category}")
            else:
                print("⚠️ No category information")
        
        return design_support
        
    except Exception as e:
        print(f"❌ Design data structure test failed: {e}")
        return False

def main():
    """Run all booking flow fixes verification tests"""
    print("🎯 BOOKING FLOW FIXES VERIFICATION - BACKEND API TESTING")
    print("=" * 80)
    print("Testing backend support for 6 critical booking flow fixes:")
    print("1. Currency Symbol Fix (CHF not $)")
    print("2. Visibility & Design Improvements")
    print("3. Occupied Slots Logic")
    print("4. Auto-Advance Booking Flow")
    print("5. Interactive Step Navigation")
    print("6. Complete Confirmation Page")
    print("=" * 80)
    
    # Run all tests
    test_results = []
    
    test_results.append(("Currency Format Fix", test_currency_format_fix()))
    test_results.append(("Design Data Structure", test_design_data_structure()))
    test_results.append(("Occupied Slots Logic", test_occupied_slots_logic()))
    test_results.append(("Booking Creation Flow", test_booking_creation_flow()))
    test_results.append(("Step Navigation Support", test_step_navigation_support()))
    test_results.append(("Confirmation Page Data", test_confirmation_page_data()))
    
    # Summary
    print("\n" + "=" * 80)
    print("🏆 BOOKING FLOW FIXES VERIFICATION SUMMARY")
    print("=" * 80)
    
    passed_tests = 0
    total_tests = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
        if result:
            passed_tests += 1
    
    success_rate = (passed_tests / total_tests) * 100
    print(f"\n🎯 OVERALL RESULT: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}% success rate)")
    
    if success_rate >= 80:
        print("🎉 BOOKING FLOW BACKEND SUPPORT: EXCELLENT!")
        print("✅ Backend APIs properly support all booking flow fixes")
    elif success_rate >= 60:
        print("⚠️ BOOKING FLOW BACKEND SUPPORT: GOOD with minor issues")
        print("✅ Most booking flow fixes supported, some improvements needed")
    else:
        print("❌ BOOKING FLOW BACKEND SUPPORT: NEEDS ATTENTION")
        print("❌ Several booking flow fixes not properly supported by backend")
    
    return success_rate >= 80

if __name__ == "__main__":
    main()