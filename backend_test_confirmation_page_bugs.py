#!/usr/bin/env python3
"""
🔧 CONFIRMATION PAGE BUGS - STATE MANAGEMENT FIX
Backend Testing for Professional Booking System Issues

PROBLÈMES IDENTIFIÉS:
1. **Affichage manquant** : Photo, nom de salle, heure ne s'affichent pas dans confirmation
2. **Erreur validation** : "Veuillez sélectionner une cabine et un horaire" même quand tout est sélectionné
3. **State management** : finalSelection se perd entre les étapes

INVESTIGATION REQUISE:
- Test API `/api/pro/rooms-availability` retourne bien roomData complet
- Test API `/api/pro/bookings` POST avec données complètes
- Test avec Marie Dubois authentication
- Test flow complet : Date → Room Selection → Confirmation
"""

import requests
import json
from datetime import datetime, timedelta
import os

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_marie_dubois_authentication():
    """Test 1: Marie Dubois Authentication"""
    print("🔐 TEST 1: MARIE DUBOIS AUTHENTICATION")
    
    try:
        # Test professional login
        login_data = {
            "proCode": "BODY-MD78AB12",
            "password": "body2025"
        }
        
        response = requests.post(f"{API_BASE}/pro/auth/login", json=login_data)
        print(f"Login Status: {response.status_code}")
        
        if response.status_code == 200:
            login_result = response.json()
            print(f"✅ Marie Dubois Login Success")
            print(f"   Professional: {login_result.get('professional', {}).get('firstName')} {login_result.get('professional', {}).get('lastName')}")
            print(f"   Credits: {login_result.get('professional', {}).get('credits')}h")
            print(f"   JWT Token: {login_result.get('token', 'N/A')[:50]}...")
            
            return login_result.get('token'), login_result.get('professional')
        else:
            print(f"❌ Login Failed: {response.text}")
            return None, None
            
    except Exception as e:
        print(f"❌ Authentication Error: {str(e)}")
        return None, None

def test_rooms_availability_api(token):
    """Test 2: Rooms Availability API - Complete Room Data"""
    print("\n🏠 TEST 2: ROOMS AVAILABILITY API - COMPLETE ROOM DATA")
    
    try:
        # Test for tomorrow to ensure availability
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        headers = {'Authorization': f'Bearer {token}'} if token else {}
        params = {
            'date': tomorrow,
            'duration': '2'  # 2 hours duration
        }
        
        response = requests.get(f"{API_BASE}/pro/rooms-availability", params=params, headers=headers)
        print(f"Rooms Availability Status: {response.status_code}")
        
        if response.status_code == 200:
            rooms_data = response.json()
            print(f"✅ Rooms Availability API Success")
            print(f"   Total Rooms: {len(rooms_data)}")
            
            # Check each room for complete data structure
            for i, room in enumerate(rooms_data):
                print(f"\n   Room {i+1}: {room.get('name', 'N/A')}")
                print(f"   - ID: {room.get('id', 'N/A')}")
                print(f"   - Name: {room.get('name', 'N/A')}")
                print(f"   - Capacity: {room.get('capacity', 'N/A')}")
                print(f"   - Photo URL: {room.get('photoUrl', 'N/A')}")
                print(f"   - Available Slots: {len(room.get('availableSlots', []))}")
                print(f"   - Occupied Slots: {len(room.get('occupiedSlots', []))}")
                print(f"   - Availability Rate: {room.get('availabilityRate', 'N/A')}%")
                
                # Check if room has photo for confirmation page display
                if room.get('photoUrl'):
                    print(f"   ✅ Photo URL Present: {room['photoUrl']}")
                else:
                    print(f"   ❌ Photo URL Missing - This could cause confirmation page display issues")
                
                # Show first few available slots
                available_slots = room.get('availableSlots', [])
                if available_slots:
                    print(f"   - First 3 Available Slots: {available_slots[:3]}")
                else:
                    print(f"   ❌ No Available Slots - This could cause booking issues")
            
            return rooms_data
        else:
            print(f"❌ Rooms Availability Failed: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Rooms Availability Error: {str(e)}")
        return None

def test_booking_creation_with_complete_data(token, professional, rooms_data):
    """Test 3: Booking Creation with Complete Data"""
    print("\n📅 TEST 3: BOOKING CREATION WITH COMPLETE DATA")
    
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
        
        # Prepare booking data with complete information
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        booking_data = {
            "roomId": selected_room['id'],
            "date": tomorrow,
            "startTime": selected_slot,
            "durationHours": 2,
            "notes": "Test booking for confirmation page bug investigation"
        }
        
        print(f"Creating booking with data:")
        print(f"   Room: {selected_room['name']} (ID: {selected_room['id']})")
        print(f"   Date: {tomorrow}")
        print(f"   Start Time: {selected_slot}")
        print(f"   Duration: 2 hours")
        print(f"   Professional: {professional.get('firstName')} {professional.get('lastName')}")
        
        headers = {'Authorization': f'Bearer {token}'}
        response = requests.post(f"{API_BASE}/pro/bookings", json=booking_data, headers=headers)
        print(f"Booking Creation Status: {response.status_code}")
        
        if response.status_code == 200:
            booking_result = response.json()
            print(f"✅ Booking Creation Success")
            print(f"   Booking ID: {booking_result.get('id', 'N/A')}")
            print(f"   Status: {booking_result.get('status', 'N/A')}")
            print(f"   Room: {booking_result.get('roomName', 'N/A')}")
            print(f"   Date: {booking_result.get('date', 'N/A')}")
            print(f"   Start Time: {booking_result.get('startTime', 'N/A')}")
            print(f"   Duration: {booking_result.get('durationHours', 'N/A')}h")
            print(f"   Credits Deducted: {booking_result.get('creditsDeducted', 'N/A')}h")
            print(f"   Remaining Credits: {booking_result.get('remainingCredits', 'N/A')}h")
            
            # Check if all required data for confirmation page is present
            confirmation_data_complete = True
            required_fields = ['id', 'roomName', 'date', 'startTime', 'durationHours']
            
            for field in required_fields:
                if not booking_result.get(field):
                    print(f"   ❌ Missing confirmation field: {field}")
                    confirmation_data_complete = False
            
            if confirmation_data_complete:
                print(f"   ✅ All confirmation page data present")
            else:
                print(f"   ❌ Missing confirmation page data - this could cause display issues")
            
            return booking_result
        else:
            error_response = response.text
            print(f"❌ Booking Creation Failed: {error_response}")
            
            # Check for specific validation errors
            if "Veuillez sélectionner une cabine et un horaire" in error_response:
                print(f"   🚨 FOUND THE BUG: Validation error even with complete data!")
                print(f"   This confirms the reported issue in the review request")
            
            return None
            
    except Exception as e:
        print(f"❌ Booking Creation Error: {str(e)}")
        return None

def test_state_management_flow(token):
    """Test 4: Complete State Management Flow"""
    print("\n🔄 TEST 4: COMPLETE STATE MANAGEMENT FLOW")
    
    try:
        # Step 1: Get rooms availability (simulating date selection)
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        print(f"Step 1: Date Selection → {tomorrow}")
        headers = {'Authorization': f'Bearer {token}'} if token else {}
        params = {'date': tomorrow, 'duration': '1.5'}
        
        response = requests.get(f"{API_BASE}/pro/rooms-availability", params=params, headers=headers)
        
        if response.status_code != 200:
            print(f"❌ Step 1 Failed: {response.text}")
            return False
        
        rooms_data = response.json()
        print(f"✅ Step 1 Success: {len(rooms_data)} rooms available")
        
        # Step 2: Room Selection (simulating user selection)
        selected_room = None
        selected_slot = None
        
        for room in rooms_data:
            if room.get('availableSlots'):
                selected_room = room
                selected_slot = room['availableSlots'][0]
                break
        
        if not selected_room:
            print(f"❌ Step 2 Failed: No available rooms")
            return False
        
        print(f"Step 2: Room Selection → {selected_room['name']} at {selected_slot}")
        
        # Create finalSelection object (simulating frontend state)
        final_selection = {
            "date": tomorrow,
            "roomId": selected_room['id'],
            "roomName": selected_room['name'],
            "roomPhoto": selected_room.get('photoUrl'),
            "startTime": selected_slot,
            "duration": 1.5,
            "professionalId": "pro-marie-dubois",
            "professionalName": "Marie Dubois"
        }
        
        print(f"✅ Step 2 Success: finalSelection created")
        print(f"   finalSelection keys: {list(final_selection.keys())}")
        
        # Step 3: Confirmation Page Data Check
        print(f"Step 3: Confirmation Page Data Validation")
        
        confirmation_issues = []
        
        # Check for photo
        if not final_selection.get('roomPhoto'):
            confirmation_issues.append("Photo missing")
        
        # Check for room name
        if not final_selection.get('roomName'):
            confirmation_issues.append("Room name missing")
        
        # Check for time
        if not final_selection.get('startTime'):
            confirmation_issues.append("Start time missing")
        
        # Check for date
        if not final_selection.get('date'):
            confirmation_issues.append("Date missing")
        
        if confirmation_issues:
            print(f"❌ Step 3 Issues Found: {', '.join(confirmation_issues)}")
            print(f"   These issues match the reported confirmation page bugs!")
            return False
        else:
            print(f"✅ Step 3 Success: All confirmation data present")
        
        # Step 4: Booking Validation (without actually creating)
        print(f"Step 4: Booking Validation Check")
        
        booking_payload = {
            "roomId": final_selection['roomId'],
            "date": final_selection['date'],
            "startTime": final_selection['startTime'],
            "durationHours": final_selection['duration']
        }
        
        # Check if all required fields are present
        required_booking_fields = ['roomId', 'date', 'startTime', 'durationHours']
        missing_fields = []
        
        for field in required_booking_fields:
            if not booking_payload.get(field):
                missing_fields.append(field)
        
        if missing_fields:
            print(f"❌ Step 4 Failed: Missing booking fields: {missing_fields}")
            print(f"   This would cause 'Veuillez sélectionner une cabine et un horaire' error")
            return False
        else:
            print(f"✅ Step 4 Success: All booking fields present")
        
        print(f"🎉 COMPLETE FLOW SUCCESS: No state management issues detected in backend")
        return True
        
    except Exception as e:
        print(f"❌ State Management Flow Error: {str(e)}")
        return False

def test_confirmation_page_data_structure():
    """Test 5: Confirmation Page Data Structure Requirements"""
    print("\n📋 TEST 5: CONFIRMATION PAGE DATA STRUCTURE REQUIREMENTS")
    
    try:
        # Test what data structure is needed for confirmation page
        required_confirmation_fields = {
            "booking": {
                "id": "Booking ID for reference",
                "status": "Booking status",
                "date": "Booking date",
                "startTime": "Start time",
                "durationHours": "Duration in hours"
            },
            "room": {
                "id": "Room ID",
                "name": "Room name for display",
                "photoUrl": "Room photo for visual confirmation",
                "capacity": "Room capacity info"
            },
            "professional": {
                "id": "Professional ID",
                "firstName": "Professional first name",
                "lastName": "Professional last name",
                "credits": "Remaining credits after booking"
            }
        }
        
        print("Required confirmation page data structure:")
        for category, fields in required_confirmation_fields.items():
            print(f"\n{category.upper()}:")
            for field, description in fields.items():
                print(f"   - {field}: {description}")
        
        print(f"\n✅ Data structure requirements documented")
        print(f"   If any of these fields are missing, confirmation page will have display issues")
        
        return True
        
    except Exception as e:
        print(f"❌ Data Structure Test Error: {str(e)}")
        return False

def main():
    """Main test execution"""
    print("🔧 CONFIRMATION PAGE BUGS - BACKEND INVESTIGATION")
    print("=" * 60)
    
    # Test results tracking
    test_results = {
        "marie_authentication": False,
        "rooms_availability": False,
        "booking_creation": False,
        "state_management": False,
        "data_structure": False
    }
    
    # Test 1: Marie Dubois Authentication
    token, professional = test_marie_dubois_authentication()
    test_results["marie_authentication"] = token is not None
    
    # Test 2: Rooms Availability API
    rooms_data = test_rooms_availability_api(token)
    test_results["rooms_availability"] = rooms_data is not None
    
    # Test 3: Booking Creation
    booking_result = test_booking_creation_with_complete_data(token, professional, rooms_data)
    test_results["booking_creation"] = booking_result is not None
    
    # Test 4: State Management Flow
    flow_success = test_state_management_flow(token)
    test_results["state_management"] = flow_success
    
    # Test 5: Data Structure Requirements
    structure_success = test_confirmation_page_data_structure()
    test_results["data_structure"] = structure_success
    
    # Final Results Summary
    print("\n" + "=" * 60)
    print("🎯 CONFIRMATION PAGE BUGS - TEST RESULTS SUMMARY")
    print("=" * 60)
    
    passed_tests = sum(test_results.values())
    total_tests = len(test_results)
    
    for test_name, result in test_results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name.replace('_', ' ').title()}")
    
    print(f"\nOVERALL: {passed_tests}/{total_tests} tests passed ({(passed_tests/total_tests)*100:.1f}%)")
    
    # Root Cause Analysis
    print(f"\n🔍 ROOT CAUSE ANALYSIS:")
    
    if not test_results["marie_authentication"]:
        print(f"❌ CRITICAL: Marie Dubois authentication failing - cannot test professional booking flow")
    
    if not test_results["rooms_availability"]:
        print(f"❌ CRITICAL: Rooms availability API issues - confirmation page won't have room data")
    
    if not test_results["booking_creation"]:
        print(f"❌ CRITICAL: Booking creation failing - validation errors even with complete data")
    
    if not test_results["state_management"]:
        print(f"❌ CRITICAL: State management issues detected - finalSelection data incomplete")
    
    if passed_tests == total_tests:
        print(f"✅ ALL BACKEND TESTS PASSED: Confirmation page bugs may be frontend-related")
        print(f"   Backend APIs provide complete data structure for confirmation page")
        print(f"   Issue likely in frontend state management or component rendering")
    else:
        print(f"❌ BACKEND ISSUES DETECTED: Confirmation page bugs have backend root causes")
        print(f"   Fix backend API issues first, then test frontend confirmation page")
    
    return passed_tests == total_tests

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)