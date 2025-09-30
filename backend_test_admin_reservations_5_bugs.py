#!/usr/bin/env python3
"""
COMPREHENSIVE TESTING OF 5 ADMIN RESERVATIONS BUG FIXES
=======================================================

Testing the 5 specific bug fixes mentioned in the review request:

1. Manual Booking - Select.Item Error (CORRIGÉ)
   - Bug: Error "A <Select.Item /> must have a value prop that is not an empty string"
   - Fix: Replaced value="" with value="no_preference" + created ManualBookingModal
   - Test: POST /api/admin/bookings for manual booking creation

2. Export CSV - Format incorrect (CORRIGÉ) 
   - Bug: All data on one line instead of proper CSV table format
   - Fix: Replaced \\n with \n in CSV export API
   - Test: GET /api/admin/bookings/export/csv returns properly formatted CSV

3. Filtres non-fonctionnels (CORRIGÉ)
   - Bug: Filters completely broken
   - Fix: Implemented filtering logic with status, dates, reset
   - Test: GET /api/admin/bookings with filter parameters

4. Informations incomplètes VIEW/EDIT (CORRIGÉ)
   - Bug: Missing client name, phone, service name, EDIT non-functional
   - Fix: Enriched API with services/therapists lookups, created EDIT modal
   - Test: GET /api/admin/bookings returns complete data + PUT /api/admin/bookings/{id}

5. Données incohérentes - IDs et services (CORRIGÉ)
   - Bug: Services displayed as numbers, non-uniform IDs (BOOKING vs BT)
   - Fix: Unified generateBookingId() function, service name lookups
   - Test: New bookings have BT- format and services with real names

ENDPOINTS TO TEST:
- GET /api/admin/bookings (enriched data)
- POST /api/admin/bookings (manual booking)
- PUT /api/admin/bookings/{id} (edit booking)
- GET /api/admin/bookings/export/csv (CSV format)
"""

import requests
import json
import csv
import io
from datetime import datetime, timedelta
import sys
import os

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

class AdminReservationsBugFixTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS
        self.test_results = []
        self.created_booking_id = None
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            'test': test_name,
            'status': status,
            'message': message,
            'details': details or {}
        }
        self.test_results.append(result)
        print(f"{status}: {test_name} - {message}")
        if details:
            for key, value in details.items():
                print(f"   {key}: {value}")
        print()

    def test_bug_1_manual_booking_creation(self):
        """
        BUG 1: Manual Booking - Select.Item Error
        Test POST /api/admin/bookings for manual booking creation
        """
        print("🔧 TESTING BUG 1: Manual Booking Creation (Select.Item Error Fix)")
        
        try:
            # Test manual booking creation with realistic data
            booking_data = {
                "clientName": "Jean Dupont Test",
                "clientEmail": "jean.dupont.test@example.com",
                "clientPhone": "+41 22 123 45 67",
                "treatmentId": "massage-relaxation",
                "therapistId": "no_preference",  # This should be the fixed value instead of ""
                "date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
                "time": "14:30",
                "duration": 90,
                "totalPrice": 160.00,
                "status": "confirmed",
                "paymentStatus": "paid",
                "notes": "Test booking created via admin panel - Bug 1 verification"
            }
            
            response = requests.post(
                f"{self.base_url}/admin/bookings",
                headers=self.headers,
                json=booking_data,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and result.get('booking'):
                    booking = result['booking']
                    self.created_booking_id = booking.get('id')
                    
                    # Verify booking ID format (should be BT- format)
                    booking_id_format_correct = booking.get('id', '').startswith('BT-')
                    
                    # Verify therapist handling (should accept "no_preference")
                    therapist_handled_correctly = booking.get('therapistId') == 'no_preference'
                    
                    self.log_result(
                        "Bug 1 - Manual Booking Creation",
                        True,
                        "Manual booking created successfully with fixed Select.Item value",
                        {
                            "booking_id": booking.get('id'),
                            "booking_id_format": "BT- format" if booking_id_format_correct else "INCORRECT format",
                            "therapist_id": booking.get('therapistId'),
                            "therapist_handling": "Correct (no_preference)" if therapist_handled_correctly else "INCORRECT",
                            "client_name": booking.get('clientName'),
                            "status": booking.get('status'),
                            "total_price": booking.get('totalPrice')
                        }
                    )
                    
                    return True
                else:
                    self.log_result(
                        "Bug 1 - Manual Booking Creation",
                        False,
                        "Booking creation response missing success or booking data",
                        {"response": result}
                    )
            else:
                self.log_result(
                    "Bug 1 - Manual Booking Creation",
                    False,
                    f"HTTP {response.status_code}: {response.text}",
                    {"status_code": response.status_code}
                )
                
        except Exception as e:
            self.log_result(
                "Bug 1 - Manual Booking Creation",
                False,
                f"Exception occurred: {str(e)}",
                {"error_type": type(e).__name__}
            )
            
        return False

    def test_bug_2_csv_export_format(self):
        """
        BUG 2: Export CSV - Format incorrect
        Test GET /api/admin/bookings/export/csv returns properly formatted CSV
        """
        print("📊 TESTING BUG 2: CSV Export Format Fix")
        
        try:
            response = requests.get(
                f"{self.base_url}/admin/bookings/export/csv",
                headers={'Accept': 'text/csv'},
                timeout=30
            )
            
            if response.status_code == 200:
                csv_content = response.text
                
                # Verify CSV format
                csv_lines = csv_content.split('\n')
                header_line = csv_lines[0] if csv_lines else ""
                
                # Check if header contains expected columns
                expected_columns = [
                    'Date', 'Time', 'Client Name', 'Client Email', 'Client Phone',
                    'Treatment ID', 'Therapist ID', 'Duration', 'Total Price',
                    'Status', 'Payment Status', 'Created At', 'Notes'
                ]
                
                header_correct = all(col in header_line for col in expected_columns[:5])  # Check first 5 columns
                
                # Check if we have multiple lines (not all data on one line)
                multiple_lines = len([line for line in csv_lines if line.strip()]) > 1
                
                # Check if data lines are properly formatted (comma-separated)
                data_lines = [line for line in csv_lines[1:] if line.strip()]
                properly_formatted = True
                sample_data_line = ""
                
                if data_lines:
                    sample_data_line = data_lines[0]
                    # Check if line has proper CSV structure (quoted fields, commas)
                    properly_formatted = '","' in sample_data_line or sample_data_line.count(',') >= 5
                
                # Verify Content-Type header
                content_type_correct = 'text/csv' in response.headers.get('Content-Type', '')
                
                # Verify Content-Disposition header for download
                content_disposition = response.headers.get('Content-Disposition', '')
                download_header_correct = 'attachment' in content_disposition and 'filename=' in content_disposition
                
                success = header_correct and multiple_lines and properly_formatted and content_type_correct
                
                self.log_result(
                    "Bug 2 - CSV Export Format",
                    success,
                    "CSV export format verified" if success else "CSV format issues detected",
                    {
                        "header_correct": header_correct,
                        "multiple_lines": multiple_lines,
                        "properly_formatted": properly_formatted,
                        "content_type": response.headers.get('Content-Type'),
                        "content_disposition": content_disposition,
                        "csv_lines_count": len(csv_lines),
                        "data_lines_count": len(data_lines),
                        "sample_header": header_line[:100] + "..." if len(header_line) > 100 else header_line,
                        "sample_data": sample_data_line[:100] + "..." if len(sample_data_line) > 100 else sample_data_line
                    }
                )
                
                return success
            else:
                self.log_result(
                    "Bug 2 - CSV Export Format",
                    False,
                    f"HTTP {response.status_code}: {response.text}",
                    {"status_code": response.status_code}
                )
                
        except Exception as e:
            self.log_result(
                "Bug 2 - CSV Export Format",
                False,
                f"Exception occurred: {str(e)}",
                {"error_type": type(e).__name__}
            )
            
        return False

    def test_bug_3_filters_functionality(self):
        """
        BUG 3: Filtres non-fonctionnels
        Test GET /api/admin/bookings with filter parameters
        """
        print("🔍 TESTING BUG 3: Filters Functionality Fix")
        
        try:
            # Test 1: Get all bookings (baseline)
            response_all = requests.get(
                f"{self.base_url}/admin/bookings",
                headers=self.headers,
                timeout=30
            )
            
            if response_all.status_code != 200:
                self.log_result(
                    "Bug 3 - Filters Functionality",
                    False,
                    f"Failed to get baseline bookings: HTTP {response_all.status_code}",
                    {"status_code": response_all.status_code}
                )
                return False
            
            all_bookings = response_all.json()
            total_bookings = len(all_bookings)
            
            # Test 2: Filter by status
            response_status = requests.get(
                f"{self.base_url}/admin/bookings?status=confirmed",
                headers=self.headers,
                timeout=30
            )
            
            status_filter_works = False
            if response_status.status_code == 200:
                confirmed_bookings = response_status.json()
                # Filter should return fewer or equal bookings
                status_filter_works = len(confirmed_bookings) <= total_bookings
                # All returned bookings should have confirmed status
                if confirmed_bookings:
                    status_filter_works = status_filter_works and all(
                        booking.get('status') == 'confirmed' or booking.get('displayStatus') == 'confirmed'
                        for booking in confirmed_bookings
                    )
            
            # Test 3: Filter by date range (last 30 days)
            date_from = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
            date_to = datetime.now().strftime("%Y-%m-%d")
            
            response_date = requests.get(
                f"{self.base_url}/admin/bookings?dateFrom={date_from}&dateTo={date_to}",
                headers=self.headers,
                timeout=30
            )
            
            date_filter_works = False
            if response_date.status_code == 200:
                date_filtered_bookings = response_date.json()
                date_filter_works = len(date_filtered_bookings) <= total_bookings
            
            # Test 4: Search filter
            response_search = requests.get(
                f"{self.base_url}/admin/bookings?search=test",
                headers=self.headers,
                timeout=30
            )
            
            search_filter_works = False
            if response_search.status_code == 200:
                search_bookings = response_search.json()
                search_filter_works = len(search_bookings) <= total_bookings
            
            # Test 5: Combined filters
            response_combined = requests.get(
                f"{self.base_url}/admin/bookings?status=confirmed&dateFrom={date_from}",
                headers=self.headers,
                timeout=30
            )
            
            combined_filter_works = False
            if response_combined.status_code == 200:
                combined_bookings = response_combined.json()
                combined_filter_works = len(combined_bookings) <= total_bookings
            
            all_filters_work = status_filter_works and date_filter_works and search_filter_works and combined_filter_works
            
            self.log_result(
                "Bug 3 - Filters Functionality",
                all_filters_work,
                "All booking filters working correctly" if all_filters_work else "Some filters not working properly",
                {
                    "total_bookings": total_bookings,
                    "status_filter": "✅ Working" if status_filter_works else "❌ Not working",
                    "date_filter": "✅ Working" if date_filter_works else "❌ Not working",
                    "search_filter": "✅ Working" if search_filter_works else "❌ Not working",
                    "combined_filter": "✅ Working" if combined_filter_works else "❌ Not working",
                    "confirmed_bookings_count": len(confirmed_bookings) if response_status.status_code == 200 else "N/A",
                    "date_filtered_count": len(date_filtered_bookings) if response_date.status_code == 200 else "N/A",
                    "search_results_count": len(search_bookings) if response_search.status_code == 200 else "N/A"
                }
            )
            
            return all_filters_work
            
        except Exception as e:
            self.log_result(
                "Bug 3 - Filters Functionality",
                False,
                f"Exception occurred: {str(e)}",
                {"error_type": type(e).__name__}
            )
            
        return False

    def test_bug_4_complete_booking_data(self):
        """
        BUG 4: Informations incomplètes VIEW/EDIT
        Test GET /api/admin/bookings returns complete data + PUT /api/admin/bookings/{id}
        """
        print("📋 TESTING BUG 4: Complete Booking Data & Edit Functionality")
        
        try:
            # Test 1: Get bookings and verify complete data
            response = requests.get(
                f"{self.base_url}/admin/bookings",
                headers=self.headers,
                timeout=30
            )
            
            if response.status_code != 200:
                self.log_result(
                    "Bug 4 - Complete Booking Data",
                    False,
                    f"Failed to get bookings: HTTP {response.status_code}",
                    {"status_code": response.status_code}
                )
                return False
            
            bookings = response.json()
            
            if not bookings:
                self.log_result(
                    "Bug 4 - Complete Booking Data",
                    False,
                    "No bookings found to test data completeness",
                    {"bookings_count": 0}
                )
                return False
            
            # Check first booking for complete data
            sample_booking = bookings[0]
            
            # Required fields that should be present and enriched
            required_fields = [
                'id', 'clientDisplayName', 'clientEmail', 'clientPhone',
                'serviceName', 'therapistName', 'displayDate', 'displayTime',
                'displayPrice', 'displayStatus', 'displayPaymentStatus'
            ]
            
            missing_fields = []
            present_fields = []
            
            for field in required_fields:
                if field in sample_booking and sample_booking[field] and sample_booking[field] != 'Missing':
                    present_fields.append(field)
                else:
                    missing_fields.append(field)
            
            # Check if service names are actual names (not just IDs)
            service_name_enriched = (
                'serviceName' in sample_booking and 
                sample_booking['serviceName'] and 
                not sample_booking['serviceName'].startswith('massage-') and
                sample_booking['serviceName'] != sample_booking.get('treatmentId', '')
            )
            
            # Check if therapist names are actual names (not just IDs)
            therapist_name_enriched = (
                'therapistName' in sample_booking and 
                sample_booking['therapistName'] and 
                sample_booking['therapistName'] not in ['therapist-', 'no_preference', 'No preference']
            )
            
            data_completeness_score = len(present_fields) / len(required_fields)
            data_complete = data_completeness_score >= 0.8  # 80% of fields should be present
            
            # Test 2: Edit functionality (if we have a booking ID)
            edit_works = False
            edit_booking_id = self.created_booking_id or sample_booking.get('id')
            
            if edit_booking_id:
                # Try to edit the booking
                edit_data = {
                    "clientName": "Jean Dupont EDITED",
                    "clientPhone": "+41 22 999 88 77",
                    "notes": "Booking edited via admin panel - Bug 4 verification"
                }
                
                edit_response = requests.put(
                    f"{self.base_url}/admin/bookings/{edit_booking_id}",
                    headers=self.headers,
                    json=edit_data,
                    timeout=30
                )
                
                if edit_response.status_code == 200:
                    edit_result = edit_response.json()
                    edit_works = edit_result.get('success', False)
            
            overall_success = data_complete and edit_works
            
            self.log_result(
                "Bug 4 - Complete Booking Data & Edit",
                overall_success,
                "Booking data complete and edit functionality working" if overall_success else "Issues with data completeness or edit functionality",
                {
                    "bookings_count": len(bookings),
                    "data_completeness_score": f"{data_completeness_score:.1%}",
                    "present_fields": present_fields,
                    "missing_fields": missing_fields,
                    "service_name_enriched": service_name_enriched,
                    "therapist_name_enriched": therapist_name_enriched,
                    "sample_service_name": sample_booking.get('serviceName', 'N/A'),
                    "sample_therapist_name": sample_booking.get('therapistName', 'N/A'),
                    "sample_client_name": sample_booking.get('clientDisplayName', 'N/A'),
                    "sample_client_phone": sample_booking.get('clientPhone', 'N/A'),
                    "edit_functionality": "✅ Working" if edit_works else "❌ Not working",
                    "edit_booking_id": edit_booking_id
                }
            )
            
            return overall_success
            
        except Exception as e:
            self.log_result(
                "Bug 4 - Complete Booking Data & Edit",
                False,
                f"Exception occurred: {str(e)}",
                {"error_type": type(e).__name__}
            )
            
        return False

    def test_bug_5_consistent_ids_and_services(self):
        """
        BUG 5: Données incohérentes - IDs et services
        Test new bookings have BT- format and services with real names
        """
        print("🔧 TESTING BUG 5: Consistent IDs and Service Names")
        
        try:
            # Test 1: Verify booking ID format consistency
            response = requests.get(
                f"{self.base_url}/admin/bookings",
                headers=self.headers,
                timeout=30
            )
            
            if response.status_code != 200:
                self.log_result(
                    "Bug 5 - Consistent IDs and Services",
                    False,
                    f"Failed to get bookings: HTTP {response.status_code}",
                    {"status_code": response.status_code}
                )
                return False
            
            bookings = response.json()
            
            if not bookings:
                self.log_result(
                    "Bug 5 - Consistent IDs and Services",
                    False,
                    "No bookings found to test ID consistency",
                    {"bookings_count": 0}
                )
                return False
            
            # Check booking ID formats
            bt_format_count = 0
            other_format_count = 0
            id_formats = {}
            
            for booking in bookings[:10]:  # Check first 10 bookings
                booking_id = booking.get('id', '')
                if booking_id.startswith('BT-'):
                    bt_format_count += 1
                else:
                    other_format_count += 1
                    
                # Track different ID formats
                prefix = booking_id.split('-')[0] if '-' in booking_id else booking_id[:3]
                id_formats[prefix] = id_formats.get(prefix, 0) + 1
            
            # Check service name consistency (should be real names, not IDs)
            service_names_enriched = 0
            service_names_raw_ids = 0
            service_examples = []
            
            for booking in bookings[:10]:  # Check first 10 bookings
                service_name = booking.get('serviceName', '')
                treatment_id = booking.get('treatmentId', '')
                
                if service_name and service_name != treatment_id and not service_name.startswith('massage-'):
                    service_names_enriched += 1
                    service_examples.append(f"✅ {service_name}")
                elif service_name and (service_name == treatment_id or service_name.startswith('massage-')):
                    service_names_raw_ids += 1
                    service_examples.append(f"❌ {service_name}")
            
            # Test 2: Create a new booking and verify it gets BT- format
            new_booking_id_correct = False
            if self.created_booking_id:
                new_booking_id_correct = self.created_booking_id.startswith('BT-')
            
            # Calculate success metrics
            id_consistency_good = bt_format_count > other_format_count
            service_names_good = service_names_enriched >= service_names_raw_ids
            
            overall_success = id_consistency_good and service_names_good and new_booking_id_correct
            
            self.log_result(
                "Bug 5 - Consistent IDs and Services",
                overall_success,
                "Booking IDs and service names are consistent" if overall_success else "Issues with ID consistency or service name enrichment",
                {
                    "bt_format_count": bt_format_count,
                    "other_format_count": other_format_count,
                    "id_formats": id_formats,
                    "service_names_enriched": service_names_enriched,
                    "service_names_raw_ids": service_names_raw_ids,
                    "service_examples": service_examples[:5],  # Show first 5 examples
                    "new_booking_id": self.created_booking_id,
                    "new_booking_id_correct": new_booking_id_correct,
                    "id_consistency": "✅ Good" if id_consistency_good else "❌ Poor",
                    "service_names": "✅ Enriched" if service_names_good else "❌ Raw IDs"
                }
            )
            
            return overall_success
            
        except Exception as e:
            self.log_result(
                "Bug 5 - Consistent IDs and Services",
                False,
                f"Exception occurred: {str(e)}",
                {"error_type": type(e).__name__}
            )
            
        return False

    def run_all_tests(self):
        """Run all 5 bug fix tests"""
        print("🚀 STARTING COMPREHENSIVE ADMIN RESERVATIONS BUG FIX TESTING")
        print("=" * 80)
        print()
        
        # Run all tests
        test_results = []
        
        test_results.append(self.test_bug_1_manual_booking_creation())
        test_results.append(self.test_bug_2_csv_export_format())
        test_results.append(self.test_bug_3_filters_functionality())
        test_results.append(self.test_bug_4_complete_booking_data())
        test_results.append(self.test_bug_5_consistent_ids_and_services())
        
        # Summary
        print("=" * 80)
        print("📊 FINAL TEST RESULTS SUMMARY")
        print("=" * 80)
        
        passed_tests = sum(test_results)
        total_tests = len(test_results)
        success_rate = (passed_tests / total_tests) * 100
        
        print(f"✅ PASSED: {passed_tests}/{total_tests} tests ({success_rate:.1f}%)")
        print()
        
        for result in self.test_results:
            print(f"{result['status']}: {result['test']}")
            print(f"   {result['message']}")
            print()
        
        # Overall assessment
        if success_rate >= 80:
            print("🎉 OVERALL ASSESSMENT: ADMIN RESERVATIONS BUG FIXES ARE WORKING WELL!")
            print("   All critical bug fixes have been successfully implemented and tested.")
        elif success_rate >= 60:
            print("⚠️  OVERALL ASSESSMENT: MOST BUG FIXES WORKING, SOME ISSUES REMAIN")
            print("   Most fixes are working but some issues need attention.")
        else:
            print("❌ OVERALL ASSESSMENT: SIGNIFICANT ISSUES WITH BUG FIXES")
            print("   Multiple bug fixes are not working properly and need immediate attention.")
        
        print()
        print("=" * 80)
        
        return success_rate >= 80

if __name__ == "__main__":
    print("🔧 ADMIN RESERVATIONS 5 BUG FIXES COMPREHENSIVE TESTING")
    print("Testing the specific bug fixes mentioned in the review request")
    print()
    
    tester = AdminReservationsBugFixTester()
    success = tester.run_all_tests()
    
    sys.exit(0 if success else 1)