#!/usr/bin/env python3
"""
Body Temple Spa - COMPREHENSIVE AUDIT TESTING
Based on detailed acceptance criteria provided in review request

CRITICAL ACCEPTANCE CRITERIA TESTING:
A1. Clock & slots passed (blocking) - timezone filtering, no past slots, year 2025
A3. Total duration & total price with add-ons (blocking) - service + add-on calculations  
A4. Therapists & anti-double-booking (blocking) - conflict detection
A7. Confirmation & receipt data - complete booking data
A8. Stripe integration readiness - booking calculations

BACKEND API VALIDATION:
- GET /api/treatments (service names)
- GET /api/availability (timezone filtering)
- POST /api/bookings (complete booking with calculations)
- GET /api/addons (add-on pricing)
"""

import requests
import json
from datetime import datetime, timedelta
import time
import os
import pytz

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS_FR = {"Accept-Language": "fr", "Content-Type": "application/json"}
HEADERS_EN = {"Accept-Language": "en", "Content-Type": "application/json"}

def log_test(test_name, success, details="", critical=False):
    """Log test results with critical flag"""
    status = "✅ PASS" if success else "❌ FAIL"
    critical_flag = " [BLOCKING]" if critical else ""
    print(f"{status} - {test_name}{critical_flag}")
    if details:
        print(f"    {details}")
    print()

def test_a1_clock_slots_timezone_filtering():
    """
    A1. Clock & slots passed (blocking)
    - Test availability API with today's date (Europe/Zurich timezone)
    - Verify no past slots are returned
    - Confirm year shows 2025 in all date responses
    """
    print("🔍 TESTING A1: Clock & Slots Timezone Filtering (BLOCKING)")
    print("-" * 60)
    
    try:
        # Get current time in Europe/Zurich timezone
        zurich_tz = pytz.timezone('Europe/Zurich')
        now_zurich = datetime.now(zurich_tz)
        today_str = now_zurich.strftime('%Y-%m-%d')
        tomorrow_str = (now_zurich + timedelta(days=1)).strftime('%Y-%m-%d')
        
        print(f"Current time in Zurich: {now_zurich}")
        print(f"Testing with today: {today_str}")
        print(f"Testing with tomorrow: {tomorrow_str}")
        
        # Test 1: Today's availability (should return 0 or very few slots due to past time filtering)
        response_today = requests.get(
            f"{BASE_URL}/availability?date={today_str}&duration=60",
            headers=HEADERS_FR,
            timeout=10
        )
        
        success_today = response_today.status_code == 200
        slots_today = response_today.json() if success_today else []
        
        # Test 2: Tomorrow's availability (should return slots)
        response_tomorrow = requests.get(
            f"{BASE_URL}/availability?date={tomorrow_str}&duration=60",
            headers=HEADERS_FR,
            timeout=10
        )
        
        success_tomorrow = response_tomorrow.status_code == 200
        slots_tomorrow = response_tomorrow.json() if success_tomorrow else []
        
        # Verify no past slots in today's results
        past_slots_filtered = True
        current_time_with_buffer = now_zurich + timedelta(minutes=30)  # 30min buffer
        
        for slot in slots_today:
            slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
            slot_time_zurich = slot_time.astimezone(zurich_tz)
            if slot_time_zurich <= current_time_with_buffer:
                past_slots_filtered = False
                print(f"    ❌ Found past slot: {slot_time_zurich}")
                break
        
        # Verify year 2025 in responses
        year_2025_correct = True
        for slot in slots_tomorrow[:3]:  # Check first 3 slots
            slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
            if slot_time.year != 2025:
                year_2025_correct = False
                print(f"    ❌ Wrong year in slot: {slot_time.year} (expected 2025)")
                break
        
        success = (success_today and success_tomorrow and 
                  past_slots_filtered and year_2025_correct)
        
        details = (f"Today slots: {len(slots_today)} | Tomorrow slots: {len(slots_tomorrow)} | "
                  f"Past slots filtered: {past_slots_filtered} | Year 2025: {year_2025_correct}")
        
        log_test("A1: Timezone & Past Time Filtering", success, details, critical=True)
        return success
        
    except Exception as e:
        log_test("A1: Timezone & Past Time Filtering", False, f"Error: {str(e)}", critical=True)
        return False

def test_a3_total_duration_price_with_addons():
    """
    A3. Total duration & total price (with add-ons) (blocking)
    - Test booking creation with service (90min) + Sauna add-on (30min)
    - Verify total duration = 120min and total price = base + add-ons
    - Confirm calculations are correct in booking response
    """
    print("🔍 TESTING A3: Total Duration & Price with Add-ons (BLOCKING)")
    print("-" * 60)
    
    try:
        # Use future date to avoid conflicts with existing bookings
        future_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        start_time = f"{future_date}T07:00:00.000Z"  # Early morning to avoid conflicts
        
        # Test with Massage Relaxation 90min + Sauna 30min
        booking_data = {
            "customerEmail": "audit.test@bodytemple.com",
            "firstName": "Audit",
            "lastName": "Test",
            "phone": "+41 79 999 88 77",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 90,  # 90min service
            "treatmentPrice": 160,  # Price for 90min massage
            "therapistId": "therapist-sarah",
            "therapistName": "Sarah Martinez",
            "startTime": start_time,
            "addOns": [
                {
                    "id": "addon-sauna",
                    "name": "Sauna Privé",
                    "price": 50,
                    "duration": 30  # 30min add-on
                }
            ],
            "notes": "A3 Audit Test - Duration & Price Calculations"
        }
        
        response = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking_data,
            timeout=10
        )
        
        success = response.status_code == 200
        result = response.json() if success else {}
        
        # Expected calculations
        expected_duration = 90 + 30  # 120min total
        expected_amount = 160 + 50   # CHF 210 total
        
        # Verify calculations
        duration_correct = result.get('totalDuration') == expected_duration
        amount_correct = result.get('totalAmount') == expected_amount
        
        # Verify booking contains all required data
        has_service_name = 'treatmentName' in str(result) or 'Massage Relaxation' in str(result)
        has_addon_data = 'addOns' in str(result) or 'Sauna' in str(result)
        
        calculation_success = success and duration_correct and amount_correct
        
        details = (f"Status: {response.status_code} | "
                  f"Duration: {result.get('totalDuration', 0)}/{expected_duration}min | "
                  f"Amount: CHF {result.get('totalAmount', 0)}/{expected_amount} | "
                  f"Service: {has_service_name} | Add-ons: {has_addon_data}")
        
        log_test("A3: Total Duration & Price Calculations", calculation_success, details, critical=True)
        return calculation_success
        
    except Exception as e:
        log_test("A3: Total Duration & Price Calculations", False, f"Error: {str(e)}", critical=True)
        return False

def test_a4_therapists_anti_double_booking():
    """
    A4. Therapists & anti-double-booking (blocking)
    - Create booking for Sarah 09:00-11:00
    - Test second booking attempt for Sarah 09:30-10:00
    - Verify Sarah is not available in overlapping slots
    - Test with different browser scenario (conflict detection)
    """
    print("🔍 TESTING A4: Therapists & Anti-Double-Booking (BLOCKING)")
    print("-" * 60)
    
    try:
        # Use future date to avoid conflicts with existing bookings
        future_date = (datetime.now() + timedelta(days=45)).strftime('%Y-%m-%d')
        
        # First booking: Sarah 09:00-11:00 (120min)
        booking1_data = {
            "customerEmail": "client1.audit@bodytemple.com",
            "firstName": "Client",
            "lastName": "One",
            "phone": "+41 79 111 11 11",
            "treatmentId": "massage-thai",
            "treatmentName": "Massage Thaï Traditionnel",
            "duration": 90,
            "treatmentPrice": 180,
            "therapistId": "therapist-sarah",
            "therapistName": "Sarah Martinez",
            "startTime": f"{future_date}T09:00:00.000Z",
            "addOns": [
                {
                    "id": "addon-sauna",
                    "name": "Sauna Privé",
                    "price": 50,
                    "duration": 30
                }
            ]
        }
        
        print(f"Creating first booking: Sarah {future_date} 09:00-11:00")
        response1 = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking1_data,
            timeout=10
        )
        
        first_booking_success = response1.status_code == 200
        print(f"First booking result: {response1.status_code}")
        
        # Wait a moment
        time.sleep(2)
        
        # Second booking: Sarah 09:30-10:00 (overlapping)
        booking2_data = {
            "customerEmail": "client2.audit@bodytemple.com",
            "firstName": "Client",
            "lastName": "Two",
            "phone": "+41 79 222 22 22",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 60,
            "treatmentPrice": 120,
            "therapistId": "therapist-sarah",  # Same therapist
            "therapistName": "Sarah Martinez",
            "startTime": f"{future_date}T09:30:00.000Z"  # Overlapping time
        }
        
        print(f"Attempting second booking: Sarah {future_date} 09:30-10:30 (should conflict)")
        response2 = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking2_data,
            timeout=10
        )
        
        # Second booking should be blocked (409 Conflict)
        second_booking_blocked = response2.status_code == 409
        print(f"Second booking result: {response2.status_code} (expected 409)")
        
        # Test availability update - Sarah should not be available in overlapping slots
        availability_response = requests.get(
            f"{BASE_URL}/availability?date={future_date}&duration=60",
            headers=HEADERS_FR,
            timeout=10
        )
        
        availability_updated = False
        if availability_response.status_code == 200:
            slots = availability_response.json()
            # Check if Sarah is removed from 09:00 and 09:30 slots
            for slot in slots:
                slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
                if slot_time.hour == 9 and (slot_time.minute == 0 or slot_time.minute == 30):
                    if 'therapist-sarah' not in slot.get('availableTherapists', []):
                        availability_updated = True
                        break
        
        success = first_booking_success and second_booking_blocked and availability_updated
        
        details = (f"1st booking: {response1.status_code} | "
                  f"2nd booking blocked: {response2.status_code}==409 | "
                  f"Availability updated: {availability_updated}")
        
        log_test("A4: Anti-Double-Booking System", success, details, critical=True)
        return success
        
    except Exception as e:
        log_test("A4: Anti-Double-Booking System", False, f"Error: {str(e)}", critical=True)
        return False

def test_a7_confirmation_receipt_data():
    """
    A7. Confirmation & receipt data
    - Test booking creation with complete data
    - Verify response contains: exact service name, add-ons, therapist name, date/time, total duration, total amount
    - Check data persistence in MongoDB
    """
    print("🔍 TESTING A7: Confirmation & Receipt Data")
    print("-" * 60)
    
    try:
        # Create booking with complete data
        future_date = (datetime.now() + timedelta(days=35)).strftime('%Y-%m-%d')
        start_time = f"{future_date}T08:00:00.000Z"  # Early morning
        
        booking_data = {
            "customerEmail": "receipt.test@bodytemple.com",
            "firstName": "Receipt",
            "lastName": "Test",
            "phone": "+41 79 777 66 55",
            "treatmentId": "massage-oriental",
            "treatmentName": "Massage Oriental",
            "duration": 60,
            "treatmentPrice": 130,
            "therapistId": "therapist-emma",
            "therapistName": "Emma Dubois",
            "startTime": start_time,
            "addOns": [
                {
                    "id": "addon-tea",
                    "name": "Cérémonie du Thé",
                    "price": 35,
                    "duration": 20
                },
                {
                    "id": "addon-handcare",
                    "name": "Soin des Mains",
                    "price": 45,
                    "duration": 30
                }
            ],
            "notes": "A7 Receipt Test - Complete booking data"
        }
        
        response = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking_data,
            timeout=10
        )
        
        success = response.status_code == 200
        result = response.json() if success else {}
        
        # Get booking ID from response
        booking_id = result.get('id')
        has_booking_id = booking_id is not None and booking_id.startswith('BT-')
        
        # Test data persistence - retrieve the booking to verify complete data
        persistence_verified = False
        has_service_name = False
        has_therapist_name = False
        has_date_time = False
        has_total_duration = False
        has_total_amount = False
        has_addons_data = False
        
        if booking_id:
            time.sleep(1)  # Wait for database write
            retrieve_response = requests.get(
                f"{BASE_URL}/bookings",
                headers=HEADERS_FR,
                timeout=10
            )
            
            if retrieve_response.status_code == 200:
                all_bookings = retrieve_response.json()
                for booking in all_bookings:
                    if booking.get('id') == booking_id:
                        persistence_verified = True
                        # Verify all required receipt data in persisted booking
                        has_service_name = booking.get('treatmentName') == 'Massage Oriental'
                        has_therapist_name = booking.get('therapistName') == 'Emma Dubois'
                        has_date_time = 'startTime' in booking and 'endTime' in booking
                        has_total_duration = booking.get('totalDuration') == 110  # 60+20+30
                        has_total_amount = booking.get('totalAmount') == 210  # 130+35+45
                        has_addons_data = 'addOns' in booking and len(booking['addOns']) == 2
                        break
        
        receipt_complete = (has_service_name and has_therapist_name and has_date_time and 
                           has_total_duration and has_total_amount and has_booking_id and has_addons_data)
        
        success = success and receipt_complete and persistence_verified
        
        details = (f"Status: {response.status_code} | Service: {has_service_name} | "
                  f"Therapist: {has_therapist_name} | Duration: {has_total_duration} | "
                  f"Amount: {has_total_amount} | ID: {has_booking_id} | Persisted: {persistence_verified}")
        
        log_test("A7: Confirmation & Receipt Data", success, details)
        return success
        
    except Exception as e:
        log_test("A7: Confirmation & Receipt Data", False, f"Error: {str(e)}")
        return False

def test_a8_stripe_integration_readiness():
    """
    A8. Stripe integration readiness
    - Test booking total calculation matches what would be sent to Stripe
    - Verify booking status handling
    """
    print("🔍 TESTING A8: Stripe Integration Readiness")
    print("-" * 60)
    
    try:
        # Test complex booking with multiple add-ons
        future_date = (datetime.now() + timedelta(days=50)).strftime('%Y-%m-%d')
        start_time = f"{future_date}T07:30:00.000Z"  # Very early morning
        
        booking_data = {
            "customerEmail": "stripe.test@bodytemple.com",
            "firstName": "Stripe",
            "lastName": "Test",
            "phone": "+41 79 555 44 33",
            "treatmentId": "massage-balinais",
            "treatmentName": "Massage Balinais",
            "duration": 60,
            "treatmentPrice": 140,
            "therapistId": "therapist-aria",
            "therapistName": "Aria Chen",
            "startTime": start_time,
            "addOns": [
                {
                    "id": "addon-sauna",
                    "name": "Sauna Privé",
                    "price": 50,
                    "duration": 30
                },
                {
                    "id": "addon-footcare",
                    "name": "Soin des Pieds",
                    "price": 55,
                    "duration": 40
                }
            ],
            "notes": "A8 Stripe Test - Payment calculation verification"
        }
        
        response = requests.post(
            f"{BASE_URL}/bookings",
            headers=HEADERS_FR,
            json=booking_data,
            timeout=10
        )
        
        success = response.status_code == 200
        result = response.json() if success else {}
        
        # Verify Stripe-ready calculations in response
        expected_stripe_amount = 140 + 50 + 55  # CHF 245 total
        stripe_amount_correct = result.get('totalAmount') == expected_stripe_amount
        
        # Verify booking status is appropriate for payment processing
        booking_status = result.get('status')
        status_ready_for_stripe = booking_status in ['CONFIRMED', 'PENDING']
        
        # Get booking ID and verify persistence with complete data
        booking_id = result.get('id')
        has_booking_id = booking_id is not None
        has_customer_email = False
        has_amount = False
        complete_data_persisted = False
        
        if booking_id:
            time.sleep(1)  # Wait for database write
            retrieve_response = requests.get(
                f"{BASE_URL}/bookings",
                headers=HEADERS_FR,
                timeout=10
            )
            
            if retrieve_response.status_code == 200:
                all_bookings = retrieve_response.json()
                for booking in all_bookings:
                    if booking.get('id') == booking_id:
                        complete_data_persisted = True
                        has_customer_email = booking.get('customerEmail') == 'stripe.test@bodytemple.com'
                        has_amount = booking.get('totalAmount') == expected_stripe_amount
                        break
        
        stripe_ready = (stripe_amount_correct and status_ready_for_stripe and 
                       has_customer_email and has_amount and has_booking_id and complete_data_persisted)
        
        success = success and stripe_ready
        
        details = (f"Status: {response.status_code} | "
                  f"Stripe amount: CHF {result.get('totalAmount', 0)}/{expected_stripe_amount} | "
                  f"Status: {booking_status} | Ready: {stripe_ready}")
        
        log_test("A8: Stripe Integration Readiness", success, details)
        return success
        
    except Exception as e:
        log_test("A8: Stripe Integration Readiness", False, f"Error: {str(e)}")
        return False

def test_backend_api_validation():
    """
    BACKEND API VALIDATION:
    - GET /api/treatments (service names)
    - GET /api/availability (timezone filtering)
    - POST /api/bookings (complete booking with calculations)
    - GET /api/addons (add-on pricing)
    """
    print("🔍 TESTING: Backend API Validation")
    print("-" * 60)
    
    results = []
    
    # Test GET /api/treatments
    try:
        response = requests.get(f"{BASE_URL}/treatments", headers=HEADERS_FR, timeout=10)
        treatments_success = response.status_code == 200
        treatments = response.json() if treatments_success else []
        
        # Verify service names are present
        has_service_names = all('name' in t for t in treatments)
        has_durations_prices = all('durations' in t and len(t['durations']) > 0 for t in treatments)
        
        treatments_valid = treatments_success and has_service_names and has_durations_prices
        results.append(treatments_valid)
        
        log_test("API: GET /api/treatments", treatments_valid, 
                f"Status: {response.status_code} | Count: {len(treatments)} | Names: {has_service_names}")
        
    except Exception as e:
        results.append(False)
        log_test("API: GET /api/treatments", False, f"Error: {str(e)}")
    
    # Test GET /api/availability
    try:
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        response = requests.get(
            f"{BASE_URL}/availability?date={tomorrow}&duration=60",
            headers=HEADERS_FR,
            timeout=10
        )
        
        availability_success = response.status_code == 200
        slots = response.json() if availability_success else []
        
        # Verify timezone filtering structure
        has_proper_format = all('startTime' in s and 'endTime' in s and 'availableTherapists' in s for s in slots)
        
        availability_valid = availability_success and has_proper_format
        results.append(availability_valid)
        
        log_test("API: GET /api/availability", availability_valid,
                f"Status: {response.status_code} | Slots: {len(slots)} | Format: {has_proper_format}")
        
    except Exception as e:
        results.append(False)
        log_test("API: GET /api/availability", False, f"Error: {str(e)}")
    
    # Test GET /api/addons
    try:
        response = requests.get(f"{BASE_URL}/addons", headers=HEADERS_FR, timeout=10)
        addons_success = response.status_code == 200
        addons = response.json() if addons_success else []
        
        # Verify add-on pricing structure
        has_pricing = all('price' in a and 'duration' in a for a in addons)
        
        addons_valid = addons_success and has_pricing
        results.append(addons_valid)
        
        log_test("API: GET /api/addons", addons_valid,
                f"Status: {response.status_code} | Count: {len(addons)} | Pricing: {has_pricing}")
        
    except Exception as e:
        results.append(False)
        log_test("API: GET /api/addons", False, f"Error: {str(e)}")
    
    return all(results)

def run_comprehensive_audit():
    """Run comprehensive audit testing based on acceptance criteria"""
    print("=" * 80)
    print("BODY TEMPLE SPA - COMPREHENSIVE AUDIT TESTING")
    print("Based on Detailed Acceptance Criteria")
    print("=" * 80)
    print()
    
    results = []
    critical_results = []
    
    # Run all acceptance criteria tests
    print("🎯 CRITICAL ACCEPTANCE CRITERIA TESTS")
    print("=" * 80)
    
    # A1: Clock & slots (BLOCKING)
    a1_result = test_a1_clock_slots_timezone_filtering()
    results.append(a1_result)
    critical_results.append(a1_result)
    
    # A3: Total duration & price (BLOCKING)
    a3_result = test_a3_total_duration_price_with_addons()
    results.append(a3_result)
    critical_results.append(a3_result)
    
    # A4: Anti-double-booking (BLOCKING)
    a4_result = test_a4_therapists_anti_double_booking()
    results.append(a4_result)
    critical_results.append(a4_result)
    
    # A7: Confirmation & receipt data
    a7_result = test_a7_confirmation_receipt_data()
    results.append(a7_result)
    
    # A8: Stripe integration readiness
    a8_result = test_a8_stripe_integration_readiness()
    results.append(a8_result)
    
    print("🔧 BACKEND API VALIDATION")
    print("=" * 80)
    
    # Backend API validation
    api_result = test_backend_api_validation()
    results.append(api_result)
    
    # Calculate results
    passed = sum(results)
    total = len(results)
    success_rate = (passed / total) * 100
    
    critical_passed = sum(critical_results)
    critical_total = len(critical_results)
    critical_rate = (critical_passed / critical_total) * 100 if critical_total > 0 else 0
    
    print("=" * 80)
    print("COMPREHENSIVE AUDIT RESULTS")
    print("=" * 80)
    print(f"Overall: {passed}/{total} tests passed ({success_rate:.1f}%)")
    print(f"Critical (Blocking): {critical_passed}/{critical_total} tests passed ({critical_rate:.1f}%)")
    print()
    
    if critical_rate == 100:
        print("🎉 ALL CRITICAL ACCEPTANCE CRITERIA PASSED!")
        print("✅ System ready for production deployment")
    elif critical_rate >= 67:
        print("⚠️  MOST CRITICAL CRITERIA PASSED")
        print("🔧 Minor issues need attention before deployment")
    else:
        print("❌ CRITICAL ACCEPTANCE CRITERIA FAILED")
        print("🚨 Major issues must be resolved before deployment")
    
    print()
    print("DETAILED ACCEPTANCE CRITERIA STATUS:")
    print(f"A1. Clock & slots (BLOCKING): {'✅ PASS' if a1_result else '❌ FAIL'}")
    print(f"A3. Duration & price (BLOCKING): {'✅ PASS' if a3_result else '❌ FAIL'}")
    print(f"A4. Anti-double-booking (BLOCKING): {'✅ PASS' if a4_result else '❌ FAIL'}")
    print(f"A7. Confirmation & receipt data: {'✅ PASS' if a7_result else '❌ FAIL'}")
    print(f"A8. Stripe integration readiness: {'✅ PASS' if a8_result else '❌ FAIL'}")
    print(f"Backend API validation: {'✅ PASS' if api_result else '❌ FAIL'}")
    
    return success_rate >= 80 and critical_rate >= 67

if __name__ == "__main__":
    run_comprehensive_audit()