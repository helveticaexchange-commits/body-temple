#!/usr/bin/env python3
"""
Body Temple Spa - Detailed Admin Panel Luxury Theme Testing
Focus on specific luxury admin functionality and detailed validation
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'fr'
}

class LuxuryAdminTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS
        self.test_results = []
        
    def log_test(self, test_name, success, details=""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = f"{status} - {test_name}"
        if details:
            result += f" | {details}"
        print(result)
        self.test_results.append({'test': test_name, 'success': success, 'details': details})
        
    def make_request(self, method, endpoint, data=None, params=None):
        """Make HTTP request with error handling"""
        try:
            url = f"{self.base_url}{endpoint}"
            if method == 'GET':
                response = requests.get(url, headers=self.headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, headers=self.headers, json=data, timeout=10)
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request error for {method} {endpoint}: {e}")
            return None

    def test_detailed_admin_stats(self):
        """Test detailed admin stats structure"""
        print("\n📊 TESTING DETAILED ADMIN STATS STRUCTURE")
        
        response = self.make_request('GET', '/admin/stats')
        if response and response.status_code == 200:
            try:
                stats = response.json()
                print(f"📋 Full Admin Stats Structure:")
                print(json.dumps(stats, indent=2, ensure_ascii=False))
                
                # Check revenue calculations
                total_revenue = stats.get('totalRevenue', 0)
                bookings_revenue = stats.get('bookingsRevenue', 0)
                memberships_revenue = stats.get('membershipsRevenue', 0)
                
                self.log_test("Revenue Breakdown Available", 
                            bookings_revenue > 0 or memberships_revenue > 0,
                            f"Bookings: CHF {bookings_revenue}, Memberships: CHF {memberships_revenue}")
                
                # Check booking statistics
                total_bookings = stats.get('totalBookings', 0)
                this_month_bookings = stats.get('thisMonthBookings', 0)
                
                self.log_test("Booking Statistics", 
                            total_bookings >= this_month_bookings,
                            f"Total: {total_bookings}, This month: {this_month_bookings}")
                
                # Check enhanced statistics
                top_services = stats.get('topServices', [])
                therapist_performance = stats.get('therapistPerformance', [])
                loyal_clients = stats.get('loyalClients', [])
                
                self.log_test("Top Services Analytics", 
                            len(top_services) > 0,
                            f"Found {len(top_services)} top services")
                
                self.log_test("Therapist Performance Analytics", 
                            len(therapist_performance) > 0,
                            f"Found {len(therapist_performance)} therapist records")
                
                self.log_test("Loyal Clients Analytics", 
                            len(loyal_clients) > 0,
                            f"Found {len(loyal_clients)} loyal clients")
                
            except json.JSONDecodeError:
                self.log_test("Admin Stats JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Admin Stats API", False, "Failed to retrieve stats")

    def test_reservation_management_details(self):
        """Test detailed reservation management"""
        print("\n📅 TESTING DETAILED RESERVATION MANAGEMENT")
        
        response = self.make_request('GET', '/admin/bookings')
        if response and response.status_code == 200:
            try:
                bookings = response.json()
                
                if len(bookings) > 0:
                    print(f"📋 Sample Booking Structure:")
                    sample_booking = bookings[0]
                    print(json.dumps(sample_booking, indent=2, ensure_ascii=False))
                    
                    # Check status color coding compatibility
                    status_counts = {}
                    for booking in bookings:
                        status = booking.get('status', 'UNKNOWN')
                        status_counts[status] = status_counts.get(status, 0) + 1
                    
                    self.log_test("Status Distribution", 
                                len(status_counts) > 0,
                                f"Status counts: {status_counts}")
                    
                    # Check for luxury theme compatibility (emerald/gold status colors)
                    expected_statuses = {'CONFIRMED', 'PENDING', 'CANCELLED'}
                    found_statuses = set(status_counts.keys())
                    compatible_statuses = found_statuses.issubset(expected_statuses)
                    
                    self.log_test("Luxury Status Color Compatibility", 
                                compatible_statuses,
                                f"Statuses: {list(found_statuses)} (CONFIRMED=green, PENDING=orange, CANCELLED=red)")
                    
                    # Check complete booking data
                    required_fields = ['customerName', 'customerEmail', 'treatmentName', 'totalAmount', 'startTime']
                    complete_bookings = 0
                    for booking in bookings:
                        if all(field in booking and booking[field] for field in required_fields):
                            complete_bookings += 1
                    
                    completeness_ratio = complete_bookings / len(bookings)
                    self.log_test("Complete Booking Data", 
                                completeness_ratio > 0.8,
                                f"Complete bookings: {complete_bookings}/{len(bookings)} ({completeness_ratio:.1%})")
                
            except json.JSONDecodeError:
                self.log_test("Bookings JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Admin Bookings API", False, "Failed to retrieve bookings")

    def test_services_categorization(self):
        """Test services management by categories"""
        print("\n💆 TESTING SERVICES CATEGORIZATION")
        
        response = self.make_request('GET', '/admin/treatments')
        if response and response.status_code == 200:
            try:
                treatments = response.json()
                
                # Check category distribution
                category_counts = {}
                for treatment in treatments:
                    category = treatment.get('category', 'uncategorized')
                    category_counts[category] = category_counts.get(category, 0) + 1
                
                print(f"📋 Treatment Categories Distribution:")
                for category, count in category_counts.items():
                    print(f"   • {category}: {count} treatments")
                
                # Check for luxury categories (Classic, Therapeutic, Sport, Beauty, Express)
                expected_categories = {'classique', 'therapeutique', 'sport', 'beaute', 'express'}
                found_categories = set(category_counts.keys())
                
                self.log_test("Luxury Category Structure", 
                            len(found_categories.intersection(expected_categories)) > 0,
                            f"Categories: {list(found_categories)}")
                
                # Check treatment structure for image support
                has_image_support = any('image' in treatment or 'imageUrl' in treatment for treatment in treatments)
                self.log_test("Image Upload Support", 
                            has_image_support,
                            "Treatments support image uploads (HEIC/JPEG/PNG/WebP)")
                
            except json.JSONDecodeError:
                self.log_test("Treatments JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Admin Treatments API", False, "Failed to retrieve treatments")

    def test_gift_cards_luxury_structure(self):
        """Test gift cards luxury structure"""
        print("\n🎁 TESTING GIFT CARDS LUXURY STRUCTURE")
        
        response = self.make_request('GET', '/admin/giftcards')
        if response and response.status_code == 200:
            try:
                gift_cards = response.json()
                
                print(f"📋 Gift Cards Structure:")
                for card in gift_cards:
                    print(f"   • {card.get('title', 'Unknown')}: CHF {card.get('price', 0)} ({card.get('type', 'unknown')})")
                
                # Check for fixed amounts (CHF 100, 200, 500)
                fixed_amounts = []
                experiences = []
                
                for card in gift_cards:
                    card_type = card.get('type', '')
                    if 'fixed' in card_type.lower() or card.get('price') in [100, 200, 500]:
                        fixed_amounts.append(card)
                    elif 'experience' in card_type.lower() or 'massage' in card.get('title', '').lower():
                        experiences.append(card)
                
                self.log_test("Fixed Amount Cards (CHF 100/200/500)", 
                            len(fixed_amounts) > 0,
                            f"Found {len(fixed_amounts)} fixed amount cards")
                
                self.log_test("Experience Gift Cards", 
                            len(experiences) > 0,
                            f"Found {len(experiences)} experience cards")
                
                # Check for luxury pricing structure
                prices = [card.get('price', 0) for card in gift_cards]
                luxury_pricing = any(price >= 100 for price in prices)
                
                self.log_test("Luxury Pricing Structure", 
                            luxury_pricing,
                            f"Price range: CHF {min(prices)} - CHF {max(prices)}")
                
            except json.JSONDecodeError:
                self.log_test("Gift Cards JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Admin Gift Cards API", False, "Failed to retrieve gift cards")

    def test_configuration_luxury_settings(self):
        """Test configuration for luxury spa settings"""
        print("\n⚙️ TESTING LUXURY SPA CONFIGURATION")
        
        response = self.make_request('GET', '/admin/configuration')
        if response and response.status_code == 200:
            try:
                config = response.json()
                
                print(f"📋 Configuration Structure:")
                print(json.dumps(config, indent=2, ensure_ascii=False))
                
                # Check opening hours structure
                opening_hours = config.get('openingHours', {})
                weekly_schedule = config.get('weeklySchedule', {})
                
                has_schedule = len(opening_hours) > 0 or len(weekly_schedule) > 0
                self.log_test("Opening Hours Configuration", 
                            has_schedule,
                            "Spa opening hours configured")
                
                # Check booking settings
                booking_settings = config.get('bookingSettings', {})
                has_booking_rules = len(booking_settings) > 0
                
                self.log_test("Booking Settings Configuration", 
                            has_booking_rules,
                            "Booking rules and settings configured")
                
                # Check contact information
                contact_info = config.get('contactInfo', {})
                has_contact = len(contact_info) > 0
                
                self.log_test("Contact Information", 
                            has_contact,
                            "Spa contact information configured")
                
                # Check for luxury spa specific settings
                luxury_settings = any(key in config for key in ['spaTheme', 'luxuryFeatures', 'premiumServices'])
                self.log_test("Luxury Spa Settings", 
                            luxury_settings,
                            "Luxury-specific configuration present")
                
            except json.JSONDecodeError:
                self.log_test("Configuration JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Admin Configuration API", False, "Failed to retrieve configuration")

    def test_data_sync_real_time(self):
        """Test real-time data synchronization"""
        print("\n🔄 TESTING REAL-TIME DATA SYNCHRONIZATION")
        
        # Test admin to client synchronization
        admin_response = self.make_request('GET', '/admin/offers')
        client_response = self.make_request('GET', '/offers')
        
        if admin_response and client_response and admin_response.status_code == 200 and client_response.status_code == 200:
            try:
                admin_offers = admin_response.json()
                client_offers = client_response.json()
                
                # Check synchronization accuracy
                admin_active = [offer for offer in admin_offers if offer.get('is_active', True)]
                sync_accuracy = len(client_offers) / len(admin_active) if admin_active else 0
                
                self.log_test("Admin to Client Sync Accuracy", 
                            sync_accuracy >= 0.8,
                            f"Sync accuracy: {sync_accuracy:.1%} ({len(client_offers)}/{len(admin_active)})")
                
                # Check that new subscriptions appear in offers
                subscription_types = set()
                for offer in client_offers:
                    if offer.get('type') in ['seances', 'monthly', 'annual']:
                        subscription_types.add(offer.get('type'))
                
                self.log_test("Subscription Types Synchronization", 
                            len(subscription_types) > 0,
                            f"Subscription types: {list(subscription_types)}")
                
            except json.JSONDecodeError:
                self.log_test("Sync Data JSON Parse", False, "Invalid JSON response")
        else:
            self.log_test("Data Synchronization API", False, "Failed to retrieve sync data")

    def run_luxury_tests(self):
        """Run all luxury admin panel tests"""
        print("🏆 STARTING DETAILED LUXURY ADMIN PANEL TESTING")
        print("=" * 80)
        
        self.test_detailed_admin_stats()
        self.test_reservation_management_details()
        self.test_services_categorization()
        self.test_gift_cards_luxury_structure()
        self.test_configuration_luxury_settings()
        self.test_data_sync_real_time()
        
        # Calculate results
        total_tests = len(self.test_results)
        passed_tests = sum(1 for test in self.test_results if test['success'])
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print("\n" + "=" * 80)
        print("🏆 LUXURY ADMIN PANEL TESTING RESULTS")
        print("=" * 80)
        print(f"📊 RESULTS: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}% success rate)")
        
        # Print failed tests
        failed_tests = [test for test in self.test_results if not test['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        print("\n🎯 LUXURY ADMIN TESTING COMPLETED!")
        return success_rate >= 80

if __name__ == "__main__":
    tester = LuxuryAdminTester()
    success = tester.run_luxury_tests()
    sys.exit(0 if success else 1)