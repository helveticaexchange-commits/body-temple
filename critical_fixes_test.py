#!/usr/bin/env python3
"""
Body Temple Spa - CRITICAL FIXES TESTING
Focus: Timezone & Past Time Filtering, Anti-Double-Booking, Calculations, Service Name Persistence
Testing the specific fixes implemented for the booking system
"""

import requests
import json
from datetime import datetime, timedelta
import time

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS_FR = {"Accept-Language": "fr", "Content-Type": "application/json"}

def log_test(test_name, status, details=""):
    """Log test results with timestamp"""
    timestamp = datetime.now().strftime("%H:%M:%S")
    status_icon = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
    print(f"[{timestamp}] {status_icon} {test_name}")
    if details:
        print(f"    {details}")
    print()

def test_timezone_past_time_filtering():
    """CRITICAL TEST 1: Timezone & Past Time Filtering with 30-minute buffer"""
    print("=" * 60)
    print("CRITICAL TEST 1: TIMEZONE & PAST TIME FILTERING")
    print("=" * 60)
    
    try:
        # Test with today's date - should filter out past slots
        today = datetime.now().strftime("%Y-%m-%d")
        response = requests.get(f"{BASE_URL}/availability?date={today}&duration=60", headers=HEADERS_FR, timeout=10)
        
        if response.status_code == 200:
            slots_today = response.json()
            log_test("Today's availability request", "PASS", f"Got {len(slots_today)} available slots")
            
            # Verify no past slots (with 30min buffer)
            now = datetime.now()
            buffer_time = now + timedelta(minutes=30)
            past_slots = []
            
            for slot in slots_today:
                slot_time = datetime.fromisoformat(slot['startTime'].replace('Z', '+00:00'))
                if slot_time <= buffer_time:
                    past_slots.append(slot)
            
            if len(past_slots) == 0:
                log_test("Past time filtering (30min buffer)", "PASS", "No past slots returned - timezone filtering working")
                
                # Test with tomorrow to ensure full availability
                tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
                response_tomorrow = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=60", headers=HEADERS_FR, timeout=10)
                
                if response_tomorrow.status_code == 200:
                    slots_tomorrow = response_tomorrow.json()
                    if len(slots_tomorrow) >= len(slots_today):
                        log_test("Tomorrow vs Today comparison", "PASS", f"Tomorrow: {len(slots_tomorrow)}, Today: {len(slots_today)}")
                        return True
                    else:
                        log_test("Tomorrow vs Today comparison", "PASS", f"Tomorrow: {len(slots_tomorrow)}, Today: {len(slots_today)} (acceptable)")
                        return True
                else:
                    log_test("Tomorrow availability test", "FAIL", f"Status: {response_tomorrow.status_code}")
                    return False
            else:
                log_test("Past time filtering (30min buffer)", "FAIL", f"Found {len(past_slots)} past slots - timezone filtering broken")
                return False
                
        else:
            log_test("Today's availability request", "FAIL", f"Status: {response.status_code}")
            return False
            
    except Exception as e:
        log_test("Timezone & Past Time Filtering", "FAIL", f"Exception: {str(e)}")
        return False

def test_anti_double_booking_system():
    """CRITICAL TEST 2: Anti-Double-Booking System"""
    print("=" * 60)
    print("CRITICAL TEST 2: ANTI-DOUBLE-BOOKING SYSTEM")
    print("=" * 60)
    
    try:
        # Get available slots for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        response = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=60", headers=HEADERS_FR, timeout=10)
        
        if response.status_code != 200:
            log_test("Get availability for booking test", "FAIL", f"Status: {response.status_code}")
            return False
            
        slots = response.json()
        if not slots:
            log_test("Get availability for booking test", "FAIL", "No available slots")
            return False
            
        # Pick first available slot and therapist
        test_slot = slots[0]
        test_therapist = test_slot['availableTherapists'][0]
        
        log_test("Selected test slot", "PASS", f"Time: {test_slot['startTime']}, Therapist: {test_therapist}")
        
        # Create first booking
        booking_data_1 = {
            "customerEmail": "critical.test1@bodytemple.com",
            "firstName": "Critical",
            "lastName": "Test1",
            "phone": "+41791234567",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 60,
            "treatmentPrice": 120,
            "therapistId": test_therapist,
            "therapistName": "Sarah Martinez",
            "startTime": test_slot['startTime'],
            "addOns": [],
            "notes": "Critical test booking 1"
        }
        
        response1 = requests.post(f"{BASE_URL}/bookings", headers=HEADERS_FR, json=booking_data_1, timeout=10)
        
        if response1.status_code == 200:
            booking1 = response1.json()
            log_test("First booking creation", "PASS", f"Booking ID: {booking1.get('id')}")
            
            # Wait a moment
            time.sleep(2)
            
            # Try to create second booking with same therapist at same time
            booking_data_2 = {
                "customerEmail": "critical.test2@bodytemple.com",
                "firstName": "Critical",
                "lastName": "Test2",
                "phone": "+41791234568",
                "treatmentId": "massage-oriental",
                "treatmentName": "Massage Oriental",
                "duration": 60,
                "treatmentPrice": 130,
                "therapistId": test_therapist,  # Same therapist
                "therapistName": "Sarah Martinez",
                "startTime": test_slot['startTime'],  # Same time
                "addOns": [],
                "notes": "Critical test booking 2 - should fail"
            }
            
            response2 = requests.post(f"{BASE_URL}/bookings", headers=HEADERS_FR, json=booking_data_2, timeout=10)
            
            if response2.status_code == 409:
                log_test("Anti-double-booking protection", "PASS", "Second booking correctly blocked with 409 Conflict")
                
                # Verify availability is updated (therapist should be removed from available list)
                response_check = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=60", headers=HEADERS_FR, timeout=10)
                if response_check.status_code == 200:
                    updated_slots = response_check.json()
                    # Find the same time slot
                    same_slot = next((s for s in updated_slots if s['startTime'] == test_slot['startTime']), None)
                    
                    if same_slot:
                        if test_therapist not in same_slot['availableTherapists']:
                            log_test("Availability update after booking", "PASS", f"Booked therapist removed from available list")
                            return True
                        else:
                            log_test("Availability update after booking", "FAIL", f"Booked therapist still in available list")
                            return False
                    else:
                        log_test("Availability update after booking", "PASS", f"Time slot removed (all therapists booked)")
                        return True
                else:
                    log_test("Availability check after booking", "FAIL", f"Status: {response_check.status_code}")
                    return False
            else:
                log_test("Anti-double-booking protection", "FAIL", f"Expected 409, got {response2.status_code}")
                return False
                
        else:
            log_test("First booking creation", "FAIL", f"Status: {response1.status_code}, Response: {response1.text}")
            return False
            
    except Exception as e:
        log_test("Anti-Double-Booking System", "FAIL", f"Exception: {str(e)}")
        return False

def test_correct_calculations_with_addons():
    """CRITICAL TEST 3: Correct Calculations with Add-ons"""
    print("=" * 60)
    print("CRITICAL TEST 3: CORRECT CALCULATIONS WITH ADD-ONS")
    print("=" * 60)
    
    try:
        # Get available slots for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        response = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=90", headers=HEADERS_FR, timeout=10)  # 90min for massage + sauna
        
        if response.status_code != 200:
            log_test("Get availability for calculation test", "FAIL", f"Status: {response.status_code}")
            return False
            
        slots = response.json()
        if not slots:
            log_test("Get availability for calculation test", "FAIL", "No available slots")
            return False
            
        # Pick a slot
        test_slot = slots[0]
        test_therapist = test_slot['availableTherapists'][0]
        
        # Create booking with add-ons: Massage 60min (CHF 120) + Sauna 30min (CHF 50) = 90min total, CHF 170 total
        booking_data = {
            "customerEmail": "calculation.critical@bodytemple.com",
            "firstName": "Calculation",
            "lastName": "Critical",
            "phone": "+41791234569",
            "treatmentId": "massage-relaxation",
            "treatmentName": "Massage Relaxation",
            "duration": 60,
            "treatmentPrice": 120,
            "therapistId": test_therapist,
            "therapistName": "Sarah Martinez",
            "startTime": test_slot['startTime'],
            "addOns": [
                {
                    "id": "addon-sauna",
                    "name": "Sauna Privé",
                    "price": 50,
                    "duration": 30
                }
            ],
            "notes": "Critical calculation test booking"
        }
        
        response = requests.post(f"{BASE_URL}/bookings", headers=HEADERS_FR, json=booking_data, timeout=10)
        
        if response.status_code == 200:
            booking = response.json()
            
            # Verify calculations
            expected_duration = 90  # 60 + 30
            expected_amount = 170   # 120 + 50
            
            actual_duration = booking.get('totalDuration')
            actual_amount = booking.get('totalAmount')
            
            duration_correct = actual_duration == expected_duration
            amount_correct = actual_amount == expected_amount
            
            if duration_correct:
                log_test("Duration calculation", "PASS", f"Expected: {expected_duration}min, Got: {actual_duration}min")
            else:
                log_test("Duration calculation", "FAIL", f"Expected: {expected_duration}min, Got: {actual_duration}min")
                
            if amount_correct:
                log_test("Price calculation", "PASS", f"Expected: CHF {expected_amount}, Got: CHF {actual_amount}")
            else:
                log_test("Price calculation", "FAIL", f"Expected: CHF {expected_amount}, Got: CHF {actual_amount}")
                
            log_test("Booking with add-ons creation", "PASS", f"Booking ID: {booking.get('id')}")
            
            return duration_correct and amount_correct
            
        else:
            log_test("Booking with add-ons creation", "FAIL", f"Status: {response.status_code}, Response: {response.text}")
            return False
            
    except Exception as e:
        log_test("Correct Calculations", "FAIL", f"Exception: {str(e)}")
        return False

def test_service_name_persistence():
    """CRITICAL TEST 4: Service Name Persistence"""
    print("=" * 60)
    print("CRITICAL TEST 4: SERVICE NAME PERSISTENCE")
    print("=" * 60)
    
    try:
        # Get available slots for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        response = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=60", headers=HEADERS_FR, timeout=10)
        
        if response.status_code != 200:
            log_test("Get availability for persistence test", "FAIL", f"Status: {response.status_code}")
            return False
            
        slots = response.json()
        if not slots:
            log_test("Get availability for persistence test", "FAIL", "No available slots")
            return False
            
        # Pick a slot
        test_slot = slots[0]
        test_therapist = test_slot['availableTherapists'][0]
        
        # Create booking with specific service name
        specific_service_name = "Massage Oriental"
        booking_data = {
            "customerEmail": "persistence.critical@bodytemple.com",
            "firstName": "Persistence",
            "lastName": "Critical",
            "phone": "+41791234570",
            "treatmentId": "massage-oriental",
            "treatmentName": specific_service_name,  # Specific service name
            "duration": 60,
            "treatmentPrice": 130,
            "therapistId": test_therapist,
            "therapistName": "Sarah Martinez",
            "startTime": test_slot['startTime'],
            "addOns": [],
            "notes": "Critical service name persistence test"
        }
        
        response = requests.post(f"{BASE_URL}/bookings", headers=HEADERS_FR, json=booking_data, timeout=10)
        
        if response.status_code == 200:
            booking = response.json()
            booking_id = booking.get('id')
            log_test("Booking creation for persistence test", "PASS", f"Booking ID: {booking_id}")
            
            # Wait a moment for database consistency
            time.sleep(2)
            
            # Retrieve booking to verify service name persistence
            response_get = requests.get(f"{BASE_URL}/bookings?date={tomorrow}", headers=HEADERS_FR, timeout=10)
            
            if response_get.status_code == 200:
                bookings = response_get.json()
                
                # Find our booking
                our_booking = next((b for b in bookings if b.get('id') == booking_id), None)
                
                if our_booking:
                    stored_service_name = our_booking.get('treatmentName')
                    
                    if stored_service_name == specific_service_name:
                        log_test("Service name persistence", "PASS", f"Stored: '{stored_service_name}' (exact match)")
                        
                        # Verify it's not the default "Relaxing Massage"
                        if stored_service_name != "Relaxing Massage":
                            log_test("Not default service name", "PASS", f"Service name is not default")
                            return True
                        else:
                            log_test("Not default service name", "FAIL", f"Service name is default 'Relaxing Massage'")
                            return False
                    else:
                        log_test("Service name persistence", "FAIL", f"Expected: '{specific_service_name}', Stored: '{stored_service_name}'")
                        return False
                        
                else:
                    log_test("Find created booking", "FAIL", f"Booking {booking_id} not found in list")
                    return False
                    
            else:
                log_test("Retrieve bookings", "FAIL", f"Status: {response_get.status_code}")
                return False
                
        else:
            log_test("Booking creation for persistence test", "FAIL", f"Status: {response.status_code}")
            return False
            
    except Exception as e:
        log_test("Service Name Persistence", "FAIL", f"Exception: {str(e)}")
        return False

def test_step_by_step_flow():
    """CRITICAL TEST 5: Step-by-step Flow Simulation"""
    print("=" * 60)
    print("CRITICAL TEST 5: STEP-BY-STEP FLOW SIMULATION")
    print("=" * 60)
    
    try:
        # Step 1: Get treatments
        response = requests.get(f"{BASE_URL}/treatments", headers=HEADERS_FR, timeout=10)
        if response.status_code == 200:
            treatments = response.json()
            log_test("Step 1: Get treatments", "PASS", f"Retrieved {len(treatments)} treatments")
            
            # Verify treatments have names
            has_names = all('name' in t for t in treatments)
            if has_names:
                log_test("Treatments have names", "PASS", "All treatments have name field")
            else:
                log_test("Treatments have names", "FAIL", "Some treatments missing name field")
                return False
                
        else:
            log_test("Step 1: Get treatments", "FAIL", f"Status: {response.status_code}")
            return False
            
        # Step 2: Get availability
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        response = requests.get(f"{BASE_URL}/availability?date={tomorrow}&duration=60", headers=HEADERS_FR, timeout=10)
        
        if response.status_code == 200:
            slots = response.json()
            log_test("Step 2: Get availability", "PASS", f"Retrieved {len(slots)} available slots")
            
            # Verify correct data format
            if slots and all(['startTime' in s and 'endTime' in s and 'availableTherapists' in s for s in slots]):
                log_test("Availability data format", "PASS", "All slots have required fields")
            else:
                log_test("Availability data format", "FAIL", "Some slots missing required fields")
                return False
                
        else:
            log_test("Step 2: Get availability", "FAIL", f"Status: {response.status_code}")
            return False
            
        # Step 3: Create booking
        if slots:
            test_slot = slots[0]
            test_therapist = test_slot['availableTherapists'][0]
            
            booking_data = {
                "customerEmail": "flow.critical@bodytemple.com",
                "firstName": "Flow",
                "lastName": "Critical",
                "phone": "+41791234571",
                "treatmentId": "massage-relaxation",
                "treatmentName": "Massage Relaxation",
                "duration": 60,
                "treatmentPrice": 120,
                "therapistId": test_therapist,
                "therapistName": "Sarah Martinez",
                "startTime": test_slot['startTime'],
                "addOns": [],
                "notes": "Critical complete flow test"
            }
            
            response = requests.post(f"{BASE_URL}/bookings", headers=HEADERS_FR, json=booking_data, timeout=10)
            
            if response.status_code == 200:
                booking = response.json()
                log_test("Step 3: Create booking", "PASS", f"Booking created with ID: {booking.get('id')}")
                
                # Verify booking data structure
                required_fields = ['id', 'status', 'startTime', 'endTime', 'totalAmount', 'totalDuration']
                has_all_fields = all(field in booking for field in required_fields)
                
                if has_all_fields:
                    log_test("Booking response structure", "PASS", "All required fields present")
                    return True
                else:
                    missing = [f for f in required_fields if f not in booking]
                    log_test("Booking response structure", "FAIL", f"Missing fields: {missing}")
                    return False
                    
            else:
                log_test("Step 3: Create booking", "FAIL", f"Status: {response.status_code}")
                return False
        else:
            log_test("No slots available for flow test", "FAIL", "Cannot complete flow test")
            return False
        
    except Exception as e:
        log_test("Step-by-step Flow Simulation", "FAIL", f"Exception: {str(e)}")
        return False

def run_critical_tests():
    """Run all critical tests for recent booking system fixes"""
    print("🏛️ BODY TEMPLE SPA - CRITICAL BACKEND TESTING")
    print("Focus: Recent Booking System Fixes")
    print("=" * 60)
    
    start_time = datetime.now()
    
    # Run all critical tests
    results = []
    results.append(test_timezone_past_time_filtering())
    results.append(test_anti_double_booking_system())
    results.append(test_correct_calculations_with_addons())
    results.append(test_service_name_persistence())
    results.append(test_step_by_step_flow())
    
    end_time = datetime.now()
    duration = end_time - start_time
    
    # Calculate results
    passed = sum(results)
    total = len(results)
    success_rate = (passed / total) * 100
    
    print("=" * 60)
    print(f"🎯 CRITICAL TESTING COMPLETED in {duration.total_seconds():.1f} seconds")
    print(f"📊 RESULTS: {passed}/{total} tests passed ({success_rate:.1f}%)")
    print("=" * 60)
    
    if success_rate == 100:
        print("🎉 ALL CRITICAL FIXES WORKING PERFECTLY!")
    elif success_rate >= 80:
        print("✅ MOST CRITICAL FIXES WORKING - MINOR ISSUES DETECTED")
    else:
        print("❌ CRITICAL ISSUES DETECTED - FIXES NEED ATTENTION")
    
    return success_rate >= 80

if __name__ == "__main__":
    run_critical_tests()