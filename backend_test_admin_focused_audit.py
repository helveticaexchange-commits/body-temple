#!/usr/bin/env python3
"""
FOCUSED ADMIN ENDPOINT AUDIT - Test specific endpoints mentioned in review request
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

class FocusedAdminAudit:
    def __init__(self):
        self.session = requests.Session()
        self.results = []
        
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
                
            result = {
                "endpoint": endpoint,
                "method": method,
                "status_code": response.status_code,
                "response_preview": str(response_data)[:300],
                "working": response.status_code >= 200 and response.status_code < 300
            }
            
            self.results.append(result)
            
            if result["working"]:
                print(f"✅ {method} {endpoint} - Status {response.status_code}")
                if isinstance(response_data, dict):
                    if 'length' in str(response_data) or len(str(response_data)) > 100:
                        print(f"   📊 Response: {str(response_data)[:100]}...")
                    else:
                        print(f"   📊 Response: {response_data}")
            else:
                print(f"❌ {method} {endpoint} - Status {response.status_code}")
                if "404" in str(response.status_code):
                    print(f"   🚨 ENDPOINT NOT FOUND")
                elif "Root Not Found" in str(response_data):
                    print(f"   🚨 ROOT NOT FOUND ERROR")
                else:
                    print(f"   ⚠️  Error: {str(response_data)[:100]}")
                    
            return result
            
        except Exception as e:
            result = {
                "endpoint": endpoint,
                "method": method,
                "status_code": 0,
                "response_preview": str(e),
                "working": False
            }
            self.results.append(result)
            print(f"💥 {method} {endpoint} - Connection Error: {str(e)}")
            return result

    def run_focused_audit(self):
        """Test the specific admin endpoints mentioned in the review request"""
        print("🎯 FOCUSED ADMIN ENDPOINT AUDIT - REVIEW REQUEST ENDPOINTS")
        print("=" * 70)
        
        print("\n1️⃣ OVERVIEW & STATS")
        self.test_endpoint("/admin/overview")
        self.test_endpoint("/admin/stats")
        
        print("\n2️⃣ RESERVATIONS/BOOKINGS")
        self.test_endpoint("/admin/bookings")
        # Test with sample data
        booking_data = {
            "clientName": "Test Client",
            "clientEmail": "test@example.com",
            "treatmentId": "treatment-123",
            "date": "2025-01-20",
            "time": "14:00"
        }
        self.test_endpoint("/admin/bookings", "POST", booking_data)
        self.test_endpoint("/admin/bookings/test-id", "PUT", booking_data)
        self.test_endpoint("/admin/bookings/test-id", "DELETE")
        
        print("\n3️⃣ SERVICES/TREATMENTS")
        self.test_endpoint("/admin/services")
        service_data = {
            "name": "Test Service",
            "duration": 60,
            "price": 120,
            "category": "classique"
        }
        self.test_endpoint("/admin/services", "POST", service_data)
        self.test_endpoint("/admin/services/test-id", "PUT", service_data)
        self.test_endpoint("/admin/services/test-id", "DELETE")
        
        print("\n4️⃣ THERAPISTS")
        self.test_endpoint("/admin/therapists")
        therapist_data = {
            "name": "Test Therapist",
            "email": "therapist@example.com",
            "specialties": ["massage"]
        }
        self.test_endpoint("/admin/therapists", "POST", therapist_data)
        self.test_endpoint("/admin/therapists/test-id", "PUT", therapist_data)
        self.test_endpoint("/admin/therapists/test-id", "DELETE")
        
        print("\n5️⃣ ROOMS")
        self.test_endpoint("/admin/rooms")
        room_data = {
            "name": "Test Room",
            "capacity": 2,
            "amenities": ["sauna"]
        }
        self.test_endpoint("/admin/rooms", "POST", room_data)
        self.test_endpoint("/admin/rooms/test-id", "PUT", room_data)
        self.test_endpoint("/admin/rooms/test-id", "DELETE")
        
        print("\n6️⃣ PACKS & SUBSCRIPTIONS")
        self.test_endpoint("/admin/packs")
        self.test_endpoint("/admin/subscriptions")
        pack_data = {
            "name": "Test Pack",
            "type": "monthly",
            "hours": 10,
            "price": 500
        }
        self.test_endpoint("/admin/packs", "POST", pack_data)
        self.test_endpoint("/admin/packs/test-id", "PUT", pack_data)
        
        print("\n7️⃣ GIFT CARDS")
        self.test_endpoint("/admin/giftcards")
        giftcard_data = {
            "amount": 100,
            "type": "monetary",
            "category": "standard"
        }
        self.test_endpoint("/admin/giftcards", "POST", giftcard_data)
        
        print("\n8️⃣ CONFIGURATION")
        self.test_endpoint("/admin/configuration")
        config_data = {
            "businessInfo": {
                "name": "Test Spa"
            }
        }
        self.test_endpoint("/admin/configuration", "POST", config_data)
        self.test_endpoint("/admin/configuration", "PUT", config_data)
        
        # Generate focused summary
        self.generate_focused_summary()

    def generate_focused_summary(self):
        """Generate summary focused on the review request requirements"""
        print("\n" + "=" * 70)
        print("📋 FOCUSED AUDIT SUMMARY - REVIEW REQUEST ANALYSIS")
        print("=" * 70)
        
        working = [r for r in self.results if r["working"]]
        not_found = [r for r in self.results if r["status_code"] == 404]
        root_not_found = [r for r in self.results if "Root Not Found" in r["response_preview"]]
        other_errors = [r for r in self.results if not r["working"] and r["status_code"] != 404 and "Root Not Found" not in r["response_preview"]]
        
        print(f"\n📊 AUDIT RESULTS:")
        print(f"✅ Working Endpoints: {len(working)}")
        print(f"❌ 404 Not Found: {len(not_found)}")
        print(f"🚨 Root Not Found Errors: {len(root_not_found)}")
        print(f"⚠️  Other Errors: {len(other_errors)}")
        print(f"📈 Total Tested: {len(self.results)}")
        
        if not_found:
            print(f"\n❌ MISSING ENDPOINTS (404 NOT FOUND):")
            for result in not_found:
                print(f"  - {result['method']} {result['endpoint']}")
                
        if root_not_found:
            print(f"\n🚨 ROOT NOT FOUND ERRORS:")
            for result in root_not_found:
                print(f"  - {result['method']} {result['endpoint']}")
                print(f"    Response: {result['response_preview'][:100]}...")
                
        if other_errors:
            print(f"\n⚠️  OTHER ERRORS:")
            for result in other_errors:
                print(f"  - {result['method']} {result['endpoint']} - Status {result['status_code']}")
                
        print(f"\n✅ WORKING ENDPOINTS:")
        for result in working:
            print(f"  - {result['method']} {result['endpoint']} - Status {result['status_code']}")
            
        print(f"\n🔧 RECOMMENDATIONS:")
        if not_found:
            print(f"  • Restore {len(not_found)} missing admin endpoints")
        if root_not_found:
            print(f"  • Fix {len(root_not_found)} 'Root Not Found' routing errors")
        if len(working) < len(self.results) * 0.5:
            print(f"  • Critical: Only {len(working)}/{len(self.results)} endpoints working ({len(working)/len(self.results)*100:.1f}%)")
        else:
            print(f"  • Good: {len(working)}/{len(self.results)} endpoints working ({len(working)/len(self.results)*100:.1f}%)")

if __name__ == "__main__":
    audit = FocusedAdminAudit()
    audit.run_focused_audit()