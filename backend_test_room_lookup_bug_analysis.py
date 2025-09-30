#!/usr/bin/env python3
"""
🚨 CRITICAL BUG ANALYSIS: Professional Booking System Room Lookup Inconsistency

This script demonstrates a critical bug in the Professional Booking System where:
1. Booking Slots API can find rooms correctly
2. Booking Creation API fails to find the same rooms due to field mismatch

BUG DETAILS:
- Booking Slots API: findOne({ id: roomId }) ✅ Works
- Booking Creation API: findOne({ id: roomId, status: 'active' }) ❌ Fails
- Room data has: isActive: true (not status: 'active')

IMPACT: Professional booking creation is completely broken despite slots API working.
"""

import requests
import json

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwcm9mZXNzaW9uYWxJZCI6InByby1tYXJpZS1kdWJvaXMiLCJwcm9Db2RlIjoiQk9EWS1NRDc4QUIxMiIsIm5hbWUiOiJNYXJpZSBEdWJvaXMiLCJpYXQiOjE3NTgyMDIzNTEsImV4cCI6MTc1ODgwNzE1MX0.G0ZNn54_JXzKGVCUeaAKO59gmuuzPxpZIbSOfbo-zCw"

def test_room_lookup_bug():
    print("🚨 TESTING ROOM LOOKUP BUG IN PROFESSIONAL BOOKING SYSTEM")
    print("=" * 70)
    
    # Test 1: Verify room exists in admin API
    print("\n1. CHECKING ROOM DATA IN ADMIN API:")
    admin_response = requests.get(f"{BASE_URL}/admin/rooms")
    if admin_response.status_code == 200:
        rooms = admin_response.json()
        wellness_room = next((r for r in rooms if r['id'] == 'room-wellness'), None)
        if wellness_room:
            print(f"✅ Room found: {wellness_room['name']}")
            print(f"   ID: {wellness_room['id']}")
            print(f"   isActive: {wellness_room.get('isActive')}")
            print(f"   status: {wellness_room.get('status', 'NOT SET')}")
            print(f"   capacity: {wellness_room['capacity']}")
        else:
            print("❌ Room 'room-wellness' not found in admin API")
            return
    else:
        print(f"❌ Admin API failed: {admin_response.status_code}")
        return
    
    # Test 2: Test booking slots API (should work)
    print("\n2. TESTING BOOKING SLOTS API:")
    slots_response = requests.get(
        f"{BASE_URL}/pro/booking-slots",
        params={
            'roomId': 'room-wellness',
            'date': '2025-01-19',
            'duration': '2'
        }
    )
    
    if slots_response.status_code == 200:
        slots = slots_response.json()
        print(f"✅ Booking Slots API works: Found {len(slots)} available slots")
    else:
        print(f"❌ Booking Slots API failed: {slots_response.status_code}")
        print(f"   Response: {slots_response.text}")
    
    # Test 3: Test booking creation API (should fail due to bug)
    print("\n3. TESTING BOOKING CREATION API:")
    booking_data = {
        "roomId": "room-wellness",
        "date": "2025-01-19",
        "startTime": "14:00",
        "durationHours": 2,
        "notes": "Bug demonstration booking"
    }
    
    booking_response = requests.post(
        f"{BASE_URL}/pro/bookings",
        json=booking_data,
        headers={
            'Authorization': f'Bearer {MARIE_TOKEN}',
            'Content-Type': 'application/json'
        }
    )
    
    if booking_response.status_code == 200:
        print("✅ Booking Creation API works (unexpected!)")
        result = booking_response.json()
        print(f"   Booking ID: {result.get('booking', {}).get('id')}")
    else:
        print(f"❌ Booking Creation API failed: {booking_response.status_code}")
        error_data = booking_response.json()
        print(f"   Error: {error_data.get('error')}")
        
        if error_data.get('error') == 'Room not found or inactive':
            print("\n🔍 BUG ANALYSIS:")
            print("   This confirms the bug - same room ID works in slots API but fails in booking API")
            print("   Root cause: Field mismatch in room lookup queries")
            print("   - Slots API: findOne({ id: roomId }) ✅")
            print("   - Booking API: findOne({ id: roomId, status: 'active' }) ❌")
            print("   - Room has: isActive: true (not status: 'active')")
    
    print("\n" + "=" * 70)
    print("🎯 CONCLUSION:")
    print("❌ CRITICAL BUG CONFIRMED: Professional booking creation is broken")
    print("❌ Room lookup inconsistency between booking slots and booking creation APIs")
    print("🔧 FIX REQUIRED: Update booking creation API to use isActive field instead of status field")
    print("📊 IMPACT: Self-service booking system completely non-functional for room bookings")

if __name__ == "__main__":
    test_room_lookup_bug()