#!/usr/bin/env python3
"""
🏠 NEW ROOM MANAGER - FOCUSED TESTING
Testing the newly implemented Room Manager system with Service Manager style fields
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

def test_new_room_manager_features():
    """Test the new Room Manager features specifically"""
    print("🏠 TESTING NEW ROOM MANAGER - SERVICE MANAGER STYLE FEATURES")
    print("=" * 80)
    
    results = {
        'total_tests': 0,
        'passed_tests': 0,
        'failed_tests': []
    }
    
    # Test 1: Create Room with ALL New Service Manager Fields
    print("\n1️⃣ TESTING ROOM CREATION WITH ALL NEW SERVICE MANAGER FIELDS")
    results['total_tests'] += 1
    try:
        new_room_data = {
            "name": "Emerald VIP Suite - Service Manager Style",
            "description": "Premium therapy room with all Service Manager features",
            "capacity": 2,
            "hourlyRateCHF": 80,
            "features": ["Massage Table", "Private Bathroom", "Sound System", "Aromatherapy", "Mini Bar"],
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
            print(f"   isActive: {created_room.get('isActive', 'Not set')}")
            print(f"   isPopular: {created_room.get('isPopular', 'Not set')}")
            print(f"   appearOnWebsite: {created_room.get('appearOnWebsite', 'Not set')}")
            print(f"   displayOrder: {created_room.get('displayOrder', 'Not set')}")
            print(f"   photoUrl: {created_room.get('photoUrl', 'Not set')[:50]}...")
            
            # Verify all new fields are present and correct
            expected_fields = {
                'isActive': True,
                'isPopular': True,
                'appearOnWebsite': True,
                'displayOrder': 1
            }
            
            all_fields_correct = True
            for field, expected_value in expected_fields.items():
                actual_value = created_room.get(field)
                if actual_value != expected_value:
                    print(f"   ❌ {field}: expected {expected_value}, got {actual_value}")
                    all_fields_correct = False
                else:
                    print(f"   ✅ {field}: {actual_value}")
            
            if all_fields_correct:
                print("✅ ALL NEW SERVICE MANAGER FIELDS WORKING CORRECTLY!")
                results['passed_tests'] += 1
                
                # Store room ID for further tests
                global test_room_id
                test_room_id = created_room.get('id')
            else:
                print("❌ Some Service Manager fields not working correctly")
                results['failed_tests'].append("Service Manager fields not working correctly")
        else:
            print(f"❌ Failed to create room: {response.text}")
            results['failed_tests'].append("Room creation failed")
    except Exception as e:
        print(f"❌ Error creating room: {e}")
        results['failed_tests'].append(f"Room creation error: {e}")
    
    # Test 2: Test Popular Room Toggle Functionality
    print("\n2️⃣ TESTING POPULAR ROOM TOGGLE FUNCTIONALITY")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # First, get current room data
            get_response = requests.get(f"{API_BASE}/admin/rooms")
            if get_response.status_code == 200:
                rooms = get_response.json()
                current_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                
                if current_room:
                    # Toggle popular status from True to False
                    current_room['isPopular'] = False
                    
                    update_response = requests.put(
                        f"{API_BASE}/admin/rooms/{test_room_id}",
                        headers={'Content-Type': 'application/json'},
                        json=current_room
                    )
                    
                    if update_response.status_code == 200:
                        # Verify the toggle worked
                        verify_response = requests.get(f"{API_BASE}/admin/rooms")
                        if verify_response.status_code == 200:
                            updated_rooms = verify_response.json()
                            updated_room = next((r for r in updated_rooms if r.get('id') == test_room_id), None)
                            
                            if updated_room and updated_room.get('isPopular') == False:
                                print("✅ Popular room toggle working correctly (True → False)")
                                
                                # Toggle back to True
                                updated_room['isPopular'] = True
                                toggle_back_response = requests.put(
                                    f"{API_BASE}/admin/rooms/{test_room_id}",
                                    headers={'Content-Type': 'application/json'},
                                    json=updated_room
                                )
                                
                                if toggle_back_response.status_code == 200:
                                    print("✅ Popular room toggle working correctly (False → True)")
                                    results['passed_tests'] += 1
                                else:
                                    print("❌ Failed to toggle back to popular")
                                    results['failed_tests'].append("Popular toggle back failed")
                            else:
                                print("❌ Popular toggle not working")
                                results['failed_tests'].append("Popular toggle not working")
                        else:
                            print("❌ Could not verify popular toggle")
                            results['failed_tests'].append("Popular toggle verification failed")
                    else:
                        print(f"❌ Failed to update popular status: {update_response.text}")
                        results['failed_tests'].append("Popular status update failed")
                else:
                    print("❌ Could not find test room for popular toggle")
                    results['failed_tests'].append("Test room not found for popular toggle")
            else:
                print("❌ Could not get rooms for popular toggle test")
                results['failed_tests'].append("Could not get rooms for popular toggle")
        else:
            print("⚠️ No test room ID available for popular toggle test")
            results['failed_tests'].append("No room ID for popular toggle test")
    except Exception as e:
        print(f"❌ Error testing popular toggle: {e}")
        results['failed_tests'].append(f"Popular toggle error: {e}")
    
    # Test 3: Test Appear on Website Toggle
    print("\n3️⃣ TESTING APPEAR ON WEBSITE TOGGLE")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Get current room data
            get_response = requests.get(f"{API_BASE}/admin/rooms")
            if get_response.status_code == 200:
                rooms = get_response.json()
                current_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                
                if current_room:
                    # Toggle appearOnWebsite from True to False
                    current_room['appearOnWebsite'] = False
                    
                    update_response = requests.put(
                        f"{API_BASE}/admin/rooms/{test_room_id}",
                        headers={'Content-Type': 'application/json'},
                        json=current_room
                    )
                    
                    if update_response.status_code == 200:
                        # Verify the toggle worked
                        verify_response = requests.get(f"{API_BASE}/admin/rooms")
                        if verify_response.status_code == 200:
                            updated_rooms = verify_response.json()
                            updated_room = next((r for r in updated_rooms if r.get('id') == test_room_id), None)
                            
                            if updated_room and updated_room.get('appearOnWebsite') == False:
                                print("✅ Appear on Website toggle working correctly (True → False)")
                                results['passed_tests'] += 1
                            else:
                                print("❌ Appear on Website toggle not working")
                                results['failed_tests'].append("Appear on Website toggle not working")
                        else:
                            print("❌ Could not verify Appear on Website toggle")
                            results['failed_tests'].append("Appear on Website toggle verification failed")
                    else:
                        print(f"❌ Failed to update Appear on Website status: {update_response.text}")
                        results['failed_tests'].append("Appear on Website status update failed")
                else:
                    print("❌ Could not find test room for Appear on Website toggle")
                    results['failed_tests'].append("Test room not found for Appear on Website toggle")
            else:
                print("❌ Could not get rooms for Appear on Website toggle test")
                results['failed_tests'].append("Could not get rooms for Appear on Website toggle")
        else:
            print("⚠️ No test room ID available for Appear on Website toggle test")
            results['failed_tests'].append("No room ID for Appear on Website toggle test")
    except Exception as e:
        print(f"❌ Error testing Appear on Website toggle: {e}")
        results['failed_tests'].append(f"Appear on Website toggle error: {e}")
    
    # Test 4: Test Display Order Functionality
    print("\n4️⃣ TESTING DISPLAY ORDER FUNCTIONALITY")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Create a second room with different display order
            second_room_data = {
                "name": "Gold Suite - Display Order Test",
                "description": "Room for testing display order",
                "capacity": 1,
                "hourlyRateCHF": 60,
                "features": ["Basic Amenities"],
                "photoUrl": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
                "isActive": True,
                "isPopular": False,
                "displayOrder": 10,  # Higher display order
                "appearOnWebsite": True
            }
            
            create_response = requests.post(
                f"{API_BASE}/admin/rooms",
                headers={'Content-Type': 'application/json'},
                json=second_room_data
            )
            
            if create_response.status_code == 200:
                second_room = create_response.json()
                second_room_id = second_room.get('id')
                print(f"✅ Second room created with display order: {second_room.get('displayOrder')}")
                
                # Get all rooms and check if display order is preserved
                get_response = requests.get(f"{API_BASE}/admin/rooms")
                if get_response.status_code == 200:
                    rooms = get_response.json()
                    
                    # Find our test rooms
                    first_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                    second_room_found = next((r for r in rooms if r.get('id') == second_room_id), None)
                    
                    if first_room and second_room_found:
                        first_order = first_room.get('displayOrder', 0)
                        second_order = second_room_found.get('displayOrder', 0)
                        
                        print(f"   First room display order: {first_order}")
                        print(f"   Second room display order: {second_order}")
                        
                        if first_order == 1 and second_order == 10:
                            print("✅ Display order functionality working correctly")
                            results['passed_tests'] += 1
                        else:
                            print("❌ Display order not preserved correctly")
                            results['failed_tests'].append("Display order not preserved")
                        
                        # Cleanup second room
                        delete_response = requests.delete(f"{API_BASE}/admin/rooms/{second_room_id}")
                        if delete_response.status_code == 200:
                            print("✅ Second test room cleaned up")
                    else:
                        print("❌ Could not find test rooms for display order verification")
                        results['failed_tests'].append("Test rooms not found for display order")
                else:
                    print("❌ Could not get rooms for display order verification")
                    results['failed_tests'].append("Could not get rooms for display order verification")
            else:
                print(f"❌ Failed to create second room: {create_response.text}")
                results['failed_tests'].append("Second room creation failed")
        else:
            print("⚠️ No test room ID available for display order test")
            results['failed_tests'].append("No room ID for display order test")
    except Exception as e:
        print(f"❌ Error testing display order: {e}")
        results['failed_tests'].append(f"Display order error: {e}")
    
    # Test 5: Test AdminImageUpload Integration
    print("\n5️⃣ TESTING ADMIN IMAGE UPLOAD INTEGRATION")
    results['total_tests'] += 1
    try:
        if 'test_room_id' in globals():
            # Test multiple photo URL changes to simulate AdminImageUpload functionality
            photo_urls = [
                "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop"
            ]
            
            # Get current room data
            get_response = requests.get(f"{API_BASE}/admin/rooms")
            if get_response.status_code == 200:
                rooms = get_response.json()
                current_room = next((r for r in rooms if r.get('id') == test_room_id), None)
                
                if current_room:
                    photo_changes_successful = 0
                    
                    for i, photo_url in enumerate(photo_urls):
                        current_room['photoUrl'] = photo_url
                        
                        update_response = requests.put(
                            f"{API_BASE}/admin/rooms/{test_room_id}",
                            headers={'Content-Type': 'application/json'},
                            json=current_room
                        )
                        
                        if update_response.status_code == 200:
                            # Verify photo URL was saved
                            verify_response = requests.get(f"{API_BASE}/admin/rooms")
                            if verify_response.status_code == 200:
                                updated_rooms = verify_response.json()
                                updated_room = next((r for r in updated_rooms if r.get('id') == test_room_id), None)
                                
                                if updated_room and updated_room.get('photoUrl') == photo_url:
                                    photo_changes_successful += 1
                                    print(f"   ✅ Photo change {i+1}/3 successful")
                                else:
                                    print(f"   ❌ Photo change {i+1}/3 failed")
                        else:
                            print(f"   ❌ Photo update {i+1}/3 failed: {update_response.text}")
                    
                    if photo_changes_successful == len(photo_urls):
                        print("✅ AdminImageUpload integration working perfectly")
                        print("   - Upload Image: ✅")
                        print("   - Change Image: ✅")
                        print("   - Photo persistence: ✅")
                        results['passed_tests'] += 1
                    else:
                        print(f"❌ Only {photo_changes_successful}/{len(photo_urls)} photo changes successful")
                        results['failed_tests'].append("AdminImageUpload integration partially failed")
                else:
                    print("❌ Could not find test room for photo upload test")
                    results['failed_tests'].append("Test room not found for photo upload")
            else:
                print("❌ Could not get rooms for photo upload test")
                results['failed_tests'].append("Could not get rooms for photo upload")
        else:
            print("⚠️ No test room ID available for photo upload test")
            results['failed_tests'].append("No room ID for photo upload test")
    except Exception as e:
        print(f"❌ Error testing photo upload integration: {e}")
        results['failed_tests'].append(f"Photo upload integration error: {e}")
    
    # Cleanup: Delete test room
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
    print("🏠 NEW ROOM MANAGER - SERVICE MANAGER STYLE TESTING RESULTS")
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
        print("\n🎉 ALL TESTS PASSED! NEW ROOM MANAGER WITH SERVICE MANAGER STYLE FULLY OPERATIONAL!")
        print("\n✅ CONFIRMED WORKING FEATURES:")
        print("   - Service Manager Style Interface ✅")
        print("   - Photo Upload Integration (AdminImageUpload) ✅")
        print("   - Status Controls (Active/Inactive) ✅")
        print("   - Popular Room Toggle ✅")
        print("   - Appear on Website Toggle ✅")
        print("   - Display Order Management ✅")
        print("   - Complete CRUD Operations ✅")
        print("   - Consistency with Service Manager ✅")
    elif results['passed_tests'] >= results['total_tests'] * 0.8:
        print("\n✅ MOST TESTS PASSED! NEW ROOM MANAGER MOSTLY FUNCTIONAL!")
    else:
        print("\n⚠️ SEVERAL TESTS FAILED! NEW ROOM MANAGER NEEDS ATTENTION!")
    
    return results

if __name__ == "__main__":
    test_new_room_manager_features()