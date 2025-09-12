#!/usr/bin/env python3
"""
Body Temple Spa API Backend Testing Suite
Tests all API endpoints, database connectivity, localization, and error handling
"""

import requests
import json
import sys
import os
from datetime import datetime, timedelta
import uuid

# Get the base URL from environment
BASE_URL = "https://massage-bookings-2.preview.emergentagent.com/api"

class BodyTempleSpaAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.test_results = []
        self.created_user_id = None
        self.created_treatment_id = None
        
    def log_result(self, test_name, success, message, details=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def make_request(self, method, endpoint, data=None, params=None, headers=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        default_headers = {"Content-Type": "application/json"}
        if headers:
            default_headers.update(headers)
            
        try:
            if method.upper() == "GET":
                response = requests.get(url, params=params, headers=default_headers, timeout=30)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, params=params, headers=default_headers, timeout=30)
            elif method.upper() == "PUT":
                response = requests.put(url, json=data, params=params, headers=default_headers, timeout=30)
            elif method.upper() == "DELETE":
                response = requests.delete(url, params=params, headers=default_headers, timeout=30)
            elif method.upper() == "OPTIONS":
                response = requests.options(url, params=params, headers=default_headers, timeout=30)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")
                
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request failed for {method} {url}: {str(e)}")
            return None
    
    def test_root_endpoint(self):
        """Test root API endpoint"""
        response = self.make_request("GET", "/")
        
        if response is None:
            self.log_result("Root Endpoint", False, "Failed to connect to API")
            return False
            
        if response.status_code == 200:
            try:
                data = response.json()
                if "message" in data and "Body Temple Spa API" in data["message"]:
                    self.log_result("Root Endpoint", True, "API is accessible and responding correctly")
                    return True
                else:
                    self.log_result("Root Endpoint", False, "Unexpected response format", data)
                    return False
            except json.JSONDecodeError:
                self.log_result("Root Endpoint", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Root Endpoint", False, f"HTTP {response.status_code}", response.text)
            return False
    
    def test_treatments_endpoint(self):
        """Test treatments endpoint with localization"""
        # Test GET treatments (French - default)
        response = self.make_request("GET", "/treatments")
        
        if response is None:
            self.log_result("Treatments GET (FR)", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                treatments = response.json()
                if isinstance(treatments, list):
                    self.log_result("Treatments GET (FR)", True, f"Retrieved {len(treatments)} treatments")
                else:
                    self.log_result("Treatments GET (FR)", False, "Expected array response", treatments)
                    return False
            except json.JSONDecodeError:
                self.log_result("Treatments GET (FR)", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Treatments GET (FR)", False, f"HTTP {response.status_code}", response.text)
            return False
        
        # Test GET treatments with English localization
        response = self.make_request("GET", "/treatments", headers={"Accept-Language": "en"})
        
        if response and response.status_code == 200:
            try:
                treatments_en = response.json()
                self.log_result("Treatments GET (EN)", True, f"Retrieved {len(treatments_en)} treatments in English")
            except json.JSONDecodeError:
                self.log_result("Treatments GET (EN)", False, "Invalid JSON response")
        else:
            self.log_result("Treatments GET (EN)", False, "Failed to get English treatments")
        
        # Test GET treatments with category filter
        response = self.make_request("GET", "/treatments", params={"category": "massage"})
        
        if response and response.status_code == 200:
            try:
                massage_treatments = response.json()
                self.log_result("Treatments Filter", True, f"Retrieved {len(massage_treatments)} massage treatments")
            except json.JSONDecodeError:
                self.log_result("Treatments Filter", False, "Invalid JSON response")
        else:
            self.log_result("Treatments Filter", False, "Failed to filter treatments")
        
        # Test POST treatments (create new treatment)
        test_treatment = {
            "nameEn": "Test Relaxation Massage",
            "nameFr": "Massage de Relaxation Test",
            "descriptionEn": "A soothing full-body massage for ultimate relaxation",
            "descriptionFr": "Un massage complet du corps apaisant pour une relaxation ultime",
            "category": "massage",
            "tags": ["body", "relaxation"],
            "durations": [
                {"duration": 60, "price": 120.00},
                {"duration": 90, "price": 180.00}
            ]
        }
        
        response = self.make_request("POST", "/treatments", data=test_treatment)
        
        if response and response.status_code == 201:
            try:
                created_treatment = response.json()
                self.created_treatment_id = created_treatment.get("id")
                self.log_result("Treatments POST", True, "Successfully created test treatment")
            except json.JSONDecodeError:
                self.log_result("Treatments POST", False, "Invalid JSON response")
        else:
            self.log_result("Treatments POST", False, f"Failed to create treatment: {response.status_code if response else 'No response'}")
        
        return True
    
    def test_therapists_endpoint(self):
        """Test therapists endpoint"""
        response = self.make_request("GET", "/therapists")
        
        if response is None:
            self.log_result("Therapists GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                therapists = response.json()
                if isinstance(therapists, list):
                    self.log_result("Therapists GET", True, f"Retrieved {len(therapists)} therapists")
                    return True
                else:
                    self.log_result("Therapists GET", False, "Expected array response", therapists)
                    return False
            except json.JSONDecodeError:
                self.log_result("Therapists GET", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Therapists GET", False, f"HTTP {response.status_code}", response.text)
            return False
    
    def test_cabins_endpoint(self):
        """Test cabins endpoint"""
        response = self.make_request("GET", "/cabins")
        
        if response is None:
            self.log_result("Cabins GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                cabins = response.json()
                if isinstance(cabins, list):
                    self.log_result("Cabins GET", True, f"Retrieved {len(cabins)} cabins")
                    return True
                else:
                    self.log_result("Cabins GET", False, "Expected array response", cabins)
                    return False
            except json.JSONDecodeError:
                self.log_result("Cabins GET", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Cabins GET", False, f"HTTP {response.status_code}", response.text)
            return False
    
    def test_availability_endpoint(self):
        """Test availability checking endpoint"""
        # Test with required date parameter
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        
        response = self.make_request("GET", "/availability", params={
            "date": tomorrow,
            "treatmentId": "test",
            "duration": "60"
        })
        
        if response is None:
            self.log_result("Availability GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                availability = response.json()
                if isinstance(availability, list):
                    self.log_result("Availability GET", True, f"Retrieved {len(availability)} available slots")
                else:
                    self.log_result("Availability GET", False, "Expected array response", availability)
                    return False
            except json.JSONDecodeError:
                self.log_result("Availability GET", False, "Invalid JSON response")
                return False
        elif response.status_code == 404:
            # Treatment not found is acceptable for test
            self.log_result("Availability GET", True, "Availability endpoint working (treatment not found is expected)")
        else:
            self.log_result("Availability GET", False, f"HTTP {response.status_code}", response.text)
            return False
        
        # Test missing date parameter (should return 400)
        response = self.make_request("GET", "/availability")
        
        if response and response.status_code == 400:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("Availability Error Handling", True, "Correctly returns 400 for missing date")
                else:
                    self.log_result("Availability Error Handling", False, "400 response should include error message")
            except json.JSONDecodeError:
                self.log_result("Availability Error Handling", True, "Correctly returns 400 for missing date")
        else:
            self.log_result("Availability Error Handling", False, f"Should return 400 for missing date, got {response.status_code if response else 'No response'}")
        
        return True
    
    def test_users_endpoint(self):
        """Test users endpoint"""
        # Test POST users (create new user)
        test_user = {
            "email": f"test.user.{uuid.uuid4().hex[:8]}@bodytemple.com",
            "firstName": "Marie",
            "lastName": "Dubois",
            "phone": "+41 79 123 45 67",
            "language": "fr"
        }
        
        response = self.make_request("POST", "/users", data=test_user)
        
        if response is None:
            self.log_result("Users POST", False, "Failed to connect")
            return False
            
        if response.status_code == 201:
            try:
                created_user = response.json()
                self.created_user_id = created_user.get("id")
                self.log_result("Users POST", True, f"Successfully created user: {created_user.get('email')}")
            except json.JSONDecodeError:
                self.log_result("Users POST", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Users POST", False, f"HTTP {response.status_code}", response.text)
            return False
        
        # Test GET user by ID
        if self.created_user_id:
            response = self.make_request("GET", f"/users/{self.created_user_id}")
            
            if response and response.status_code == 200:
                try:
                    user_profile = response.json()
                    self.log_result("Users GET by ID", True, f"Retrieved user profile for {user_profile.get('email')}")
                except json.JSONDecodeError:
                    self.log_result("Users GET by ID", False, "Invalid JSON response")
            else:
                self.log_result("Users GET by ID", False, f"Failed to get user profile: {response.status_code if response else 'No response'}")
        
        # Test duplicate email (should return 409)
        response = self.make_request("POST", "/users", data=test_user)
        
        if response and response.status_code == 409:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("Users Duplicate Email", True, "Correctly prevents duplicate email")
                else:
                    self.log_result("Users Duplicate Email", False, "409 response should include error message")
            except json.JSONDecodeError:
                self.log_result("Users Duplicate Email", True, "Correctly prevents duplicate email")
        else:
            self.log_result("Users Duplicate Email", False, f"Should prevent duplicate email with 409, got {response.status_code if response else 'No response'}")
        
        # Test missing required fields (should return 400)
        invalid_user = {"email": "incomplete@test.com"}
        response = self.make_request("POST", "/users", data=invalid_user)
        
        if response and response.status_code == 400:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("Users Validation", True, "Correctly validates required fields")
                else:
                    self.log_result("Users Validation", False, "400 response should include error message")
            except json.JSONDecodeError:
                self.log_result("Users Validation", True, "Correctly validates required fields")
        else:
            self.log_result("Users Validation", False, f"Should validate required fields with 400, got {response.status_code if response else 'No response'}")
        
        return True
    
    def test_rituals_endpoint(self):
        """Test signature rituals endpoint"""
        response = self.make_request("GET", "/rituals")
        
        if response is None:
            self.log_result("Rituals GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                rituals = response.json()
                if isinstance(rituals, list):
                    self.log_result("Rituals GET", True, f"Retrieved {len(rituals)} signature rituals")
                    return True
                else:
                    self.log_result("Rituals GET", False, "Expected array response", rituals)
                    return False
            except json.JSONDecodeError:
                self.log_result("Rituals GET", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Rituals GET", False, f"HTTP {response.status_code}", response.text)
            return False
    
    def test_memberships_endpoint(self):
        """Test membership tiers endpoint"""
        response = self.make_request("GET", "/memberships")
        
        if response is None:
            self.log_result("Memberships GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                memberships = response.json()
                if isinstance(memberships, list):
                    self.log_result("Memberships GET", True, f"Retrieved {len(memberships)} membership tiers")
                    return True
                else:
                    self.log_result("Memberships GET", False, "Expected array response", memberships)
                    return False
            except json.JSONDecodeError:
                self.log_result("Memberships GET", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Memberships GET", False, f"HTTP {response.status_code}", response.text)
            return False
    
    def test_bookings_endpoint(self):
        """Test bookings endpoint"""
        # Test GET bookings
        response = self.make_request("GET", "/bookings")
        
        if response is None:
            self.log_result("Bookings GET", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            try:
                bookings = response.json()
                if isinstance(bookings, list):
                    self.log_result("Bookings GET", True, f"Retrieved {len(bookings)} bookings")
                else:
                    self.log_result("Bookings GET", False, "Expected array response", bookings)
                    return False
            except json.JSONDecodeError:
                self.log_result("Bookings GET", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Bookings GET", False, f"HTTP {response.status_code}", response.text)
            return False
        
        # Test POST bookings (create booking) - only if we have a user
        if self.created_user_id and self.created_treatment_id:
            booking_data = {
                "customerId": self.created_user_id,
                "treatments": [
                    {
                        "treatmentId": self.created_treatment_id,
                        "duration": 60
                    }
                ],
                "startTime": (datetime.now() + timedelta(days=1)).isoformat(),
                "notes": "Test booking from API test suite"
            }
            
            response = self.make_request("POST", "/bookings", data=booking_data)
            
            if response and response.status_code == 201:
                try:
                    created_booking = response.json()
                    self.log_result("Bookings POST", True, f"Successfully created booking: {created_booking.get('id')}")
                except json.JSONDecodeError:
                    self.log_result("Bookings POST", False, "Invalid JSON response")
            else:
                self.log_result("Bookings POST", False, f"Failed to create booking: {response.status_code if response else 'No response'}")
        else:
            self.log_result("Bookings POST", False, "Skipped - no test user or treatment available")
        
        return True
    
    def test_gift_cards_endpoint(self):
        """Test gift cards endpoint"""
        if not self.created_user_id:
            self.log_result("Gift Cards", False, "Skipped - no test user available")
            return False
        
        # Test POST gift cards (create gift card)
        gift_card_data = {
            "purchaserId": self.created_user_id,
            "originalAmount": 150.00,
            "recipientEmail": "recipient@bodytemple.com",
            "senderName": "Marie Dubois"
        }
        
        response = self.make_request("POST", "/gift-cards", data=gift_card_data)
        
        if response is None:
            self.log_result("Gift Cards POST", False, "Failed to connect")
            return False
            
        if response.status_code == 201:
            try:
                gift_card = response.json()
                gift_card_code = gift_card.get("code")
                self.log_result("Gift Cards POST", True, f"Successfully created gift card: {gift_card_code}")
                
                # Test GET gift card by code
                if gift_card_code:
                    response = self.make_request("GET", f"/gift-cards/{gift_card_code}")
                    
                    if response and response.status_code == 200:
                        try:
                            retrieved_card = response.json()
                            self.log_result("Gift Cards GET", True, f"Retrieved gift card with balance: {retrieved_card.get('currentBalance')}")
                        except json.JSONDecodeError:
                            self.log_result("Gift Cards GET", False, "Invalid JSON response")
                    else:
                        self.log_result("Gift Cards GET", False, f"Failed to retrieve gift card: {response.status_code if response else 'No response'}")
                
            except json.JSONDecodeError:
                self.log_result("Gift Cards POST", False, "Invalid JSON response")
                return False
        else:
            self.log_result("Gift Cards POST", False, f"HTTP {response.status_code}", response.text)
            return False
        
        return True
    
    def test_error_handling(self):
        """Test API error handling"""
        # Test 404 for non-existent route
        response = self.make_request("GET", "/non-existent-route")
        
        if response and response.status_code == 404:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("404 Error Handling", True, "Correctly returns 404 for non-existent routes")
                else:
                    self.log_result("404 Error Handling", False, "404 response should include error message")
            except json.JSONDecodeError:
                self.log_result("404 Error Handling", True, "Correctly returns 404 for non-existent routes")
        else:
            self.log_result("404 Error Handling", False, f"Should return 404 for non-existent routes, got {response.status_code if response else 'No response'}")
        
        # Test 404 for non-existent user
        response = self.make_request("GET", "/users/non-existent-id")
        
        if response and response.status_code == 404:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("User 404 Handling", True, "Correctly returns 404 for non-existent user")
                else:
                    self.log_result("User 404 Handling", False, "404 response should include error message")
            except json.JSONDecodeError:
                self.log_result("User 404 Handling", True, "Correctly returns 404 for non-existent user")
        else:
            self.log_result("User 404 Handling", False, f"Should return 404 for non-existent user, got {response.status_code if response else 'No response'}")
        
        # Test 404 for non-existent gift card
        response = self.make_request("GET", "/gift-cards/INVALID-CODE")
        
        if response and response.status_code == 404:
            try:
                error_data = response.json()
                if "error" in error_data:
                    self.log_result("Gift Card 404 Handling", True, "Correctly returns 404 for invalid gift card code")
                else:
                    self.log_result("Gift Card 404 Handling", False, "404 response should include error message")
            except json.JSONDecodeError:
                self.log_result("Gift Card 404 Handling", True, "Correctly returns 404 for invalid gift card code")
        else:
            self.log_result("Gift Card 404 Handling", False, f"Should return 404 for invalid gift card code, got {response.status_code if response else 'No response'}")
        
        return True
    
    def test_cors_headers(self):
        """Test CORS headers"""
        response = self.make_request("OPTIONS", "/")
        
        if response is None:
            self.log_result("CORS OPTIONS", False, "Failed to connect")
            return False
            
        if response.status_code == 200:
            headers = response.headers
            cors_headers = [
                "Access-Control-Allow-Origin",
                "Access-Control-Allow-Methods",
                "Access-Control-Allow-Headers"
            ]
            
            missing_headers = [h for h in cors_headers if h not in headers]
            
            if not missing_headers:
                self.log_result("CORS Headers", True, "All required CORS headers present")
                return True
            else:
                self.log_result("CORS Headers", False, f"Missing CORS headers: {missing_headers}")
                return False
        else:
            self.log_result("CORS OPTIONS", False, f"HTTP {response.status_code}")
            return False
    
    def run_all_tests(self):
        """Run all API tests"""
        print("🧪 Starting Body Temple Spa API Backend Tests")
        print("=" * 60)
        
        # Core API tests
        self.test_root_endpoint()
        self.test_treatments_endpoint()
        self.test_therapists_endpoint()
        self.test_cabins_endpoint()
        self.test_availability_endpoint()
        self.test_users_endpoint()
        self.test_rituals_endpoint()
        self.test_memberships_endpoint()
        self.test_bookings_endpoint()
        self.test_gift_cards_endpoint()
        
        # Infrastructure tests
        self.test_error_handling()
        self.test_cors_headers()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r["success"]])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  • {result['test']}: {result['message']}")
        
        print("\n" + "=" * 60)
        
        return failed_tests == 0

if __name__ == "__main__":
    tester = BodyTempleSpaAPITester()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)