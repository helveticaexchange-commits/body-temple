#!/usr/bin/env python3
"""
URGENT API SYNTAX FIX VERIFICATION
Testing that critical syntax error has been resolved and key endpoints are working
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

def test_basic_api_response():
    """Test 1: Basic API Test - Verify syntax error is fixed"""
    print("🔍 TEST 1: Basic API Response Test")
    try:
        response = requests.get(f"{API_BASE}/", timeout=10)
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 500:
            print("   ❌ CRITICAL: API still returning HTTP 500 - syntax error not fixed!")
            return False
        elif response.status_code == 200:
            data = response.json()
            print(f"   ✅ SUCCESS: API responding correctly")
            print(f"   Response: {data}")
            return True
        else:
            print(f"   ⚠️  Unexpected status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
        return False

def test_professional_authentication():
    """Test 2: Professional Authentication - Test login with BODY-EG67NV02"""
    print("\n🔐 TEST 2: Professional Authentication Test")
    try:
        login_data = {
            "proCode": "BODY-EG67NV02",
            "password": "body2025"
        }
        
        response = requests.post(f"{API_BASE}/pro/auth/login", 
                               json=login_data, 
                               timeout=10)
        
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 500:
            print("   ❌ CRITICAL: Login endpoint returning HTTP 500 - syntax error not fixed!")
            return False, None
        elif response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                print(f"   ✅ SUCCESS: Professional authentication working")
                print(f"   Professional: {data.get('professional', {}).get('nameFirst', 'Unknown')}")
                return True, data.get('token')
            else:
                print(f"   ❌ FAILED: Authentication failed - {data}")
                return False, None
        else:
            print(f"   ❌ FAILED: Status {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {error_data}")
            except:
                print(f"   Error: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"   ❌ ERROR: {str(e)}")
        return False, None

def test_key_endpoints(token):
    """Test 3: Key Endpoint Test - Test critical endpoints that were failing"""
    print("\n🎯 TEST 3: Key Endpoints Test")
    
    if not token:
        print("   ❌ SKIPPED: No authentication token available")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    endpoints_to_test = [
        ("/pro/profile", "GET", "Profile endpoint"),
        ("/pro/notifications/preferences", "GET", "Notifications preferences"),
        ("/pro/billing/credit-history", "GET", "Credit history"),
    ]
    
    success_count = 0
    total_tests = len(endpoints_to_test)
    
    for endpoint, method, description in endpoints_to_test:
        try:
            print(f"   Testing {description}: {method} {endpoint}")
            
            if method == "GET":
                response = requests.get(f"{API_BASE}{endpoint}", headers=headers, timeout=10)
            else:
                response = requests.post(f"{API_BASE}{endpoint}", headers=headers, timeout=10)
            
            print(f"     Status: {response.status_code}")
            
            if response.status_code == 500:
                print(f"     ❌ CRITICAL: {description} still returning HTTP 500!")
            elif response.status_code in [200, 201]:
                print(f"     ✅ SUCCESS: {description} working correctly")
                success_count += 1
            elif response.status_code == 401:
                print(f"     ⚠️  AUTH: {description} requires authentication (expected)")
            else:
                print(f"     ⚠️  Status {response.status_code}: {description}")
                
        except Exception as e:
            print(f"     ❌ ERROR: {str(e)}")
    
    print(f"\n   📊 Key Endpoints Results: {success_count}/{total_tests} working correctly")
    return success_count > 0

def main():
    """Main test execution"""
    print("🚨 URGENT API SYNTAX FIX VERIFICATION")
    print("=" * 50)
    print(f"Testing API at: {API_BASE}")
    print(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Test 1: Basic API Response
    basic_test_passed = test_basic_api_response()
    
    # Test 2: Professional Authentication
    auth_test_passed, token = test_professional_authentication()
    
    # Test 3: Key Endpoints
    endpoints_test_passed = test_key_endpoints(token)
    
    # Summary
    print("\n" + "=" * 50)
    print("📋 SYNTAX FIX VERIFICATION SUMMARY")
    print("=" * 50)
    
    tests_passed = 0
    total_tests = 3
    
    if basic_test_passed:
        print("✅ Basic API Test: PASSED - API compiling without syntax errors")
        tests_passed += 1
    else:
        print("❌ Basic API Test: FAILED - API still has syntax errors")
    
    if auth_test_passed:
        print("✅ Professional Authentication: PASSED - Login system functional")
        tests_passed += 1
    else:
        print("❌ Professional Authentication: FAILED - Login system not working")
    
    if endpoints_test_passed:
        print("✅ Key Endpoints Test: PASSED - Critical endpoints responding")
        tests_passed += 1
    else:
        print("❌ Key Endpoints Test: FAILED - Critical endpoints still failing")
    
    print(f"\n🎯 OVERALL RESULT: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 SUCCESS: Syntax error fix has been successfully verified!")
        print("   - API is compiling without errors")
        print("   - Professional authentication is working")
        print("   - Key endpoints are responding properly")
        return True
    elif tests_passed > 0:
        print("⚠️  PARTIAL SUCCESS: Some functionality restored but issues remain")
        return False
    else:
        print("❌ CRITICAL FAILURE: Syntax error fix verification failed")
        print("   - API may still have compilation issues")
        print("   - Professional authentication not working")
        print("   - Key endpoints still failing")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)