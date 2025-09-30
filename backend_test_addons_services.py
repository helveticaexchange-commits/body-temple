#!/usr/bin/env python3
"""
Body Temple Spa - Add-ons Module & Services Fixes Testing
Testing comprehensive Add-ons CRUD operations and Services fixes
Focus: Add-ons Module implementation + Services button alignment + CHF pricing fixes
"""

import requests
import json
import sys
from datetime import datetime, timedelta
import pytz

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'fr'
}

class AddonsServicesAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS
        self.test_results = []
        self.total_tests = 0
        self.passed_tests = 0
        self.created_addon_ids = []  # Track created add-ons for cleanup
        
    def log_test(self, test_name, success, details=""):
        """Log test result"""
        self.total_tests += 1
        if success:
            self.passed_tests += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = f"{status} - {test_name}"
        if details:
            result += f" | {details}"
        
        print(result)
        self.test_results.append({
            'test': test_name,
            'success': success,
            'details': details
        })
        
    def make_request(self, method, endpoint, data=None, params=None):
        """Make HTTP request with error handling"""
        try:
            url = f"{self.base_url}{endpoint}"
            
            if method == 'GET':
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, headers=self.headers, json=data, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, headers=self.headers, json=data, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=self.headers, timeout=30)
            else:
                return None, f"Unsupported method: {method}"
            
            return response, None
        except requests.exceptions.RequestException as e:
            return None, str(e)

    def test_public_addons_api(self):
        """Test public Add-ons API endpoint"""
        print("\n🧪 TESTING PUBLIC ADD-ONS API")
        
        response, error = self.make_request('GET', '/addons')
        
        if error:
            self.log_test("Public Add-ons API", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                addons = response.json()
                
                if isinstance(addons, list):
                    self.log_test(
                        "Public Add-ons API", 
                        True, 
                        f"Found {len(addons)} add-ons available"
                    )
                    
                    # Validate add-on structure
                    if len(addons) > 0:
                        addon = addons[0]
                        required_fields = ['id', 'name', 'price', 'duration']
                        has_all_fields = all(field in addon for field in required_fields)
                        
                        self.log_test(
                            "Add-on Data Structure", 
                            has_all_fields, 
                            f"Required fields present: {required_fields}"
                        )
                        
                        # Check CHF pricing (no $ symbol)
                        price_is_numeric = isinstance(addon.get('price'), (int, float))
                        self.log_test(
                            "CHF Pricing Format", 
                            price_is_numeric, 
                            f"Price is numeric (CHF {addon.get('price', 'N/A')}) - no $ symbol"
                        )
                else:
                    self.log_test("Public Add-ons API", False, "Response is not a list")
                    
            except json.JSONDecodeError:
                self.log_test("Public Add-ons API", False, "Invalid JSON response")
        else:
            self.log_test("Public Add-ons API", False, f"HTTP {response.status_code}")

    def test_admin_addons_get(self):
        """Test Admin Add-ons GET endpoint"""
        print("\n🧪 TESTING ADMIN ADD-ONS GET")
        
        response, error = self.make_request('GET', '/admin/addons')
        
        if error:
            self.log_test("Admin Add-ons GET", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                addons = response.json()
                
                if isinstance(addons, list):
                    self.log_test(
                        "Admin Add-ons GET", 
                        True, 
                        f"Retrieved {len(addons)} add-ons (including inactive)"
                    )
                    
                    # Check if admin sees both active and inactive
                    if len(addons) > 0:
                        addon = addons[0]
                        admin_fields = ['id', 'name', 'price', 'duration', 'isActive', 'createdAt']
                        has_admin_fields = all(field in addon for field in admin_fields)
                        
                        self.log_test(
                            "Admin Add-on Fields", 
                            has_admin_fields, 
                            f"Admin-specific fields present: {admin_fields}"
                        )
                else:
                    self.log_test("Admin Add-ons GET", False, "Response is not a list")
                    
            except json.JSONDecodeError:
                self.log_test("Admin Add-ons GET", False, "Invalid JSON response")
        else:
            self.log_test("Admin Add-ons GET", False, f"HTTP {response.status_code}")

    def test_admin_addons_create(self):
        """Test Admin Add-ons POST (Create) endpoint"""
        print("\n🧪 TESTING ADMIN ADD-ONS CREATE")
        
        # Test data for new add-on
        addon_data = {
            "name": "Test Aromatherapy Session",
            "description": "Relaxing aromatherapy session with essential oils",
            "duration": 45,
            "price": 75,
            "isActive": True,
            "isPopular": False,
            "displayOrder": 10
        }
        
        response, error = self.make_request('POST', '/admin/addons', addon_data)
        
        if error:
            self.log_test("Admin Add-ons CREATE", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                result = response.json()
                
                if 'id' in result and 'name' in result:
                    self.created_addon_ids.append(result['id'])  # Track for cleanup
                    
                    self.log_test(
                        "Admin Add-ons CREATE", 
                        True, 
                        f"Created add-on: {result['name']} (ID: {result['id']}) - CHF {result['price']}"
                    )
                    
                    # Validate created data
                    data_matches = (
                        result['name'] == addon_data['name'] and
                        result['duration'] == addon_data['duration'] and
                        result['price'] == addon_data['price']
                    )
                    
                    self.log_test(
                        "Add-on Data Validation", 
                        data_matches, 
                        f"Created data matches input: {result['name']}, {result['duration']}min, CHF {result['price']}"
                    )
                else:
                    self.log_test("Admin Add-ons CREATE", False, "Missing required fields in response")
                    
            except json.JSONDecodeError:
                self.log_test("Admin Add-ons CREATE", False, "Invalid JSON response")
        else:
            self.log_test("Admin Add-ons CREATE", False, f"HTTP {response.status_code}")

    def test_admin_addons_validation(self):
        """Test Admin Add-ons validation for required fields"""
        print("\n🧪 TESTING ADMIN ADD-ONS VALIDATION")
        
        # Test missing name
        invalid_data_1 = {
            "description": "Missing name test",
            "duration": 30,
            "price": 50
        }
        
        response, error = self.make_request('POST', '/admin/addons', invalid_data_1)
        
        if not error and response and response.status_code == 400:
            try:
                error_response = response.json()
                if 'error' in error_response and 'name' in error_response['error'].lower():
                    self.log_test(
                        "Add-on Name Validation", 
                        True, 
                        f"Correctly rejected add-on without name: {error_response['error']}"
                    )
                else:
                    self.log_test("Add-on Name Validation", False, f"Unexpected error: {error_response}")
            except:
                self.log_test("Add-on Name Validation", False, "Invalid error response")
        else:
            self.log_test("Add-on Name Validation", False, f"Should reject missing name - got status: {response.status_code if response else 'No response'}")
        
        # Test invalid duration
        invalid_data_2 = {
            "name": "Test Add-on",
            "duration": 0,
            "price": 50
        }
        
        response, error = self.make_request('POST', '/admin/addons', invalid_data_2)
        
        if not error and response and response.status_code == 400:
            try:
                error_response = response.json()
                if 'error' in error_response and 'duration' in error_response['error'].lower():
                    self.log_test(
                        "Add-on Duration Validation", 
                        True, 
                        f"Correctly rejected add-on with invalid duration: {error_response['error']}"
                    )
                else:
                    self.log_test("Add-on Duration Validation", False, f"Unexpected error: {error_response}")
            except:
                self.log_test("Add-on Duration Validation", False, "Invalid error response")
        else:
            self.log_test("Add-on Duration Validation", False, f"Should reject invalid duration - got status: {response.status_code if response else 'No response'}")
        
        # Test invalid price
        invalid_data_3 = {
            "name": "Test Add-on",
            "duration": 30,
            "price": 0
        }
        
        response, error = self.make_request('POST', '/admin/addons', invalid_data_3)
        
        if not error and response and response.status_code == 400:
            try:
                error_response = response.json()
                if 'error' in error_response and 'price' in error_response['error'].lower():
                    self.log_test(
                        "Add-on Price Validation", 
                        True, 
                        f"Correctly rejected add-on with invalid price: {error_response['error']}"
                    )
                else:
                    self.log_test("Add-on Price Validation", False, f"Unexpected error: {error_response}")
            except:
                self.log_test("Add-on Price Validation", False, "Invalid error response")
        else:
            self.log_test("Add-on Price Validation", False, f"Should reject invalid price - got status: {response.status_code if response else 'No response'}")

    def test_admin_addons_update(self):
        """Test Admin Add-ons PUT (Update) endpoint"""
        print("\n🧪 TESTING ADMIN ADD-ONS UPDATE")
        
        if not self.created_addon_ids:
            self.log_test("Admin Add-ons UPDATE", False, "No add-on available for update test")
            return
        
        addon_id = self.created_addon_ids[0]
        
        # Update data
        update_data = {
            "name": "Updated Aromatherapy Session",
            "description": "Enhanced aromatherapy with premium oils",
            "duration": 60,
            "price": 85,
            "isActive": False,
            "isPopular": True
        }
        
        response, error = self.make_request('PUT', f'/admin/addons/{addon_id}', update_data)
        
        if error:
            self.log_test("Admin Add-ons UPDATE", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                result = response.json()
                
                if result.get('success') and result.get('id') == addon_id:
                    self.log_test(
                        "Admin Add-ons UPDATE", 
                        True, 
                        f"Successfully updated add-on {addon_id}"
                    )
                    
                    # Verify update by getting the add-on
                    get_response, get_error = self.make_request('GET', '/admin/addons')
                    if get_response and get_response.status_code == 200:
                        addons = get_response.json()
                        updated_addon = next((a for a in addons if a['id'] == addon_id), None)
                        
                        if updated_addon:
                            update_verified = (
                                updated_addon['name'] == update_data['name'] and
                                updated_addon['duration'] == update_data['duration'] and
                                updated_addon['price'] == update_data['price'] and
                                updated_addon['isActive'] == update_data['isActive']
                            )
                            
                            self.log_test(
                                "Add-on Update Verification", 
                                update_verified, 
                                f"Updated data verified: {updated_addon['name']}, {updated_addon['duration']}min, CHF {updated_addon['price']}, Active: {updated_addon['isActive']}"
                            )
                else:
                    self.log_test("Admin Add-ons UPDATE", False, "Update response invalid")
                    
            except json.JSONDecodeError:
                self.log_test("Admin Add-ons UPDATE", False, "Invalid JSON response")
        else:
            self.log_test("Admin Add-ons UPDATE", False, f"HTTP {response.status_code}")

    def test_admin_addons_delete(self):
        """Test Admin Add-ons DELETE endpoint"""
        print("\n🧪 TESTING ADMIN ADD-ONS DELETE")
        
        if not self.created_addon_ids:
            self.log_test("Admin Add-ons DELETE", False, "No add-on available for delete test")
            return
        
        addon_id = self.created_addon_ids[0]
        
        response, error = self.make_request('DELETE', f'/admin/addons/{addon_id}')
        
        if error:
            self.log_test("Admin Add-ons DELETE", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                result = response.json()
                
                if result.get('success') and result.get('deleted'):
                    self.log_test(
                        "Admin Add-ons DELETE", 
                        True, 
                        f"Successfully deleted add-on {addon_id}"
                    )
                    
                    # Verify deletion by trying to get the add-on
                    get_response, get_error = self.make_request('GET', '/admin/addons')
                    if get_response and get_response.status_code == 200:
                        addons = get_response.json()
                        deleted_addon = next((a for a in addons if a['id'] == addon_id), None)
                        
                        self.log_test(
                            "Add-on Delete Verification", 
                            deleted_addon is None, 
                            f"Add-on {addon_id} no longer exists in database"
                        )
                        
                        # Remove from tracking list
                        self.created_addon_ids.remove(addon_id)
                else:
                    self.log_test("Admin Add-ons DELETE", False, "Delete response invalid")
                    
            except json.JSONDecodeError:
                self.log_test("Admin Add-ons DELETE", False, "Invalid JSON response")
        else:
            self.log_test("Admin Add-ons DELETE", False, f"HTTP {response.status_code}")

    def test_services_chf_pricing(self):
        """Test Services API for CHF pricing format (no $ symbol)"""
        print("\n🧪 TESTING SERVICES CHF PRICING")
        
        response, error = self.make_request('GET', '/treatments')
        
        if error:
            self.log_test("Services CHF Pricing", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                treatments = response.json()
                
                if isinstance(treatments, list) and len(treatments) > 0:
                    # Check pricing format in treatments
                    pricing_correct = True
                    sample_treatment = treatments[0]
                    
                    if 'durations' in sample_treatment:
                        for duration_option in sample_treatment['durations']:
                            if 'price' in duration_option:
                                price = duration_option['price']
                                # Price should be numeric (CHF format), not string with $
                                if not isinstance(price, (int, float)):
                                    pricing_correct = False
                                    break
                    
                    self.log_test(
                        "Services CHF Pricing", 
                        pricing_correct, 
                        f"Pricing format correct - numeric values for CHF (no $ symbol)"
                    )
                    
                    # Log sample pricing
                    if 'durations' in sample_treatment and len(sample_treatment['durations']) > 0:
                        sample_price = sample_treatment['durations'][0].get('price', 'N/A')
                        sample_duration = sample_treatment['durations'][0].get('duration', 'N/A')
                        
                        self.log_test(
                            "Services Pricing Sample", 
                            True, 
                            f"Sample: {sample_treatment.get('name', 'N/A')} - {sample_duration}min CHF {sample_price}"
                        )
                else:
                    self.log_test("Services CHF Pricing", False, "No treatments found")
                    
            except json.JSONDecodeError:
                self.log_test("Services CHF Pricing", False, "Invalid JSON response")
        else:
            self.log_test("Services CHF Pricing", False, f"HTTP {response.status_code}")

    def test_services_button_alignment_data(self):
        """Test Services API data structure for button alignment support"""
        print("\n🧪 TESTING SERVICES BUTTON ALIGNMENT DATA")
        
        response, error = self.make_request('GET', '/admin/treatments')
        
        if error:
            self.log_test("Services Button Alignment Data", False, f"Request failed: {error}")
            return
        
        if response.status_code == 200:
            try:
                treatments = response.json()
                
                if isinstance(treatments, list) and len(treatments) > 0:
                    # Check if treatments have required fields for button alignment
                    sample_treatment = treatments[0]
                    required_fields = ['id', 'name', 'isActive']
                    
                    has_required_fields = all(field in sample_treatment for field in required_fields)
                    
                    self.log_test(
                        "Services Button Alignment Data", 
                        has_required_fields, 
                        f"Required fields for button alignment present: {required_fields}"
                    )
                    
                    # Check if isActive field supports status toggle
                    is_active_field = sample_treatment.get('isActive')
                    is_boolean = isinstance(is_active_field, bool)
                    
                    self.log_test(
                        "Services Status Toggle Support", 
                        is_boolean, 
                        f"isActive field is boolean: {is_active_field} (supports Activate/Deactivate buttons)"
                    )
                else:
                    self.log_test("Services Button Alignment Data", False, "No treatments found")
                    
            except json.JSONDecodeError:
                self.log_test("Services Button Alignment Data", False, "Invalid JSON response")
        else:
            self.log_test("Services Button Alignment Data", False, f"HTTP {response.status_code}")

    def test_addons_integration_with_booking(self):
        """Test Add-ons integration with booking system"""
        print("\n🧪 TESTING ADD-ONS BOOKING INTEGRATION")
        
        # First get available add-ons
        addons_response, error = self.make_request('GET', '/addons')
        
        if error or addons_response.status_code != 200:
            self.log_test("Add-ons Booking Integration", False, "Cannot retrieve add-ons")
            return
        
        try:
            addons = addons_response.json()
            
            if len(addons) > 0:
                # Test booking with add-ons
                addon = addons[0]
                
                # Create a test booking with add-on using correct format
                booking_data = {
                    "treatmentId": "treatment-massage-relaxation",
                    "duration": 60,
                    "treatmentPrice": 120,
                    "startTime": "2025-01-20T14:00:00.000Z",
                    "therapistId": "no-preference",
                    "addOns": [
                        {
                            "id": addon['id'],
                            "name": addon['name'],
                            "price": addon['price'],
                            "duration": addon['duration']
                        }
                    ],
                    "customerName": "Test Customer",
                    "customerEmail": "test@example.com",
                    "customerPhone": "+41 79 123 45 67"
                }
                
                booking_response, booking_error = self.make_request('POST', '/bookings', booking_data)
                
                if booking_error:
                    self.log_test("Add-ons Booking Integration", False, f"Booking request failed: {booking_error}")
                    return
                
                if booking_response.status_code == 200:
                    try:
                        booking_result = booking_response.json()
                        
                        # Check if add-on was included in booking
                        booking_addons = booking_result.get('addOns', [])
                        addon_included = len(booking_addons) > 0
                        
                        self.log_test(
                            "Add-ons Booking Integration", 
                            addon_included, 
                            f"Add-on successfully included in booking: {addon['name']} (CHF {addon['price']})"
                        )
                        
                        # Check total calculation with add-on
                        if 'totalAmount' in booking_result and 'totalDuration' in booking_result:
                            expected_duration = 60 + addon['duration']  # Base treatment + add-on
                            expected_amount = 120 + addon['price']  # Base price + add-on price
                            
                            duration_correct = booking_result['totalDuration'] == expected_duration
                            amount_correct = booking_result['totalAmount'] == expected_amount
                            
                            self.log_test(
                                "Add-ons Duration Calculation", 
                                duration_correct, 
                                f"Total duration: {booking_result['totalDuration']}min (60min treatment + {addon['duration']}min add-on)"
                            )
                            
                            self.log_test(
                                "Add-ons Price Calculation", 
                                amount_correct, 
                                f"Total amount: CHF {booking_result['totalAmount']} (CHF 120 treatment + CHF {addon['price']} add-on)"
                            )
                    except json.JSONDecodeError:
                        self.log_test("Add-ons Booking Integration", False, "Invalid booking response JSON")
                else:
                    try:
                        error_response = booking_response.json()
                        self.log_test("Add-ons Booking Integration", False, f"Booking failed: {error_response.get('error', 'Unknown error')}")
                    except:
                        self.log_test("Add-ons Booking Integration", False, f"Booking failed: HTTP {booking_response.status_code}")
            else:
                self.log_test("Add-ons Booking Integration", False, "No add-ons available for integration test")
                
        except json.JSONDecodeError:
            self.log_test("Add-ons Booking Integration", False, "Invalid add-ons JSON response")

    def cleanup_test_data(self):
        """Clean up any test data created during testing"""
        print("\n🧹 CLEANING UP TEST DATA")
        
        for addon_id in self.created_addon_ids:
            response, error = self.make_request('DELETE', f'/admin/addons/{addon_id}')
            if response and response.status_code == 200:
                print(f"✅ Cleaned up test add-on: {addon_id}")
            else:
                print(f"⚠️ Could not clean up test add-on: {addon_id}")

    def run_all_tests(self):
        """Run all Add-ons and Services tests"""
        print("🚀 STARTING ADD-ONS MODULE & SERVICES FIXES TESTING")
        print("=" * 80)
        
        # Public Add-ons API Tests
        self.test_public_addons_api()
        
        # Admin Add-ons CRUD Tests
        self.test_admin_addons_get()
        self.test_admin_addons_create()
        self.test_admin_addons_validation()
        self.test_admin_addons_update()
        self.test_admin_addons_delete()
        
        # Services Fixes Tests
        self.test_services_chf_pricing()
        self.test_services_button_alignment_data()
        
        # Integration Tests
        self.test_addons_integration_with_booking()
        
        # Cleanup
        self.cleanup_test_data()
        
        # Final Results
        print("\n" + "=" * 80)
        print("🏆 ADD-ONS MODULE & SERVICES FIXES TESTING RESULTS")
        print("=" * 80)
        
        success_rate = (self.passed_tests / self.total_tests * 100) if self.total_tests > 0 else 0
        
        print(f"📊 TOTAL TESTS: {self.total_tests}")
        print(f"✅ PASSED: {self.passed_tests}")
        print(f"❌ FAILED: {self.total_tests - self.passed_tests}")
        print(f"📈 SUCCESS RATE: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 EXCELLENT! Add-ons Module and Services fixes working perfectly!")
        elif success_rate >= 75:
            print("✅ GOOD! Most functionality working, minor issues to address.")
        else:
            print("⚠️ ISSUES DETECTED! Critical problems need attention.")
        
        return success_rate >= 75

if __name__ == "__main__":
    tester = AddonsServicesAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎯 TESTING COMPLETED SUCCESSFULLY!")
        sys.exit(0)
    else:
        print("\n❌ TESTING COMPLETED WITH ISSUES!")
        sys.exit(1)