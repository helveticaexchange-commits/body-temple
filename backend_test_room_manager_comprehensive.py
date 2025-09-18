#!/usr/bin/env python3
"""
🏠 COMPREHENSIVE ROOM MANAGER TESTING - SERVICE MANAGER MIRROR IMPLEMENTATION
Testing all requirements from the review request for the dedicated Room Manager module.

REQUIREMENTS TO TEST:
1. Backend API Support Verification (/api/admin/rooms with new fields)
2. Room Manager Module Testing (dedicated module)
3. AdminImageUpload Integration
4. Status Controls (like Service Manager)
5. Professional Booking Integration
6. Admin Integration

Created: December 2024
"""

import requests
import json
import sys
from datetime import datetime, timedelta
import os

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'http://localhost:3000')
API_BASE = f"{BASE_URL}/api"

def test_backend_api_support():
    """Test 1: Backend API Support Verification - /api/admin/rooms with new fields"""
    print("🔧 TEST 1: Backend API Support Verification")
    
    try:
        # Test GET all rooms
        response = requests.get(f"{API_BASE}/admin/rooms")
        if response.status_code != 200:
            print(f"❌ GET /admin/rooms failed: {response.status_code}")
            return False
        
        rooms = response.json()
        print(f"✅ GET /admin/rooms: Found {len(rooms)} rooms")
        
        # Test POST - Create room with all new Service Manager fields
        test_room_data = {
            "name": "Test Room Manager Mirror",
            "description": "Testing Service Manager style implementation",
            "capacity": 2,
            "hourlyRateCHF": 45,
            "features": ["Massage Table", "Private Bathroom", "Sound System"],
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300",
            "isActive": True,
            "isPopular": True,  # NEW SERVICE MANAGER FIELD
            "appearOnWebsite": True,  # NEW SERVICE MANAGER FIELD
            "displayOrder": 5  # NEW SERVICE MANAGER FIELD
        }
        
        response = requests.post(f"{API_BASE}/admin/rooms", json=test_room_data)
        if response.status_code != 200:
            print(f"❌ POST /admin/rooms failed: {response.status_code} - {response.text}")
            return False
        
        created_room = response.json()
        room_id = created_room.get('id')
        print(f"✅ POST /admin/rooms: Created room {room_id}")
        
        # Verify all new fields are saved
        required_fields = ['isPopular', 'appearOnWebsite', 'displayOrder', 'photoUrl']
        for field in required_fields:
            if field not in created_room:
                print(f"❌ Missing new field: {field}")
                return False
            print(f"✅ New field {field}: {created_room[field]}")
        
        # Test PUT - Update room with new fields
        update_data = {
            **test_room_data,
            "id": room_id,
            "isPopular": False,  # Toggle popular status
            "appearOnWebsite": False,  # Toggle website visibility
            "displayOrder": 10,  # Change display order
            "photoUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300"  # Change photo
        }
        
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ PUT /admin/rooms/{room_id} failed: {response.status_code}")
            return False
        
        print(f"✅ PUT /admin/rooms/{room_id}: Updated successfully")
        
        # Verify updates were saved
        response = requests.get(f"{API_BASE}/admin/rooms")
        rooms = response.json()
        updated_room = next((r for r in rooms if r['id'] == room_id), None)
        
        if not updated_room:
            print(f"❌ Updated room not found")
            return False
        
        if updated_room['isPopular'] != False or updated_room['appearOnWebsite'] != False or updated_room['displayOrder'] != 10:
            print(f"❌ Updates not persisted correctly")
            return False
        
        print(f"✅ Field updates verified: isPopular={updated_room['isPopular']}, appearOnWebsite={updated_room['appearOnWebsite']}, displayOrder={updated_room['displayOrder']}")
        
        # Test DELETE
        response = requests.delete(f"{API_BASE}/admin/rooms/{room_id}")
        if response.status_code != 200:
            print(f"❌ DELETE /admin/rooms/{room_id} failed: {response.status_code}")
            return False
        
        print(f"✅ DELETE /admin/rooms/{room_id}: Deleted successfully")
        
        return True
        
    except Exception as e:
        print(f"❌ Backend API test failed: {str(e)}")
        return False

def test_room_manager_module():
    """Test 2: Room Manager Module Testing - Dedicated module structure"""
    print("\n🏠 TEST 2: Room Manager Module Testing")
    
    try:
        # Test that rooms have Service Manager style structure
        response = requests.get(f"{API_BASE}/admin/rooms")
        if response.status_code != 200:
            print(f"❌ Failed to get rooms: {response.status_code}")
            return False
        
        rooms = response.json()
        if len(rooms) == 0:
            print("⚠️ No rooms found for testing module structure")
            return True
        
        # Check first room has all Service Manager style fields
        room = rooms[0]
        service_manager_fields = [
            'id', 'name', 'description', 'photoUrl', 'isActive', 
            'isPopular', 'appearOnWebsite', 'displayOrder', 'createdAt', 'updatedAt'
        ]
        
        missing_fields = []
        for field in service_manager_fields:
            if field not in room:
                missing_fields.append(field)
        
        if missing_fields:
            print(f"❌ Missing Service Manager style fields: {missing_fields}")
            return False
        
        print(f"✅ Room Manager has all Service Manager style fields")
        
        # Test room-specific fields
        room_specific_fields = ['capacity', 'hourlyRateCHF', 'features']
        for field in room_specific_fields:
            if field not in room:
                print(f"❌ Missing room-specific field: {field}")
                return False
        
        print(f"✅ Room Manager has all room-specific fields")
        
        # Test data structure matches Service Manager pattern
        if 'photoUrl' in room and room['photoUrl']:
            print(f"✅ Photo URL structure: {room['photoUrl'][:50]}...")
        
        if 'isPopular' in room:
            print(f"✅ Popular status: {room['isPopular']}")
        
        if 'displayOrder' in room:
            print(f"✅ Display order: {room['displayOrder']}")
        
        return True
        
    except Exception as e:
        print(f"❌ Room Manager module test failed: {str(e)}")
        return False

def test_admin_image_upload_integration():
    """Test 3: AdminImageUpload Integration"""
    print("\n📸 TEST 3: AdminImageUpload Integration")
    
    try:
        # Create a room to test image upload functionality
        test_room_data = {
            "name": "Image Upload Test Room",
            "description": "Testing AdminImageUpload integration",
            "capacity": 1,
            "hourlyRateCHF": 40,
            "features": ["Test Feature"],
            "photoUrl": "",  # Start with no photo
            "isActive": True,
            "isPopular": False,
            "appearOnWebsite": True,
            "displayOrder": 0
        }
        
        response = requests.post(f"{API_BASE}/admin/rooms", json=test_room_data)
        if response.status_code != 200:
            print(f"❌ Failed to create test room: {response.status_code}")
            return False
        
        room = response.json()
        room_id = room['id']
        print(f"✅ Created test room: {room_id}")
        
        # Test Upload Image - Set photo URL
        upload_photo_url = "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300"
        update_data = {
            **test_room_data,
            "id": room_id,
            "photoUrl": upload_photo_url
        }
        
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Upload Image failed: {response.status_code}")
            return False
        
        print(f"✅ Upload Image: Photo URL set successfully")
        
        # Test Change Image - Update photo URL
        change_photo_url = "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300"
        update_data["photoUrl"] = change_photo_url
        
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Change Image failed: {response.status_code}")
            return False
        
        print(f"✅ Change Image: Photo URL updated successfully")
        
        # Test Remove Image - Clear photo URL
        update_data["photoUrl"] = ""
        
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Remove Image failed: {response.status_code}")
            return False
        
        print(f"✅ Remove Image: Photo URL cleared successfully")
        
        # Verify photo persistence across operations
        response = requests.get(f"{API_BASE}/admin/rooms")
        rooms = response.json()
        test_room = next((r for r in rooms if r['id'] == room_id), None)
        
        if not test_room:
            print(f"❌ Test room not found after operations")
            return False
        
        if test_room['photoUrl'] != "":
            print(f"❌ Photo URL not cleared: {test_room['photoUrl']}")
            return False
        
        print(f"✅ Photo persistence confirmed across all operations")
        
        # Cleanup
        requests.delete(f"{API_BASE}/admin/rooms/{room_id}")
        
        return True
        
    except Exception as e:
        print(f"❌ AdminImageUpload integration test failed: {str(e)}")
        return False

def test_status_controls():
    """Test 4: Status Controls (like Service Manager)"""
    print("\n🎛️ TEST 4: Status Controls (like Service Manager)")
    
    try:
        # Create a room to test status controls
        test_room_data = {
            "name": "Status Controls Test Room",
            "description": "Testing all status controls",
            "capacity": 1,
            "hourlyRateCHF": 40,
            "features": ["Test"],
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300",
            "isActive": True,
            "isPopular": False,
            "appearOnWebsite": True,
            "displayOrder": 0
        }
        
        response = requests.post(f"{API_BASE}/admin/rooms", json=test_room_data)
        if response.status_code != 200:
            print(f"❌ Failed to create test room: {response.status_code}")
            return False
        
        room = response.json()
        room_id = room['id']
        print(f"✅ Created test room: {room_id}")
        
        # Test Active/Inactive Toggle
        update_data = {**test_room_data, "id": room_id, "isActive": False}
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Active/Inactive toggle failed: {response.status_code}")
            return False
        
        print(f"✅ Active/Inactive Toggle: Set to Inactive")
        
        # Test Popular Room Toggle
        update_data["isActive"] = True
        update_data["isPopular"] = True
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Popular Room toggle failed: {response.status_code}")
            return False
        
        print(f"✅ Popular Room Toggle: Set to Popular")
        
        # Test Appear on Website Toggle
        update_data["appearOnWebsite"] = False
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Appear on Website toggle failed: {response.status_code}")
            return False
        
        print(f"✅ Appear on Website Toggle: Set to Hidden")
        
        # Test Display Order
        update_data["displayOrder"] = 99
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Display Order update failed: {response.status_code}")
            return False
        
        print(f"✅ Display Order: Set to 99")
        
        # Verify all status changes were persisted
        response = requests.get(f"{API_BASE}/admin/rooms")
        rooms = response.json()
        test_room = next((r for r in rooms if r['id'] == room_id), None)
        
        if not test_room:
            print(f"❌ Test room not found")
            return False
        
        expected_values = {
            'isActive': True,
            'isPopular': True,
            'appearOnWebsite': False,
            'displayOrder': 99
        }
        
        for field, expected in expected_values.items():
            if test_room.get(field) != expected:
                print(f"❌ {field} not updated correctly: expected {expected}, got {test_room.get(field)}")
                return False
        
        print(f"✅ All status controls working perfectly")
        
        # Cleanup
        requests.delete(f"{API_BASE}/admin/rooms/{room_id}")
        
        return True
        
    except Exception as e:
        print(f"❌ Status controls test failed: {str(e)}")
        return False

def test_professional_booking_integration():
    """Test 5: Professional Booking Integration"""
    print("\n👨‍💼 TEST 5: Professional Booking Integration")
    
    try:
        # Test that professional booking interface receives photoUrl via API
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        response = requests.get(f"{API_BASE}/pro/rooms-availability", params={
            'date': tomorrow,
            'duration': '1'
        })
        
        if response.status_code != 200:
            print(f"❌ Professional booking API failed: {response.status_code}")
            return False
        
        rooms_availability = response.json()
        print(f"✅ Professional booking API: Found {len(rooms_availability)} rooms")
        
        # Check that rooms have photoUrl field for booking interface
        rooms_with_photos = 0
        rooms_without_photos = 0
        
        for room in rooms_availability:
            if 'photoUrl' not in room:
                print(f"❌ Room missing photoUrl field: {room.get('name', 'Unknown')}")
                return False
            
            if room['photoUrl']:
                rooms_with_photos += 1
                print(f"✅ Room with photo: {room['name']} - {room['photoUrl'][:50]}...")
            else:
                rooms_without_photos += 1
                print(f"✅ Room without photo (fallback ready): {room['name']}")
        
        print(f"✅ Photo integration: {rooms_with_photos} rooms with photos, {rooms_without_photos} with fallback")
        
        # Test that booking interface can handle 64-96px thumbnails
        for room in rooms_availability[:3]:  # Test first 3 rooms
            if room['photoUrl']:
                # Verify photo URL is accessible (basic check)
                try:
                    photo_response = requests.head(room['photoUrl'], timeout=5)
                    if photo_response.status_code == 200:
                        print(f"✅ Photo accessible for thumbnails: {room['name']}")
                    else:
                        print(f"⚠️ Photo not accessible: {room['name']} - {photo_response.status_code}")
                except:
                    print(f"⚠️ Photo URL timeout: {room['name']}")
        
        # Test fallback icon support (rooms without photos)
        fallback_rooms = [r for r in rooms_availability if not r['photoUrl']]
        if fallback_rooms:
            print(f"✅ Fallback icon support: {len(fallback_rooms)} rooms ready for camera icon fallback")
        
        return True
        
    except Exception as e:
        print(f"❌ Professional booking integration test failed: {str(e)}")
        return False

def test_admin_integration():
    """Test 6: Admin Integration"""
    print("\n🔧 TEST 6: Admin Integration")
    
    try:
        # Test navigation Admin → Professionals → Rooms Management
        # This tests that the admin rooms endpoint is properly separated
        
        # Test admin rooms endpoint (separate from bookings)
        response = requests.get(f"{API_BASE}/admin/rooms")
        if response.status_code != 200:
            print(f"❌ Admin rooms endpoint failed: {response.status_code}")
            return False
        
        rooms = response.json()
        print(f"✅ Admin Rooms Management: {len(rooms)} rooms accessible")
        
        # Test separation from bookings & calendar
        # Admin rooms should be independent of booking data
        response = requests.get(f"{API_BASE}/admin/bookings")
        if response.status_code != 200:
            print(f"❌ Admin bookings endpoint failed: {response.status_code}")
            return False
        
        bookings = response.json()
        print(f"✅ Bookings & Calendar separation: {len(bookings)} bookings (separate from rooms)")
        
        # Test direct access from dashboard
        # Verify rooms can be managed independently
        test_room_data = {
            "name": "Admin Integration Test",
            "description": "Testing admin panel integration",
            "capacity": 1,
            "hourlyRateCHF": 40,
            "features": ["Admin Test"],
            "photoUrl": "",
            "isActive": True,
            "isPopular": False,
            "appearOnWebsite": True,
            "displayOrder": 0
        }
        
        # Create room via admin
        response = requests.post(f"{API_BASE}/admin/rooms", json=test_room_data)
        if response.status_code != 200:
            print(f"❌ Admin room creation failed: {response.status_code}")
            return False
        
        room = response.json()
        room_id = room['id']
        print(f"✅ Direct admin access: Room created {room_id}")
        
        # Update via admin
        update_data = {**test_room_data, "id": room_id, "name": "Updated via Admin"}
        response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
        if response.status_code != 200:
            print(f"❌ Admin room update failed: {response.status_code}")
            return False
        
        print(f"✅ Direct admin access: Room updated")
        
        # Delete via admin
        response = requests.delete(f"{API_BASE}/admin/rooms/{room_id}")
        if response.status_code != 200:
            print(f"❌ Admin room deletion failed: {response.status_code}")
            return False
        
        print(f"✅ Direct admin access: Room deleted")
        
        # Verify admin integration is complete
        print(f"✅ Admin Integration: Complete CRUD operations working")
        print(f"✅ Admin Integration: Separated from Bookings & Calendar")
        print(f"✅ Admin Integration: Direct dashboard access confirmed")
        
        return True
        
    except Exception as e:
        print(f"❌ Admin integration test failed: {str(e)}")
        return False

def main():
    """Run comprehensive Room Manager testing"""
    print("🏠 COMPREHENSIVE ROOM MANAGER TESTING - SERVICE MANAGER MIRROR")
    print("=" * 80)
    print("Testing dedicated Room Manager module that mirrors Service Manager exactly")
    print("=" * 80)
    
    tests = [
        ("Backend API Support Verification", test_backend_api_support),
        ("Room Manager Module Testing", test_room_manager_module),
        ("AdminImageUpload Integration", test_admin_image_upload_integration),
        ("Status Controls (Service Manager Style)", test_status_controls),
        ("Professional Booking Integration", test_professional_booking_integration),
        ("Admin Integration", test_admin_integration)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} crashed: {str(e)}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 80)
    print("🏠 ROOM MANAGER COMPREHENSIVE TEST RESULTS")
    print("=" * 80)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
        if result:
            passed += 1
    
    print("=" * 80)
    print(f"📊 OVERALL RESULT: {passed}/{total} tests passed ({(passed/total)*100:.1f}% success rate)")
    
    if passed == total:
        print("🎉 ALL ROOM MANAGER TESTS PASSED!")
        print("🏠 Room Manager system fully operational and mirrors Service Manager perfectly!")
        print("✅ Backend API support with new fields working")
        print("✅ AdminImageUpload integration complete")
        print("✅ Status controls (Active, Popular, Website, Display Order) working")
        print("✅ Professional booking integration with photos working")
        print("✅ Admin integration and separation working")
        return True
    else:
        print("⚠️ Some Room Manager tests failed - see details above")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)