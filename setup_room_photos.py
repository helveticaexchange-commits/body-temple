#!/usr/bin/env python3
"""
🖼️ ROOM PHOTOS SETUP - Update Existing Rooms with Luxury Spa Photos
Update all 6 existing rooms with appropriate photoUrl for luxury spa theme

Suggested Photos:
1. Emerald Room 1: Luxurious emerald spa room
2. Emerald Room 2: Similar emerald theme with variation  
3. Gold Duo Suite: VIP gold suite
4. Therapy Room 1: Professional therapy room
5. Wellness Studio: Modern wellness studio
6. Private Massage Room: Private massage setting
"""

import requests
import json
import os

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def setup_room_photos():
    """Update existing rooms with luxury spa photos"""
    print("🖼️ STARTING ROOM PHOTOS SETUP FOR EXISTING ROOMS")
    print("=" * 70)
    
    # High-quality spa room photos (400x300px format)
    luxury_spa_photos = {
        # Emerald themed rooms
        "emerald": [
            "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80",
            "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop&q=80"
        ],
        # Gold/VIP themed rooms  
        "gold": [
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop&q=80"
        ],
        # Therapy/Treatment rooms
        "therapy": [
            "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80"
        ],
        # Wellness/Studio rooms
        "wellness": [
            "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop&q=80"
        ],
        # Private/Massage rooms
        "private": [
            "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80"
        ]
    }
    
    # Room naming patterns and their photo assignments
    room_photo_mapping = {
        "emerald room 1": luxury_spa_photos["emerald"][0],
        "emerald room 2": luxury_spa_photos["emerald"][1], 
        "gold duo suite": luxury_spa_photos["gold"][0],
        "therapy room 1": luxury_spa_photos["therapy"][0],
        "wellness studio": luxury_spa_photos["wellness"][0],
        "private massage room": luxury_spa_photos["private"][0]
    }
    
    try:
        # Get current rooms
        print("📋 Getting current rooms...")
        response = requests.get(f"{API_BASE}/admin/rooms")
        if response.status_code != 200:
            print(f"❌ Failed to get rooms: {response.status_code}")
            return
        
        rooms = response.json()
        print(f"✅ Found {len(rooms)} existing rooms")
        
        updated_count = 0
        for room in rooms:
            room_name = room.get('name', '').lower()
            room_id = room.get('id')
            current_photo = room.get('photoUrl', '')
            
            print(f"\n🏢 Processing: {room.get('name')}")
            print(f"   ID: {room_id}")
            print(f"   Current Photo: {'✅' if current_photo else '❌'}")
            
            # Find matching photo for this room
            assigned_photo = None
            for pattern, photo_url in room_photo_mapping.items():
                if pattern in room_name:
                    assigned_photo = photo_url
                    break
            
            # If no specific pattern match, assign based on room type keywords
            if not assigned_photo:
                if 'emerald' in room_name:
                    assigned_photo = luxury_spa_photos["emerald"][0]
                elif 'gold' in room_name:
                    assigned_photo = luxury_spa_photos["gold"][0]
                elif 'therapy' in room_name or 'treatment' in room_name:
                    assigned_photo = luxury_spa_photos["therapy"][0]
                elif 'wellness' in room_name or 'studio' in room_name:
                    assigned_photo = luxury_spa_photos["wellness"][0]
                elif 'private' in room_name or 'massage' in room_name:
                    assigned_photo = luxury_spa_photos["private"][0]
                else:
                    # Default to wellness theme for unmatched rooms
                    assigned_photo = luxury_spa_photos["wellness"][0]
            
            # Update room with photo URL (always update to ensure latest photo)
            update_data = {
                "name": room.get('name'),
                "capacity": room.get('capacity', 1),
                "description": room.get('description', ''),
                "photoUrl": assigned_photo,
                "features": room.get('features', []),
                "hourlyRateCHF": room.get('hourlyRateCHF', 40),
                "isActive": room.get('isActive', True)
            }
            
            print(f"   Assigning Photo: {assigned_photo}")
            
            update_response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
            if update_response.status_code == 200:
                print(f"   ✅ Updated successfully")
                updated_count += 1
            else:
                print(f"   ❌ Update failed: {update_response.status_code}")
                try:
                    error_detail = update_response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {update_response.text}")
        
        print(f"\n🎉 ROOM PHOTOS SETUP COMPLETE!")
        print(f"✅ Updated {updated_count}/{len(rooms)} rooms with photo URLs")
        
        # Verify the updates
        print(f"\n🔍 VERIFICATION - Checking updated rooms...")
        verify_response = requests.get(f"{API_BASE}/admin/rooms")
        if verify_response.status_code == 200:
            updated_rooms = verify_response.json()
            rooms_with_photos = [r for r in updated_rooms if r.get('photoUrl')]
            print(f"✅ Verification: {len(rooms_with_photos)}/{len(updated_rooms)} rooms now have photos")
            
            for room in updated_rooms:
                photo_status = "✅" if room.get('photoUrl') else "❌"
                print(f"   {photo_status} {room.get('name')}: {room.get('photoUrl', 'NO PHOTO')}")
        
        # Test the professional booking API with photos
        print(f"\n🏢 TESTING PROFESSIONAL BOOKING API WITH PHOTOS...")
        from datetime import datetime, timedelta
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        booking_response = requests.get(f"{API_BASE}/pro/rooms-availability?date={tomorrow}&duration=2")
        if booking_response.status_code == 200:
            booking_rooms = booking_response.json()
            rooms_with_photos_in_booking = [r for r in booking_rooms if r.get('photoUrl')]
            print(f"✅ Booking API: {len(rooms_with_photos_in_booking)}/{len(booking_rooms)} rooms have photos")
            
            for room in booking_rooms:
                photo_status = "✅" if room.get('photoUrl') else "❌"
                available_slots = len(room.get('availableSlots', []))
                print(f"   {photo_status} {room.get('name')}: {available_slots} slots available")
        else:
            print(f"❌ Booking API test failed: {booking_response.status_code}")
        
        print(f"\n🎨 PHOTO THUMBNAILS READY FOR:")
        print(f"   - Admin panel room management")
        print(f"   - Professional booking interface (Marie Dubois)")
        print(f"   - 64-96px thumbnails in room cards")
        print(f"   - Fallback camera icon for missing photos")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during room photos setup: {e}")
        return False

if __name__ == "__main__":
    setup_room_photos()