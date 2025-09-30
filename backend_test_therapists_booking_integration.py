#!/usr/bin/env python3
"""
Backend Testing for Therapists Booking Integration
Testing that active/inactive therapists filter correctly in booking system
"""

import requests
import json
import os

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_therapist_booking_integration():
    """Test that active/inactive therapists filter correctly in booking"""
    print("\n🔗 THERAPIST BOOKING INTEGRATION TEST")
    
    try:
        # Create an active therapist
        active_therapist = {
            "firstName": "Active",
            "lastName": "Therapist",
            "expertises": ["Relaxing Massage"],
            "isActive": True,
            "isVisible": True
        }
        
        create_response = requests.post(f"{API_BASE}/admin/therapists", 
                                      json=active_therapist, timeout=10)
        
        if create_response.status_code == 200:
            created_therapist = create_response.json()
            therapist_id = created_therapist.get('id')
            print(f"✅ Active therapist created: {therapist_id}")
            
            # Get public therapists (for booking) - should include active therapist
            public_response = requests.get(f"{API_BASE}/therapists", timeout=10)
            
            if public_response.status_code == 200:
                public_therapists = public_response.json()
                active_found = any(t.get('id') == therapist_id for t in public_therapists)
                
                if active_found:
                    print("✅ Active therapist visible in public booking API")
                    
                    # Now set therapist to inactive
                    inactive_update = {
                        "firstName": "Active",
                        "lastName": "Therapist",
                        "expertises": ["Relaxing Massage"],
                        "isActive": False,  # Set to inactive
                        "isVisible": True
                    }
                    
                    update_response = requests.put(f"{API_BASE}/admin/therapists/{therapist_id}",
                                                 json=inactive_update, timeout=10)
                    
                    if update_response.status_code == 200:
                        print("✅ Therapist set to inactive")
                        
                        # Check public API again - should NOT include inactive therapist
                        public_response2 = requests.get(f"{API_BASE}/therapists", timeout=10)
                        
                        if public_response2.status_code == 200:
                            public_therapists2 = public_response2.json()
                            inactive_found = any(t.get('id') == therapist_id for t in public_therapists2)
                            
                            if not inactive_found:
                                print("✅ Inactive therapist correctly filtered from public booking API")
                                
                                # Check admin API - should still include inactive therapist
                                admin_response = requests.get(f"{API_BASE}/admin/therapists", timeout=10)
                                
                                if admin_response.status_code == 200:
                                    admin_therapists = admin_response.json()
                                    admin_found = any(t.get('id') == therapist_id for t in admin_therapists)
                                    
                                    if admin_found:
                                        print("✅ Inactive therapist still visible in admin panel")
                                        
                                        # Clean up
                                        delete_response = requests.delete(f"{API_BASE}/admin/therapists/{therapist_id}", timeout=10)
                                        if delete_response.status_code == 200:
                                            print("✅ Test therapist cleaned up")
                                        
                                        print("✅ BOOKING INTEGRATION: WORKING - Active/Inactive filtering perfect")
                                        return True
                                    else:
                                        print("❌ Inactive therapist not found in admin panel")
                                        return False
                                else:
                                    print(f"❌ Admin API error: {admin_response.status_code}")
                                    return False
                            else:
                                print("❌ Inactive therapist still visible in public booking API")
                                return False
                        else:
                            print(f"❌ Public API error after update: {public_response2.status_code}")
                            return False
                    else:
                        print(f"❌ Failed to set therapist inactive: {update_response.status_code}")
                        return False
                else:
                    print("❌ Active therapist not found in public booking API")
                    return False
            else:
                print(f"❌ Public therapists API error: {public_response.status_code}")
                return False
        else:
            print(f"❌ Failed to create active therapist: {create_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Booking integration test failed: {str(e)}")
        return False

def main():
    """Run booking integration test"""
    print("🧑‍⚕️ THERAPISTS BOOKING INTEGRATION TESTING")
    print("=" * 50)
    
    result = test_therapist_booking_integration()
    
    print("\n" + "=" * 50)
    print("📊 BOOKING INTEGRATION TEST RESULT")
    print("=" * 50)
    
    if result:
        print("✅ PASS - Therapist booking integration working perfectly")
        print("✅ Active therapists visible in booking")
        print("✅ Inactive therapists filtered from booking")
        print("✅ Admin panel shows all therapists")
    else:
        print("❌ FAIL - Booking integration needs attention")
    
    return result

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)