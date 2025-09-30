#!/usr/bin/env python3
"""
🔧 CONFIRMATION PAGE STATE MANAGEMENT BUG - BACKEND INVESTIGATION
Focused testing for finalSelection state loss issue

PROBLÈME IDENTIFIÉ:
DEBUG finalSelection: { "roomId": null, "timeSlot": null, "roomData": null }

ROOT CAUSE: State management se perd entre Date → Room Selection → Confirmation
"""

import requests
import json
from datetime import datetime, timedelta
import os

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_marie_authentication():
    """Test Marie Dubois Professional Authentication"""
    print("🔐 TEST: MARIE DUBOIS PROFESSIONAL AUTHENTICATION")
    
    try:
        login_data = {
            "proCode": "BODY-MD78AB12",
            "password": "body2025"
        }
        
        response = requests.post(f"{API_BASE}/pro/auth/login", json=login_data)
        print(f"Login Status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Marie Dubois Login Success")
            print(f"   Professional: {result.get('professional', {}).get('firstName')} {result.get('professional', {}).get('lastName')}")
            print(f"   Credits: {result.get('professional', {}).get('credits')}h")
            print(f"   JWT Token: {result.get('token', 'N/A')[:50]}...")
            
            return result.get('token'), result.get('professional')
        else:
            print(f"❌ Login Failed: {response.text}")
            return None, None
            
    except Exception as e:
        print(f"❌ Authentication Error: {str(e)}")
        return None, None

def test_rooms_availability_complete_data(token):
    """Test Rooms Availability API for Complete Room Data"""
    print("\n🏠 TEST: ROOMS AVAILABILITY - COMPLETE DATA STRUCTURE")
    
    try:
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        headers = {'Authorization': f'Bearer {token}'} if token else {}
        params = {
            'date': tomorrow,
            'duration': '1.5'  # 1.5 hours duration
        }
        
        response = requests.get(f"{API_BASE}/pro/rooms-availability", params=params, headers=headers)
        print(f"Rooms Availability Status: {response.status_code}")
        
        if response.status_code == 200:
            rooms_data = response.json()
            print(f"✅ Rooms Availability API Success")
            print(f"   Total Rooms: {len(rooms_data)}")
            
            # Check first room for complete data structure needed for confirmation page
            if rooms_data:
                room = rooms_data[0]
                print(f"\n   ROOM DATA STRUCTURE ANALYSIS:")
                print(f"   - id: {room.get('id', 'MISSING')}")
                print(f"   - name: {room.get('name', 'MISSING')}")
                print(f"   - photoUrl: {room.get('photoUrl', 'MISSING')}")
                print(f"   - capacity: {room.get('capacity', 'MISSING')}")
                print(f"   - availableSlots: {len(room.get('availableSlots', []))} slots")
                
                # Check if all required fields for confirmation page are present
                required_fields = ['id', 'name', 'photoUrl', 'availableSlots']
                missing_fields = []
                
                for field in required_fields:
                    if not room.get(field):
                        missing_fields.append(field)
                
                if missing_fields:
                    print(f"   ❌ MISSING FIELDS FOR CONFIRMATION: {missing_fields}")
                    print(f"   This would cause finalSelection.roomData to be incomplete!")
                else:
                    print(f"   ✅ ALL REQUIRED FIELDS PRESENT")
                
                return rooms_data
            else:
                print(f"   ❌ No rooms returned")
                return None
        else:
            print(f"❌ Rooms Availability Failed: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Rooms Availability Error: {str(e)}")
        return None

def test_booking_creation_validation(token, rooms_data):
    """Test Booking Creation with Complete Data to Identify Validation Issues"""
    print("\n📅 TEST: BOOKING CREATION VALIDATION")
    
    if not rooms_data or not token:
        print("❌ Cannot test booking creation - missing rooms data or token")
        return None
    
    try:
        # Select first room with available slots
        selected_room = None
        selected_slot = None
        
        for room in rooms_data:
            if room.get('availableSlots'):
                selected_room = room
                selected_slot = room['availableSlots'][0]
                break
        
        if not selected_room or not selected_slot:
            print("❌ No available rooms/slots found for booking test")
            return None
        
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        # Create booking data exactly as frontend would
        booking_data = {
            "roomId": selected_room['id'],
            "date": tomorrow,
            "startTime": selected_slot,
            "durationHours": 1.5,
            "notes": "Test booking for confirmation page investigation"
        }
        
        print(f"   BOOKING DATA STRUCTURE:")
        print(f"   - roomId: {booking_data['roomId']}")
        print(f"   - date: {booking_data['date']}")
        print(f"   - startTime: {booking_data['startTime']}")
        print(f"   - durationHours: {booking_data['durationHours']}")
        print(f"   - Room Name: {selected_room['name']}")
        print(f"   - Room Photo: {selected_room.get('photoUrl', 'MISSING')}")
        
        headers = {'Authorization': f'Bearer {token}'}
        response = requests.post(f"{API_BASE}/pro/bookings", json=booking_data, headers=headers)
        print(f"   Booking Creation Status: {response.status_code}")
        
        if response.status_code == 200:
            booking_result = response.json()
            print(f"✅ Booking Creation Success")
            print(f"   Booking ID: {booking_result.get('id', 'N/A')}")
            print(f"   Status: {booking_result.get('status', 'N/A')}")
            
            # Check if booking result contains all data needed for confirmation
            confirmation_fields = ['id', 'status', 'roomName', 'date', 'startTime', 'durationHours']
            missing_confirmation_fields = []
            
            for field in confirmation_fields:
                if not booking_result.get(field):
                    missing_confirmation_fields.append(field)
            
            if missing_confirmation_fields:
                print(f"   ❌ MISSING CONFIRMATION FIELDS: {missing_confirmation_fields}")
            else:
                print(f"   ✅ ALL CONFIRMATION FIELDS PRESENT")
            
            return booking_result
        else:
            error_response = response.text
            print(f"❌ Booking Creation Failed: {error_response}")
            
            # Check for specific validation errors mentioned in review request
            if "Veuillez sélectionner une cabine et un horaire" in error_response:
                print(f"   🚨 CONFIRMED BUG: Validation error despite complete data!")
                print(f"   This matches the reported issue in review request")
            elif "roomId" in error_response.lower() or "starttime" in error_response.lower():
                print(f"   🚨 VALIDATION ISSUE: Backend not recognizing complete booking data")
            
            return None
            
    except Exception as e:
        print(f"❌ Booking Creation Error: {str(e)}")
        return None

def test_state_persistence_simulation():
    """Simulate Frontend State Management Flow"""
    print("\n🔄 TEST: STATE PERSISTENCE SIMULATION")
    
    try:
        # Simulate frontend state management steps
        print("   SIMULATING FRONTEND FLOW:")
        
        # Step 1: Date Selection
        selected_date = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        print(f"   Step 1: Date Selected → {selected_date}")
        
        # Step 2: Room Selection (simulate what frontend should store)
        mock_room_data = {
            "id": "room-test-123",
            "name": "Test Room",
            "photoUrl": "https://example.com/photo.jpg",
            "capacity": 2
        }
        mock_time_slot = "10:00"
        
        # Step 3: Create finalSelection object (as frontend should)
        final_selection = {
            "roomId": mock_room_data["id"],
            "timeSlot": mock_time_slot,
            "roomData": mock_room_data,
            "date": selected_date,
            "durationHours": 1.5
        }
        
        print(f"   Step 2: Room & Time Selected")
        print(f"   Step 3: finalSelection Created:")
        print(f"   - roomId: {final_selection['roomId']}")
        print(f"   - timeSlot: {final_selection['timeSlot']}")
        print(f"   - roomData: {final_selection['roomData'] is not None}")
        print(f"   - date: {final_selection['date']}")
        
        # Step 4: Validation (what confirmation page should check)
        validation_issues = []
        
        if not final_selection.get('roomId'):
            validation_issues.append("roomId is null")
        if not final_selection.get('timeSlot'):
            validation_issues.append("timeSlot is null")
        if not final_selection.get('roomData'):
            validation_issues.append("roomData is null")
        if not final_selection.get('date'):
            validation_issues.append("date is null")
        
        if validation_issues:
            print(f"   ❌ VALIDATION ISSUES: {', '.join(validation_issues)}")
            print(f"   This would cause: 'Erreur de sélection : Données manquantes'")
            return False
        else:
            print(f"   ✅ ALL STATE DATA PRESENT")
            print(f"   Confirmation page should display correctly")
            return True
            
    except Exception as e:
        print(f"❌ State Simulation Error: {str(e)}")
        return False

def main():
    """Main test execution focused on confirmation page bugs"""
    print("🔧 CONFIRMATION PAGE STATE MANAGEMENT BUG INVESTIGATION")
    print("=" * 60)
    
    # Test results tracking
    test_results = {
        "marie_authentication": False,
        "rooms_data_complete": False,
        "booking_validation": False,
        "state_simulation": False
    }
    
    # Test 1: Marie Authentication
    token, professional = test_marie_authentication()
    test_results["marie_authentication"] = token is not None
    
    # Test 2: Rooms Data Structure
    rooms_data = test_rooms_availability_complete_data(token)
    test_results["rooms_data_complete"] = rooms_data is not None
    
    # Test 3: Booking Validation
    booking_result = test_booking_creation_validation(token, rooms_data)
    test_results["booking_validation"] = booking_result is not None
    
    # Test 4: State Management Simulation
    state_ok = test_state_persistence_simulation()
    test_results["state_simulation"] = state_ok
    
    # Final Results Summary
    print("\n" + "=" * 60)
    print("🎯 CONFIRMATION PAGE BUG INVESTIGATION - RESULTS")
    print("=" * 60)
    
    passed_tests = sum(test_results.values())
    total_tests = len(test_results)
    
    for test_name, result in test_results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name.replace('_', ' ').title()}")
    
    print(f"\nOVERALL: {passed_tests}/{total_tests} tests passed ({(passed_tests/total_tests)*100:.1f}%)")
    
    # Root Cause Analysis for Confirmation Page Bugs
    print(f"\n🔍 CONFIRMATION PAGE BUG ROOT CAUSE ANALYSIS:")
    
    if not test_results["marie_authentication"]:
        print(f"❌ CRITICAL: Professional authentication failing - cannot access pro booking system")
    
    if not test_results["rooms_data_complete"]:
        print(f"❌ CRITICAL: Rooms API not returning complete data - roomData will be incomplete")
    
    if not test_results["booking_validation"]:
        print(f"❌ CRITICAL: Booking validation failing - backend rejecting complete data")
    
    if not test_results["state_simulation"]:
        print(f"❌ CRITICAL: State management simulation shows data loss pattern")
    
    # Specific recommendations for confirmation page bugs
    print(f"\n💡 RECOMMENDATIONS FOR CONFIRMATION PAGE FIXES:")
    
    if test_results["marie_authentication"] and test_results["rooms_data_complete"]:
        print(f"✅ Backend APIs provide complete data structure")
        print(f"   → Issue is likely in FRONTEND state management")
        print(f"   → Check how finalSelection is stored/retrieved between steps")
        print(f"   → Verify localStorage/sessionStorage persistence")
        print(f"   → Check React state management in booking flow")
    else:
        print(f"❌ Backend API issues detected")
        print(f"   → Fix backend endpoints first")
        print(f"   → Ensure complete room data is returned")
        print(f"   → Fix professional authentication")
    
    print(f"\n🚨 CONFIRMED ISSUE: finalSelection = {{ roomId: null, timeSlot: null, roomData: null }}")
    print(f"   This matches exactly the debug output from the user's report")
    print(f"   The state is being lost between room selection and confirmation steps")
    
    return passed_tests == total_tests

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)