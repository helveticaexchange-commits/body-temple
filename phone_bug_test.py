#!/usr/bin/env python3
"""
CRITICAL PHONE NUMBER BUG FIX VERIFICATION TEST
Testing the phone number functionality that was just fixed.
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://roomrental-pro.preview.emergentagent.com/api"

def log_test(message, status="INFO"):
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"[{timestamp}] {status}: {message}")

def test_phone_number_critical_bug():
    """Test the critical phone number bug fix"""
    log_test("🚨 CRITICAL PHONE NUMBER BUG FIX VERIFICATION STARTED")
    log_test("=" * 80)
    
    # First, let's try to authenticate with a professional that exists
    # We'll use the first professional from the database
    test_credentials = {
        "proCode": "BODY-DTD8TBTF",
        "password": "testpass123"  # This might not work, let's try common passwords
    }
    
    log_test("🔐 Attempting authentication...")
    response = requests.post(f"{BASE_URL}/pro/auth/login", json=test_credentials)
    
    if response.status_code != 200:
        # Try with a different password
        test_credentials["password"] = "password123"
        response = requests.post(f"{BASE_URL}/pro/auth/login", json=test_credentials)
        
        if response.status_code != 200:
            # Try with another password
            test_credentials["password"] = "123456"
            response = requests.post(f"{BASE_URL}/pro/auth/login", json=test_credentials)
            
            if response.status_code != 200:
                log_test(f"❌ Authentication failed with all attempts: {response.status_code} - {response.text}", "ERROR")
                log_test("🔍 Let's check what professionals exist in the system...", "INFO")
                
                # Get list of professionals to see what's available
                try:
                    admin_response = requests.get(f"{BASE_URL}/admin/professionals")
                    if admin_response.status_code == 200:
                        professionals = admin_response.json()
                        log_test(f"📋 Found {len(professionals)} professionals in system:", "INFO")
                        for i, prof in enumerate(professionals[:3]):  # Show first 3
                            log_test(f"  {i+1}. {prof.get('nameFirst', 'Unknown')} {prof.get('nameLast', '')} - {prof.get('proCode', 'No Code')}", "INFO")
                    else:
                        log_test(f"❌ Could not retrieve professionals list: {admin_response.status_code}", "ERROR")
                except Exception as e:
                    log_test(f"❌ Error retrieving professionals: {str(e)}", "ERROR")
                
                return False
    
    # Authentication successful
    data = response.json()
    token = data.get('token')
    professional = data.get('professional', {})
    
    log_test(f"✅ Authentication successful - {professional.get('nameFirst', 'Unknown')} {professional.get('nameLast', '')}")
    log_test(f"📱 Current phone from login: {professional.get('phone', 'NOT PRESENT')}")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # TEST 1: Check current profile data
    log_test("\n🧪 TEST 1: GET PROFILE DATA")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to get profile: {response.status_code} - {response.text}", "ERROR")
        return False
    
    profile_data = response.json().get('profile', {})
    current_phone = profile_data.get('phone', 'NOT PRESENT')
    log_test(f"📱 Current phone in profile: {current_phone}")
    log_test(f"🔍 Profile data keys: {list(profile_data.keys())}")
    
    # TEST 2: Update phone number
    log_test("\n🧪 TEST 2: UPDATE PHONE NUMBER")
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
    
    # TEST 3: Verify phone persistence
    log_test("\n🧪 TEST 3: VERIFY PHONE PERSISTENCE")
    response = requests.get(f"{BASE_URL}/pro/profile", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Failed to get updated profile: {response.status_code} - {response.text}", "ERROR")
        return False
    
    verified_profile = response.json().get('profile', {})
    verified_phone = verified_profile.get('phone', 'NOT PRESENT')
    log_test(f"📱 Verified phone in database: {verified_phone}")
    
    # TEST 4: CRITICAL BUG CHECK - Auth endpoint phone inclusion
    log_test("\n🧪 TEST 4: CRITICAL BUG CHECK - AUTH ENDPOINT PHONE INCLUSION")
    response = requests.post(f"{BASE_URL}/pro/auth/verify", headers=headers)
    
    if response.status_code != 200:
        log_test(f"❌ Auth verify failed: {response.status_code} - {response.text}", "ERROR")
        return False
    
    auth_data = response.json()
    professional_data = auth_data.get('professional', {})
    auth_phone = professional_data.get('phone', 'NOT PRESENT')
    
    log_test(f"📱 Phone in auth/verify response: {auth_phone}")
    log_test(f"🔍 Professional data keys: {list(professional_data.keys())}")
    
    # RESULTS ANALYSIS
    log_test("\n" + "=" * 80)
    log_test("📊 CRITICAL PHONE NUMBER BUG FIX VERIFICATION RESULTS")
    log_test("=" * 80)
    
    issues_found = []
    
    # Check if phone update worked
    if verified_phone == new_phone:
        log_test("✅ Phone number update and persistence: WORKING")
    else:
        log_test(f"❌ Phone number update failed - Expected: {new_phone}, Got: {verified_phone}")
        issues_found.append("Phone update/persistence failure")
    
    # Check if auth endpoint includes phone (CRITICAL BUG)
    if auth_phone != 'NOT PRESENT' and auth_phone == verified_phone:
        log_test("✅ Auth endpoint phone inclusion: WORKING")
    else:
        log_test(f"❌ CRITICAL BUG: Auth endpoint missing phone - Auth: {auth_phone}, Profile: {verified_phone}")
        issues_found.append("Auth endpoint missing phone field (CRITICAL BUG)")
    
    # Check consistency across endpoints
    if verified_phone == auth_phone:
        log_test("✅ Phone consistency across endpoints: WORKING")
    else:
        log_test(f"❌ Phone inconsistency - Profile: {verified_phone}, Auth: {auth_phone}")
        issues_found.append("Phone inconsistency across endpoints")
    
    # Final verdict
    if not issues_found:
        log_test("\n🎉 ALL CRITICAL PHONE NUMBER TESTS PASSED!")
        log_test("✅ Phone number functionality is working correctly")
        log_test("✅ Database persistence verified")
        log_test("✅ API endpoints consistent")
        log_test("✅ Auth endpoint includes phone field")
        return True
    else:
        log_test(f"\n🚨 {len(issues_found)} CRITICAL ISSUES DETECTED!")
        for i, issue in enumerate(issues_found, 1):
            log_test(f"  {i}. {issue}")
        log_test("❌ Immediate attention required")
        return False

def main():
    """Main test execution"""
    success = test_phone_number_critical_bug()
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()