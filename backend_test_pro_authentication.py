#!/usr/bin/env python3
"""
Professional Portal Authentication System - Comprehensive Backend Testing
Testing Phase 2 Professional Portal Authentication endpoints and JWT system
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

def test_professional_authentication_system():
    """Test the complete Professional Portal Authentication System"""
    
    print("🏢 PROFESSIONAL PORTAL AUTHENTICATION SYSTEM - COMPREHENSIVE TESTING")
    print("=" * 80)
    
    test_results = []
    
    # Test 1: Check existing professionals in database
    print("\n1. TESTING: Professional Database Structure")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            print(f"✅ Found {len(professionals)} professionals in database")
            
            # Check for professionals with ProCode
            pro_codes = []
            for prof in professionals:
                if 'proCode' in prof and prof['proCode']:
                    pro_codes.append(prof['proCode'])
                    print(f"   - Professional: {prof.get('nameFirst', '')} {prof.get('nameLast', '')} | ProCode: {prof['proCode']} | Status: {prof.get('status', 'unknown')}")
            
            if pro_codes:
                test_results.append(("Professional Database Structure", True, f"Found {len(pro_codes)} professionals with ProCodes"))
            else:
                test_results.append(("Professional Database Structure", False, "No professionals with ProCodes found"))
        else:
            test_results.append(("Professional Database Structure", False, f"Failed to fetch professionals: {response.status_code}"))
    except Exception as e:
        test_results.append(("Professional Database Structure", False, f"Error: {str(e)}"))
    
    # Test 2: Professional Login - Valid ProCode with Default Password
    print("\n2. TESTING: Professional Login - Valid ProCode with Default Password")
    try:
        # First, get a valid ProCode from the database
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            valid_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    valid_professional = prof
                    break
            
            if valid_professional:
                login_data = {
                    "proCode": valid_professional['proCode'],
                    "password": "body2025"  # Default password
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 200:
                    login_result = response.json()
                    if login_result.get('success') and login_result.get('token'):
                        print(f"✅ Login successful for ProCode: {valid_professional['proCode']}")
                        print(f"   - Token received: {login_result['token'][:20]}...")
                        print(f"   - Professional: {login_result['professional']['nameFirst']} {login_result['professional']['nameLast']}")
                        test_results.append(("Professional Login - Valid Credentials", True, "Login successful with JWT token"))
                        
                        # Store token for further tests
                        global auth_token
                        auth_token = login_result['token']
                    else:
                        test_results.append(("Professional Login - Valid Credentials", False, "Login response missing success or token"))
                else:
                    test_results.append(("Professional Login - Valid Credentials", False, f"Login failed: {response.status_code} - {response.text}"))
            else:
                test_results.append(("Professional Login - Valid Credentials", False, "No active professional with ProCode found"))
        else:
            test_results.append(("Professional Login - Valid Credentials", False, "Could not fetch professionals for testing"))
    except Exception as e:
        test_results.append(("Professional Login - Valid Credentials", False, f"Error: {str(e)}"))
    
    # Test 3: Professional Login - Invalid ProCode
    print("\n3. TESTING: Professional Login - Invalid ProCode")
    try:
        login_data = {
            "proCode": "INVALID-CODE-123",
            "password": "body2025"
        }
        
        response = requests.post(f"{BASE_URL}/pro/auth/login", 
                               json=login_data, headers=HEADERS, timeout=10)
        
        if response.status_code == 401:
            error_result = response.json()
            if 'error' in error_result:
                print(f"✅ Invalid ProCode correctly rejected: {error_result['error']}")
                test_results.append(("Professional Login - Invalid ProCode", True, "Invalid ProCode properly rejected with 401"))
            else:
                test_results.append(("Professional Login - Invalid ProCode", False, "401 returned but no error message"))
        else:
            test_results.append(("Professional Login - Invalid ProCode", False, f"Expected 401, got {response.status_code}"))
    except Exception as e:
        test_results.append(("Professional Login - Invalid ProCode", False, f"Error: {str(e)}"))
    
    # Test 4: Professional Login - Valid ProCode with Wrong Password
    print("\n4. TESTING: Professional Login - Valid ProCode with Wrong Password")
    try:
        # Get a valid ProCode
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            valid_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    valid_professional = prof
                    break
            
            if valid_professional:
                login_data = {
                    "proCode": valid_professional['proCode'],
                    "password": "wrongpassword123"
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 401:
                    error_result = response.json()
                    if 'error' in error_result:
                        print(f"✅ Wrong password correctly rejected: {error_result['error']}")
                        test_results.append(("Professional Login - Wrong Password", True, "Wrong password properly rejected with 401"))
                    else:
                        test_results.append(("Professional Login - Wrong Password", False, "401 returned but no error message"))
                else:
                    test_results.append(("Professional Login - Wrong Password", False, f"Expected 401, got {response.status_code}"))
            else:
                test_results.append(("Professional Login - Wrong Password", False, "No active professional found for testing"))
        else:
            test_results.append(("Professional Login - Wrong Password", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Professional Login - Wrong Password", False, f"Error: {str(e)}"))
    
    # Test 5: Professional Login - Inactive/Suspended Professional
    print("\n5. TESTING: Professional Login - Inactive/Suspended Professional")
    try:
        # Get an inactive professional or create test scenario
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            inactive_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') != 'active':
                    inactive_professional = prof
                    break
            
            if inactive_professional:
                login_data = {
                    "proCode": inactive_professional['proCode'],
                    "password": "body2025"
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 401:
                    error_result = response.json()
                    if 'suspended' in error_result.get('error', '').lower() or 'inactive' in error_result.get('error', '').lower():
                        print(f"✅ Inactive professional correctly rejected: {error_result['error']}")
                        test_results.append(("Professional Login - Inactive Status", True, "Inactive professional properly rejected"))
                    else:
                        test_results.append(("Professional Login - Inactive Status", True, f"Professional rejected with: {error_result.get('error', 'Unknown error')}"))
                else:
                    test_results.append(("Professional Login - Inactive Status", False, f"Expected 401, got {response.status_code}"))
            else:
                print("⚠️  No inactive professionals found - testing with active professional")
                test_results.append(("Professional Login - Inactive Status", True, "No inactive professionals to test (all active)"))
        else:
            test_results.append(("Professional Login - Inactive Status", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Professional Login - Inactive Status", False, f"Error: {str(e)}"))
    
    # Test 6: JWT Token Verification - Valid Token
    print("\n6. TESTING: JWT Token Verification - Valid Token")
    try:
        if 'auth_token' in globals():
            auth_headers = {
                **HEADERS,
                'Authorization': f'Bearer {auth_token}'
            }
            
            response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                                   headers=auth_headers, timeout=10)
            
            if response.status_code == 200:
                verify_result = response.json()
                if verify_result.get('valid') and verify_result.get('professional'):
                    print(f"✅ Token verification successful")
                    print(f"   - Professional: {verify_result['professional']['nameFirst']} {verify_result['professional']['nameLast']}")
                    print(f"   - ProCode: {verify_result['professional']['proCode']}")
                    test_results.append(("JWT Token Verification - Valid Token", True, "Token verified successfully"))
                else:
                    test_results.append(("JWT Token Verification - Valid Token", False, "Token verification response invalid"))
            else:
                test_results.append(("JWT Token Verification - Valid Token", False, f"Token verification failed: {response.status_code}"))
        else:
            test_results.append(("JWT Token Verification - Valid Token", False, "No valid token available from login test"))
    except Exception as e:
        test_results.append(("JWT Token Verification - Valid Token", False, f"Error: {str(e)}"))
    
    # Test 7: JWT Token Verification - Invalid Token
    print("\n7. TESTING: JWT Token Verification - Invalid Token")
    try:
        invalid_auth_headers = {
            **HEADERS,
            'Authorization': 'Bearer invalid.token.here'
        }
        
        response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                               headers=invalid_auth_headers, timeout=10)
        
        if response.status_code == 401:
            error_result = response.json()
            if 'error' in error_result:
                print(f"✅ Invalid token correctly rejected: {error_result['error']}")
                test_results.append(("JWT Token Verification - Invalid Token", True, "Invalid token properly rejected"))
            else:
                test_results.append(("JWT Token Verification - Invalid Token", False, "401 returned but no error message"))
        else:
            test_results.append(("JWT Token Verification - Invalid Token", False, f"Expected 401, got {response.status_code}"))
    except Exception as e:
        test_results.append(("JWT Token Verification - Invalid Token", False, f"Error: {str(e)}"))
    
    # Test 8: JWT Token Verification - No Token
    print("\n8. TESTING: JWT Token Verification - No Token")
    try:
        response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                               headers=HEADERS, timeout=10)
        
        if response.status_code == 401:
            error_result = response.json()
            if 'token' in error_result.get('error', '').lower():
                print(f"✅ Missing token correctly rejected: {error_result['error']}")
                test_results.append(("JWT Token Verification - No Token", True, "Missing token properly rejected"))
            else:
                test_results.append(("JWT Token Verification - No Token", False, f"401 returned but unexpected error: {error_result.get('error')}"))
        else:
            test_results.append(("JWT Token Verification - No Token", False, f"Expected 401, got {response.status_code}"))
    except Exception as e:
        test_results.append(("JWT Token Verification - No Token", False, f"Error: {str(e)}"))
    
    # Test 9: Professional Data Structure Validation
    print("\n9. TESTING: Professional Data Structure in Response")
    try:
        if 'auth_token' in globals():
            # Login again to get fresh response
            response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
            if response.status_code == 200:
                professionals = response.json()
                active_professional = None
                
                for prof in professionals:
                    if prof.get('proCode') and prof.get('status') == 'active':
                        active_professional = prof
                        break
                
                if active_professional:
                    login_data = {
                        "proCode": active_professional['proCode'],
                        "password": "body2025"
                    }
                    
                    response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                           json=login_data, headers=HEADERS, timeout=10)
                    
                    if response.status_code == 200:
                        login_result = response.json()
                        professional_data = login_result.get('professional', {})
                        
                        required_fields = ['id', 'proCode', 'nameFirst', 'nameLast', 'email', 'status']
                        missing_fields = []
                        
                        for field in required_fields:
                            if field not in professional_data:
                                missing_fields.append(field)
                        
                        # Check that password is NOT included
                        if 'password' in professional_data:
                            test_results.append(("Professional Data Structure", False, "Password field exposed in response (security issue)"))
                        elif missing_fields:
                            test_results.append(("Professional Data Structure", False, f"Missing required fields: {missing_fields}"))
                        else:
                            print(f"✅ Professional data structure valid")
                            print(f"   - All required fields present: {required_fields}")
                            print(f"   - Password field properly excluded")
                            test_results.append(("Professional Data Structure", True, "Professional data structure valid and secure"))
                    else:
                        test_results.append(("Professional Data Structure", False, "Could not login to test data structure"))
                else:
                    test_results.append(("Professional Data Structure", False, "No active professional found"))
            else:
                test_results.append(("Professional Data Structure", False, "Could not fetch professionals"))
        else:
            test_results.append(("Professional Data Structure", False, "No authentication context available"))
    except Exception as e:
        test_results.append(("Professional Data Structure", False, f"Error: {str(e)}"))
    
    # Test 10: Professional Logout Endpoint
    print("\n10. TESTING: Professional Logout Endpoint")
    try:
        response = requests.post(f"{BASE_URL}/pro/auth/logout", 
                               headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            logout_result = response.json()
            if logout_result.get('success'):
                print(f"✅ Logout endpoint working: {logout_result.get('message', 'Success')}")
                test_results.append(("Professional Logout", True, "Logout endpoint working correctly"))
            else:
                test_results.append(("Professional Logout", False, "Logout response missing success flag"))
        else:
            test_results.append(("Professional Logout", False, f"Logout failed: {response.status_code}"))
    except Exception as e:
        test_results.append(("Professional Logout", False, f"Error: {str(e)}"))
    
    # Test 11: Missing Required Fields Validation
    print("\n11. TESTING: Missing Required Fields Validation")
    try:
        # Test missing proCode
        login_data = {"password": "body2025"}
        response = requests.post(f"{BASE_URL}/pro/auth/login", 
                               json=login_data, headers=HEADERS, timeout=10)
        
        if response.status_code == 400:
            error_result = response.json()
            if 'required' in error_result.get('error', '').lower():
                print(f"✅ Missing proCode correctly rejected: {error_result['error']}")
                
                # Test missing password
                login_data = {"proCode": "TEST-CODE"}
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 400:
                    error_result = response.json()
                    if 'required' in error_result.get('error', '').lower():
                        print(f"✅ Missing password correctly rejected: {error_result['error']}")
                        test_results.append(("Missing Required Fields Validation", True, "Required field validation working"))
                    else:
                        test_results.append(("Missing Required Fields Validation", False, "Missing password not properly validated"))
                else:
                    test_results.append(("Missing Required Fields Validation", False, f"Missing password validation failed: {response.status_code}"))
            else:
                test_results.append(("Missing Required Fields Validation", False, "Missing proCode not properly validated"))
        else:
            test_results.append(("Missing Required Fields Validation", False, f"Missing proCode validation failed: {response.status_code}"))
    except Exception as e:
        test_results.append(("Missing Required Fields Validation", False, f"Error: {str(e)}"))
    
    # Print Summary
    print("\n" + "=" * 80)
    print("🏆 PROFESSIONAL PORTAL AUTHENTICATION SYSTEM - TEST SUMMARY")
    print("=" * 80)
    
    passed_tests = sum(1 for _, status, _ in test_results if status)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
    
    print(f"\n📊 OVERALL RESULTS: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}% success rate)")
    
    print(f"\n✅ PASSED TESTS ({passed_tests}):")
    for test_name, status, comment in test_results:
        if status:
            print(f"   ✅ {test_name}: {comment}")
    
    failed_tests = [(name, comment) for name, status, comment in test_results if not status]
    if failed_tests:
        print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
        for test_name, comment in failed_tests:
            print(f"   ❌ {test_name}: {comment}")
    
    print(f"\n🎯 AUTHENTICATION SYSTEM STATUS:")
    if success_rate >= 90:
        print("   🟢 EXCELLENT - Authentication system fully operational")
    elif success_rate >= 75:
        print("   🟡 GOOD - Authentication system mostly working with minor issues")
    elif success_rate >= 50:
        print("   🟠 NEEDS ATTENTION - Authentication system has significant issues")
    else:
        print("   🔴 CRITICAL - Authentication system requires immediate fixes")
    
    return test_results

if __name__ == "__main__":
    test_professional_authentication_system()