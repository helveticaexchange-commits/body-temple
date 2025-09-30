#!/usr/bin/env python3
"""
Room Capacity Enforcement - Detailed Investigation
Focus: Understanding why the 4th booking was not properly blocked
"""

import requests
import json
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_capacity_enforcement_detailed():
    print("🔍 DETAILED ROOM CAPACITY ENFORCEMENT INVESTIGATION")
    print("=" * 70)
    
    # Create a test room with capacity 2
    test_room_data = {
        "name": "Capacity Test Room",
        "capacity": 2,
        "features": ["Test"],
        "description": "Room for detailed capacity testing",
        "hourlyRateCHF": 40,
        "isActive": True
    }
    
    try:
        # Create room
        response = requests.post(f"{BASE_URL}/admin/rooms", headers=HEADERS, json=test_room_data, timeout=10)
        print(f"Room creation: {response.status_code}")
        
        if response.status_code != 200:
            print(f"Failed to create room: {response.text}")
            return
            
        room_data = response.json()
        room_id = room_data['id']
        print(f"✅ Created test room: {room_id} with capacity 2")
        
        # Get a professional
        prof_response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        professionals = prof_response.json()
        active_profs = [p for p in professionals if p.get('status') == 'active']
        
        if not active_profs:
            print("❌ No active professionals found")
            return
            
        professional_id = active_profs[0]['id']
        print(f"✅ Using professional: {professional_id}")
        
        # Test date
        tomorrow = datetime.now() + timedelta(days=1)
        booking_date = tomorrow.strftime("%Y-%m-%d")
        print(f"✅ Testing date: {booking_date}")
        
        # Test bookings
        booking_results = []
        
        for i in range(1, 4):  # Try 3 bookings for capacity 2
            booking_data = {
                "professionalId": professional_id,
                "roomId": room_id,
                "date": booking_date,
                "startTime": "14:00",
                "endTime": "15:00",
                "serviceId": f"test-service-{i}"
            }
            
            print(f"\n--- Booking {i} ---")
            response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_data, timeout=10)
            
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.text[:200]}...")
            
            if response.status_code == 200:
                booking_result = response.json()
                booking_results.append(booking_result)
                print(f"✅ Booking {i} created: {booking_result.get('id', 'Unknown ID')}")
            elif response.status_code == 409:
                error_data = response.json()
                print(f"❌ Booking {i} blocked: {error_data.get('error', 'Unknown error')}")
                booking_results.append(None)
            else:
                print(f"❌ Unexpected status: {response.status_code}")
                booking_results.append(None)
        
        # Check current bookings for this room and date
        print(f"\n--- Current Bookings Check ---")
        bookings_response = requests.get(f"{BASE_URL}/admin/probookings?roomId={room_id}&date={booking_date}", headers=HEADERS, timeout=10)
        
        if bookings_response.status_code == 200:
            current_bookings = bookings_response.json()
            print(f"Current bookings for room {room_id} on {booking_date}: {len(current_bookings)}")
            
            for booking in current_bookings:
                print(f"  - {booking.get('startTime', 'Unknown')} - {booking.get('endTime', 'Unknown')} | Status: {booking.get('status', 'Unknown')} | ID: {booking.get('id', 'Unknown')}")
        
        # Cleanup - delete the test room
        print(f"\n--- Cleanup ---")
        delete_response = requests.delete(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS, timeout=10)
        print(f"Room deletion: {delete_response.status_code}")
        
        # Summary
        print(f"\n--- SUMMARY ---")
        successful_bookings = [b for b in booking_results if b is not None]
        blocked_bookings = [b for b in booking_results if b is None]
        
        print(f"Successful bookings: {len(successful_bookings)}")
        print(f"Blocked bookings: {len(blocked_bookings)}")
        print(f"Room capacity: 2")
        
        if len(successful_bookings) <= 2 and len(blocked_bookings) >= 1:
            print("✅ CAPACITY ENFORCEMENT WORKING CORRECTLY")
        else:
            print("❌ CAPACITY ENFORCEMENT NOT WORKING")
            
    except Exception as e:
        print(f"❌ Error during testing: {e}")

if __name__ == "__main__":
    test_capacity_enforcement_detailed()