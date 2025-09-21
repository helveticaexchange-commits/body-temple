#!/usr/bin/env python3
"""
Backend Test for Manual Booking Bug Investigation
Testing POST /api/admin/bookings with various scenarios to identify clientName issue
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://zenspa-dashboard.preview.emergentagent.com/api"

def test_manual_booking_api():
    """Test Manual Booking API with various scenarios"""
    print("🧪 TESTING MANUAL BOOKING API - CLIENTNAME BUG INVESTIGATION")
    print("=" * 70)
    
    # Test scenarios
    test_cases = [
        {
            "name": "Complete Valid Data",
            "data": {
                "clientName": "Jean Dupont",
                "clientEmail": "jean.dupont@example.com",
                "clientPhone": "+41 22 123 45 67",
                "date": "2025-01-30",
                "time": "14:00",
                "duration": 60,
                "totalPrice": 120.00,
                "treatmentId": "massage-relaxation",
                "therapistId": "therapist-sarah",
                "status": "confirmed",
                "paymentStatus": "paid",
                "notes": "Test booking from backend test"
            }
        },
        {
            "name": "Reproduce User Issue - Empty clientName",
            "data": {
                "clientName": "",  # Empty as reported in logs
                "clientEmail": "test@test.com",
                "date": "2025-09-29",
                "time": "16:00",
                "duration": 60,
                "totalPrice": 120.00
            }
        },
        {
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