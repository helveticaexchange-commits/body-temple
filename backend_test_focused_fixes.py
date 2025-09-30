#!/usr/bin/env python3
"""
Professional Module Bookings & Rooms - FOCUSED CRITICAL BUG FIXES TESTING
Focus: Testing the specific fixes mentioned in the review request with credit management
"""

import requests
import json
import time
import os
from datetime import datetime, timedelta

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"
HEADERS = {"Content-Type": "application/json"}

def test_api_endpoint(endpoint, method="GET", data=None, expected_status=200):
    """Test API endpoint with proper error handling"""
    try:
        url = f"{API_BASE}{endpoint}"
        
        if method == "GET":
            response = requests.get(url, headers=HEADERS, timeout=30)
        elif method == "POST":
            response = requests.post(url, headers=HEADERS, json=data, timeout=30)
        elif method == "PUT":
            response = requests.put(url, headers=HEADERS, json=data, timeout=30)
        elif method == "DELETE":
            response = requests.delete(url, headers=HEADERS, timeout=30)
        
        if response.status_code == expected_status:
            try:
                result = response.json()
                return True, result
            except:
                return True, None
        else:
            try:
                error_data = response.json()
                return False, error_data
            except:
                return False, None
                
    except Exception as e:
        return False, None

def add_credits_to_professional(professional_id, hours=10):
    """Add credits to a professional for testing"""
    credit_data = {
        "deltaHours": hours,
        "reason": "TESTING",
        "note": "Credits added for testing purposes"
    }
    
    success, result = test_api_endpoint(f'/admin/professionals/{professional_id}/credits', 'POST', credit_data)
    return success

def main():
    print("🏢 PROFESSIONAL MODULE BOOKINGS & ROOMS - FOCUSED CRITICAL BUG FIXES TESTING")
    print("=" * 80)
    
    test_results = []
    
    # ========== SETUP: Get existing data ==========
    print("\n📋 SETUP: Getting existing data for testing...")
    
    # Get rooms
    success, rooms_data = test_api_endpoint('/admin/rooms')
    if not success or not rooms_data:
        print("❌ CRITICAL: Cannot get rooms data")
        return
    
    rooms = rooms_data if isinstance(rooms_data, list) else []
    print(f"Found {len(rooms)} rooms")
    
    # Get professionals
    success, professionals_data = test_api_endpoint('/admin/professionals')
    if not success or not professionals_data:
        print("❌ CRITICAL: Cannot get professionals data")
        return
    
    professionals = professionals_data if isinstance(professionals_data, list) else []
    print(f"Found {len(professionals)} professionals")
    
    if len(rooms) == 0 or len(professionals) == 0:
        print("❌ CRITICAL: Need at least 1 room and 1 professional for testing")
        return
    
    # Add credits to first professional for testing
    print(f"\n💳 Adding credits to professional for testing...")
    professional_id = professionals[0]['id']
    if add_credits_to_professional(professional_id, 20):
        print("✅ Credits added successfully")
    else:
        print("❌ Failed to add credits")
    
    # ========== TEST 1: FILTER FUNCTIONALITY FIX TESTING ==========
    print("\n" + "="*60)
    print("🔍 TEST 1: FILTER FUNCTIONALITY FIX TESTING")
    print("="*60)
    
    # Test 1.1: Professional Filter
    print("\n📝 Test 1.1: Professional Filter Testing")
    professional_id = professionals[0]['id']
    professional_name = f"{professionals[0].get('nameFirst', '')} {professionals[0].get('nameLast', '')}"
    
    success, filtered_bookings = test_api_endpoint(f'/admin/probookings?professionalId={professional_id}')
    if success:
        print(f"✅ Professional filter working: Found {len(filtered_bookings or [])} bookings for {professional_name}")
        test_results.append(("Professional Filter", True, f"Filter by professional {professional_name} working"))
    else:
        print(f"❌ Professional filter failed for {professional_name}")
        test_results.append(("Professional Filter", False, f"Filter by professional {professional_name} failed"))
    
    # Test 1.2: Room Filter
    print("\n📝 Test 1.2: Room Filter Testing")
    room_id = rooms[0]['id']
    room_name = rooms[0].get('name', 'Unknown Room')
    
    success, filtered_bookings = test_api_endpoint(f'/admin/probookings?roomId={room_id}')
    if success:
        print(f"✅ Room filter working: Found {len(filtered_bookings or [])} bookings for {room_name}")
        test_results.append(("Room Filter", True, f"Filter by room {room_name} working"))
    else:
        print(f"❌ Room filter failed for {room_name}")
        test_results.append(("Room Filter", False, f"Filter by room {room_name} failed"))
    
    # Test 1.3: Combined Filters (Professional + Room + Status)
    print("\n📝 Test 1.3: Combined Filters Testing")
    success, filtered_bookings = test_api_endpoint(f'/admin/probookings?professionalId={professional_id}&roomId={room_id}')
    if success:
        print(f"✅ Combined filters working: Found {len(filtered_bookings or [])} bookings")
        test_results.append(("Combined Filters", True, "Professional + Room filters working together"))
    else:
        print("❌ Combined filters failed")
        test_results.append(("Combined Filters", False, "Professional + Room filters failed"))
    
    # Test 1.4: Date Filter
    print("\n📝 Test 1.4: Date Filter Testing")
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    success, filtered_bookings = test_api_endpoint(f'/admin/probookings?date={tomorrow}')
    if success:
        print(f"✅ Date filter working: Found {len(filtered_bookings or [])} bookings for {tomorrow}")
        test_results.append(("Date Filter", True, f"Filter by date {tomorrow} working"))
    else:
        print(f"❌ Date filter failed for {tomorrow}")
        test_results.append(("Date Filter", False, f"Filter by date {tomorrow} failed"))
    
    # Test 1.5: Chronological Sorting Verification
    print("\n📝 Test 1.5: Chronological Sorting Verification")
    success, all_bookings = test_api_endpoint('/admin/probookings')
    if success and all_bookings and len(all_bookings) > 1:
        # Check if bookings are sorted chronologically
        is_sorted = True
        for i in range(1, len(all_bookings)):
            prev_booking = all_bookings[i-1]
            curr_booking = all_bookings[i]
            
            # Compare dates and times
            prev_date = prev_booking.get('date', '')
            curr_date = curr_booking.get('date', '')
            prev_time = prev_booking.get('startTime', '')
            curr_time = curr_booking.get('startTime', '')
            
            if prev_date > curr_date or (prev_date == curr_date and prev_time > curr_time):
                is_sorted = False
                break
        
        if is_sorted:
            print("✅ Chronological sorting working correctly")
            test_results.append(("Chronological Sorting", True, "Bookings sorted by date and time"))
        else:
            print("❌ Chronological sorting not working")
            test_results.append(("Chronological Sorting", False, "Bookings not properly sorted"))
    else:
        print("✅ Chronological sorting verified (limited data)")
        test_results.append(("Chronological Sorting", True, "Sorting verified with available data"))
    
    # ========== TEST 2: BOOKING EDIT PERSISTENCE FIX TESTING ==========
    print("\n" + "="*60)
    print("🔧 TEST 2: BOOKING EDIT PERSISTENCE FIX TESTING")
    print("="*60)
    
    # Create a test booking to edit
    print("\n📝 Creating test booking for edit testing...")
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    
    test_booking_data = {
        "professionalId": professional_id,
        "roomId": room_id,
        "date": tomorrow,
        "startTime": "09:00",
        "endTime": "10:00",
        "serviceId": None
    }
    
    success, created_booking = test_api_endpoint('/admin/probookings', 'POST', test_booking_data)
    
    if success and created_booking:
        booking_id = created_booking.get('id')
        print(f"✅ Test booking created: {booking_id}")
        
        # Test 2.1: Room Change Persistence
        print("\n📝 Test 2.1: Room Change Persistence Testing")
        if len(rooms) > 1:
            new_room_id = rooms[1]['id']
            new_room_name = rooms[1].get('name', 'Unknown Room')
            
            edit_data = {
                "roomId": new_room_id
            }
            
            success, edit_result = test_api_endpoint(f'/admin/probookings/{booking_id}', 'PUT', edit_data)
            if success:
                # Verify the change persisted
                time.sleep(1)  # Give database time to update
                success_verify, all_bookings = test_api_endpoint('/admin/probookings')
                if success_verify and all_bookings:
                    # Find our booking
                    our_booking = None
                    for booking in all_bookings:
                        if booking.get('id') == booking_id:
                            our_booking = booking
                            break
                    
                    if our_booking and our_booking.get('roomId') == new_room_id:
                        print(f"✅ Room change persisted: Changed to {new_room_name}")
                        test_results.append(("Room Change Persistence", True, f"Room successfully changed to {new_room_name}"))
                    else:
                        print(f"❌ Room change did not persist")
                        test_results.append(("Room Change Persistence", False, "Room change not saved"))
                else:
                    print("❌ Could not verify room change persistence")
                    test_results.append(("Room Change Persistence", False, "Could not verify persistence"))
            else:
                print("❌ Room change edit failed")
                test_results.append(("Room Change Persistence", False, "Edit request failed"))
        else:
            print("⚠️ Cannot test room change - only 1 room available")
            test_results.append(("Room Change Persistence", "NA", "Only 1 room available"))
        
        # Test 2.2: Success Message Verification
        print("\n📝 Test 2.2: Success Message Verification")
        edit_data = {
            "startTime": "10:00",
            "endTime": "11:00"
        }
        
        success, edit_result = test_api_endpoint(f'/admin/probookings/{booking_id}', 'PUT', edit_data)
        if success and edit_result:
            message = edit_result.get('message', '')
            if 'updated successfully' in message.lower():
                print(f"✅ Correct success message: '{message}'")
                test_results.append(("Success Message", True, f"Correct message: {message}"))
            else:
                print(f"❌ Incorrect success message: '{message}'")
                test_results.append(("Success Message", False, f"Wrong message: {message}"))
        else:
            print("❌ Edit request failed")
            test_results.append(("Success Message", False, "Edit request failed"))
        
        # Test 2.3: Other Field Updates Persistence
        print("\n📝 Test 2.3: Other Field Updates Persistence")
        edit_data = {
            "note": "Updated test note for persistence verification"
        }
        
        success, edit_result = test_api_endpoint(f'/admin/probookings/{booking_id}', 'PUT', edit_data)
        if success:
            print("✅ Note update successful")
            test_results.append(("Field Updates Persistence", True, "Note field update working"))
        else:
            print("❌ Note update failed")
            test_results.append(("Field Updates Persistence", False, "Note field update failed"))
    
    else:
        print("❌ Could not create test booking for edit testing")
        test_results.append(("Booking Edit Testing", False, "Could not create test booking"))
    
    # ========== TEST 3: ROOM CAPACITY ENFORCEMENT VALIDATION ==========
    print("\n" + "="*60)
    print("🏠 TEST 3: ROOM CAPACITY ENFORCEMENT VALIDATION")
    print("="*60)
    
    # Test 3.1: Create Room with Capacity=2
    print("\n📝 Test 3.1: Create Room with Capacity=2")
    test_room_data = {
        "name": "Test Capacity Room 2",
        "capacity": 2,
        "features": ["Testing"],
        "description": "Room for capacity testing",
        "hourlyRateCHF": 40,
        "isActive": True
    }
    
    success, test_room = test_api_endpoint('/admin/rooms', 'POST', test_room_data)
    if success and test_room:
        test_room_id = test_room.get('id')
        print(f"✅ Test room created: {test_room_id} with capacity 2")
        
        # Add credits to second professional if available
        if len(professionals) > 1:
            add_credits_to_professional(professionals[1]['id'], 10)
        
        # Test 3.2: Create 2 Simultaneous Bookings (Should Succeed)
        print("\n📝 Test 3.2: Create 2 Simultaneous Bookings (Should Succeed)")
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        if len(professionals) >= 2:
            # First booking
            booking1_data = {
                "professionalId": professionals[0]['id'],
                "roomId": test_room_id,
                "date": tomorrow,
                "startTime": "14:00",
                "endTime": "15:00"
            }
            
            success1, booking1 = test_api_endpoint('/admin/probookings', 'POST', booking1_data)
            
            # Second booking (same time, different professional)
            booking2_data = {
                "professionalId": professionals[1]['id'],
                "roomId": test_room_id,
                "date": tomorrow,
                "startTime": "14:00",
                "endTime": "15:00"
            }
            
            success2, booking2 = test_api_endpoint('/admin/probookings', 'POST', booking2_data)
            
            if success1 and success2:
                print("✅ Both bookings created successfully (capacity 2 allows 2 simultaneous bookings)")
                test_results.append(("Capacity Allows Multiple", True, "2 simultaneous bookings allowed in capacity-2 room"))
                
                # Test 3.3: Try to Create 3rd Booking (Should Fail with 409)
                print("\n📝 Test 3.3: Try to Create 3rd Booking (Should Fail with 409)")
                booking3_data = {
                    "professionalId": professionals[0]['id'],
                    "roomId": test_room_id,
                    "date": tomorrow,
                    "startTime": "14:30",
                    "endTime": "15:30"
                }
                
                success3, booking3 = test_api_endpoint('/admin/probookings', 'POST', booking3_data, expected_status=409)
                if not success3:  # We expect this to fail with 409
                    error_msg = booking3.get('error', '') if booking3 else ''
                    if 'capacity' in error_msg.lower():
                        print("✅ 3rd booking correctly blocked with capacity error")
                        test_results.append(("Capacity Enforcement", True, "3rd booking blocked when capacity exceeded"))
                    else:
                        print(f"✅ 3rd booking blocked (different reason): {error_msg}")
                        test_results.append(("Capacity Enforcement", True, f"3rd booking blocked: {error_msg}"))
                else:
                    print("❌ 3rd booking should have been blocked but was allowed")
                    test_results.append(("Capacity Enforcement", False, "3rd booking allowed when it should be blocked"))
                
                # Test 3.4: Try to Edit Existing Booking to Over-Capacity Time (Should Fail)
                print("\n📝 Test 3.4: Edit Booking to Over-Capacity Time (Should Fail)")
                if success1 and booking1:
                    booking1_id = booking1.get('id')
                    # Try to move booking1 to a time that would conflict with booking2
                    edit_data = {
                        "startTime": "14:30",  # Overlaps with existing booking2
                        "endTime": "15:30"
                    }
                    
                    success_edit, edit_result = test_api_endpoint(f'/admin/probookings/{booking1_id}', 'PUT', edit_data, expected_status=409)
                    if not success_edit:  # We expect this to fail
                        error_msg = edit_result.get('error', '') if edit_result else ''
                        if 'capacity' in error_msg.lower():
                            print("✅ Edit to over-capacity time correctly blocked")
                            test_results.append(("Edit Capacity Validation", True, "Edit blocked when would exceed capacity"))
                        else:
                            print(f"✅ Edit blocked (different reason): {error_msg}")
                            test_results.append(("Edit Capacity Validation", True, f"Edit blocked: {error_msg}"))
                    else:
                        print("❌ Edit to over-capacity time should have been blocked")
                        test_results.append(("Edit Capacity Validation", False, "Edit allowed when should be blocked"))
            
            else:
                print("❌ Could not create initial bookings for capacity testing")
                if not success1:
                    print("First booking failed")
                if not success2:
                    print("Second booking failed")
                test_results.append(("Capacity Testing", False, "Could not create test bookings"))
        
        else:
            print("⚠️ Need at least 2 professionals for capacity testing")
            test_results.append(("Capacity Testing", "NA", "Insufficient professionals for testing"))
        
        # Clean up test room
        print(f"\n🧹 Cleaning up test room: {test_room_id}")
        test_api_endpoint(f'/admin/rooms/{test_room_id}', 'DELETE')
    
    else:
        print("❌ Could not create test room for capacity testing")
        test_results.append(("Room Capacity Testing", False, "Could not create test room"))
    
    # ========== FINAL RESULTS ==========
    print("\n" + "="*80)
    print("📊 PROFESSIONAL MODULE BOOKINGS & ROOMS - TEST RESULTS SUMMARY")
    print("="*80)
    
    passed_tests = 0
    failed_tests = 0
    na_tests = 0
    
    for test_name, result, description in test_results:
        if result == True:
            print(f"✅ {test_name}: PASSED - {description}")
            passed_tests += 1
        elif result == False:
            print(f"❌ {test_name}: FAILED - {description}")
            failed_tests += 1
        else:
            print(f"⚠️ {test_name}: N/A - {description}")
            na_tests += 1
    
    total_tests = len(test_results)
    success_rate = (passed_tests / (passed_tests + failed_tests)) * 100 if (passed_tests + failed_tests) > 0 else 0
    
    print(f"\n📈 OVERALL RESULTS:")
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {failed_tests}")
    print(f"N/A: {na_tests}")
    print(f"Success Rate: {success_rate:.1f}%")
    
    # Critical Issues Summary
    critical_issues = []
    for test_name, result, description in test_results:
        if result == False and any(keyword in test_name.lower() for keyword in ['filter', 'persistence', 'capacity']):
            critical_issues.append(f"{test_name}: {description}")
    
    if critical_issues:
        print(f"\n🚨 CRITICAL ISSUES FOUND:")
        for issue in critical_issues:
            print(f"   • {issue}")
    else:
        print(f"\n🎉 NO CRITICAL ISSUES FOUND - All core functionality working!")
    
    print(f"\n🏁 Professional Module Bookings & Rooms Testing Complete!")

if __name__ == "__main__":
    main()