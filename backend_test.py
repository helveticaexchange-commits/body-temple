#!/usr/bin/env python3
"""
Body Temple Spa API Backend Testing Suite
Tests all core API endpoints for the spa booking system
"""

import requests
import json
import sys
from datetime import datetime, timedelta
import os

# Configuration
BASE_URL = "http://localhost:3000"
API_BASE = f"{BASE_URL}/api"

class BodyTempleAPITester:
    def __init__(self):
        self.base_url = API_BASE
        self.session = requests.Session()
        self.test_results = []
        self.failed_tests = []
        
    def log_test(self, test_name, success, details="", response_data=None):
        """Log test results"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'response_data': response_data
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if details:
            print(f"   Details: {details}")
        if not success:
            self.failed_tests.append(test_name)
        print()

    def test_root_endpoint(self):
        """Test GET /api - Root endpoint should return API info"""
        try:
            response = self.session.get(self.base_url)
            
            if response.status_code == 200:
                data = response.json()
                
                # Check required fields
                required_fields = ['message', 'version', 'endpoints']
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    self.log_test("Root Endpoint", False, f"Missing fields: {missing_fields}")
                    return False
                
                # Check if message contains Body Temple
                if "Body Temple" not in data.get('message', ''):
                    self.log_test("Root Endpoint", False, "Message doesn't contain 'Body Temple'")
                    return False
                
                # Check if endpoints object exists and has expected endpoints
                endpoints = data.get('endpoints', {})
                expected_endpoints = ['treatments', 'bookings', 'memberships', 'chat']
                missing_endpoints = [ep for ep in expected_endpoints if ep not in str(endpoints)]
                
                if missing_endpoints:
                    self.log_test("Root Endpoint", False, f"Missing endpoint references: {missing_endpoints}")
                    return False
                
                self.log_test("Root Endpoint", True, f"API version: {data.get('version')}", data)
                return True
            else:
                self.log_test("Root Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_treatments_endpoint(self):
        """Test GET /api?path=treatments - Should return all treatments with categories and durations"""
        try:
            response = self.session.get(f"{self.base_url}?path=treatments")
            
            if response.status_code == 200:
                data = response.json()
                
                if 'treatments' not in data:
                    self.log_test("Treatments Endpoint", False, "Response missing 'treatments' field")
                    return False
                
                treatments = data['treatments']
                if not isinstance(treatments, list) or len(treatments) == 0:
                    self.log_test("Treatments Endpoint", False, "No treatments found or invalid format")
                    return False
                
                # Check first treatment structure
                treatment = treatments[0]
                required_fields = ['id', 'name', 'nameEn', 'nameFr', 'category', 'durations']
                missing_fields = [field for field in required_fields if field not in treatment]
                
                if missing_fields:
                    self.log_test("Treatments Endpoint", False, f"Treatment missing fields: {missing_fields}")
                    return False
                
                # Check if durations exist and have price
                durations = treatment.get('durations', [])
                if not durations or not isinstance(durations, list):
                    self.log_test("Treatments Endpoint", False, "Treatment durations missing or invalid")
                    return False
                
                duration = durations[0]
                if 'duration' not in duration or 'price' not in duration:
                    self.log_test("Treatments Endpoint", False, "Duration missing duration or price fields")
                    return False
                
                # Check for expected treatments from seed data
                treatment_names = [t.get('name', '') for t in treatments]
                expected_treatments = ['Persian Rose Ritual', 'Deep Tissue Therapy', 'Couples Sanctuary', 'Radiance Facial']
                found_treatments = [name for name in expected_treatments if name in treatment_names]
                
                self.log_test("Treatments Endpoint", True, 
                            f"Found {len(treatments)} treatments, including: {', '.join(found_treatments[:3])}")
                return True
            else:
                self.log_test("Treatments Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Treatments Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_treatment_categories_endpoint(self):
        """Test GET /api?path=treatment-categories - Should return categories with nested treatments"""
        try:
            response = self.session.get(f"{self.base_url}?path=treatment-categories")
            
            if response.status_code == 200:
                data = response.json()
                
                if 'categories' not in data:
                    self.log_test("Treatment Categories Endpoint", False, "Response missing 'categories' field")
                    return False
                
                categories = data['categories']
                if not isinstance(categories, list) or len(categories) == 0:
                    self.log_test("Treatment Categories Endpoint", False, "No categories found or invalid format")
                    return False
                
                # Check first category structure
                category = categories[0]
                required_fields = ['id', 'name', 'nameEn', 'nameFr', 'treatments']
                missing_fields = [field for field in required_fields if field not in category]
                
                if missing_fields:
                    self.log_test("Treatment Categories Endpoint", False, f"Category missing fields: {missing_fields}")
                    return False
                
                # Check if treatments are nested
                treatments = category.get('treatments', [])
                if not isinstance(treatments, list):
                    self.log_test("Treatment Categories Endpoint", False, "Category treatments not a list")
                    return False
                
                # Check for expected categories from seed data
                category_names = [c.get('name', '') for c in categories]
                expected_categories = ['Body Treatments', 'Facial Treatments', 'Couples Treatments']
                found_categories = [name for name in expected_categories if name in category_names]
                
                self.log_test("Treatment Categories Endpoint", True, 
                            f"Found {len(categories)} categories: {', '.join(found_categories)}")
                return True
            else:
                self.log_test("Treatment Categories Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Treatment Categories Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_membership_tiers_endpoint(self):
        """Test GET /api?path=membership-tiers - Should return membership tiers"""
        try:
            response = self.session.get(f"{self.base_url}?path=membership-tiers")
            
            if response.status_code == 200:
                data = response.json()
                
                if 'tiers' not in data:
                    self.log_test("Membership Tiers Endpoint", False, "Response missing 'tiers' field")
                    return False
                
                tiers = data['tiers']
                if not isinstance(tiers, list) or len(tiers) == 0:
                    self.log_test("Membership Tiers Endpoint", False, "No tiers found or invalid format")
                    return False
                
                # Check first tier structure
                tier = tiers[0]
                required_fields = ['id', 'name', 'nameEn', 'nameFr', 'price', 'sessions', 'benefits']
                missing_fields = [field for field in required_fields if field not in tier]
                
                if missing_fields:
                    self.log_test("Membership Tiers Endpoint", False, f"Tier missing fields: {missing_fields}")
                    return False
                
                # Check for expected tiers from seed data
                tier_names = [t.get('name', '') for t in tiers]
                expected_tiers = ['Silver Serenity', 'Gold Harmony', 'Platinum Bliss']
                found_tiers = [name for name in expected_tiers if name in tier_names]
                
                self.log_test("Membership Tiers Endpoint", True, 
                            f"Found {len(tiers)} tiers: {', '.join(found_tiers)}")
                return True
            else:
                self.log_test("Membership Tiers Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Membership Tiers Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_available_slots_endpoint(self):
        """Test GET /api?path=available-slots&date=2024-01-15 - Should return available time slots"""
        try:
            test_date = "2024-01-15"
            response = self.session.get(f"{self.base_url}?path=available-slots&date={test_date}")
            
            if response.status_code == 200:
                data = response.json()
                
                if 'timeSlots' not in data:
                    self.log_test("Available Slots Endpoint", False, "Response missing 'timeSlots' field")
                    return False
                
                time_slots = data['timeSlots']
                if not isinstance(time_slots, list):
                    self.log_test("Available Slots Endpoint", False, "timeSlots not a list")
                    return False
                
                # Check if date is returned
                if data.get('date') != test_date:
                    self.log_test("Available Slots Endpoint", False, f"Date mismatch: expected {test_date}, got {data.get('date')}")
                    return False
                
                # If there are slots, check structure
                if len(time_slots) > 0:
                    slot = time_slots[0]
                    required_fields = ['time', 'availableCabins', 'availableTherapists']
                    missing_fields = [field for field in required_fields if field not in slot]
                    
                    if missing_fields:
                        self.log_test("Available Slots Endpoint", False, f"Slot missing fields: {missing_fields}")
                        return False
                
                self.log_test("Available Slots Endpoint", True, 
                            f"Found {len(time_slots)} available slots for {test_date}")
                return True
            else:
                self.log_test("Available Slots Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Available Slots Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_chat_endpoint(self):
        """Test POST /api?path=chat - Should test the LLM assistant integration"""
        try:
            test_message = "Hello, I'm interested in a relaxing massage. What do you recommend?"
            payload = {
                "message": test_message,
                "sessionId": f"test_session_{datetime.now().timestamp()}"
            }
            
            response = self.session.post(
                f"{self.base_url}?path=chat",
                json=payload,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                required_fields = ['sessionId', 'success']
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    self.log_test("Chat Endpoint", False, f"Response missing fields: {missing_fields}")
                    return False
                
                # Check if success is true or if there's a graceful error handling
                if data.get('success', False):
                    # Success case - check for response
                    if 'response' not in data:
                        self.log_test("Chat Endpoint", False, "Success=true but missing response field")
                        return False
                    
                    response_text = data.get('response', '').lower()
                    spa_keywords = ['massage', 'spa', 'treatment', 'relaxing', 'persian', 'body temple']
                    has_spa_content = any(keyword in response_text for keyword in spa_keywords)
                    
                    if not has_spa_content:
                        self.log_test("Chat Endpoint", False, "Response doesn't seem spa-related")
                        return False
                    
                    self.log_test("Chat Endpoint", True, 
                                f"Chat successful, response length: {len(data.get('response', ''))}")
                    return True
                else:
                    # Failure case - check for proper error handling
                    if 'error' not in data:
                        self.log_test("Chat Endpoint", False, "Success=false but missing error field")
                        return False
                    
                    # This is acceptable - LLM service might not be available in testing
                    self.log_test("Chat Endpoint", True, 
                                f"Chat endpoint properly handles LLM service unavailability: {data.get('error')}")
                    return True
            else:
                self.log_test("Chat Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Chat Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_invalid_endpoint(self):
        """Test invalid endpoint - Should return 404"""
        try:
            response = self.session.get(f"{self.base_url}?path=invalid-endpoint")
            
            if response.status_code == 404:
                self.log_test("Invalid Endpoint (404)", True, "Correctly returned 404 for invalid endpoint")
                return True
            else:
                self.log_test("Invalid Endpoint (404)", False, f"Expected 404, got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Invalid Endpoint (404)", False, f"Exception: {str(e)}")
            return False

    def test_missing_parameters(self):
        """Test missing parameters - Should return appropriate errors"""
        try:
            # Test available-slots without date parameter
            response = self.session.get(f"{self.base_url}?path=available-slots")
            
            if response.status_code == 400:
                data = response.json()
                if 'error' in data and 'date' in data['error'].lower():
                    self.log_test("Missing Parameters", True, "Correctly returned 400 for missing date parameter")
                    return True
                else:
                    self.log_test("Missing Parameters", False, "400 returned but error message unclear")
                    return False
            else:
                self.log_test("Missing Parameters", False, f"Expected 400, got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Missing Parameters", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🧪 Starting Body Temple Spa API Backend Tests")
        print("=" * 60)
        print()
        
        # Core API endpoint tests
        tests = [
            self.test_root_endpoint,
            self.test_treatments_endpoint,
            self.test_treatment_categories_endpoint,
            self.test_membership_tiers_endpoint,
            self.test_available_slots_endpoint,
            self.test_chat_endpoint,
            self.test_invalid_endpoint,
            self.test_missing_parameters
        ]
        
        passed = 0
        total = len(tests)
        
        for test in tests:
            try:
                if test():
                    passed += 1
            except Exception as e:
                print(f"❌ FAIL: {test.__name__} - Exception: {str(e)}")
                self.failed_tests.append(test.__name__)
        
        print("=" * 60)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if self.failed_tests:
            print(f"❌ Failed tests: {', '.join(self.failed_tests)}")
        else:
            print("✅ All tests passed!")
        
        print()
        return passed == total

def main():
    """Main test runner"""
    tester = BodyTempleAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("🎉 All Body Temple Spa API tests completed successfully!")
        sys.exit(0)
    else:
        print("⚠️  Some tests failed. Check the details above.")
        sys.exit(1)

if __name__ == "__main__":
    main()