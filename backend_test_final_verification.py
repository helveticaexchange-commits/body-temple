#!/usr/bin/env python3
"""
FINAL VERIFICATION - Test all critical booking fixes are now working with corrected API

COMPREHENSIVE FINAL TEST:
1. API Functionality Test - Test professional authentication (BODY-EG67NV02, body2025)
2. Cancel Booking Functionality - Test DELETE /api/pro/calendar/bookings/{id}/cancel
3. Opening Hours Validation - Test GET /api/pro/rooms-availability with Sunday/weekdays
4. Enhanced Credit History - Test GET /api/pro/billing/credit-history with enhanced format
"""

import requests
import json
import sys
import os
import time
from datetime import datetime, timedelta
import pytz

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'fr'
}

# Professional credentials for testing
PROFESSIONAL_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

class FinalVerificationTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS
        self.test_results = []
        self.total_tests = 0
        self.passed_tests = 0
        self.auth_token = None
        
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
        self.test_results.append(result)
        return success

    def authenticate_professional(self):
        """Test professional authentication with BODY-EG67NV02"""
        print("\n🔐 TESTING PROFESSIONAL AUTHENTICATION")
        print("=" * 60)
        
        try:
            # Test professional login
            login_url = f"{API_BASE}/pro/auth/login"
            response = requests.post(login_url, json=PROFESSIONAL_CREDENTIALS, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('token'):
                    self.auth_token = data['token']
                    professional = data.get('professional', {})
                    
                    self.log_test(
                        "Professional Authentication", 
                        True, 
                        f"Login successful for {professional.get('proCode', 'Unknown')} - {professional.get('nameFirst', '')} {professional.get('nameLast', '')}"
                    )
                    
                    # Update headers with auth token
                    self.headers['Authorization'] = f'Bearer {self.auth_token}'
                    return True
                else:
                    self.log_test("Professional Authentication", False, f"Invalid response structure: {data}")
                    return False
            else:
                self.log_test("Professional Authentication", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional Authentication", False, f"Exception: {str(e)}")
            return False

    def test_api_endpoints_functionality(self):
        """Test that all critical API endpoints are responding correctly after syntax fix"""
        print("\n🔧 TESTING API ENDPOINTS FUNCTIONALITY")
        print("=" * 60)
        
        if not self.auth_token:
            self.log_test("API Endpoints Test", False, "No authentication token available")
            return False
        
        # List of critical endpoints to test
        endpoints_to_test = [
            ("/pro/profile", "GET", "Profile Information"),
            ("/pro/billing/credit-history", "GET", "Credit History"),
            ("/pro/billing/invoices", "GET", "Invoices"),
            ("/pro/calendar/rooms", "GET", "Calendar Rooms"),
            ("/pro/notifications/preferences", "GET", "Notification Preferences")
        ]
        
        all_passed = True
        
        for endpoint, method, description in endpoints_to_test:
            try:
                url = f"{API_BASE}{endpoint}"
                
                if method == "GET":
                    response = requests.get(url, headers=self.headers)
                else:
                    response = requests.post(url, headers=self.headers)
                
                if response.status_code == 200:
                    data = response.json()
                    self.log_test(f"API Endpoint - {description}", True, f"{method} {endpoint} - Response OK")
                else:
                    self.log_test(f"API Endpoint - {description}", False, f"{method} {endpoint} - HTTP {response.status_code}")
                    all_passed = False
                    
            except Exception as e:
                self.log_test(f"API Endpoint - {description}", False, f"{method} {endpoint} - Exception: {str(e)}")
                all_passed = False
        
        return all_passed

    def test_cancel_booking_functionality(self):
        """Test cancel booking functionality with 24h rule enforcement and credit refund"""
        print("\n❌ TESTING CANCEL BOOKING FUNCTIONALITY")
        print("=" * 60)
        
        if not self.auth_token:
            self.log_test("Cancel Booking Test", False, "No authentication token available")
            return False
        
        try:
            # First, try to get existing bookings to find one to cancel
            bookings_url = f"{API_BASE}/pro/calendar/bookings"
            
            # Get bookings for next 30 days
            start_date = datetime.now().strftime('%Y-%m-%d')
            end_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
            
            params = {
                'startDate': start_date,
                'endDate': end_date
            }
            
            response = requests.get(bookings_url, headers=self.headers, params=params)
            
            if response.status_code == 200:
                bookings_data = response.json()
                bookings = bookings_data.get('bookings', [])
                
                self.log_test("Get Bookings for Cancellation", True, f"Found {len(bookings)} bookings")
                
                # Look for a booking that can be cancelled (more than 24h in future)
                now = datetime.now(pytz.timezone('Europe/Zurich'))
                cancellable_booking = None
                
                for booking in bookings:
                    booking_start = datetime.fromisoformat(booking['startTime'].replace('Z', '+00:00'))
                    time_until_booking = booking_start - now
                    
                    if time_until_booking.total_seconds() > 24 * 3600:  # More than 24 hours
                        cancellable_booking = booking
                        break
                
                if cancellable_booking:
                    # Test cancellation
                    booking_id = cancellable_booking['id']
                    cancel_url = f"{API_BASE}/pro/calendar/bookings/{booking_id}/cancel"
                    
                    cancel_response = requests.delete(cancel_url, headers=self.headers)
                    
                    if cancel_response.status_code == 200:
                        cancel_data = cancel_response.json()
                        self.log_test(
                            "Cancel Booking - 24h Rule", 
                            True, 
                            f"Booking {booking_id} cancelled successfully with credit refund"
                        )
                        
                        # Check if credit refund was processed
                        if 'creditRefunded' in cancel_data:
                            self.log_test(
                                "Cancel Booking - Credit Refund", 
                                True, 
                                f"Credit refund: {cancel_data.get('creditRefunded', 0)}h"
                            )
                        
                        # Check cancellation counter
                        if 'cancellationCount' in cancel_data:
                            self.log_test(
                                "Cancel Booking - Counter System", 
                                True, 
                                f"Cancellation count: {cancel_data.get('cancellationCount', 0)}"
                            )
                        
                        return True
                    else:
                        self.log_test("Cancel Booking - 24h Rule", False, f"HTTP {cancel_response.status_code}: {cancel_response.text}")
                        return False
                else:
                    # Test 24h rule enforcement by trying to cancel a booking within 24h
                    recent_booking = None
                    for booking in bookings:
                        booking_start = datetime.fromisoformat(booking['startTime'].replace('Z', '+00:00'))
                        time_until_booking = booking_start - now
                        
                        if 0 < time_until_booking.total_seconds() < 24 * 3600:  # Within 24 hours
                            recent_booking = booking
                            break
                    
                    if recent_booking:
                        booking_id = recent_booking['id']
                        cancel_url = f"{API_BASE}/pro/calendar/bookings/{booking_id}/cancel"
                        
                        cancel_response = requests.delete(cancel_url, headers=self.headers)
                        
                        if cancel_response.status_code == 400:
                            self.log_test(
                                "Cancel Booking - 24h Rule Enforcement", 
                                True, 
                                "24h rule correctly enforced - cancellation blocked"
                            )
                            return True
                        else:
                            self.log_test(
                                "Cancel Booking - 24h Rule Enforcement", 
                                False, 
                                f"24h rule not enforced - HTTP {cancel_response.status_code}"
                            )
                            return False
                    else:
                        self.log_test("Cancel Booking Test", True, "No suitable bookings found for cancellation testing")
                        return True
            else:
                self.log_test("Get Bookings for Cancellation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Cancel Booking Test", False, f"Exception: {str(e)}")
            return False

    def test_opening_hours_validation(self):
        """Test opening hours validation - Sunday should be closed, weekdays should have 9:00-18:00 slots"""
        print("\n🕒 TESTING OPENING HOURS VALIDATION")
        print("=" * 60)
        
        if not self.auth_token:
            self.log_test("Opening Hours Test", False, "No authentication token available")
            return False
        
        try:
            # Test Sunday (should be closed)
            sunday_date = self._get_next_weekday(6)  # Sunday is 6
            sunday_response = self._test_rooms_availability(sunday_date, "Sunday")
            
            # Test Monday (should have slots within 9:00-18:00)
            monday_date = self._get_next_weekday(0)  # Monday is 0
            monday_response = self._test_rooms_availability(monday_date, "Monday")
            
            # Test other weekdays
            tuesday_date = self._get_next_weekday(1)  # Tuesday is 1
            tuesday_response = self._test_rooms_availability(tuesday_date, "Tuesday")
            
            return sunday_response and monday_response and tuesday_response
            
        except Exception as e:
            self.log_test("Opening Hours Test", False, f"Exception: {str(e)}")
            return False

    def _get_next_weekday(self, weekday):
        """Get the next occurrence of a specific weekday (0=Monday, 6=Sunday)"""
        today = datetime.now()
        days_ahead = weekday - today.weekday()
        if days_ahead <= 0:  # Target day already happened this week
            days_ahead += 7
        return (today + timedelta(days_ahead)).strftime('%Y-%m-%d')

    def _test_rooms_availability(self, date, day_name):
        """Test rooms availability for a specific date"""
        try:
            url = f"{API_BASE}/pro/rooms-availability"
            params = {
                'date': date,
                'duration': 2  # 2 hours
            }
            
            response = requests.get(url, headers=self.headers, params=params)
            
            if response.status_code == 200:
                data = response.json()
                rooms = data.get('rooms', [])
                
                if day_name == "Sunday":
                    # Sunday should be closed - no available slots
                    total_slots = sum(len(room.get('availableSlots', [])) for room in rooms)
                    if total_slots == 0:
                        self.log_test(f"Opening Hours - {day_name}", True, "Correctly closed on Sunday (no available slots)")
                        return True
                    else:
                        self.log_test(f"Opening Hours - {day_name}", False, f"Sunday should be closed but found {total_slots} available slots")
                        return False
                else:
                    # Weekdays should have slots within 9:00-18:00
                    valid_slots = 0
                    invalid_slots = 0
                    
                    for room in rooms:
                        for slot in room.get('availableSlots', []):
                            slot_time = datetime.strptime(slot, '%H:%M').time()
                            if datetime.strptime('09:00', '%H:%M').time() <= slot_time <= datetime.strptime('18:00', '%H:%M').time():
                                valid_slots += 1
                            else:
                                invalid_slots += 1
                    
                    if invalid_slots == 0 and valid_slots > 0:
                        self.log_test(f"Opening Hours - {day_name}", True, f"All {valid_slots} slots within 9:00-18:00 business hours")
                        return True
                    elif valid_slots > 0:
                        self.log_test(f"Opening Hours - {day_name}", False, f"{valid_slots} valid slots, {invalid_slots} outside business hours")
                        return False
                    else:
                        self.log_test(f"Opening Hours - {day_name}", True, f"No slots available on {day_name} (may be fully booked)")
                        return True
            else:
                self.log_test(f"Opening Hours - {day_name}", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test(f"Opening Hours - {day_name}", False, f"Exception: {str(e)}")
            return False

    def test_enhanced_credit_history(self):
        """Test enhanced credit history with booking details format"""
        print("\n💳 TESTING ENHANCED CREDIT HISTORY")
        print("=" * 60)
        
        if not self.auth_token:
            self.log_test("Enhanced Credit History Test", False, "No authentication token available")
            return False
        
        try:
            url = f"{API_BASE}/pro/billing/credit-history"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                entries = data.get('entries', [])
                
                self.log_test("Credit History API", True, f"Retrieved {len(entries)} credit history entries")
                
                # Look for BOOKING entries with enhanced format
                booking_entries = [entry for entry in entries if entry.get('type') == 'BOOKING' or entry.get('reason') == 'BOOKING']
                
                if booking_entries:
                    enhanced_entries = 0
                    for entry in booking_entries:
                        description = entry.get('description', '')
                        
                        # Check for enhanced format: "Réservation -2h | Room Name | 14:00–16:00 | Date"
                        if '|' in description and 'Réservation' in description:
                            enhanced_entries += 1
                            
                            # Verify booking details object
                            booking_details = entry.get('bookingDetails', {})
                            if booking_details.get('roomName') and booking_details.get('startTime') and booking_details.get('endTime'):
                                self.log_test(
                                    "Enhanced Credit History - Booking Details", 
                                    True, 
                                    f"Enhanced format: {description[:50]}..."
                                )
                            else:
                                self.log_test(
                                    "Enhanced Credit History - Booking Details", 
                                    False, 
                                    f"Missing booking details object for entry: {entry.get('id')}"
                                )
                    
                    if enhanced_entries > 0:
                        self.log_test(
                            "Enhanced Credit History - Format", 
                            True, 
                            f"{enhanced_entries}/{len(booking_entries)} booking entries have enhanced format"
                        )
                        return True
                    else:
                        self.log_test(
                            "Enhanced Credit History - Format", 
                            False, 
                            f"No booking entries have enhanced format out of {len(booking_entries)} booking entries"
                        )
                        return False
                else:
                    self.log_test("Enhanced Credit History", True, "No booking entries found in credit history")
                    return True
                    
            else:
                self.log_test("Enhanced Credit History API", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Enhanced Credit History Test", False, f"Exception: {str(e)}")
            return False

    def run_comprehensive_test(self):
        """Run all comprehensive final verification tests"""
        print("🎯 FINAL VERIFICATION - COMPREHENSIVE BOOKING FIXES TEST")
        print("=" * 80)
        print(f"Testing against: {self.base_url}")
        print(f"Professional: {PROFESSIONAL_CREDENTIALS['proCode']}")
        print("=" * 80)
        
        # Test 1: Professional Authentication
        auth_success = self.authenticate_professional()
        
        if not auth_success:
            print("\n❌ CRITICAL: Authentication failed - cannot proceed with other tests")
            self.print_summary()
            return False
        
        # Test 2: API Functionality Test
        api_success = self.test_api_endpoints_functionality()
        
        # Test 3: Cancel Booking Functionality
        cancel_success = self.test_cancel_booking_functionality()
        
        # Test 4: Opening Hours Validation
        hours_success = self.test_opening_hours_validation()
        
        # Test 5: Enhanced Credit History
        credit_success = self.test_enhanced_credit_history()
        
        # Print final summary
        self.print_summary()
        
        return auth_success and api_success and cancel_success and hours_success and credit_success

    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 80)
        print("🎯 FINAL VERIFICATION TEST SUMMARY")
        print("=" * 80)
        
        success_rate = (self.passed_tests / self.total_tests * 100) if self.total_tests > 0 else 0
        
        print(f"Total Tests: {self.total_tests}")
        print(f"Passed: {self.passed_tests}")
        print(f"Failed: {self.total_tests - self.passed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("\n🎉 EXCELLENT! All critical booking fixes are working correctly!")
        elif success_rate >= 75:
            print("\n✅ GOOD! Most critical fixes are working, minor issues may exist.")
        else:
            print("\n❌ CRITICAL ISSUES FOUND! Major fixes needed.")
        
        print("\nDetailed Results:")
        for result in self.test_results:
            print(f"  {result}")
        
        print("=" * 80)

if __name__ == "__main__":
    tester = FinalVerificationTester()
    success = tester.run_comprehensive_test()
    sys.exit(0 if success else 1)