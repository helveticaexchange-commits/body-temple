#!/usr/bin/env python3
"""
COMPLETE ADMIN AUDIT - Test every admin endpoint to identify all "Root Not Found" errors and broken functionality
This comprehensive audit will test all admin endpoints mentioned in the review request.
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
ADMIN_CREDENTIALS = {
    "username": "admin",
    "password": "admin2025"
}

class AdminAudit:
    def __init__(self):
        self.session = requests.Session()
        self.results = {
            "overview_stats": [],
            "reservations_bookings": [],
            "services_treatments": [],
            "therapists": [],
            "rooms": [],
            "packs_subscriptions": [],
            "gift_cards": [],
            "configuration": [],
            "errors": [],
            "missing_endpoints": [],
            "working_endpoints": []
        }
        
    def log_result(self, category, endpoint, method, status_code, response_data, error=None):
        """Log test results"""
        result = {
            "endpoint": endpoint,
            "method": method,
            "status_code": status_code,
            "timestamp": datetime.now().isoformat(),
            "error": error,
            "response_preview": str(response_data)[:200] if response_data else None
        }
        
        if status_code == 404:
            self.results["missing_endpoints"].append(result)
            print(f"❌ 404 NOT FOUND: {method} {endpoint}")
        elif "Root Not Found" in str(response_data):
            self.results["errors"].append(result)
            print(f"🚨 ROOT NOT FOUND: {method} {endpoint}")
        elif status_code >= 200 and status_code < 300:
            self.results["working_endpoints"].append(result)
            print(f"✅ WORKING: {method} {endpoint} - Status {status_code}")
        else:
            self.results["errors"].append(result)
            print(f"⚠️  ERROR: {method} {endpoint} - Status {status_code}: {error}")
            
        self.results[category].append(result)

    def test_endpoint(self, endpoint, method="GET", data=None, category="general"):
        """Test a single endpoint"""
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
                
            self.log_result(category, endpoint, method, response.status_code, response_data)
            return response.status_code, response_data
            
        except Exception as e:
            self.log_result(category, endpoint, method, 0, None, str(e))
            return 0, str(e)

    def test_overview_stats(self):
        """Test Overview & Stats endpoints"""
        print("\n🔍 TESTING OVERVIEW & STATS ENDPOINTS...")
        
        # Overview endpoint
        self.test_endpoint("/admin/overview", "GET", category="overview_stats")
        
        # Stats endpoint  
        self.test_endpoint("/admin/stats", "GET", category="overview_stats")
        
        # Revenue calculations
        self.test_endpoint("/admin/revenue", "GET", category="overview_stats")
        self.test_endpoint("/admin/revenue/monthly", "GET", category="overview_stats")
        self.test_endpoint("/admin/revenue/yearly", "GET", category="overview_stats")

    def test_reservations_bookings(self):
        """Test Reservations/Bookings endpoints"""
        print("\n📅 TESTING RESERVATIONS/BOOKINGS ENDPOINTS...")
        
        # Basic bookings endpoints
        self.test_endpoint("/admin/bookings", "GET", category="reservations_bookings")
        
        # Manual booking creation
        booking_data = {
            "clientName": "Test Client",
            "clientEmail": "test@example.com",
            "treatmentId": "test-treatment",
            "date": "2025-01-20",
            "time": "14:00"
        }
        self.test_endpoint("/admin/bookings", "POST", booking_data, category="reservations_bookings")
        
        # Booking management
        self.test_endpoint("/admin/bookings/test-id", "PUT", booking_data, category="reservations_bookings")
        self.test_endpoint("/admin/bookings/test-id", "DELETE", category="reservations_bookings")
        
        # Export functionality
        self.test_endpoint("/admin/bookings/export", "GET", category="reservations_bookings")
        self.test_endpoint("/admin/bookings/export/csv", "GET", category="reservations_bookings")

    def test_services_treatments(self):
        """Test Services/Treatments endpoints"""
        print("\n💆 TESTING SERVICES/TREATMENTS ENDPOINTS...")
        
        # Services endpoints
        self.test_endpoint("/admin/services", "GET", category="services_treatments")
        
        # Add new service
        service_data = {
            "name": "Test Service",
            "duration": 60,
            "price": 120,
            "category": "classique"
        }
        self.test_endpoint("/admin/services", "POST", service_data, category="services_treatments")
        
        # Edit service
        self.test_endpoint("/admin/services/test-id", "PUT", service_data, category="services_treatments")
        
        # Delete service
        self.test_endpoint("/admin/services/test-id", "DELETE", category="services_treatments")
        
        # Treatments (alternative endpoint)
        self.test_endpoint("/admin/treatments", "GET", category="services_treatments")

    def test_therapists(self):
        """Test Therapists endpoints"""
        print("\n👩‍⚕️ TESTING THERAPISTS ENDPOINTS...")
        
        # Basic therapists endpoint
        self.test_endpoint("/admin/therapists", "GET", category="therapists")
        
        # Add therapist
        therapist_data = {
            "name": "Test Therapist",
            "email": "therapist@example.com",
            "specialties": ["massage", "aromatherapy"],
            "status": "active"
        }
        self.test_endpoint("/admin/therapists", "POST", therapist_data, category="therapists")
        
        # Edit therapist
        self.test_endpoint("/admin/therapists/test-id", "PUT", therapist_data, category="therapists")
        
        # Delete therapist
        self.test_endpoint("/admin/therapists/test-id", "DELETE", category="therapists")
        
        # Activate/Deactivate
        self.test_endpoint("/admin/therapists/test-id/activate", "POST", category="therapists")
        self.test_endpoint("/admin/therapists/test-id/deactivate", "POST", category="therapists")

    def test_rooms(self):
        """Test Rooms endpoints"""
        print("\n🏠 TESTING ROOMS ENDPOINTS...")
        
        # Basic rooms endpoint
        self.test_endpoint("/admin/rooms", "GET", category="rooms")
        
        # Add room
        room_data = {
            "name": "Test Room",
            "capacity": 2,
            "amenities": ["sauna", "jacuzzi"],
            "status": "active"
        }
        self.test_endpoint("/admin/rooms", "POST", room_data, category="rooms")
        
        # Edit room
        self.test_endpoint("/admin/rooms/test-id", "PUT", room_data, category="rooms")
        
        # Delete room
        self.test_endpoint("/admin/rooms/test-id", "DELETE", category="rooms")

    def test_packs_subscriptions(self):
        """Test Packs & Subscriptions endpoints"""
        print("\n📦 TESTING PACKS & SUBSCRIPTIONS ENDPOINTS...")
        
        # Packs endpoints
        self.test_endpoint("/admin/packs", "GET", category="packs_subscriptions")
        
        # Add new pack
        pack_data = {
            "name": "Test Pack",
            "type": "monthly",
            "hours": 10,
            "price": 500,
            "category": "standard"
        }
        self.test_endpoint("/admin/packs", "POST", pack_data, category="packs_subscriptions")
        
        # Edit pack
        self.test_endpoint("/admin/packs/test-id", "PUT", pack_data, category="packs_subscriptions")
        
        # Subscriptions
        self.test_endpoint("/admin/subscriptions", "GET", category="packs_subscriptions")
        
        # Pack categories
        self.test_endpoint("/admin/packs/categories", "GET", category="packs_subscriptions")
        self.test_endpoint("/admin/packs/annual", "GET", category="packs_subscriptions")
        self.test_endpoint("/admin/packs/monthly", "GET", category="packs_subscriptions")
        self.test_endpoint("/admin/packs/standard", "GET", category="packs_subscriptions")

    def test_gift_cards(self):
        """Test Gift Cards endpoints"""
        print("\n🎁 TESTING GIFT CARDS ENDPOINTS...")
        
        # Basic gift cards endpoint
        self.test_endpoint("/admin/giftcards", "GET", category="gift_cards")
        
        # Add gift card
        giftcard_data = {
            "amount": 100,
            "type": "monetary",
            "category": "standard",
            "expiryMonths": 12
        }
        self.test_endpoint("/admin/giftcards", "POST", giftcard_data, category="gift_cards")
        
        # Gift card categories and types
        self.test_endpoint("/admin/giftcards/categories", "GET", category="gift_cards")
        self.test_endpoint("/admin/giftcards/types", "GET", category="gift_cards")

    def test_configuration(self):
        """Test Configuration endpoints"""
        print("\n⚙️ TESTING CONFIGURATION ENDPOINTS...")
        
        # Basic configuration endpoint
        self.test_endpoint("/admin/configuration", "GET", category="configuration")
        
        # Update configuration
        config_data = {
            "businessInfo": {
                "name": "Test Spa",
                "address": "Test Address"
            }
        }
        self.test_endpoint("/admin/configuration", "POST", config_data, category="configuration")
        self.test_endpoint("/admin/configuration", "PUT", config_data, category="configuration")

    def run_comprehensive_audit(self):
        """Run the complete admin endpoint audit"""
        print("🚨 STARTING COMPLETE ADMIN ENDPOINT AUDIT")
        print("=" * 60)
        
        # Test all categories
        self.test_overview_stats()
        self.test_reservations_bookings()
        self.test_services_treatments()
        self.test_therapists()
        self.test_rooms()
        self.test_packs_subscriptions()
        self.test_gift_cards()
        self.test_configuration()
        
        # Generate summary report
        self.generate_summary_report()

    def generate_summary_report(self):
        """Generate comprehensive audit summary"""
        print("\n" + "=" * 60)
        print("🔍 COMPLETE ADMIN AUDIT SUMMARY REPORT")
        print("=" * 60)
        
        print(f"\n📊 AUDIT STATISTICS:")
        print(f"✅ Working Endpoints: {len(self.results['working_endpoints'])}")
        print(f"❌ Missing Endpoints (404): {len(self.results['missing_endpoints'])}")
        print(f"🚨 Root Not Found Errors: {len([r for r in self.results['errors'] if 'Root Not Found' in str(r.get('response_preview', ''))])}")
        print(f"⚠️  Other Errors: {len(self.results['errors'])}")
        
        print(f"\n❌ MISSING ENDPOINTS (404 NOT FOUND):")
        for result in self.results['missing_endpoints']:
            print(f"  - {result['method']} {result['endpoint']}")
            
        print(f"\n🚨 ROOT NOT FOUND ERRORS:")
        root_not_found = [r for r in self.results['errors'] if 'Root Not Found' in str(r.get('response_preview', ''))]
        for result in root_not_found:
            print(f"  - {result['method']} {result['endpoint']}")
            
        print(f"\n⚠️  OTHER ERRORS:")
        other_errors = [r for r in self.results['errors'] if 'Root Not Found' not in str(r.get('response_preview', ''))]
        for result in other_errors:
            print(f"  - {result['method']} {result['endpoint']} - Status {result['status_code']}: {result['error']}")
            
        print(f"\n✅ WORKING ENDPOINTS:")
        for result in self.results['working_endpoints']:
            print(f"  - {result['method']} {result['endpoint']} - Status {result['status_code']}")
            
        print(f"\n📋 DETAILED BREAKDOWN BY CATEGORY:")
        categories = ['overview_stats', 'reservations_bookings', 'services_treatments', 'therapists', 'rooms', 'packs_subscriptions', 'gift_cards', 'configuration']
        
        for category in categories:
            results = self.results[category]
            working = len([r for r in results if r['status_code'] >= 200 and r['status_code'] < 300])
            total = len(results)
            print(f"  {category.replace('_', ' ').title()}: {working}/{total} working")

if __name__ == "__main__":
    audit = AdminAudit()
    audit.run_comprehensive_audit()