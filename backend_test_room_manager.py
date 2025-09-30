#!/usr/bin/env python3
"""
🏠 NEW ROOM MANAGER TESTING - Service Manager Style Implementation
Testing the newly implemented Room Manager system that copies Service Manager structure
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

def test_room_manager_system():
    """Test the complete new Room Manager system"""
    print("🏠 TESTING NEW ROOM MANAGER SYSTEM - SERVICE MANAGER STYLE")
    print("=" * 80)
    
    results = {
        'total_tests': 0,
        'passed_tests': 0,
        'failed_tests': []
    }
    
    # Test 1: Admin Room Management API - GET all rooms
    print("\n1️⃣ TESTING ADMIN ROOMS API - GET ALL ROOMS")
    results['total_tests'] += 1
    try:
        response = requests.get(f"{API_BASE}/admin/rooms")
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            rooms = response.json()
            print(f"✅ Found {len(rooms)} rooms in database")
            
            # Check if rooms have new Service Manager fields
            if rooms:
                sample_room = rooms[0]
                new_fields = ['isPopular', 'appearOnWebsite', 'displayOrder']
                missing_fields = [field for field in new_fields if field not in sample_room]
                
                if missing_fields:
                    print(f"⚠️ Missing new Service Manager fields: {missing_fields}")
                else:
                    print("✅ All new Service Manager fields present in room data")
                    results['passed_tests'] += 1
            else:
                print("ℹ️ No rooms found - will test creation")
                results['passed_tests'] += 1
        else:
            print(f"❌ Failed to get rooms: {response.text}")
            results['failed_tests'].append("GET /admin/rooms failed")
    except Exception as e:
        print(f"❌ Error testing rooms API: {e}")
        results['failed_tests'].append(f"GET /admin/rooms error: {e}")
    
    # Test 2: Create Room with New Service Manager Fields
    print("\n2️⃣ TESTING ROOM CREATION WITH NEW FIELDS")
    results['total_tests'] += 1
    try:
        new_room_data = {
            "name": "Test Emerald Suite",
            "description": "Luxury therapy room with emerald theme and premium amenities",
            "capacity": 2,
            "hourlyRateCHF": 60,
            "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy"],
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
            "isActive": True,
            "isPopular": True,
            "displayOrder": 1,
            "appearOnWebsite": True
        }
        
        response = requests.post(
            f"{API_BASE}/admin/rooms",
            headers={'Content-Type': 'application/json'},
            json=new_room_data
        )
        
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            created_room = response.json()
            print(f"✅ Room created successfully: {created_room.get('name', 'Unknown')}")
            print(f"   ID: {created_room.get('id', 'No ID')}")
            print(f"   Popular: {created_room.get('isPopular', 'Not set')}")
            print(f"   Appear on Website: {created_room.get('appearOnWebsite', 'Not set')}")
            print(f"   Display Order: {created_room.get('displayOrder', 'Not set')}")
            
            # Store room ID for further tests
            global test_room_id
            test_room_id = created_room.get('id')
            results['passed_tests'] += 1
        else:
            print(f"❌ Failed to create room: {response.text}")
            results['failed_tests'].append("POST /admin/rooms failed")
    except Exception as e:
        print(f"❌ Error creating room: {e}")
        results['failed_tests'].append(f"POST /admin/rooms error: {e}")
    
    # Test 3: Update Room with Service Manager Fields
    print("\n3️⃣ TESTING ROOM UPDATE WITH SERVICE MANAGER FIELDS")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            update_data = {
                "name": "Updated Emerald VIP Suite",
                "description": "Premium luxury therapy room with enhanced amenities",
                "capacity": 2,
                "hourlyRateCHF": 75,
                "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy", "Mini Bar"],
                "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
                "isActive": True,
                "isPopular": False,  # Toggle popular status
                "displayOrder": 5,   # Change display order
                "appearOnWebsite": True
            }
            
            response = requests.put(
                f"{API_BASE}/admin/rooms/{test_room_id}",
                headers={'Content-Type': 'application/json'},
                json=update_data
            )
            
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ Room updated successfully")
                
                # Verify the update by fetching the room
                get_response = requests.get(f"{API_BASE}/admin/rooms")
                if get_response.status_code == 200:
                    rooms = get_response.json()
                    updated_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                    
                    if updated_room:
                        print(f"   Updated Name: {updated_room.get('name')}")
                        print(f"   Updated Popular: {updated_room.get('isPopular')}")
                        print(f"   Updated Display Order: {updated_room.get('displayOrder')}")
                        results['passed_tests'] += 1
                    else:
                        print("❌ Could not find updated room")
                        results['failed_tests'].append("Room update verification failed")
                else:
                    print("❌ Could not verify room update")
                    results['failed_tests'].append("Room update verification failed")
            else:
                print(f"❌ Failed to update room: {response.text}")
                results['failed_tests'].append("PUT /admin/rooms failed")
        else:
            print("⚠️ No test room ID available for update test")
            results['failed_tests'].append("No room ID for update test")
    except Exception as e:
        print(f"❌ Error updating room: {e}")
        results['failed_tests'].append(f"PUT /admin/rooms error: {e}")
    
    # Test 4: Test Status Controls (Active/Inactive Toggle)
    print("\n4️⃣ TESTING STATUS CONTROLS - ACTIVE/INACTIVE TOGGLE")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Toggle to inactive
            toggle_data = {
                "name": "Updated Emerald VIP Suite",
                "description": "Premium luxury therapy room with enhanced amenities",
                "capacity": 2,
                "hourlyRateCHF": 75,
                "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy", "Mini Bar"],
                "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
                "isActive": False,  # Toggle to inactive
                "isPopular": False,
                "displayOrder": 5,
                "appearOnWebsite": True
            }
            
            response = requests.put(
                f"{API_BASE}/admin/rooms/{test_room_id}",
                headers={'Content-Type': 'application/json'},
                json=toggle_data
            )
            
            if response.status_code == 200:
                print("✅ Room status toggled to inactive successfully")
                results['passed_tests'] += 1
            else:
                print(f"❌ Failed to toggle room status: {response.text}")
                results['failed_tests'].append("Room status toggle failed")
        else:
            print("⚠️ No test room ID available for status toggle test")
            results['failed_tests'].append("No room ID for status toggle test")
    except Exception as e:
        print(f"❌ Error toggling room status: {e}")
        results['failed_tests'].append(f"Room status toggle error: {e}")
    
    # Test 5: Test Popular Room Toggle
    print("\n5️⃣ TESTING POPULAR ROOM TOGGLE")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Toggle popular status
            popular_data = {
                "name": "Updated Emerald VIP Suite",
                "description": "Premium luxury therapy room with enhanced amenities",
                "capacity": 2,
                "hourlyRateCHF": 75,
                "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy", "Mini Bar"],
                "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
                "isActive": True,
                "isPopular": True,  # Toggle back to popular
                "displayOrder": 5,
                "appearOnWebsite": True
            }
            
            response = requests.put(
                f"{API_BASE}/admin/rooms/{test_room_id}",
                headers={'Content-Type': 'application/json'},
                json=popular_data
            )
            
            if response.status_code == 200:
                print("✅ Popular room toggle working successfully")
                results['passed_tests'] += 1
            else:
                print(f"❌ Failed to toggle popular status: {response.text}")
                results['failed_tests'].append("Popular room toggle failed")
        else:
            print("⚠️ No test room ID available for popular toggle test")
            results['failed_tests'].append("No room ID for popular toggle test")
    except Exception as e:
        print(f"❌ Error toggling popular status: {e}")
        results['failed_tests'].append(f"Popular room toggle error: {e}")
    
    # Test 6: Test Photo Upload Integration
    print("\n6️⃣ TESTING PHOTO UPLOAD INTEGRATION")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Test different photo URL
            photo_data = {
                "name": "Updated Emerald VIP Suite",
                "description": "Premium luxury therapy room with enhanced amenities",
                "capacity": 2,
                "hourlyRateCHF": 75,
                "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy", "Mini Bar"],
                "photoUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",  # Different photo
                "isActive": True,
                "isPopular": True,
                "displayOrder": 5,
                "appearOnWebsite": True
            }
            
            response = requests.put(
                f"{API_BASE}/admin/rooms/{test_room_id}",
                headers={'Content-Type': 'application/json'},
                json=photo_data
            )
            
            if response.status_code == 200:
                print("✅ Photo URL update working successfully")
                
                # Verify photo URL was saved
                get_response = requests.get(f"{API_BASE}/admin/rooms")
                if get_response.status_code == 200:
                    rooms = get_response.json()
                    updated_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                    
                    if updated_room and updated_room.get('photoUrl'):
                        print(f"   Photo URL saved: {updated_room.get('photoUrl')[:50]}...")
                        results['passed_tests'] += 1
                    else:
                        print("❌ Photo URL not saved properly")
                        results['failed_tests'].append("Photo URL not saved")
                else:
                    print("❌ Could not verify photo URL update")
                    results['failed_tests'].append("Photo URL verification failed")
            else:
                print(f"❌ Failed to update photo URL: {response.text}")
                results['failed_tests'].append("Photo URL update failed")
        else:
            print("⚠️ No test room ID available for photo test")
            results['failed_tests'].append("No room ID for photo test")
    except Exception as e:
        print(f"❌ Error testing photo upload: {e}")
        results['failed_tests'].append(f"Photo upload error: {e}")
    
    # Test 7: Test Consistency with Service Manager Structure
    print("\n7️⃣ TESTING CONSISTENCY WITH SERVICE MANAGER STRUCTURE")
    results['total_tests'] += 1
    try:
        # Get rooms data structure
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        
        # Get services data structure for comparison
        services_response = requests.get(f"{API_BASE}/admin/treatments")
        
        if rooms_response.status_code == 200 and services_response.status_code == 200:
            rooms = rooms_response.json()
            services = services_response.json()
            
            if rooms and services:
                room_fields = set(rooms[0].keys())
                service_fields = set(services[0].keys())
                
                # Expected common fields between rooms and services
                expected_common_fields = {'isActive', 'isPopular', 'displayOrder'}
                
                common_fields = room_fields.intersection(service_fields)
                has_expected_fields = expected_common_fields.issubset(common_fields)
                
                print(f"Room fields: {sorted(room_fields)}")
                print(f"Service fields: {sorted(service_fields)}")
                print(f"Common fields: {sorted(common_fields)}")
                
                if has_expected_fields:
                    print("✅ Room Manager has consistent structure with Service Manager")
                    results['passed_tests'] += 1
                else:
                    missing = expected_common_fields - common_fields
                    print(f"❌ Missing expected common fields: {missing}")
                    results['failed_tests'].append(f"Missing common fields: {missing}")
            else:
                print("⚠️ No data available for structure comparison")
                results['failed_tests'].append("No data for structure comparison")
        else:
            print("❌ Could not fetch data for structure comparison")
            results['failed_tests'].append("Could not fetch comparison data")
    except Exception as e:
        print(f"❌ Error testing structure consistency: {e}")
        results['failed_tests'].append(f"Structure consistency error: {e}")
    
    # Test 8: Test Complete CRUD Operations
    print("\n8️⃣ TESTING COMPLETE CRUD OPERATIONS")
    results['total_tests'] += 1
    try:
        # Create a second test room
        crud_room_data = {
            "name": "CRUD Test Room",
            "description": "Room for testing CRUD operations",
            "capacity": 1,
            "hourlyRateCHF": 45,
            "features": ["Basic Amenities"],
            "photoUrl": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
            "isActive": True,
            "isPopular": False,
            "displayOrder": 10,
            "appearOnWebsite": True
        }
        
        # CREATE
        create_response = requests.post(
            f"{API_BASE}/admin/rooms",
            headers={'Content-Type': 'application/json'},
            json=crud_room_data
        )
        
        if create_response.status_code == 200:
            crud_room = create_response.json()
            crud_room_id = crud_room.get('id')
            print(f"✅ CREATE: Room created with ID {crud_room_id}")
            
            # READ
            read_response = requests.get(f"{API_BASE}/admin/rooms")
            if read_response.status_code == 200:
                rooms = read_response.json()
                found_room = next((r for r in rooms if r.get('id') == crud_room_id), None)
                if found_room:
                    print("✅ READ: Room found in database")
                    
                    # UPDATE
                    found_room['name'] = "Updated CRUD Test Room"
                    found_room['isPopular'] = True
                    
                    update_response = requests.put(
                        f"{API_BASE}/admin/rooms/{crud_room_id}",
                        headers={'Content-Type': 'application/json'},
                        json=found_room
                    )
                    
                    if update_response.status_code == 200:
                        print("✅ UPDATE: Room updated successfully")
                        
                        # DELETE
                        delete_response = requests.delete(f"{API_BASE}/admin/rooms/{crud_room_id}")
                        if delete_response.status_code == 200:
                            print("✅ DELETE: Room deleted successfully")
                            print("✅ Complete CRUD operations working perfectly")
                            results['passed_tests'] += 1
                        else:
                            print(f"❌ DELETE failed: {delete_response.text}")
                            results['failed_tests'].append("DELETE operation failed")
                    else:
                        print(f"❌ UPDATE failed: {update_response.text}")
                        results['failed_tests'].append("UPDATE operation failed")
                else:
                    print("❌ READ: Room not found after creation")
                    results['failed_tests'].append("READ operation failed")
            else:
                print(f"❌ READ failed: {read_response.text}")
                results['failed_tests'].append("READ operation failed")
        else:
            print(f"❌ CREATE failed: {create_response.text}")
            results['failed_tests'].append("CREATE operation failed")
    except Exception as e:
        print(f"❌ Error testing CRUD operations: {e}")
        results['failed_tests'].append(f"CRUD operations error: {e}")
    
    # Cleanup: Delete test room if it exists
    print("\n🧹 CLEANUP: Removing test room")
    try:
        if 'test_room_id' in globals():
            delete_response = requests.delete(f"{API_BASE}/admin/rooms/{test_room_id}")
            if delete_response.status_code == 200:
                print("✅ Test room cleaned up successfully")
            else:
                print(f"⚠️ Could not clean up test room: {delete_response.text}")
    except Exception as e:
        print(f"⚠️ Cleanup error: {e}")
    
    # Final Results
    print("\n" + "=" * 80)
    print("🏠 NEW ROOM MANAGER TESTING RESULTS")
    print("=" * 80)
    print(f"Total Tests: {results['total_tests']}")
    print(f"Passed: {results['passed_tests']}")
    print(f"Failed: {len(results['failed_tests'])}")
    print(f"Success Rate: {(results['passed_tests']/results['total_tests']*100):.1f}%")
    
    if results['failed_tests']:
        print("\n❌ FAILED TESTS:")
        for i, failure in enumerate(results['failed_tests'], 1):
            print(f"   {i}. {failure}")
    
    if results['passed_tests'] == results['total_tests']:
        print("\n🎉 ALL TESTS PASSED! NEW ROOM MANAGER SYSTEM FULLY OPERATIONAL!")
    elif results['passed_tests'] >= results['total_tests'] * 0.8:
        print("\n✅ MOST TESTS PASSED! ROOM MANAGER SYSTEM MOSTLY FUNCTIONAL!")
    else:
        print("\n⚠️ SEVERAL TESTS FAILED! ROOM MANAGER SYSTEM NEEDS ATTENTION!")
    
    return results

if __name__ == "__main__":
    test_room_manager_system()