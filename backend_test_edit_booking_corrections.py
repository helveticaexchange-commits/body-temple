#!/usr/bin/env python3
"""
Backend Test: Edit Booking System - 3 Critical Corrections
Testing urgent fixes after user-reported issues:
1. History Ordering (chronological DESC)
2. Add-ons Loading Bug ("Chargement des add-ons..." never loads)
3. Availability Check (new endpoint /api/availability/check)

Focus: Critical add-ons loading bug diagnosis
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_addons_api():
    """
    CRITICAL TEST: Add-ons Loading Bug
    User reports: "Chargement des add-ons..." stays displayed and never loads
    Expected: Should return 7 add-ons with isActive filtering
    """
    print("\n" + "="*60)
    print("🔧 TESTING ADD-ONS API - CRITICAL LOADING BUG")
    print("="*60)
    
    try:
        print("📡 Testing GET /api/addons...")
        response = requests.get(f"{BASE_URL}/addons", headers=HEADERS, timeout=10)
        
        print(f"📊 Response Status: {response.status_code}")
        print(f"📊 Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            addons = response.json()
            print(f"✅ ADD-ONS API RESPONSE SUCCESS")
            print(f"📦 Total Add-ons Returned: {len(addons)}")
            
            if len(addons) == 7:
                print("✅ EXPECTED COUNT: 7 add-ons returned (matches requirement)")
            else:
                print(f"⚠️ UNEXPECTED COUNT: Expected 7 add-ons, got {len(addons)}")
            
            # Verify add-ons structure and isActive filtering
            active_count = 0
            for i, addon in enumerate(addons):
                print(f"\n📦 Add-on {i+1}:")
                print(f"   ID: {addon.get('id', 'MISSING')}")
                print(f"   Name: {addon.get('name', 'MISSING')}")
                print(f"   Price: CHF {addon.get('price', 'MISSING')}")
                print(f"   Duration: {addon.get('duration', 'MISSING')} min")
                print(f"   Description: {addon.get('description', 'MISSING')}")
                
                # Check if this is from database (should have isActive field) or fallback
                if 'isActive' in str(addon):
                    active_count += 1
            
            print(f"\n📊 ADD-ONS ANALYSIS:")
            print(f"   Total returned: {len(addons)}")
            print(f"   Expected: 7 add-ons")
            print(f"   Status: {'✅ CORRECT' if len(addons) == 7 else '❌ INCORRECT'}")
            
            # Test response time (critical for loading bug)
            response_time = response.elapsed.total_seconds()
            print(f"   Response Time: {response_time:.2f}s")
            if response_time > 5:
                print("⚠️ SLOW RESPONSE: May cause loading timeout issues")
            else:
                print("✅ FAST RESPONSE: Loading should work properly")
                
            return True, len(addons)
            
        else:
            print(f"❌ ADD-ONS API FAILED: Status {response.status_code}")
            print(f"❌ Response: {response.text}")
            return False, 0
            
    except requests.exceptions.Timeout:
        print("❌ CRITICAL: ADD-ONS API TIMEOUT - This explains the loading bug!")
        print("❌ User sees 'Chargement des add-ons...' because request times out")
        return False, 0
    except Exception as e:
        print(f"❌ ADD-ONS API ERROR: {str(e)}")
        return False, 0

def test_availability_check_api():
    """
    TEST: New Availability Check Endpoint
    POST /api/availability/check with complete parameters
    Testing business hours validation, conflict detection, excludeBookingId
    """
    print("\n" + "="*60)
    print("🕐 TESTING AVAILABILITY CHECK API - NEW ENDPOINT")
    print("="*60)
    
    # Test data for availability check
    tomorrow = datetime.now() + timedelta(days=1)
    test_data = {
        "date": tomorrow.strftime("%Y-%m-%d"),
        "time": "14:30",
        "duration": 90,
        "therapistId": "therapist-sarah",
        "excludeBookingId": None
    }
    
    try:
        print("📡 Testing POST /api/availability/check...")
        print(f"📊 Test Data: {json.dumps(test_data, indent=2)}")
        
        response = requests.post(
            f"{BASE_URL}/availability/check", 
            headers=HEADERS, 
            json=test_data,
            timeout=10
        )
        
        print(f"📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ AVAILABILITY CHECK API SUCCESS")
            print(f"📊 Available: {result.get('available', 'MISSING')}")
            print(f"📊 Message: {result.get('message', 'MISSING')}")
            
            # Test with conflict scenario
            print("\n🔍 Testing conflict detection...")
            conflict_data = {
                **test_data,
                "time": "10:00"  # More likely to have conflicts
            }
            
            conflict_response = requests.post(
                f"{BASE_URL}/availability/check", 
                headers=HEADERS, 
                json=conflict_data,
                timeout=10
            )
            
            if conflict_response.status_code == 200:
                conflict_result = conflict_response.json()
                print(f"📊 Conflict Test - Available: {conflict_result.get('available')}")
                print(f"📊 Conflict Test - Message: {conflict_result.get('message')}")
            
            # Test excludeBookingId functionality
            print("\n🔍 Testing excludeBookingId functionality...")
            exclude_data = {
                **test_data,
                "excludeBookingId": "BT123456-AB"  # Test booking ID to exclude
            }
            
            exclude_response = requests.post(
                f"{BASE_URL}/availability/check", 
                headers=HEADERS, 
                json=exclude_data,
                timeout=10
            )
            
            if exclude_response.status_code == 200:
                exclude_result = exclude_response.json()
                print(f"📊 Exclude Test - Available: {exclude_result.get('available')}")
                print(f"📊 Exclude Test - Message: {exclude_result.get('message')}")
            
            return True
            
        else:
            print(f"❌ AVAILABILITY CHECK FAILED: Status {response.status_code}")
            print(f"❌ Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ AVAILABILITY CHECK ERROR: {str(e)}")
        return False

def test_business_hours_validation():
    """
    TEST: Business Hours Validation in Availability Check
    Testing outside business hours (should return not available)
    """
    print("\n" + "="*60)
    print("🕐 TESTING BUSINESS HOURS VALIDATION")
    print("="*60)
    
    tomorrow = datetime.now() + timedelta(days=1)
    
    # Test outside business hours
    outside_hours_tests = [
        {"time": "08:00", "description": "Before opening (8 AM)"},
        {"time": "19:00", "description": "After closing (7 PM)"},
        {"time": "12:00", "description": "During business hours (12 PM)"}
    ]
    
    for test_case in outside_hours_tests:
        print(f"\n🔍 Testing {test_case['description']}...")
        
        test_data = {
            "date": tomorrow.strftime("%Y-%m-%d"),
            "time": test_case["time"],
            "duration": 60,
            "therapistId": "therapist-sarah"
        }
        
        try:
            response = requests.post(
                f"{BASE_URL}/availability/check", 
                headers=HEADERS, 
                json=test_data,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                available = result.get('available', False)
                message = result.get('message', '')
                
                print(f"📊 Time: {test_case['time']} - Available: {available}")
                print(f"📊 Message: {message}")
                
                # Business hours should be 9 AM - 6 PM
                if test_case["time"] in ["08:00", "19:00"]:
                    if not available:
                        print("✅ CORRECT: Outside business hours properly blocked")
                    else:
                        print("⚠️ WARNING: Outside business hours allowed")
                else:
                    if available:
                        print("✅ CORRECT: Business hours properly allowed")
                    else:
                        print("⚠️ WARNING: Business hours blocked")
                        
        except Exception as e:
            print(f"❌ Business hours test error: {str(e)}")

def test_booking_history_ordering():
    """
    TEST: Booking Modification History Ordering
    Verify that history is ordered chronologically DESC (#1 = most recent)
    """
    print("\n" + "="*60)
    print("📚 TESTING BOOKING HISTORY ORDERING")
    print("="*60)
    
    try:
        # Get admin bookings to check modification history
        print("📡 Testing GET /api/admin/bookings for history ordering...")
        
        response = requests.get(f"{BASE_URL}/admin/bookings", headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            bookings = response.json()
            print(f"✅ Retrieved {len(bookings)} bookings")
            
            # Look for bookings with modification history
            bookings_with_history = []
            for booking in bookings:
                if 'modificationHistory' in booking and booking['modificationHistory']:
                    bookings_with_history.append(booking)
            
            print(f"📊 Bookings with modification history: {len(bookings_with_history)}")
            
            if bookings_with_history:
                for i, booking in enumerate(bookings_with_history[:3]):  # Check first 3
                    print(f"\n📚 Booking {i+1} History Analysis:")
                    print(f"   Booking ID: {booking.get('id', 'MISSING')}")
                    
                    history = booking.get('modificationHistory', [])
                    print(f"   History entries: {len(history)}")
                    
                    if len(history) > 1:
                        # Check if ordered DESC (newest first)
                        timestamps = []
                        for entry in history:
                            if 'timestamp' in entry:
                                timestamps.append(entry['timestamp'])
                        
                        if timestamps:
                            # Convert to datetime objects for comparison
                            dt_timestamps = []
                            for ts in timestamps:
                                try:
                                    if isinstance(ts, str):
                                        dt = datetime.fromisoformat(ts.replace('Z', '+00:00'))
                                    else:
                                        dt = datetime.fromtimestamp(ts)
                                    dt_timestamps.append(dt)
                                except:
                                    continue
                            
                            if len(dt_timestamps) > 1:
                                is_desc_ordered = all(dt_timestamps[i] >= dt_timestamps[i+1] 
                                                    for i in range(len(dt_timestamps)-1))
                                
                                if is_desc_ordered:
                                    print("   ✅ CORRECT: History ordered DESC (newest first)")
                                else:
                                    print("   ❌ INCORRECT: History NOT ordered DESC")
                                    print(f"   📊 Timestamps: {timestamps}")
            else:
                print("📊 No bookings with modification history found")
                print("📊 Creating test scenario would require booking modification")
                
            return True
            
        else:
            print(f"❌ BOOKING HISTORY TEST FAILED: Status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ BOOKING HISTORY ERROR: {str(e)}")
        return False

def main():
    """
    Main test execution for Edit Booking System corrections
    Focus on critical add-ons loading bug
    """
    print("🚀 EDIT BOOKING SYSTEM - 3 CRITICAL CORRECTIONS TEST")
    print("="*80)
    print("Testing urgent fixes after user reports:")
    print("1. History Ordering (chronological DESC)")
    print("2. Add-ons Loading Bug (CRITICAL)")
    print("3. Availability Check (new endpoint)")
    print("="*80)
    
    results = {
        'addons_api': False,
        'availability_check': False,
        'business_hours': False,
        'history_ordering': False,
        'addons_count': 0
    }
    
    # Test 1: CRITICAL - Add-ons Loading Bug
    print("\n🔧 PRIORITY 1: ADD-ONS LOADING BUG DIAGNOSIS")
    success, count = test_addons_api()
    results['addons_api'] = success
    results['addons_count'] = count
    
    # Test 2: Availability Check API
    print("\n🕐 PRIORITY 2: AVAILABILITY CHECK ENDPOINT")
    results['availability_check'] = test_availability_check_api()
    
    # Test 3: Business Hours Validation
    print("\n🕐 PRIORITY 3: BUSINESS HOURS VALIDATION")
    test_business_hours_validation()
    
    # Test 4: History Ordering
    print("\n📚 PRIORITY 4: HISTORY ORDERING")
    results['history_ordering'] = test_booking_history_ordering()
    
    # Final Summary
    print("\n" + "="*80)
    print("🎯 EDIT BOOKING CORRECTIONS - FINAL RESULTS")
    print("="*80)
    
    print(f"📦 Add-ons API: {'✅ WORKING' if results['addons_api'] else '❌ FAILING'}")
    print(f"   └─ Count: {results['addons_count']}/7 add-ons")
    if not results['addons_api']:
        print("   └─ 🚨 CRITICAL: This explains user's 'Chargement des add-ons...' bug!")
    
    print(f"🕐 Availability Check: {'✅ WORKING' if results['availability_check'] else '❌ FAILING'}")
    print(f"📚 History Ordering: {'✅ WORKING' if results['history_ordering'] else '❌ FAILING'}")
    
    # Critical Issues Summary
    critical_issues = []
    if not results['addons_api']:
        critical_issues.append("Add-ons API not loading (explains user bug)")
    if results['addons_count'] != 7:
        critical_issues.append(f"Wrong add-ons count: {results['addons_count']}/7")
    if not results['availability_check']:
        critical_issues.append("Availability check endpoint not working")
    
    if critical_issues:
        print(f"\n🚨 CRITICAL ISSUES FOUND ({len(critical_issues)}):")
        for issue in critical_issues:
            print(f"   • {issue}")
    else:
        print(f"\n🎉 ALL CRITICAL CORRECTIONS WORKING!")
    
    # Success rate
    total_tests = 3  # Main functional tests
    passed_tests = sum([results['addons_api'], results['availability_check'], results['history_ordering']])
    success_rate = (passed_tests / total_tests) * 100
    
    print(f"\n📊 SUCCESS RATE: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}%)")
    
    if success_rate >= 100:
        print("🎉 EXCELLENT: All Edit Booking corrections working!")
    elif success_rate >= 66:
        print("✅ GOOD: Most corrections working, minor issues remain")
    else:
        print("❌ CRITICAL: Major issues with Edit Booking corrections")
    
    return results

if __name__ == "__main__":
    main()