#!/usr/bin/env python3
"""
CRITICAL PHONE NUMBER BUG FIX VERIFICATION TEST
Testing the phone number functionality that was just fixed.

This test specifically verifies:
1. Phone Number Update Test - Marie Dubois profile update
2. Phone Number Sync Test - Database persistence verification  
3. Professional Data Structure Test - Auth endpoint phone inclusion
4. Notification Phone Display Test - Complete professional data
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def log_test(message, status="INFO"):
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"[{timestamp}] {status}: {message}")

def authenticate_marie():
    """Authenticate Marie Dubois and return token"""
    log_test("🔐 Authenticating Marie Dubois...")
    
    response = requests.post(f"{BASE_URL}/pro/auth/login", json=MARIE_CREDENTIALS)
    
    if response.status_code == 200:
        data = response.json()
        token = data.get('token')
        professional = data.get('professional', {})
        log_test(f"✅ Authentication successful - {professional.get('nameFirst', 'Unknown')} {professional.get('nameLast', '')}")
        log_test(f"📱 Current phone from login: {professional.get('phone', 'NOT PRESENT')}")
        return token
    else:
        log_test(f"❌ Authentication failed: {response.status_code} - {response.text}", "ERROR")
        return None

def test_phone_number_update(token):
    """Test 1: Phone Number Update Test"""
    log_test("\n🧪 TEST 1: PHONE NUMBER UPDATE TEST")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Step 1: GET current profile data and verify phone field
    log_test("Step 1: GET current profile data...")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to get profile: {response.status_code} - {response.text}", "ERROR")
        return False
    
    current_profile = response.json().get('profile', {})
    current_phone = current_profile.get('phone', 'NOT PRESENT')
    log_test(f"📱 Current phone in profile: {current_phone}")
    
    # Step 2: PUT profile update with new phone number
    log_test("Step 2: PUT profile update with new phone number...")
    new_phone = "+41 22 999 88 77"
    update_data = {"phone": new_phone}
    
    response = requests.put(f"{BASE_URL}/pro/profile", headers=headers, json=update_data)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to update profile: {response.status_code} - {response.text}", "ERROR")
        return False
    
    update_result = response.json()
    log_test(f"✅ Profile update response: {update_result.get('message', 'No message')}")
    
    updated_phone = update_result.get('profile', {}).get('phone', 'NOT PRESENT')
    log_test(f"📱 Updated phone in response: {updated_phone}")
    
    # Step 3: GET profile again to verify phone was saved
    log_test("Step 3: GET profile again to verify phone persistence...")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to get updated profile: {response.status_code} - {response.text}", "ERROR")
        return False
    
    verified_profile = response.json().get('profile', {})
    verified_phone = verified_profile.get('phone', 'NOT PRESENT')
    log_test(f"📱 Verified phone in database: {verified_phone}")
    
    # Step 4: Verify response contains updated phone number
    if verified_phone == new_phone:
        log_test("✅ TEST 1 PASSED: Phone number update and persistence working correctly!")
        return True
    else:
        log_test(f"❌ TEST 1 FAILED: Phone mismatch - Expected: {new_phone}, Got: {verified_phone}", "ERROR")
        return False

def test_phone_sync_verification(token):
    """Test 2: Phone Number Sync Test"""
    log_test("\n🧪 TEST 2: PHONE NUMBER SYNC TEST")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test that profile update API logs the phone number correctly
    log_test("Testing profile update API logging...")
    test_phone = "+41 22 888 77 66"
    update_data = {"phone": test_phone}
    
    response = requests.put(f"{BASE_URL}/pro/profile", headers=headers, json=update_data)
    
    if response.status_code != 200:
        log_test(f"❌ Profile update failed: {response.status_code} - {response.text}", "ERROR")
        return False
    
    # Verify MongoDB update includes phone field
    log_test("Verifying MongoDB persistence...")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to verify persistence: {response.status_code} - {response.text}", "ERROR")
        return False
    
    profile_data = response.json().get('profile', {})
    persisted_phone = profile_data.get('phone', 'NOT PRESENT')
    
    # Test that subsequent GET requests return the updated phone
    if persisted_phone == test_phone:
        log_test("✅ TEST 2 PASSED: Phone number sync and MongoDB persistence working correctly!")
        return True
    else:
        log_test(f"❌ TEST 2 FAILED: Sync issue - Expected: {test_phone}, Got: {persisted_phone}", "ERROR")
        return False

def test_professional_data_structure(token):
    """Test 3: Professional Data Structure Test - CRITICAL BUG CHECK"""
    log_test("\n🧪 TEST 3: PROFESSIONAL DATA STRUCTURE TEST (CRITICAL BUG CHECK)")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Verify auth/verify endpoint returns complete professional data including phone
    log_test("Testing auth/verify endpoint for phone field inclusion...")
    response = requests.post(f"{BASE_URL}/pro/auth/verify", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Auth verify failed: {response.status_code} - {response.text}", "ERROR")
        return False
    
    auth_data = response.json()
    professional_data = auth_data.get('professional', {})
    auth_phone = professional_data.get('phone', 'NOT PRESENT')
    
    log_test(f"📱 Phone in auth/verify response: {auth_phone}")
    log_test(f"🔍 Professional data keys: {list(professional_data.keys())}")
    
    # Test that all professional endpoints include phone field in responses
    log_test("Comparing phone field across endpoints...")
    
    # Get phone from profile endpoint
    profile_response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    if profile_response.status_code == 200:
        profile_phone = profile_response.json().get('profile', {}).get('phone', 'NOT PRESENT')
        log_test(f"📱 Phone in profile endpoint: {profile_phone}")
        
        # Check that phone number is properly included in profile API responses
        if auth_phone != 'NOT PRESENT' and profile_phone != 'NOT PRESENT':
            if auth_phone == profile_phone:
                log_test("✅ TEST 3 PASSED: Phone field consistently included across endpoints!")
                return True
            else:
                log_test(f"❌ TEST 3 FAILED: Phone mismatch between endpoints - Auth: {auth_phone}, Profile: {profile_phone}", "ERROR")
                return False
        else:
            log_test(f"❌ TEST 3 FAILED: Phone field missing from endpoints - Auth: {auth_phone}, Profile: {profile_phone}", "ERROR")
            return False
    else:
        log_test(f"❌ Failed to get profile for comparison: {profile_response.status_code}", "ERROR")
        return False

def test_notification_phone_display(token):
    """Test 4: Notification Phone Display Test"""
    log_test("\n🧪 TEST 4: NOTIFICATION PHONE DISPLAY TEST")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test notification preferences endpoint with phone data
    log_test("Testing professional data completeness for notifications...")
    
    # Get complete professional data
    response = requests.post(f"{BASE_URL}/pro/auth/verify", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to get professional data: {response.status_code} - {response.text}", "ERROR")
        return False
    
    professional_data = response.json().get('professional', {})
    phone = professional_data.get('phone', 'NOT PRESENT')
    
    # Verify phone number is included in professional data for notifications
    log_test(f"📱 Phone for notifications: {phone}")
    
    # Test that missing phone shows proper message instead of "No number"
    if phone and phone != 'NOT PRESENT' and phone.strip():
        log_test("✅ TEST 4 PASSED: Phone number properly available for notification display!")
        return True
    else:
        log_test(f"❌ TEST 4 FAILED: Phone not properly available - Got: {phone}", "ERROR")
        return False

def run_specific_verification_scenarios():
    """Run the specific verification scenarios from the review request"""
    log_test("\n🎯 RUNNING SPECIFIC VERIFICATION SCENARIOS")
    
    token = authenticate_marie()
    if not token:
        return False
    
    # Profile Update Scenario
    log_test("\n📋 PROFILE UPDATE SCENARIO:")
    headers = {"Authorization": f"Bearer {token}"}
    
    # Step 1: GET /api/pro/profile (check current phone)
    log_test("Step 1: GET /api/pro/profile (check current phone)")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    if response.status_code == 200:
        current_phone = response.json().get('profile', {}).get('phone', 'NOT PRESENT')
        log_test(f"✅ Current phone: {current_phone}")
    else:
        log_test(f"❌ Failed: {response.status_code}", "ERROR")
        return False
    
    # Step 2: PUT /api/pro/profile with {"phone": "+41 22 999 88 77"}
    log_test("Step 2: PUT /api/pro/profile with new phone")
    new_phone = "+41 22 999 88 77"
    response = requests.put(f"{BASE_URL}/pro/profile", headers=headers, json={"phone": new_phone})
    if response.status_code == 200:
        updated_phone = response.json().get('profile', {}).get('phone', 'NOT PRESENT')
        log_test(f"✅ Updated phone: {updated_phone}")
    else:
        log_test(f"❌ Failed: {response.status_code} - {response.text}", "ERROR")
        return False
    
    # Step 3: GET /api/pro/profile (verify phone updated)
    log_test("Step 3: GET /api/pro/profile (verify phone updated)")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    if response.status_code == 200:
        verified_phone = response.json().get('profile', {}).get('phone', 'NOT PRESENT')
        log_test(f"✅ Verified phone: {verified_phone}")
        if verified_phone != new_phone:
            log_test(f"❌ Phone mismatch: Expected {new_phone}, Got {verified_phone}", "ERROR")
            return False
    else:
        log_test(f"❌ Failed: {response.status_code}", "ERROR")
        return False
    
    # Step 4: GET /api/pro/auth/verify (verify phone in auth response)
    log_test("Step 4: GET /api/pro/auth/verify (verify phone in auth response)")
    response = requests.post(f"{BASE_URL}/pro/auth/verify", headers=headers)
    if response.status_code == 200:
        auth_phone = response.json().get('professional', {}).get('phone', 'NOT PRESENT')
        log_test(f"✅ Auth phone: {auth_phone}")
        if auth_phone != new_phone:
            log_test(f"❌ CRITICAL BUG DETECTED: Auth endpoint missing phone! Expected {new_phone}, Got {auth_phone}", "ERROR")
            return False
    else:
        log_test(f"❌ Failed: {response.status_code}", "ERROR")
        return False
    
    log_test("✅ PROFILE UPDATE SCENARIO COMPLETED SUCCESSFULLY!")
    return True

def main():
    """Main test execution"""
    log_test("🚨 CRITICAL PHONE NUMBER BUG FIX VERIFICATION STARTED")
    log_test("=" * 80)
    
    # Authenticate first
    token = authenticate_marie()
    if not token:
        log_test("❌ CRITICAL FAILURE: Cannot authenticate Marie Dubois", "ERROR")
        sys.exit(1)
    
    # Run all tests
    test_results = []
    
    test_results.append(test_phone_number_update(token))
    test_results.append(test_phone_sync_verification(token))
    test_results.append(test_professional_data_structure(token))
    test_results.append(test_notification_phone_display(token))
    
    # Run specific verification scenarios
    scenario_result = run_specific_verification_scenarios()
    test_results.append(scenario_result)
    
    # Summary
    log_test("\n" + "=" * 80)
    log_test("📊 CRITICAL PHONE NUMBER BUG FIX VERIFICATION SUMMARY")
    log_test("=" * 80)
    
    passed_tests = sum(test_results)
    total_tests = len(test_results)
    
    log_test(f"✅ Tests Passed: {passed_tests}/{total_tests}")
    log_test(f"❌ Tests Failed: {total_tests - passed_tests}/{total_tests}")
    
    if passed_tests == total_tests:
        log_test("🎉 ALL CRITICAL PHONE NUMBER TESTS PASSED!")
        log_test("✅ Phone number functionality is working correctly")
        log_test("✅ Database persistence verified")
        log_test("✅ API endpoints consistent")
        log_test("✅ Professional data structure complete")
    else:
        log_test("🚨 CRITICAL PHONE NUMBER ISSUES DETECTED!")
        log_test("❌ Phone number functionality has problems")
        log_test("❌ Immediate attention required")
    
    return passed_tests == total_tests

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)