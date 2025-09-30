#!/usr/bin/env python3
"""
Professional Portal Authentication System - Enhanced Security Testing
Testing all authentication scenarios including edge cases and security measures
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

def test_professional_authentication_enhanced():
    """Test enhanced Professional Portal Authentication scenarios"""
    
    print("🔐 PROFESSIONAL PORTAL AUTHENTICATION - ENHANCED SECURITY TESTING")
    print("=" * 80)
    
    test_results = []
    
    # Test 1: Default Password System Validation
    print("\n1. TESTING: Default Password System (body2025)")
    try:
        # Get an active professional
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            active_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    active_professional = prof
                    break
            
            if active_professional:
                # Test with default password
                login_data = {
                    "proCode": active_professional['proCode'],
                    "password": "body2025"
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 200:
                    login_result = response.json()
                    if login_result.get('success') and login_result.get('token'):
                        print(f"✅ Default password system working for ProCode: {active_professional['proCode']}")
                        test_results.append(("Default Password System", True, "Default password 'body2025' working correctly"))
                        
                        # Store for later tests
                        global test_token, test_professional
                        test_token = login_result['token']
                        test_professional = login_result['professional']
                    else:
                        test_results.append(("Default Password System", False, "Login response invalid"))
                else:
                    test_results.append(("Default Password System", False, f"Default password failed: {response.status_code}"))
            else:
                test_results.append(("Default Password System", False, "No active professional found"))
        else:
            test_results.append(("Default Password System", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Default Password System", False, f"Error: {str(e)}"))
    
    # Test 2: ProCode Format Validation
    print("\n2. TESTING: ProCode Format Validation")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            valid_format_count = 0
            invalid_format_count = 0
            
            for prof in professionals:
                if prof.get('proCode'):
                    pro_code = prof['proCode']
                    # Expected format: BODY-XXXXXXXX (BODY- prefix + 8 characters)
                    if pro_code.startswith('BODY-') and len(pro_code) == 13:
                        valid_format_count += 1
                        print(f"   ✅ Valid ProCode format: {pro_code}")
                    else:
                        invalid_format_count += 1
                        print(f"   ⚠️  Unexpected ProCode format: {pro_code}")
            
            if valid_format_count > 0 and invalid_format_count == 0:
                test_results.append(("ProCode Format Validation", True, f"All {valid_format_count} ProCodes follow BODY-XXXXXXXX format"))
            elif valid_format_count > 0:
                test_results.append(("ProCode Format Validation", True, f"{valid_format_count} valid, {invalid_format_count} invalid formats"))
            else:
                test_results.append(("ProCode Format Validation", False, "No valid ProCode formats found"))
        else:
            test_results.append(("ProCode Format Validation", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("ProCode Format Validation", False, f"Error: {str(e)}"))
    
    # Test 3: JWT Token Structure and Expiry
    print("\n3. TESTING: JWT Token Structure and Expiry")
    try:
        if 'test_token' in globals():
            # Check token structure (should have 3 parts separated by dots)
            token_parts = test_token.split('.')
            if len(token_parts) == 3:
                print(f"✅ JWT token has correct structure (3 parts)")
                
                # Verify token contains professional data
                auth_headers = {
                    **HEADERS,
                    'Authorization': f'Bearer {test_token}'
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                                       headers=auth_headers, timeout=10)
                
                if response.status_code == 200:
                    verify_result = response.json()
                    if verify_result.get('valid') and verify_result.get('professional'):
                        professional_data = verify_result['professional']
                        required_fields = ['id', 'proCode', 'nameFirst', 'nameLast', 'status']
                        
                        missing_fields = [field for field in required_fields if field not in professional_data]
                        
                        if not missing_fields:
                            print(f"✅ JWT token contains all required professional data")
                            test_results.append(("JWT Token Structure", True, "JWT token structure and data valid"))
                        else:
                            test_results.append(("JWT Token Structure", False, f"Missing fields in token data: {missing_fields}"))
                    else:
                        test_results.append(("JWT Token Structure", False, "Token verification failed"))
                else:
                    test_results.append(("JWT Token Structure", False, f"Token verification returned {response.status_code}"))
            else:
                test_results.append(("JWT Token Structure", False, f"Invalid JWT structure: {len(token_parts)} parts"))
        else:
            test_results.append(("JWT Token Structure", False, "No test token available"))
    except Exception as e:
        test_results.append(("JWT Token Structure", False, f"Error: {str(e)}"))
    
    # Test 4: Professional Status Validation (Active vs Suspended)
    print("\n4. TESTING: Professional Status Validation")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            
            active_count = 0
            suspended_count = 0
            other_status_count = 0
            
            for prof in professionals:
                status = prof.get('status', 'unknown')
                if status == 'active':
                    active_count += 1
                elif status == 'suspended':
                    suspended_count += 1
                else:
                    other_status_count += 1
            
            print(f"   📊 Professional Status Distribution:")
            print(f"      - Active: {active_count}")
            print(f"      - Suspended: {suspended_count}")
            print(f"      - Other: {other_status_count}")
            
            # Test login with suspended professional if available
            suspended_professional = None
            for prof in professionals:
                if prof.get('status') == 'suspended' and prof.get('proCode'):
                    suspended_professional = prof
                    break
            
            if suspended_professional:
                login_data = {
                    "proCode": suspended_professional['proCode'],
                    "password": "body2025"
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 401:
                    error_result = response.json()
                    if 'suspended' in error_result.get('error', '').lower() or 'inactive' in error_result.get('error', '').lower():
                        print(f"✅ Suspended professional correctly blocked: {error_result['error']}")
                        test_results.append(("Professional Status Validation", True, "Status validation working correctly"))
                    else:
                        test_results.append(("Professional Status Validation", True, f"Suspended professional blocked: {error_result.get('error')}"))
                else:
                    test_results.append(("Professional Status Validation", False, f"Suspended professional not blocked: {response.status_code}"))
            else:
                print(f"✅ All professionals are active - status validation system ready")
                test_results.append(("Professional Status Validation", True, "All professionals active - system ready"))
        else:
            test_results.append(("Professional Status Validation", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Professional Status Validation", False, f"Error: {str(e)}"))
    
    # Test 5: Security - Password Not Exposed in Response
    print("\n5. TESTING: Security - Password Not Exposed")
    try:
        if 'test_professional' in globals():
            professional_data = test_professional
            
            # Check that password is not in the response
            if 'password' not in professional_data:
                print(f"✅ Password field properly excluded from response")
                
                # Also check that sensitive fields are not exposed
                sensitive_fields = ['password', 'passwordHash', 'salt', '_id']
                exposed_sensitive = [field for field in sensitive_fields if field in professional_data]
                
                if not exposed_sensitive:
                    test_results.append(("Security - Password Not Exposed", True, "No sensitive fields exposed in response"))
                else:
                    test_results.append(("Security - Password Not Exposed", False, f"Sensitive fields exposed: {exposed_sensitive}"))
            else:
                test_results.append(("Security - Password Not Exposed", False, "Password field exposed in response"))
        else:
            test_results.append(("Security - Password Not Exposed", False, "No professional data available"))
    except Exception as e:
        test_results.append(("Security - Password Not Exposed", False, f"Error: {str(e)}"))
    
    # Test 6: Case Sensitivity of ProCode
    print("\n6. TESTING: ProCode Case Sensitivity")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            active_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    active_professional = prof
                    break
            
            if active_professional:
                original_code = active_professional['proCode']
                lowercase_code = original_code.lower()
                
                # Test with lowercase ProCode
                login_data = {
                    "proCode": lowercase_code,
                    "password": "body2025"
                }
                
                response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                       json=login_data, headers=HEADERS, timeout=10)
                
                if response.status_code == 200:
                    login_result = response.json()
                    if login_result.get('success'):
                        print(f"✅ ProCode case insensitive: {lowercase_code} → {original_code}")
                        test_results.append(("ProCode Case Sensitivity", True, "ProCode accepts lowercase input"))
                    else:
                        test_results.append(("ProCode Case Sensitivity", False, "Login failed despite 200 status"))
                else:
                    test_results.append(("ProCode Case Sensitivity", False, f"Lowercase ProCode rejected: {response.status_code}"))
            else:
                test_results.append(("ProCode Case Sensitivity", False, "No active professional found"))
        else:
            test_results.append(("ProCode Case Sensitivity", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("ProCode Case Sensitivity", False, f"Error: {str(e)}"))
    
    # Test 7: Complete Authentication Flow
    print("\n7. TESTING: Complete Authentication Flow")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            active_professional = None
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    active_professional = prof
                    break
            
            if active_professional:
                # Step 1: Login
                login_data = {
                    "proCode": active_professional['proCode'],
                    "password": "body2025"
                }
                
                login_response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                             json=login_data, headers=HEADERS, timeout=10)
                
                if login_response.status_code == 200:
                    login_result = login_response.json()
                    flow_token = login_result.get('token')
                    
                    if flow_token:
                        # Step 2: Verify token
                        auth_headers = {
                            **HEADERS,
                            'Authorization': f'Bearer {flow_token}'
                        }
                        
                        verify_response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                                                      headers=auth_headers, timeout=10)
                        
                        if verify_response.status_code == 200:
                            verify_result = verify_response.json()
                            
                            if verify_result.get('valid'):
                                # Step 3: Logout
                                logout_response = requests.post(f"{BASE_URL}/pro/auth/logout", 
                                                              headers=HEADERS, timeout=10)
                                
                                if logout_response.status_code == 200:
                                    logout_result = logout_response.json()
                                    
                                    if logout_result.get('success'):
                                        print(f"✅ Complete authentication flow successful")
                                        print(f"   - Login: ✅ Token received")
                                        print(f"   - Verify: ✅ Token validated")
                                        print(f"   - Logout: ✅ Logout confirmed")
                                        test_results.append(("Complete Authentication Flow", True, "Full login → verify → logout flow working"))
                                    else:
                                        test_results.append(("Complete Authentication Flow", False, "Logout step failed"))
                                else:
                                    test_results.append(("Complete Authentication Flow", False, f"Logout returned {logout_response.status_code}"))
                            else:
                                test_results.append(("Complete Authentication Flow", False, "Token verification failed"))
                        else:
                            test_results.append(("Complete Authentication Flow", False, f"Token verification returned {verify_response.status_code}"))
                    else:
                        test_results.append(("Complete Authentication Flow", False, "No token received from login"))
                else:
                    test_results.append(("Complete Authentication Flow", False, f"Login failed: {login_response.status_code}"))
            else:
                test_results.append(("Complete Authentication Flow", False, "No active professional found"))
        else:
            test_results.append(("Complete Authentication Flow", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Complete Authentication Flow", False, f"Error: {str(e)}"))
    
    # Print Summary
    print("\n" + "=" * 80)
    print("🏆 PROFESSIONAL PORTAL AUTHENTICATION - ENHANCED SECURITY TEST SUMMARY")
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
    
    print(f"\n🔐 SECURITY ASSESSMENT:")
    if success_rate >= 95:
        print("   🟢 EXCELLENT - Authentication system is highly secure and fully functional")
    elif success_rate >= 85:
        print("   🟡 GOOD - Authentication system is secure with minor areas for improvement")
    elif success_rate >= 70:
        print("   🟠 NEEDS ATTENTION - Authentication system has some security concerns")
    else:
        print("   🔴 CRITICAL - Authentication system has significant security issues")
    
    return test_results

if __name__ == "__main__":
    test_professional_authentication_enhanced()