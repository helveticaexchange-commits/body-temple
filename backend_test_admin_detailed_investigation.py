#!/usr/bin/env python3
"""
ADMIN ENDPOINT DETAILED INVESTIGATION - Test existing services with real IDs
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

class AdminDetailedTest:
    def __init__(self):
        self.session = requests.Session()
        
    def test_endpoint(self, endpoint, method="GET", data=None):
        """Test a single endpoint and return detailed results"""
        url = f"{BASE_URL}{endpoint}"
        try:
            if method == "GET":
                response = self.session.get(url, timeout=10)
            elif method == "POST":
                response = self.session.post(url, json=data, timeout=10)
            elif method == "PUT":
                response = self.session.put(url, json=data, timeout=10)
            elif method == "DELETE":
                response = self.session.delete(url, timeout=10)
            
            try:
                response_data = response.json()
            except:
                response_data = response.text
                
            print(f"{method} {endpoint} - Status {response.status_code}")
            if response.status_code >= 200 and response.status_code < 300:
                print(f"✅ SUCCESS: {str(response_data)[:200]}...")
            else:
                print(f"❌ ERROR: {str(response_data)[:200]}...")
                
            return response.status_code, response_data
            
        except Exception as e:
            print(f"💥 {method} {endpoint} - Connection Error: {str(e)}")
            return 0, str(e)

    def test_with_real_data(self):
        """Test admin endpoints with real data from the system"""
        print("🔍 ADMIN ENDPOINT DETAILED INVESTIGATION WITH REAL DATA")
        print("=" * 60)
        
        # First get real services to test PUT/DELETE
        print("\n1️⃣ GET REAL SERVICES DATA")
        status, services_data = self.test_endpoint("/admin/services")
        
        if status == 200 and isinstance(services_data, list) and len(services_data) > 0:
            service_id = services_data[0].get('id')
            print(f"   Found service ID: {service_id}")
            
            # Test PUT with real service ID
            print("\n2️⃣ TEST PUT WITH REAL SERVICE ID")
            update_data = {
                "name": "Updated Test Service",
                "duration": 90,
                "priceCHF": 150,
                "category": "therapeutique"
            }
            self.test_endpoint(f"/admin/services/{service_id}", "PUT", update_data)
        
        # Get real therapists
        print("\n3️⃣ GET REAL THERAPISTS DATA")
        status, therapists_data = self.test_endpoint("/admin/therapists")
        
        if status == 200 and isinstance(therapists_data, list) and len(therapists_data) > 0:
            therapist_id = therapists_data[0].get('id')
            print(f"   Found therapist ID: {therapist_id}")
            
            # Test PUT with real therapist ID (even if endpoint doesn't exist)
            print("\n4️⃣ TEST PUT WITH REAL THERAPIST ID")
            therapist_update = {
                "name": "Updated Therapist",
                "specialties": ["massage", "aromatherapy"]
            }
            self.test_endpoint(f"/admin/therapists/{therapist_id}", "PUT", therapist_update)
        
        # Get real rooms
        print("\n5️⃣ GET REAL ROOMS DATA")
        status, rooms_data = self.test_endpoint("/admin/rooms")
        
        if status == 200 and isinstance(rooms_data, list) and len(rooms_data) > 0:
            room_id = rooms_data[0].get('id')
            print(f"   Found room ID: {room_id}")
            
            # Test PUT with real room ID
            print("\n6️⃣ TEST PUT WITH REAL ROOM ID")
            room_update = {
                "name": "Updated Room",
                "capacity": 4
            }
            self.test_endpoint(f"/admin/rooms/{room_id}", "PUT", room_update)
        
        # Get real packs
        print("\n7️⃣ GET REAL PACKS DATA")
        status, packs_data = self.test_endpoint("/admin/packs")
        
        if status == 200 and isinstance(packs_data, list) and len(packs_data) > 0:
            pack_id = packs_data[0].get('id')
            print(f"   Found pack ID: {pack_id}")
            
            # Test PUT with real pack ID
            print("\n8️⃣ TEST PUT WITH REAL PACK ID")
            pack_update = {
                "name": "Updated Pack",
                "hoursIncluded": 15,
                "priceCHF": 600
            }
            self.test_endpoint(f"/admin/packs/{pack_id}", "PUT", pack_update)
        
        # Get real bookings
        print("\n9️⃣ GET REAL BOOKINGS DATA")
        status, bookings_data = self.test_endpoint("/admin/bookings")
        
        if status == 200 and isinstance(bookings_data, list) and len(bookings_data) > 0:
            booking_id = bookings_data[0].get('id')
            print(f"   Found booking ID: {booking_id}")
            
            # Test PUT with real booking ID
            print("\n🔟 TEST PUT WITH REAL BOOKING ID")
            booking_update = {
                "status": "confirmed",
                "notes": "Updated booking"
            }
            self.test_endpoint(f"/admin/bookings/{booking_id}", "PUT", booking_update)
        
        # Test some additional endpoints that might exist
        print("\n🔍 TEST ADDITIONAL POTENTIAL ENDPOINTS")
        self.test_endpoint("/admin/professionals/reset-password", "POST", {"professionalId": "test-id"})
        self.test_endpoint("/admin/billing-config", "GET")
        self.test_endpoint("/admin/billing-config/preview-pdf", "POST", {"headerText": "Test"})

if __name__ == "__main__":
    test = AdminDetailedTest()
    test.test_with_real_data()