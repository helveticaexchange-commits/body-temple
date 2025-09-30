#!/usr/bin/env python3
"""
Room Capacity Enforcement - Final Comprehensive Test
Focus: Add credits first, then test room capacity enforcement properly
"""

import requests
import json
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_room_capacity_with_credits():
    print("🏢 ROOM CAPACITY ENFORCEMENT - COMPREHENSIVE TEST WITH CREDITS")
    print("=" * 80)
    
    try:
        # Step 1: Create a test room with capacity 2
        test_room_data = {
            "name": "Final Capacity Test Room",
            "capacity": 2,
            "features": ["Test"],
            "description": "Room for final capacity testing",
            "hourlyRateCHF": 40,
            "isActive": True
        }
        
        response = requests.post(f"{BASE_URL}/admin/rooms", headers=HEADERS, json=test_room_data, timeout=15)
        if response.status_code != 200:
            print(f"❌ Failed to create room: {response.text}")
            return
            
        room_data = response.json()
        room_id = room_data['id']
        print(f"✅ Created test room: {room_id} with capacity 2")
        
        # Step 2: Get a professional
        prof_response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=15)
        professionals = prof_response.json()
        active_profs = [p for p in professionals if p.get('status') == 'active']
        
        if not active_profs:
            print("❌ No active professionals found")
            return
            
        professional_id = active_profs[0]['id']
        print(f"✅ Using professional: {professional_id}")
        
        # Step 3: Add credits to the professional (10 hours)
        credit_data = {
            "deltaHours": 10,
            "reason": "ADJUSTMENT",
            "note": "Adding credits for capacity testing"
        }
        
        credit_response = requests.post(f"{BASE_URL}/admin/professionals/{professional_id}/credits", 
                                      headers=HEADERS, json=credit_data, timeout=15)
        
        if credit_response.status_code == 200:
            print(f"✅ Added 10 hours of credits to professional")
        else:
            print(f"❌ Failed to add credits: {credit_response.text}")
            return
        
        # Step 4: Test date
        tomorrow = datetime.now() + timedelta(days=1)
        booking_date = tomorrow.strftime("%Y-%m-%d")
        print(f"✅ Testing date: {booking_date}")
        
        # Step 5: Test room capacity enforcement
        print(f"\n🎯 TESTING ROOM CAPACITY ENFORCEMENT (Capacity: 2)")
        print("-" * 60)
        
        booking_results = []
        
        # Booking 1 - should succeed
        print(f"\n--- Booking 1 (should succeed) ---")
        booking_1_data = {
            "professionalId": professional_id,
            "roomId": room_id,
            "date": booking_date,
            "startTime": "15:00",
            "endTime": "16:00",
            "serviceId": "test-service-1"
        }
        
        response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_1_data, timeout=15)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            booking_1 = response.json()
            booking_results.append(booking_1)
            print(f"✅ Booking 1 created: {booking_1.get('id')}")
        else:
            print(f"❌ Booking 1 failed: {response.text}")
            booking_results.append(None)
        
        # Booking 2 - should succeed (within capacity)
        print(f"\n--- Booking 2 (should succeed - within capacity) ---")
        booking_2_data = {
            "professionalId": professional_id,
            "roomId": room_id,
            "date": booking_date,
            "startTime": "15:00",
            "endTime": "16:00",
            "serviceId": "test-service-2"
        }
        
        response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_2_data, timeout=15)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            booking_2 = response.json()
            booking_results.append(booking_2)
            print(f"✅ Booking 2 created: {booking_2.get('id')}")
        else:
            print(f"❌ Booking 2 failed: {response.text}")
            booking_results.append(None)
        
        # Booking 3 - should fail (exceeds capacity)
        print(f"\n--- Booking 3 (should fail - exceeds capacity) ---")
        booking_3_data = {
            "professionalId": professional_id,
            "roomId": room_id,
            "date": booking_date,
            "startTime": "15:00",
            "endTime": "16:00",
            "serviceId": "test-service-3"
        }
        
        response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_3_data, timeout=15)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 409:
            error_data = response.json()
            print(f"✅ Booking 3 correctly blocked: {error_data.get('error')}")
            booking_results.append("BLOCKED")
        elif response.status_code == 200:
            booking_3 = response.json()
            booking_results.append(booking_3)
            print(f"❌ Booking 3 should have been blocked but was created: {booking_3.get('id')}")
        else:
            print(f"❌ Unexpected response: {response.text}")
            booking_results.append(None)
        
        # Step 6: Verify current bookings
        print(f"\n--- Current Bookings Verification ---")
        bookings_response = requests.get(f"{BASE_URL}/admin/probookings?roomId={room_id}&date={booking_date}", 
                                       headers=HEADERS, timeout=15)
        
        if bookings_response.status_code == 200:
            current_bookings = bookings_response.json()
            active_bookings = [b for b in current_bookings if b.get('status') in ['booked', 'confirmed']]
            print(f"Active bookings for room: {len(active_bookings)}")
            
            for booking in active_bookings:
                print(f"  - {booking.get('startTime')} - {booking.get('endTime')} | Status: {booking.get('status')} | ID: {booking.get('id')}")
        
        # Step 7: Test capacity update
        print(f"\n--- Testing Capacity Update (2 → 3) ---")
        update_data = {
            "name": "Final Capacity Test Room",
            "capacity": 3,
            "features": ["Test"],
            "description": "Room with updated capacity",
            "hourlyRateCHF": 40,
            "isActive": True
        }
        
        update_response = requests.put(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS, json=update_data, timeout=15)
        if update_response.status_code == 200:
            print(f"✅ Room capacity updated to 3")
            
            # Now try booking 3 again - should succeed
            print(f"\n--- Booking 3 Retry (should now succeed with capacity 3) ---")
            response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_3_data, timeout=15)
            
            if response.status_code == 200:
                booking_3_retry = response.json()
                print(f"✅ Booking 3 now succeeded: {booking_3_retry.get('id')}")
            else:
                print(f"❌ Booking 3 still failed: {response.text}")
        
        # Step 8: Cleanup
        print(f"\n--- Cleanup ---")
        delete_response = requests.delete(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS, timeout=15)
        print(f"Room deletion: {delete_response.status_code}")
        
        # Step 9: Final Assessment
        print(f"\n" + "=" * 80)
        print(f"🏆 ROOM CAPACITY ENFORCEMENT - FINAL ASSESSMENT")
        print(f"=" * 80)
        
        successful_bookings = [b for b in booking_results if b is not None and b != "BLOCKED"]
        blocked_bookings = [b for b in booking_results if b == "BLOCKED"]
        
        print(f"\n📊 RESULTS:")
        print(f"   • Successful bookings: {len(successful_bookings)}")
        print(f"   • Blocked bookings: {len(blocked_bookings)}")
        print(f"   • Room capacity tested: 2")
        
        print(f"\n🎯 CAPACITY ENFORCEMENT VALIDATION:")
        if len(successful_bookings) == 2 and len(blocked_bookings) == 1:
            print(f"   ✅ PERFECT! Room capacity enforcement working correctly")
            print(f"   ✅ Allowed 2 simultaneous bookings (within capacity)")
            print(f"   ✅ Blocked 3rd booking (exceeds capacity)")
        else:
            print(f"   ❌ Room capacity enforcement needs fixing")
            print(f"   ❌ Expected: 2 successful + 1 blocked")
            print(f"   ❌ Actual: {len(successful_bookings)} successful + {len(blocked_bookings)} blocked")
        
        print(f"\n🚀 ROOM CAPACITY SYSTEM STATUS:")
        if len(successful_bookings) == 2 and len(blocked_bookings) == 1:
            print(f"   🟢 FULLY OPERATIONAL - Room capacity enforcement working perfectly")
        else:
            print(f"   🔴 NEEDS ATTENTION - Room capacity enforcement requires fixes")
            
    except Exception as e:
        print(f"❌ Error during testing: {e}")

if __name__ == "__main__":
    test_room_capacity_with_credits()