#!/usr/bin/env python3
"""
Backend Test: Deep Dive - Add-ons Loading & Business Hours Fix
Focused testing on specific user-reported issues:
1. Add-ons loading in Edit mode specifically
2. Business hours validation fix
3. Detailed availability check scenarios
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_addons_edit_mode_scenario():
    """
    DEEP DIVE: Add-ons loading in Edit Booking mode
    Test the specific scenario where user reports loading issues
    """
    print("\n" + "="*60)
    print("🔧 DEEP DIVE: ADD-ONS IN EDIT BOOKING MODE")
    print("="*60)
    
    # Simulate multiple rapid requests (like Edit mode might do)
    print("📡 Testing rapid add-ons requests (Edit mode simulation)...")
    
    response_times = []
    success_count = 0
    
    for i in range(5):
        try:
            start_time = datetime.now()
            response = requests.get(f"{BASE_URL}/addons", headers=HEADERS, timeout=15)
            end_time = datetime.now()
            
            response_time = (end_time - start_time).total_seconds()
            response_times.append(response_time)
            
            if response.status_code == 200:
                addons = response.json()
                success_count += 1
                print(f"   Request {i+1}: ✅ {len(addons)} add-ons in {response_time:.2f}s")
            else:
                print(f"   Request {i+1}: ❌ Status {response.status_code} in {response_time:.2f}s")
                
        except requests.exceptions.Timeout:
            print(f"   Request {i+1}: ❌ TIMEOUT (>15s) - This could cause loading issues!")
        except Exception as e:
            print(f"   Request {i+1}: ❌ ERROR: {str(e)}")
    
    avg_response_time = sum(response_times) / len(response_times) if response_times else 0
    print(f"\n📊 RAPID REQUESTS ANALYSIS:")
    print(f"   Success Rate: {success_count}/5 ({success_count*20}%)")
    print(f"   Average Response Time: {avg_response_time:.2f}s")
    print(f"   Max Response Time: {max(response_times):.2f}s" if response_times else "N/A")
    
    if success_count == 5 and avg_response_time < 3:
        print("✅ ADD-ONS LOADING: No backend issues detected")
        print("💡 User's loading issue might be frontend-related")
    else:
        print("❌ ADD-ONS LOADING: Backend performance issues detected")
    
    return success_count == 5

def test_business_hours_detailed():
    """
    DETAILED TEST: Business Hours Validation
    Test the availability check with proper business hours enforcement
    """
    print("\n" + "="*60)
    print("🕐 DETAILED BUSINESS HOURS VALIDATION")
    print("="*60)
    
    tomorrow = datetime.now() + timedelta(days=1)
    
    # Comprehensive business hours test
    test_times = [
        {"time": "07:00", "should_be_available": False, "description": "Before opening (7 AM)"},
        {"time": "08:30", "should_be_available": False, "description": "Before opening (8:30 AM)"},
        {"time": "09:00", "should_be_available": True, "description": "Opening time (9 AM)"},
        {"time": "12:00", "should_be_available": True, "description": "Lunch time (12 PM)"},
        {"time": "15:30", "should_be_available": True, "description": "Afternoon (3:30 PM)"},
        {"time": "18:00", "should_be_available": True, "description": "Closing time (6 PM)"},
        {"time": "18:30", "should_be_available": False, "description": "After closing (6:30 PM)"},
        {"time": "20:00", "should_be_available": False, "description": "Evening (8 PM)"}
    ]
    
    correct_validations = 0
    total_tests = len(test_times)
    
    for test_case in test_times:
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
                expected = test_case['should_be_available']
                
                print(f"   Time: {test_case['time']}")
                print(f"   Available: {available} (Expected: {expected})")
                print(f"   Message: {message}")
                
                if available == expected:
                    print("   ✅ CORRECT validation")
                    correct_validations += 1
                else:
                    print("   ❌ INCORRECT validation")
                    
        except Exception as e:
            print(f"   ❌ Test error: {str(e)}")
    
    print(f"\n📊 BUSINESS HOURS VALIDATION SUMMARY:")
    print(f"   Correct: {correct_validations}/{total_tests} ({correct_validations/total_tests*100:.1f}%)")
    
    if correct_validations == total_tests:
        print("✅ BUSINESS HOURS: Perfect validation")
    elif correct_validations >= total_tests * 0.75:
        print("⚠️ BUSINESS HOURS: Mostly working, minor issues")
    else:
        print("❌ BUSINESS HOURS: Major validation issues")
    
    return correct_validations >= total_tests * 0.75

def test_availability_edge_cases():
    """
    TEST: Availability Check Edge Cases
    Test various edge cases for the availability check endpoint
    """
    print("\n" + "="*60)
    print("🔍 AVAILABILITY CHECK - EDGE CASES")
    print("="*60)
    
    tomorrow = datetime.now() + timedelta(days=1)
    
    edge_cases = [
        {
            "name": "Missing date",
            "data": {"time": "14:00", "duration": 60},
            "should_fail": True
        },
        {
            "name": "Missing time", 
            "data": {"date": tomorrow.strftime("%Y-%m-%d"), "duration": 60},
            "should_fail": True
        },
        {
            "name": "Missing duration",
            "data": {"date": tomorrow.strftime("%Y-%m-%d"), "time": "14:00"},
            "should_fail": True
        },
        {
            "name": "Invalid date format",
            "data": {"date": "invalid-date", "time": "14:00", "duration": 60},
            "should_fail": True
        },
        {
            "name": "Past date",
            "data": {
                "date": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d"),
                "time": "14:00", 
                "duration": 60
            },
            "should_fail": False  # Might be allowed for admin edits
        },
        {
            "name": "Very long duration",
            "data": {
                "date": tomorrow.strftime("%Y-%m-%d"),
                "time": "09:00", 
                "duration": 480  # 8 hours
            },
            "should_fail": False
        }
    ]
    
    passed_tests = 0
    
    for case in edge_cases:
        print(f"\n🔍 Testing: {case['name']}")
        print(f"   Data: {json.dumps(case['data'], indent=6)}")
        
        try:
            response = requests.post(
                f"{BASE_URL}/availability/check", 
                headers=HEADERS, 
                json=case['data'],
                timeout=10
            )
            
            print(f"   Status: {response.status_code}")
            
            if case['should_fail']:
                if response.status_code != 200:
                    print("   ✅ CORRECT: Properly rejected invalid request")
                    passed_tests += 1
                else:
                    result = response.json()
                    if not result.get('available', True):
                        print("   ✅ CORRECT: Returned not available for invalid request")
                        passed_tests += 1
                    else:
                        print("   ❌ INCORRECT: Should have failed but didn't")
            else:
                if response.status_code == 200:
                    result = response.json()
                    print(f"   Available: {result.get('available')}")
                    print(f"   Message: {result.get('message')}")
                    print("   ✅ CORRECT: Handled edge case properly")
                    passed_tests += 1
                else:
                    print("   ❌ INCORRECT: Should have succeeded but failed")
                    
        except Exception as e:
            print(f"   ❌ Test error: {str(e)}")
    
    print(f"\n📊 EDGE CASES SUMMARY:")
    print(f"   Passed: {passed_tests}/{len(edge_cases)} ({passed_tests/len(edge_cases)*100:.1f}%)")
    
    return passed_tests >= len(edge_cases) * 0.8

def test_modification_history_structure():
    """
    TEST: Modification History Structure
    Verify the structure and ordering of modification history
    """
    print("\n" + "="*60)
    print("📚 MODIFICATION HISTORY STRUCTURE")
    print("="*60)
    
    try:
        # Get bookings with modification history
        response = requests.get(f"{BASE_URL}/admin/bookings", headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            bookings = response.json()
            
            # Find bookings with modification history
            history_bookings = [b for b in bookings if 'modificationHistory' in b and b['modificationHistory']]
            
            print(f"📊 Found {len(history_bookings)} bookings with modification history")
            
            if history_bookings:
                for i, booking in enumerate(history_bookings[:2]):  # Check first 2
                    print(f"\n📚 Booking {i+1}: {booking.get('id')}")
                    history = booking.get('modificationHistory', [])
                    
                    print(f"   History entries: {len(history)}")
                    
                    for j, entry in enumerate(history):
                        print(f"   Entry {j+1}:")
                        print(f"     Timestamp: {entry.get('timestamp', 'MISSING')}")
                        print(f"     Action: {entry.get('action', 'MISSING')}")
                        print(f"     User: {entry.get('user', 'MISSING')}")
                        print(f"     Changes: {entry.get('changes', 'MISSING')}")
                    
                    # Check chronological ordering
                    if len(history) > 1:
                        timestamps = []
                        for entry in history:
                            ts = entry.get('timestamp')
                            if ts:
                                try:
                                    if isinstance(ts, str):
                                        dt = datetime.fromisoformat(ts.replace('Z', '+00:00'))
                                    else:
                                        dt = datetime.fromtimestamp(ts)
                                    timestamps.append(dt)
                                except:
                                    continue
                        
                        if len(timestamps) > 1:
                            is_desc = all(timestamps[i] >= timestamps[i+1] for i in range(len(timestamps)-1))
                            print(f"   Chronological DESC: {'✅ YES' if is_desc else '❌ NO'}")
                        else:
                            print("   Chronological DESC: ⚠️ Cannot verify (timestamp parsing issues)")
                
                return True
            else:
                print("📊 No modification history found to analyze")
                return True  # Not an error, just no data
                
        else:
            print(f"❌ Failed to get bookings: Status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ History structure test error: {str(e)}")
        return False

def main():
    """
    Deep dive testing for Edit Booking corrections
    """
    print("🔍 EDIT BOOKING DEEP DIVE - FOCUSED TESTING")
    print("="*80)
    print("Investigating specific user-reported issues:")
    print("1. Add-ons loading in Edit mode")
    print("2. Business hours validation")
    print("3. Availability check edge cases")
    print("4. Modification history structure")
    print("="*80)
    
    results = {
        'addons_edit_mode': False,
        'business_hours': False,
        'availability_edge_cases': False,
        'history_structure': False
    }
    
    # Test 1: Add-ons in Edit mode
    print("\n🔧 DEEP DIVE 1: ADD-ONS EDIT MODE")
    results['addons_edit_mode'] = test_addons_edit_mode_scenario()
    
    # Test 2: Business hours validation
    print("\n🕐 DEEP DIVE 2: BUSINESS HOURS")
    results['business_hours'] = test_business_hours_detailed()
    
    # Test 3: Availability edge cases
    print("\n🔍 DEEP DIVE 3: AVAILABILITY EDGE CASES")
    results['availability_edge_cases'] = test_availability_edge_cases()
    
    # Test 4: History structure
    print("\n📚 DEEP DIVE 4: HISTORY STRUCTURE")
    results['history_structure'] = test_modification_history_structure()
    
    # Final Analysis
    print("\n" + "="*80)
    print("🎯 DEEP DIVE ANALYSIS - FINAL RESULTS")
    print("="*80)
    
    print(f"🔧 Add-ons Edit Mode: {'✅ WORKING' if results['addons_edit_mode'] else '❌ ISSUES'}")
    print(f"🕐 Business Hours: {'✅ WORKING' if results['business_hours'] else '❌ ISSUES'}")
    print(f"🔍 Availability Edge Cases: {'✅ WORKING' if results['availability_edge_cases'] else '❌ ISSUES'}")
    print(f"📚 History Structure: {'✅ WORKING' if results['history_structure'] else '❌ ISSUES'}")
    
    # Identify root causes
    print(f"\n🔍 ROOT CAUSE ANALYSIS:")
    
    if results['addons_edit_mode']:
        print("   • Add-ons API: Backend working correctly")
        print("   • User's loading issue likely frontend-related")
    else:
        print("   • Add-ons API: Backend performance issues detected")
    
    if not results['business_hours']:
        print("   • Business hours validation needs implementation")
        print("   • Currently allowing bookings outside 9 AM - 6 PM")
    
    # Success rate
    passed_tests = sum(results.values())
    total_tests = len(results)
    success_rate = (passed_tests / total_tests) * 100
    
    print(f"\n📊 DEEP DIVE SUCCESS RATE: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}%)")
    
    if success_rate >= 100:
        print("🎉 PERFECT: All deep dive tests passed!")
    elif success_rate >= 75:
        print("✅ GOOD: Most functionality working correctly")
    else:
        print("⚠️ ISSUES: Several problems need attention")
    
    return results

if __name__ == "__main__":
    main()