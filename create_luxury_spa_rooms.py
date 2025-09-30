#!/usr/bin/env python3
"""
🖼️ CREATE PROPER LUXURY SPA ROOMS WITH PHOTOS
Create the 6 specific rooms mentioned in the review request with appropriate photos

Rooms to create:
1. Emerald Room 1 - Luxurious emerald spa room
2. Emerald Room 2 - Similar emerald theme with variation  
3. Gold Duo Suite - VIP gold suite for couples
4. Therapy Room 1 - Professional therapy room
5. Wellness Studio - Modern wellness studio (already exists)
6. Private Massage Room - Private massage setting
"""

import requests
import json
import os

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def create_luxury_spa_rooms():
    """Create the 6 specific luxury spa rooms with photos"""
    print("🖼️ CREATING LUXURY SPA ROOMS WITH PHOTOS")
    print("=" * 60)
    
    # Define the 6 specific rooms with luxury spa photos
    luxury_rooms = [
        {
            "name": "Emerald Room 1",
            "capacity": 1,
            "description": "Luxurious emerald-themed spa room with premium amenities and serene ambiance",
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80",
            "features": ["Emerald Theme", "Premium", "Private", "Luxury Amenities"],
            "hourlyRateCHF": 50,
            "isActive": True
        },
        {
            "name": "Emerald Room 2", 
            "capacity": 1,
            "description": "Second emerald-themed spa room with elegant design and tranquil atmosphere",
            "photoUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop&q=80",
            "features": ["Emerald Theme", "Premium", "Private", "Elegant Design"],
            "hourlyRateCHF": 50,
            "isActive": True
        },
        {
            "name": "Gold Duo Suite",
            "capacity": 2,
            "description": "VIP gold-themed suite designed for couples with exclusive luxury treatments",
            "photoUrl": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop&q=80",
            "features": ["Gold Theme", "VIP", "Couples Suite", "Exclusive", "Luxury"],
            "hourlyRateCHF": 80,
            "isActive": True
        },
        {
            "name": "Therapy Room 1",
            "capacity": 1,
            "description": "Professional therapy room equipped for therapeutic treatments and healing sessions",
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80",
            "features": ["Therapeutic", "Professional", "Healing", "Medical Grade"],
            "hourlyRateCHF": 45,
            "isActive": True
        },
        {
            "name": "Private Massage Room",
            "capacity": 1,
            "description": "Intimate private massage room with specialized equipment for personalized treatments",
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80",
            "features": ["Private", "Massage Specialized", "Intimate", "Personalized"],
            "hourlyRateCHF": 55,
            "isActive": True
        }
    ]
    
    try:
        # First, get existing rooms to check if Wellness Studio already exists
        print("📋 Checking existing rooms...")
        response = requests.get(f"{API_BASE}/admin/rooms")
        if response.status_code != 200:
            print(f"❌ Failed to get existing rooms: {response.status_code}")
            return
        
        existing_rooms = response.json()
        existing_names = [room.get('name', '').lower() for room in existing_rooms]
        
        print(f"✅ Found {len(existing_rooms)} existing rooms")
        
        # Check if Wellness Studio exists
        wellness_studio_exists = any('wellness studio' in name for name in existing_names)
        if wellness_studio_exists:
            print("✅ Wellness Studio already exists - will update with proper photo")
            # Update Wellness Studio with proper photo
            wellness_room = next((r for r in existing_rooms if 'wellness studio' in r.get('name', '').lower()), None)
            if wellness_room:
                update_data = {
                    "name": "Wellness Studio",
                    "capacity": wellness_room.get('capacity', 2),
                    "description": "Modern wellness studio with state-of-the-art equipment for holistic treatments",
                    "photoUrl": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop&q=80",
                    "features": ["Modern", "Wellness", "Holistic", "State-of-the-art"],
                    "hourlyRateCHF": wellness_room.get('hourlyRateCHF', 40),
                    "isActive": True
                }
                
                update_response = requests.put(f"{API_BASE}/admin/rooms/{wellness_room['id']}", json=update_data)
                if update_response.status_code == 200:
                    print("✅ Wellness Studio updated successfully")
                else:
                    print(f"❌ Failed to update Wellness Studio: {update_response.status_code}")
        else:
            # Add Wellness Studio to the list to create
            luxury_rooms.append({
                "name": "Wellness Studio",
                "capacity": 2,
                "description": "Modern wellness studio with state-of-the-art equipment for holistic treatments",
                "photoUrl": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop&q=80",
                "features": ["Modern", "Wellness", "Holistic", "State-of-the-art"],
                "hourlyRateCHF": 40,
                "isActive": True
            })
        
        # Create new rooms (skip if they already exist)
        created_count = 0
        for room_data in luxury_rooms:
            room_name_lower = room_data["name"].lower()
            
            # Check if room already exists
            if room_name_lower in existing_names:
                print(f"⚠️ {room_data['name']} already exists - skipping creation")
                continue
            
            print(f"\n🏢 Creating: {room_data['name']}")
            print(f"   Capacity: {room_data['capacity']}")
            print(f"   Rate: CHF {room_data['hourlyRateCHF']}/hour")
            print(f"   Photo: {room_data['photoUrl']}")
            
            create_response = requests.post(f"{API_BASE}/admin/rooms", json=room_data)
            if create_response.status_code == 200:
                new_room = create_response.json()
                print(f"   ✅ Created successfully with ID: {new_room.get('id')}")
                created_count += 1
            else:
                print(f"   ❌ Creation failed: {create_response.status_code}")
                try:
                    error_detail = create_response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {create_response.text}")
        
        print(f"\n🎉 LUXURY SPA ROOMS CREATION COMPLETE!")
        print(f"✅ Created {created_count} new rooms")
        
        # Verify all 6 rooms exist with photos
        print(f"\n🔍 FINAL VERIFICATION - Checking all 6 luxury spa rooms...")
        verify_response = requests.get(f"{API_BASE}/admin/rooms")
        if verify_response.status_code == 200:
            all_rooms = verify_response.json()
            
            target_rooms = [
                "emerald room 1", "emerald room 2", "gold duo suite", 
                "therapy room 1", "wellness studio", "private massage room"
            ]
            
            found_rooms = []
            for target in target_rooms:
                room = next((r for r in all_rooms if target in r.get('name', '').lower()), None)
                if room:
                    found_rooms.append(room)
                    photo_status = "✅" if room.get('photoUrl') else "❌"
                    print(f"   {photo_status} {room.get('name')}: {room.get('photoUrl', 'NO PHOTO')}")
                else:
                    print(f"   ❌ {target.title()}: NOT FOUND")
            
            print(f"\n✅ Found {len(found_rooms)}/6 target luxury spa rooms")
            rooms_with_photos = [r for r in found_rooms if r.get('photoUrl')]
            print(f"✅ {len(rooms_with_photos)}/6 rooms have photos")
        
        # Test the professional booking API with all rooms
        print(f"\n🏢 TESTING PROFESSIONAL BOOKING API WITH ALL LUXURY ROOMS...")
        from datetime import datetime, timedelta
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        booking_response = requests.get(f"{API_BASE}/pro/rooms-availability?date={tomorrow}&duration=2")
        if booking_response.status_code == 200:
            booking_rooms = booking_response.json()
            luxury_rooms_in_booking = []
            
            for room in booking_rooms:
                room_name_lower = room.get('name', '').lower()
                if any(target in room_name_lower for target in target_rooms):
                    luxury_rooms_in_booking.append(room)
            
            print(f"✅ Booking API: {len(luxury_rooms_in_booking)} luxury spa rooms available")
            
            for room in luxury_rooms_in_booking:
                photo_status = "✅" if room.get('photoUrl') else "❌"
                available_slots = len(room.get('availableSlots', []))
                print(f"   {photo_status} {room.get('name')}: {available_slots} slots available")
        else:
            print(f"❌ Booking API test failed: {booking_response.status_code}")
        
        print(f"\n🎨 LUXURY SPA ROOMS READY FOR:")
        print(f"   - Marie Dubois professional booking interface")
        print(f"   - Admin panel room management")
        print(f"   - Photo thumbnails (64-96px) in room cards")
        print(f"   - Dynamic booking system with photos")
        print(f"   - Fallback camera icon for any missing photos")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during luxury spa rooms creation: {e}")
        return False

if __name__ == "__main__":
    create_luxury_spa_rooms()