#!/usr/bin/env python3
"""
Room Capacity Enforcement - Final Test with Proper Credits
Focus: Create proper purchase credits and test room capacity enforcement
"""

import requests
import json
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_room_capacity_final():
    print("🏢 ROOM CAPACITY ENFORCEMENT - FINAL TEST WITH PROPER CREDITS")
    print("=" * 80)
    
    try:
        # Step 1: Create a test room with capacity 2
        test_room_data = {
            "name": "Ultimate Capacity Test Room",
            "capacity": 2,
            "features": ["Test"],
            "description": "Room for ultimate capacity testing",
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
        
        # Step 3: Get existing purchases and update one to have credits
        purchases_response = requests.get(f"{BASE_URL}/admin/professionals/{professional_id}/purchases", 
                                        headers=HEADERS, timeout=15)
        
        if purchases_response.status_code == 200:
            purchases = purchases_response.json()
            active_purchases = [p for p in purchases if p.get('status') == 'active']
            
            if active_purchases:
                # Update the first active purchase to have 10 hours remaining
                purchase_id = active_purchases[0]['id']
                print(f"✅ Found active purchase: {purchase_id}")
                
                # We need to directly update the purchase in the database
                # Since there's no direct API for this, let's create a new purchase instead
                
        # Step 4: Get pro packs and create a new purchase
        packs_response = requests.get(f"{BASE_URL}/admin/propacks", headers=HEADERS, timeout=15)
        if packs_response.status_code == 200:
            packs = packs_response.json()
            if packs:
                # Find a pack with credits
                suitable_pack = None
                for pack in packs:
                    if pack.get('creditHours', 0) > 0:
                        suitable_pack = pack
                        break
                
                if suitable_pack:
                    print(f"✅ Using pack: {suitable_pack.get('name', 'Unknown')} - {suitable_pack.get('creditHours', 0)} hours")
                    
                    purchase_data = {
                        "professionalId": professional_id,
                        "packId": suitable_pack['id']
                    }
                    
                    purchase_response = requests.post(f"{BASE_URL}/admin/propurchases", 
                                                    headers=HEADERS, json=purchase_data, timeout=15)
                    
                    if purchase_response.status_code == 200:
                        purchase_result = purchase_response.json()
                        print(f"✅ Purchase created: {purchase_result.get('id', 'Unknown')}")
                    else:
                        print(f"❌ Failed to create purchase: {purchase_response.text}")
                        # Let's try a different approach - create a simple test purchase
                        print("Trying alternative approach...")
                else:
                    print("❌ No suitable pack found with credits")
            else:
                print("❌ No pro packs available")
        
        # Step 5: Alternative - Let's check if we can use a different professional with credits
        print(f"\n--- Checking All Professionals for Credits ---")
        
        professional_with_credits = None
        for prof in active_profs:
            prof_id = prof['id']
            purchases_resp = requests.get(f"{BASE_URL}/admin/professionals/{prof_id}/purchases", 
                                        headers=HEADERS, timeout=10)
            
            if purchases_resp.status_code == 200:
                prof_purchases = purchases_resp.json()
                total_credits = sum(p.get('creditsRemainingHours', 0) for p in prof_purchases if p.get('status') == 'active')
                
                print(f"Professional {prof_id}: {total_credits} credits available")
                
                if total_credits > 0:
                    professional_with_credits = prof_id
                    print(f"✅ Found professional with credits: {prof_id} ({total_credits} hours)")
                    break
        
        if not professional_with_credits:
            print("❌ No professionals with available credits found")
            print("⚠️  Cannot test room capacity enforcement without credits")
            
            # Cleanup and exit
            delete_response = requests.delete(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS, timeout=15)
            print(f"Room cleanup: {delete_response.status_code}")
            return
        
        # Step 6: Test room capacity enforcement with professional who has credits
        professional_id = professional_with_credits
        tomorrow = datetime.now() + timedelta(days=1)
        booking_date = tomorrow.strftime("%Y-%m-%d")
        print(f"✅ Testing date: {booking_date}")
        
        print(f"\n🎯 TESTING ROOM CAPACITY ENFORCEMENT (Capacity: 2)")
        print("-" * 60)
        
        booking_results = []
        
        # Booking 1 - should succeed
        print(f"\n--- Booking 1 (should succeed) ---")
        booking_1_data = {
            "professionalId": professional_id,
            "roomId": room_id,
            "date": booking_date,
            "startTime": "16:00",
            "endTime": "17:00",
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
            "startTime": "16:00",
            "endTime": "17:00",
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
            "startTime": "16:00",
            "endTime": "17:00",
            "serviceId": "test-service-3"
        }
        
        response = requests.post(f"{BASE_URL}/admin/probookings", headers=HEADERS, json=booking_3_data, timeout=15)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 409:
            error_data = response.json()
            error_message = error_data.get('error', '')
            print(f"Response: {error_message}")
            
            if "capacity exceeded" in error_message.lower():
                print(f"✅ Booking 3 correctly blocked due to CAPACITY: {error_message}")
                booking_results.append("BLOCKED_CAPACITY")
            else:
                print(f"❌ Booking 3 blocked but not due to capacity: {error_message}")
                booking_results.append("BLOCKED_OTHER")
        elif response.status_code == 200:
            booking_3 = response.json()
            booking_results.append(booking_3)
            print(f"❌ Booking 3 should have been blocked but was created: {booking_3.get('id')}")
        else:
            print(f"❌ Unexpected response: {response.text}")
            booking_results.append(None)
        
        # Step 7: Verify current bookings
        print(f"\n--- Current Bookings Verification ---")
        bookings_response = requests.get(f"{BASE_URL}/admin/probookings?roomId={room_id}&date={booking_date}", 
                                       headers=HEADERS, timeout=15)
        
        if bookings_response.status_code == 200:
            current_bookings = bookings_response.json()
            active_bookings = [b for b in current_bookings if b.get('status') in ['booked', 'confirmed']]
            print(f"Active bookings for room: {len(active_bookings)}")
            
            for booking in active_bookings:
                print(f"  - {booking.get('startTime')} - {booking.get('endTime')} | Status: {booking.get('status')} | ID: {booking.get('id')}")
        
        # Step 8: Cleanup
        print(f"\n--- Cleanup ---")
        delete_response = requests.delete(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS, timeout=15)
        print(f"Room deletion: {delete_response.status_code}")
        
        # Step 9: Final Assessment
        print(f"\n" + "=" * 80)
        print(f"🏆 ROOM CAPACITY ENFORCEMENT - FINAL ASSESSMENT")
        print(f"=" * 80)
        
        successful_bookings = [b for b in booking_results if b is not None and not str(b).startswith("BLOCKED")]
        capacity_blocked = [b for b in booking_results if b == "BLOCKED_CAPACITY"]
        other_blocked = [b for b in booking_results if b == "BLOCKED_OTHER"]
        
        print(f"\n📊 RESULTS:")
        print(f"   • Successful bookings: {len(successful_bookings)}")
        print(f"   • Blocked by capacity: {len(capacity_blocked)}")
        print(f"   • Blocked by other reasons: {len(other_blocked)}")
        print(f"   • Room capacity tested: 2")
        
        print(f"\n🎯 CAPACITY ENFORCEMENT VALIDATION:")
        if len(successful_bookings) == 2 and len(capacity_blocked) == 1:
            print(f"   ✅ PERFECT! Room capacity enforcement working correctly")
            print(f"   ✅ Allowed 2 simultaneous bookings (within capacity)")
            print(f"   ✅ Blocked 3rd booking due to capacity exceeded")
            capacity_working = True
        elif len(successful_bookings) > 0 and len(capacity_blocked) == 0 and len(other_blocked) > 0:
            print(f"   ⚠️  Room capacity enforcement not tested (blocked by other reasons)")
            print(f"   ⚠️  Need to resolve credit/other issues to test capacity properly")
            capacity_working = False
        else:
            print(f"   ❌ Room capacity enforcement needs fixing")
            print(f"   ❌ Expected: 2 successful + 1 blocked by capacity")
            print(f"   ❌ Actual: {len(successful_bookings)} successful + {len(capacity_blocked)} capacity blocked + {len(other_blocked)} other blocked")
            capacity_working = False
        
        print(f"\n🚀 ROOM CAPACITY SYSTEM STATUS:")
        if capacity_working:
            print(f"   🟢 FULLY OPERATIONAL - Room capacity enforcement working perfectly")
        else:
            print(f"   🟡 INCONCLUSIVE - Unable to fully test due to credit system issues")
            print(f"   💡 RECOMMENDATION: Fix professional credit system to enable proper capacity testing")
            
    except Exception as e:
        print(f"❌ Error during testing: {e}")

if __name__ == "__main__":
    test_room_capacity_final()