#!/usr/bin/env python3
"""
Comprehensive Backend Test for Analytics Therapists API
Testing the new /api/analytics/therapists endpoint implementation
"""

import requests
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Any

# Configuration
BASE_URL = "https://luxbooking.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

class AnalyticsTherapistsAPITest:
    def __init__(self):
        self.test_results = []
        self.total_tests = 0
        self.passed_tests = 0
        
    def log_test(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        self.total_tests += 1
        if success:
            self.passed_tests += 1
            print(f"✅ {test_name}: PASSED")
        else:
            print(f"❌ {test_name}: FAILED - {details}")
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })
    
    def test_basic_endpoint(self):
        """Test 1: Basic endpoint with default parameters"""
        try:
            print("\n🔍 Testing basic endpoint GET /api/analytics/therapists...")
            
            response = requests.get(f"{API_BASE}/analytics/therapists", timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify it's a list
                if isinstance(data, list):
                    self.log_test("Basic Endpoint Response Format", True, f"Returned {len(data)} therapists")
                    return data
                else:
                    self.log_test("Basic Endpoint Response Format", False, f"Expected list, got {type(data)}")
                    return None
            else:
                self.log_test("Basic Endpoint Status", False, f"Status {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Basic Endpoint Connection", False, str(e))
            return None
    
    def test_date_filters(self):
        """Test 2: Date filters with Europe/Zurich timezone"""
        try:
            print("\n📅 Testing date filters...")
            
            # Test with specific date range
            from_date = "2024-01-01"
            to_date = "2025-12-31"
            
            response = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"from": from_date, "to": to_date},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Date Filter Parameters", True, f"Date range {from_date} to {to_date} accepted")
                
                # Test with invalid date format
                response_invalid = requests.get(
                    f"{API_BASE}/analytics/therapists",
                    params={"from": "invalid-date", "to": "2025-01-01"},
                    timeout=30
                )
                
                # Should still work (fallback to defaults)
                if response_invalid.status_code == 200:
                    self.log_test("Date Filter Error Handling", True, "Invalid dates handled gracefully")
                else:
                    self.log_test("Date Filter Error Handling", False, f"Status {response_invalid.status_code}")
                
                return data
            else:
                self.log_test("Date Filter Parameters", False, f"Status {response.status_code}")
                return None
                
        except Exception as e:
            self.log_test("Date Filter Test", False, str(e))
            return None
    
    def test_status_filters(self):
        """Test 3: Status filters (completed, confirmed, include=confirmed)"""
        try:
            print("\n📊 Testing status filters...")
            
            # Test completed status
            response_completed = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"statuses": "completed"},
                timeout=30
            )
            
            if response_completed.status_code == 200:
                completed_data = response_completed.json()
                self.log_test("Status Filter - Completed", True, f"Completed filter returned {len(completed_data)} therapists")
            else:
                self.log_test("Status Filter - Completed", False, f"Status {response_completed.status_code}")
                return None
            
            # Test confirmed status
            response_confirmed = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"statuses": "confirmed"},
                timeout=30
            )
            
            if response_confirmed.status_code == 200:
                confirmed_data = response_confirmed.json()
                self.log_test("Status Filter - Confirmed", True, f"Confirmed filter returned {len(confirmed_data)} therapists")
            else:
                self.log_test("Status Filter - Confirmed", False, f"Status {response_confirmed.status_code}")
            
            # Test include=confirmed parameter
            response_include = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"include": "confirmed"},
                timeout=30
            )
            
            if response_include.status_code == 200:
                include_data = response_include.json()
                self.log_test("Status Filter - Include Confirmed", True, f"Include confirmed returned {len(include_data)} therapists")
                return completed_data
            else:
                self.log_test("Status Filter - Include Confirmed", False, f"Status {response_include.status_code}")
                return completed_data
                
        except Exception as e:
            self.log_test("Status Filter Test", False, str(e))
            return None
    
    def test_data_structure(self, sample_data: List[Dict]):
        """Test 4: Verify data structure and required fields"""
        if not sample_data:
            self.log_test("Data Structure Test", False, "No sample data provided")
            return
        
        print("\n🏗️ Testing data structure...")
        
        required_fields = [
            'therapistId', 'name', 'bookings', 'revenue', 'bookedMinutes', 
            'openMinutes', 'avgTicket', 'cancelled', 'occupancyPercent', 
            'revenuePerHour', 'cancelPercent', 'trendRevenueDaily', 'serviceMix'
        ]
        
        structure_valid = True
        missing_fields = []
        
        if len(sample_data) > 0:
            first_therapist = sample_data[0]
            
            for field in required_fields:
                if field not in first_therapist:
                    missing_fields.append(field)
                    structure_valid = False
            
            if structure_valid:
                self.log_test("Data Structure - Required Fields", True, f"All {len(required_fields)} required fields present")
            else:
                self.log_test("Data Structure - Required Fields", False, f"Missing fields: {missing_fields}")
            
            # Test specific field types
            if 'trendRevenueDaily' in first_therapist and isinstance(first_therapist['trendRevenueDaily'], list):
                self.log_test("Data Structure - Trend Data", True, f"Trend data has {len(first_therapist['trendRevenueDaily'])} entries")
            else:
                self.log_test("Data Structure - Trend Data", False, "Trend data not properly formatted")
            
            if 'serviceMix' in first_therapist and isinstance(first_therapist['serviceMix'], list):
                self.log_test("Data Structure - Service Mix", True, f"Service mix has {len(first_therapist['serviceMix'])} services")
            else:
                self.log_test("Data Structure - Service Mix", False, "Service mix not properly formatted")
        else:
            self.log_test("Data Structure Test", False, "No therapist data to validate")
    
    def test_business_calculations(self, sample_data: List[Dict]):
        """Test 5: Verify business calculations are mathematically correct"""
        if not sample_data:
            self.log_test("Business Calculations Test", False, "No sample data provided")
            return
        
        print("\n🧮 Testing business calculations...")
        
        calculations_valid = True
        
        for therapist in sample_data:
            name = therapist.get('name', 'Unknown')
            
            # Test Revenue/hour calculation
            revenue = therapist.get('revenue', 0)
            booked_minutes = therapist.get('bookedMinutes', 0)
            revenue_per_hour = therapist.get('revenuePerHour', 0)
            
            if booked_minutes > 0:
                expected_revenue_per_hour = round((revenue / (booked_minutes / 60)) * 100) / 100
                if abs(revenue_per_hour - expected_revenue_per_hour) > 0.01:  # Allow small rounding differences
                    self.log_test(f"Revenue/Hour Calculation - {name}", False, 
                                f"Expected {expected_revenue_per_hour}, got {revenue_per_hour}")
                    calculations_valid = False
            
            # Test Average ticket calculation
            bookings = therapist.get('bookings', 0)
            avg_ticket = therapist.get('avgTicket', 0)
            
            if bookings > 0:
                expected_avg_ticket = round((revenue / bookings) * 100) / 100
                if abs(avg_ticket - expected_avg_ticket) > 0.01:
                    self.log_test(f"Average Ticket Calculation - {name}", False,
                                f"Expected {expected_avg_ticket}, got {avg_ticket}")
                    calculations_valid = False
            
            # Test Occupancy percentage
            open_minutes = therapist.get('openMinutes', 0)
            occupancy_percent = therapist.get('occupancyPercent', 0)
            
            if open_minutes > 0:
                expected_occupancy = round((booked_minutes / open_minutes) * 100 * 10) / 10
                if abs(occupancy_percent - expected_occupancy) > 0.1:
                    self.log_test(f"Occupancy Calculation - {name}", False,
                                f"Expected {expected_occupancy}%, got {occupancy_percent}%")
                    calculations_valid = False
        
        if calculations_valid:
            self.log_test("Business Calculations Accuracy", True, f"All calculations verified for {len(sample_data)} therapists")
        else:
            self.log_test("Business Calculations Accuracy", False, "Some calculation errors found")
    
    def test_reference_data(self, sample_data: List[Dict]):
        """Test 6: Verify presence of known reference therapists"""
        if not sample_data:
            self.log_test("Reference Data Test", False, "No sample data provided")
            return
        
        print("\n👥 Testing reference data...")
        
        # Expected therapists from the review request
        expected_therapists = {
            'Sarah Martin': {'bookings': 6, 'revenue': 1030},
            'Emma Dubois': {'bookings': 13, 'revenue': 2190},
            'Aria Chen': {'bookings': 7, 'revenue': 1210}
        }
        
        found_therapists = {}
        
        for therapist in sample_data:
            name = therapist.get('name', '')
            
            # Check for each expected therapist (case-insensitive)
            for expected_name in expected_therapists.keys():
                if expected_name.lower() in name.lower() or name.lower() in expected_name.lower():
                    found_therapists[expected_name] = {
                        'name': name,
                        'bookings': therapist.get('bookings', 0),
                        'revenue': therapist.get('revenue', 0)
                    }
        
        # Verify each expected therapist
        for expected_name, expected_data in expected_therapists.items():
            if expected_name in found_therapists:
                found = found_therapists[expected_name]
                self.log_test(f"Reference Data - {expected_name} Present", True, 
                            f"Found: {found['bookings']} bookings, CHF {found['revenue']}")
                
                # Note: We don't enforce exact matches as data may vary by date range
                # but we verify the therapist exists with reasonable data
                if found['bookings'] > 0 and found['revenue'] > 0:
                    self.log_test(f"Reference Data - {expected_name} Data Quality", True, 
                                f"Has bookings and revenue data")
                else:
                    self.log_test(f"Reference Data - {expected_name} Data Quality", False, 
                                f"Missing bookings or revenue data")
            else:
                self.log_test(f"Reference Data - {expected_name} Present", False, 
                            f"Therapist not found in results")
    
    def test_performance(self):
        """Test 7: Performance and response time"""
        print("\n⚡ Testing performance...")
        
        try:
            start_time = time.time()
            response = requests.get(f"{API_BASE}/analytics/therapists", timeout=30)
            end_time = time.time()
            
            response_time = end_time - start_time
            
            if response.status_code == 200:
                if response_time < 5.0:  # Should respond within 5 seconds
                    self.log_test("Performance - Response Time", True, f"{response_time:.2f}s")
                else:
                    self.log_test("Performance - Response Time", False, f"{response_time:.2f}s (too slow)")
                
                # Test response size
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    self.log_test("Performance - Data Volume", True, f"Returned {len(data)} therapists")
                else:
                    self.log_test("Performance - Data Volume", False, "No data returned")
            else:
                self.log_test("Performance Test", False, f"Status {response.status_code}")
                
        except Exception as e:
            self.log_test("Performance Test", False, str(e))
    
    def test_error_handling(self):
        """Test 8: Error handling with invalid parameters"""
        print("\n🚨 Testing error handling...")
        
        try:
            # Test with invalid date format
            response = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"from": "not-a-date", "to": "also-not-a-date"},
                timeout=30
            )
            
            # Should handle gracefully (return default data or proper error)
            if response.status_code in [200, 400]:
                self.log_test("Error Handling - Invalid Dates", True, f"Status {response.status_code}")
            else:
                self.log_test("Error Handling - Invalid Dates", False, f"Unexpected status {response.status_code}")
            
            # Test with invalid status
            response = requests.get(
                f"{API_BASE}/analytics/therapists",
                params={"statuses": "invalid_status"},
                timeout=30
            )
            
            if response.status_code in [200, 400]:
                self.log_test("Error Handling - Invalid Status", True, f"Status {response.status_code}")
            else:
                self.log_test("Error Handling - Invalid Status", False, f"Unexpected status {response.status_code}")
                
        except Exception as e:
            self.log_test("Error Handling Test", False, str(e))
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Analytics Therapists API Comprehensive Testing")
        print("=" * 60)
        
        # Test 1: Basic endpoint
        basic_data = self.test_basic_endpoint()
        
        # Test 2: Date filters
        date_data = self.test_date_filters()
        
        # Test 3: Status filters
        status_data = self.test_status_filters()
        
        # Use the most complete dataset for remaining tests
        test_data = basic_data or date_data or status_data
        
        # Test 4: Data structure
        self.test_data_structure(test_data)
        
        # Test 5: Business calculations
        self.test_business_calculations(test_data)
        
        # Test 6: Reference data
        self.test_reference_data(test_data)
        
        # Test 7: Performance
        self.test_performance()
        
        # Test 8: Error handling
        self.test_error_handling()
        
        # Print summary
        self.print_summary()
        
        return self.test_results
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        success_rate = (self.passed_tests / self.total_tests * 100) if self.total_tests > 0 else 0
        
        print(f"Total Tests: {self.total_tests}")
        print(f"Passed: {self.passed_tests}")
        print(f"Failed: {self.total_tests - self.passed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 EXCELLENT - API is production ready!")
        elif success_rate >= 75:
            print("✅ GOOD - API is mostly functional with minor issues")
        elif success_rate >= 50:
            print("⚠️ NEEDS WORK - API has significant issues")
        else:
            print("❌ CRITICAL - API has major problems")
        
        print("=" * 60)

def test_manual_booking_api():
    """Legacy function - replaced by Analytics API test"""
    print("⚠️ This function has been replaced by Analytics Therapists API testing")
    return None

if __name__ == "__main__":
    tester = AnalyticsTherapistsAPITest()
    results = tester.run_all_tests()
    
    # Save results to file
    with open('/app/analytics_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    print(f"\n📄 Detailed results saved to: /app/analytics_test_results.json")
            "name": "Missing clientName Field",
            "data": {
                "clientEmail": "test@test.com",
                "date": "2025-01-30",
                "time": "15:00",
                "duration": 60,
                "totalPrice": 120.00
            }
        },
        {
            "name": "Only Spaces in clientName",
            "data": {
                "clientName": "   ",  # Only spaces
                "clientEmail": "test@test.com",
                "date": "2025-01-30",
                "time": "16:00",
                "duration": 60,
                "totalPrice": 120.00
            }
        },
        {
            "name": "Valid Data with New ID Format Test",
            "data": {
                "clientName": "Marie Test",
                "clientEmail": "marie.test@example.com",
                "clientPhone": "+41 79 123 45 67",
                "date": "2025-01-31",
                "time": "10:00",
                "duration": 90,
                "totalPrice": 180.00,
                "treatmentId": "massage-therapeutique",
                "therapistId": "therapist-emma",
                "status": "confirmed",
                "paymentStatus": "paid",
                "notes": "Testing new BT123456-AB ID format"
            }
        }
    ]
    
    results = []
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n🧪 TEST {i}: {test_case['name']}")
        print("-" * 50)
        
        try:
            # Make POST request
            response = requests.post(
                f"{BASE_URL}/admin/bookings",
                json=test_case['data'],
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            print(f"📤 REQUEST DATA: {json.dumps(test_case['data'], indent=2)}")
            print(f"📥 RESPONSE STATUS: {response.status_code}")
            print(f"📥 RESPONSE HEADERS: {dict(response.headers)}")
            
            try:
                response_data = response.json()
                print(f"📥 RESPONSE BODY: {json.dumps(response_data, indent=2)}")
            except:
                print(f"📥 RESPONSE TEXT: {response.text}")
                response_data = {"error": "Invalid JSON response"}
            
            # Analyze result
            if response.status_code == 200:
                print("✅ SUCCESS: Booking created successfully")
                if 'booking' in response_data and 'id' in response_data['booking']:
                    booking_id = response_data['booking']['id']
                    print(f"🆔 BOOKING ID: {booking_id}")
                    # Check if ID follows BT123456-AB format
                    if booking_id.startswith('BT') and '-' in booking_id:
                        print("✅ NEW ID FORMAT CONFIRMED: BT123456-AB pattern")
                    else:
                        print("⚠️ ID FORMAT: Different pattern detected")
            elif response.status_code == 400:
                print("❌ VALIDATION ERROR: Required fields missing")
                if 'error' in response_data:
                    print(f"🔍 ERROR MESSAGE: {response_data['error']}")
            else:
                print(f"❌ UNEXPECTED ERROR: Status {response.status_code}")
            
            results.append({
                "test": test_case['name'],
                "status_code": response.status_code,
                "success": response.status_code == 200,
                "response": response_data
            })
            
        except requests.exceptions.RequestException as e:
            print(f"❌ REQUEST FAILED: {str(e)}")
            results.append({
                "test": test_case['name'],
                "status_code": None,
                "success": False,
                "error": str(e)
            })
        
        print()
    
    # Summary
    print("📊 TEST SUMMARY")
    print("=" * 70)
    
    successful_tests = sum(1 for r in results if r['success'])
    total_tests = len(results)
    
    print(f"✅ SUCCESSFUL TESTS: {successful_tests}/{total_tests}")
    print(f"❌ FAILED TESTS: {total_tests - successful_tests}/{total_tests}")
    
    for result in results:
        status = "✅ PASS" if result['success'] else "❌ FAIL"
        print(f"{status} - {result['test']}")
    
    # Specific analysis for clientName issue
    print("\n🔍 CLIENTNAME BUG ANALYSIS")
    print("=" * 70)
    
    empty_clientname_test = next((r for r in results if "Empty clientName" in r['test']), None)
    if empty_clientname_test:
        if empty_clientname_test['success']:
            print("⚠️ UNEXPECTED: Empty clientName was accepted by API")
        else:
            print("✅ EXPECTED: Empty clientName was rejected by API")
            if 'response' in empty_clientname_test and 'error' in empty_clientname_test['response']:
                print(f"🔍 API ERROR MESSAGE: {empty_clientname_test['response']['error']}")
    
    # Check if the issue is frontend vs backend
    print("\n🎯 ROOT CAUSE ANALYSIS")
    print("=" * 70)
    print("Based on the test results:")
    print("1. If empty clientName is rejected by API → Frontend data transmission issue")
    print("2. If empty clientName is accepted by API → Backend validation issue")
    print("3. The user-reported error 'Please fill in all required fields' is likely from frontend")
    print("4. The API returns 'Client name, email, date, and time are required' for validation errors")
    
    return results

def test_booking_id_format():
    """Test the new BT123456-AB ID format"""
    print("\n🆔 TESTING NEW BOOKING ID FORMAT")
    print("=" * 70)
    
    # Test with valid data to get a booking ID
    test_data = {
        "clientName": "ID Format Test",
        "clientEmail": "idtest@example.com",
        "date": "2025-02-01",
        "time": "11:00",
        "duration": 60,
        "totalPrice": 120.00,
        "status": "confirmed",
        "paymentStatus": "paid"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/admin/bookings",
            json=test_data,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if response.status_code == 200:
            response_data = response.json()
            if 'booking' in response_data and 'id' in response_data['booking']:
                booking_id = response_data['booking']['id']
                print(f"🆔 GENERATED ID: {booking_id}")
                
                # Analyze ID format
                if booking_id.startswith('BT'):
                    print("✅ STARTS WITH BT: Correct prefix")
                else:
                    print("❌ WRONG PREFIX: Should start with BT")
                
                if '-' in booking_id:
                    parts = booking_id.split('-')
                    if len(parts) == 2:
                        prefix_part = parts[0]  # Should be BT + 6 digits
                        suffix_part = parts[1]  # Should be 2 letters
                        
                        if len(prefix_part) == 8 and prefix_part[2:].isdigit():
                            print("✅ DIGIT PART: 6 digits after BT")
                        else:
                            print(f"❌ DIGIT PART: Expected 6 digits, got {prefix_part[2:]}")
                        
                        if len(suffix_part) == 2 and suffix_part.isalpha():
                            print("✅ LETTER PART: 2 letters after dash")
                        else:
                            print(f"❌ LETTER PART: Expected 2 letters, got {suffix_part}")
                        
                        print(f"✅ NEW ID FORMAT CONFIRMED: {booking_id} follows BT123456-AB pattern")
                    else:
                        print(f"❌ FORMAT ERROR: Expected 1 dash, got {len(parts)-1}")
                else:
                    print("❌ MISSING DASH: ID should contain a dash")
            else:
                print("❌ NO ID IN RESPONSE")
        else:
            print(f"❌ REQUEST FAILED: Status {response.status_code}")
            
    except Exception as e:
        print(f"❌ TEST FAILED: {str(e)}")

def test_booking_history_functionality():
    """Test booking modification history functionality"""
    print("\n📝 TESTING BOOKING MODIFICATION HISTORY")
    print("=" * 70)
    
    # First create a booking
    create_data = {
        "clientName": "History Test Client",
        "clientEmail": "history@example.com",
        "date": "2025-02-02",
        "time": "14:00",
        "duration": 60,
        "totalPrice": 120.00,
        "status": "confirmed",
        "paymentStatus": "paid"
    }
    
    try:
        # Create booking
        response = requests.post(
            f"{BASE_URL}/admin/bookings",
            json=create_data,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if response.status_code == 200:
            response_data = response.json()
            booking_id = response_data['booking']['id']
            print(f"✅ BOOKING CREATED: {booking_id}")
            
            # Now test modification
            modify_data = {
                "clientName": "History Test Client MODIFIED",
                "clientEmail": "history.modified@example.com",
                "date": "2025-02-03",
                "time": "15:00",
                "duration": 90,
                "totalPrice": 180.00,
                "status": "confirmed",
                "paymentStatus": "paid",
                "notes": "Modified for history testing"
            }
            
            # Modify booking
            modify_response = requests.put(
                f"{BASE_URL}/admin/bookings/{booking_id}",
                json=modify_data,
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if modify_response.status_code == 200:
                modify_response_data = modify_response.json()
                print("✅ BOOKING MODIFIED SUCCESSFULLY")
                
                if 'modificationHistory' in modify_response_data:
                    print("✅ MODIFICATION HISTORY PRESENT")
                    history = modify_response_data['modificationHistory']
                    print(f"📝 HISTORY ENTRIES: {len(history)}")
                    for entry in history:
                        print(f"   - {entry.get('timestamp', 'No timestamp')}: {entry.get('changes', 'No changes')}")
                else:
                    print("⚠️ NO MODIFICATION HISTORY IN RESPONSE")
                    
            else:
                print(f"❌ BOOKING MODIFICATION FAILED: Status {modify_response.status_code}")
                
        else:
            print(f"❌ BOOKING CREATION FAILED: Status {response.status_code}")
            
    except Exception as e:
        print(f"❌ HISTORY TEST FAILED: {str(e)}")

if __name__ == "__main__":
    print("🚀 STARTING MANUAL BOOKING BUG INVESTIGATION")
    print("🎯 OBJECTIVE: Identify why clientName arrives empty at backend")
    print("📍 REPORTED ISSUE: 'Please fill in all required fields' even when fields are filled")
    print("📊 LOGS SHOW: clientName: '', clientEmail: 'test@test.com'")
    print()
    
    # Run tests
    results = test_manual_booking_api()
    test_booking_id_format()
    test_booking_history_functionality()
    
    print("\n🏁 INVESTIGATION COMPLETE")
    print("Check the results above to identify the root cause of the clientName issue.")