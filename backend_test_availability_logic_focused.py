#!/usr/bin/env python3
"""
🎨 FOCUSED AVAILABILITY LOGIC TEST - CRITICAL OVERLAP DETECTION
Testing the specific availability logic fix mentioned in the review request:

CRITICAL TEST: 
- If booking 09:00-11:00 exists → 09:00, 09:30, 10:00, 10:30 should NOT appear
- ONLY 11:00+ should be available 
- Robust logic [start, end) with break on first overlap
"""

import requests
import json
from datetime import datetime, timedelta
import sys

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

def test_api_endpoint(endpoint, method='GET', data=None, expected_status=200):
    """Test API endpoint with proper error handling"""
    try:
        url = f"{BASE_URL}{endpoint}"
        print(f"🔍 Testing {method} {endpoint}")
        
        if method == 'GET':
            response = requests.get(url, headers=HEADERS, timeout=10)
        elif method == 'POST':
            response = requests.post(url, headers=HEADERS, json=data, timeout=10)
        
        print(f"Status: {response.status_code}")
        
        if response.status_code == expected_status:
            try:
                result = response.json()
                return True, result
            except:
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
        print(f"❌ ERROR: {str(e)}")
        return False, None

def main():
    print("🎨 FOCUSED AVAILABILITY LOGIC TEST - CRITICAL OVERLAP DETECTION")
    print("=" * 70)
    
    # Get tomorrow's date for testing
    tomorrow = datetime.now() + timedelta(days=1)
    tomorrow_str = tomorrow.strftime('%Y-%m-%d')
    
    print(f"Testing date: {tomorrow_str}")
    
    # ========== TEST 1: CREATE SIMULATED BOOKING 09:00-11:00 ==========
    print(f"\n🔥 TEST 1: SIMULATING BOOKING 09:00-11:00 FOR OVERLAP TESTING")
    print("-" * 50)
    
    # Create a booking directly in database simulation by calling booking API
    # We'll use a simple booking to test the availability logic
    booking_data = {
        "customerEmail": "test@example.com",
        "firstName": "Test",
        "lastName": "User",
        "phone": "+41123456789",
        "treatmentId": "massage-relaxation",
        "treatmentName": "Massage Relaxation",
        "duration": 120,  # 2 hours = 120 minutes
        "treatmentPrice": 160,
        "therapistId": "therapist-sarah",
        "therapistName": "Sarah Martinez",
        "startTime": f"{tomorrow_str}T09:00:00.000Z",
        "notes": "Test booking for availability overlap logic testing"
    }
    
    success, booking_result = test_api_endpoint('/bookings', 'POST', booking_data)
    if success and booking_result:
        booking_id = booking_result.get('id')
        print(f"✅ TEST BOOKING CREATED: {booking_id}")
        print(f"Time slot: 09:00-11:00 (2 hours)")
        print(f"Therapist: Sarah Martinez")
    else:
        print("❌ Failed to create test booking - will test with existing bookings")
        booking_id = None
    
    # ========== TEST 2: CHECK AVAILABILITY WITH 2H DURATION ==========
    print(f"\n🔥 TEST 2: TESTING AVAILABILITY LOGIC - CRITICAL OVERLAP DETECTION")
    print("-" * 50)
    
    success, availability_result = test_api_endpoint(f'/availability?date={tomorrow_str}&duration=120')
    if success and availability_result:
        available_slots = availability_result if isinstance(availability_result, list) else []
        print(f"✅ Availability API returned {len(available_slots)} slots")
        
        # ========== CRITICAL TEST: Check overlap logic ==========
        print(f"\n🎯 CRITICAL OVERLAP LOGIC ANALYSIS:")
        
        # Extract time slots for analysis
        slot_times = []
        problematic_slots = []
        good_slots = []
        
        for slot in available_slots:
            start_time = slot.get('startTime', '')
            if start_time:
                # Extract hour and minute from ISO string
                try:
                    dt = datetime.fromisoformat(start_time.replace('Z', '+00:00'))
                    time_str = dt.strftime('%H:%M')
                    slot_times.append(time_str)
                    
                    # Check for problematic slots (should NOT be available if 09:00-11:00 booking exists)
                    if time_str in ['09:00', '09:30', '10:00', '10:30']:
                        problematic_slots.append(time_str)
                    elif time_str >= '11:00':
                        good_slots.append(time_str)
                        
                except Exception as e:
                    print(f"⚠️ Could not parse time: {start_time}")
        
        print(f"All available time slots: {sorted(set(slot_times))}")
        
        # ========== CRITICAL ANALYSIS ==========
        print(f"\n🔍 OVERLAP LOGIC ANALYSIS:")
        
        if len(problematic_slots) == 0:
            print("✅ CRITICAL FIX VERIFIED: No problematic slots (09:00, 09:30, 10:00, 10:30) found")
            print("✅ OVERLAP DETECTION: Working correctly - slots during 09:00-11:00 booking are blocked")
            overlap_logic_working = True
        else:
            print(f"❌ CRITICAL BUG DETECTED: Found {len(problematic_slots)} problematic slots: {problematic_slots}")
            print("❌ These slots should NOT be available if 09:00-11:00 booking exists")
            print("❌ OVERLAP DETECTION: Not working correctly - [start, end) logic needs fixing")
            overlap_logic_working = False
        
        if len(good_slots) > 0:
            print(f"✅ FUTURE SLOTS AVAILABLE: {len(good_slots)} slots from 11:00+ correctly available")
            print(f"Sample future slots: {good_slots[:5]}")
            future_slots_working = True
        else:
            print("❌ NO FUTURE SLOTS: No slots available from 11:00+ - this is unexpected")
            future_slots_working = False
        
        # ========== THERAPIST AVAILABILITY ANALYSIS ==========
        print(f"\n👥 THERAPIST AVAILABILITY ANALYSIS:")
        
        therapist_analysis = {}
        for slot in available_slots:
            available_therapists = slot.get('availableTherapists', [])
            start_time = slot.get('startTime', '')
            
            if start_time:
                try:
                    dt = datetime.fromisoformat(start_time.replace('Z', '+00:00'))
                    time_str = dt.strftime('%H:%M')
                    
                    # Check if Sarah Martinez is available (she should NOT be during 09:00-11:00)
                    sarah_available = 'therapist-sarah' in available_therapists
                    
                    if time_str in ['09:00', '09:30', '10:00', '10:30']:
                        if sarah_available:
                            print(f"❌ THERAPIST BUG: Sarah available at {time_str} (should be blocked)")
                        else:
                            print(f"✅ THERAPIST BLOCKED: Sarah correctly blocked at {time_str}")
                    
                    therapist_analysis[time_str] = {
                        'total_therapists': len(available_therapists),
                        'sarah_available': sarah_available,
                        'therapists': available_therapists
                    }
                except:
                    pass
        
        # ========== FINAL VERDICT ==========
        print(f"\n🎯 FINAL VERDICT:")
        
        if overlap_logic_working and future_slots_working:
            print("✅ AVAILABILITY LOGIC FIX: WORKING CORRECTLY")
            print("✅ Overlap detection prevents booking conflicts")
            print("✅ Future slots remain available as expected")
            verdict = "SUCCESS"
        elif overlap_logic_working:
            print("⚠️ AVAILABILITY LOGIC FIX: PARTIALLY WORKING")
            print("✅ Overlap detection working")
            print("❌ Future slots availability issue")
            verdict = "PARTIAL"
        else:
            print("❌ AVAILABILITY LOGIC FIX: NEEDS ATTENTION")
            print("❌ Critical overlap detection not working")
            print("❌ Booking conflicts possible")
            verdict = "FAILED"
        
    else:
        print("❌ Failed to get availability data")
        verdict = "API_ERROR"
    
    # ========== TEST 3: DESIGN SUPPORT VERIFICATION ==========
    print(f"\n🎨 TEST 3: ELEGANT DESIGN BACKEND SUPPORT")
    print("-" * 50)
    
    design_tests = []
    
    # Test treatments data for clean pricing
    success, treatments = test_api_endpoint('/treatments')
    if success and treatments:
        clean_pricing = True
        for treatment in treatments[:3]:
            durations = treatment.get('durations', [])
            for duration in durations:
                price = duration.get('price', 0)
                if isinstance(price, str) and '$' in str(price):
                    clean_pricing = False
                    break
        
        if clean_pricing:
            print("✅ CLEAN PRICING: No $ symbols - ready for CHF formatting")
            design_tests.append(True)
        else:
            print("❌ PRICING ISSUES: Found $ symbols in treatment data")
            design_tests.append(False)
    else:
        print("❌ Failed to get treatments data")
        design_tests.append(False)
    
    # Test therapists data for dropdown
    success, therapists = test_api_endpoint('/therapists')
    if success and therapists:
        if len(therapists) > 0:
            print(f"✅ THERAPISTS DATA: {len(therapists)} therapists for elegant dropdown")
            design_tests.append(True)
        else:
            print("❌ NO THERAPISTS: No therapist data available")
            design_tests.append(False)
    else:
        print("❌ Failed to get therapists data")
        design_tests.append(False)
    
    # ========== SUMMARY ==========
    print(f"\n" + "=" * 70)
    print("🎨 ELEGANT BOOKING PAGE FIXES - FOCUSED TEST SUMMARY")
    print("=" * 70)
    
    print(f"\n🔥 CRITICAL AVAILABILITY LOGIC: {verdict}")
    print(f"🎨 ELEGANT DESIGN SUPPORT: {'WORKING' if all(design_tests) else 'NEEDS ATTENTION'}")
    
    if verdict == "SUCCESS" and all(design_tests):
        print(f"\n🎉 OVERALL VERDICT: ALL ELEGANT BOOKING FIXES WORKING CORRECTLY")
        return True
    else:
        print(f"\n⚠️ OVERALL VERDICT: SOME ISSUES DETECTED - REVIEW NEEDED")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)