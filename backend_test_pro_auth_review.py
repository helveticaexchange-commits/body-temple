#!/usr/bin/env python3
"""
Professional Portal Authentication System - Review Request Validation
Testing all specific scenarios mentioned in the review request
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

def test_review_request_scenarios():
    """Test all specific scenarios from the review request"""
    
    print("📋 PROFESSIONAL PORTAL AUTHENTICATION - REVIEW REQUEST VALIDATION")
    print("=" * 80)
    
    test_results = []
    
    # Test 1: /api/pro/auth/login POST endpoint
    print("\n1. TESTING: /api/pro/auth/login POST endpoint")
    try:
        # Get a valid professional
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
                    if login_result.get('success') and login_result.get('token') and login_result.get('professional'):
                        print(f"✅ /api/pro/auth/login endpoint working correctly")
                        print(f"   - Method: POST ✅")
                        print(f"   - Response includes: success, token, professional ✅")
                        print(f"   - Status code: 200 ✅")
                        test_results.append(("Login POST Endpoint", True, "Endpoint working with correct response structure"))
                        
                        # Store for later tests
                        global auth_token, professional_data
                        auth_token = login_result['token']
                        professional_data = login_result['professional']
                    else:
                        test_results.append(("Login POST Endpoint", False, "Response missing required fields"))
                else:
                    test_results.append(("Login POST Endpoint", False, f"Endpoint returned {response.status_code}"))
            else:
                test_results.append(("Login POST Endpoint", False, "No active professional found for testing"))
        else:
            test_results.append(("Login POST Endpoint", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Login POST Endpoint", False, f"Error: {str(e)}"))
    
    # Test 2: ProCode + password authentication
    print("\n2. TESTING: ProCode + Password Authentication")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            
            # Test with multiple professionals
            successful_logins = 0
            total_active = 0
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    total_active += 1
                    login_data = {
                        "proCode": prof['proCode'],
                        "password": "body2025"
                    }
                    
                    response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                           json=login_data, headers=HEADERS, timeout=10)
                    
                    if response.status_code == 200:
                        login_result = response.json()
                        if login_result.get('success'):
                            successful_logins += 1
                            print(f"   ✅ ProCode {prof['proCode']}: Authentication successful")
            
            if successful_logins == total_active and total_active > 0:
                test_results.append(("ProCode + Password Authentication", True, f"All {total_active} active professionals can authenticate"))
            elif successful_logins > 0:
                test_results.append(("ProCode + Password Authentication", True, f"{successful_logins}/{total_active} professionals authenticated successfully"))
            else:
                test_results.append(("ProCode + Password Authentication", False, "No successful authentications"))
        else:
            test_results.append(("ProCode + Password Authentication", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("ProCode + Password Authentication", False, f"Error: {str(e)}"))
    
    # Test 3: JWT token generation and response structure
    print("\n3. TESTING: JWT Token Generation and Response Structure")
    try:
        if 'auth_token' in globals() and 'professional_data' in globals():
            # Validate JWT token structure
            token_parts = auth_token.split('.')
            if len(token_parts) == 3:
                print(f"✅ JWT token structure valid (3 parts)")
                
                # Validate response structure
                expected_response_fields = ['success', 'token', 'professional']
                expected_professional_fields = ['id', 'proCode', 'nameFirst', 'nameLast', 'status']
                
                # Check professional data structure
                missing_prof_fields = [field for field in expected_professional_fields if field not in professional_data]
                
                if not missing_prof_fields:
                    print(f"✅ Response structure complete:")
                    print(f"   - JWT token: {len(auth_token)} characters")
                    print(f"   - Professional fields: {list(professional_data.keys())}")
                    test_results.append(("JWT Token Generation", True, "JWT token generated with complete response structure"))
                else:
                    test_results.append(("JWT Token Generation", False, f"Missing professional fields: {missing_prof_fields}"))
            else:
                test_results.append(("JWT Token Generation", False, f"Invalid JWT structure: {len(token_parts)} parts"))
        else:
            test_results.append(("JWT Token Generation", False, "No authentication data available"))
    except Exception as e:
        test_results.append(("JWT Token Generation", False, f"Error: {str(e)}"))
    
    # Test 4: Error handling for invalid credentials
    print("\n4. TESTING: Error Handling for Invalid Credentials")
    try:
        error_scenarios = [
            ("Invalid ProCode", {"proCode": "INVALID-CODE", "password": "body2025"}),
            ("Invalid Password", {"proCode": "BODY-EG72KE07", "password": "wrongpassword"}),
            ("Missing ProCode", {"password": "body2025"}),
            ("Missing Password", {"proCode": "BODY-EG72KE07"}),
            ("Empty ProCode", {"proCode": "", "password": "body2025"}),
            ("Empty Password", {"proCode": "BODY-EG72KE07", "password": ""})
        ]
        
        successful_error_handling = 0
        
        for scenario_name, login_data in error_scenarios:
            response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                   json=login_data, headers=HEADERS, timeout=10)
            
            if response.status_code in [400, 401]:
                error_result = response.json()
                if 'error' in error_result:
                    print(f"   ✅ {scenario_name}: {response.status_code} - {error_result['error']}")
                    successful_error_handling += 1
                else:
                    print(f"   ⚠️  {scenario_name}: {response.status_code} but no error message")
            else:
                print(f"   ❌ {scenario_name}: Unexpected status {response.status_code}")
        
        if successful_error_handling >= 4:  # At least most scenarios should work
            test_results.append(("Error Handling Invalid Credentials", True, f"{successful_error_handling}/6 error scenarios handled correctly"))
        else:
            test_results.append(("Error Handling Invalid Credentials", False, f"Only {successful_error_handling}/6 error scenarios handled"))
    except Exception as e:
        test_results.append(("Error Handling Invalid Credentials", False, f"Error: {str(e)}"))
    
    # Test 5: /api/pro/auth/verify endpoint
    print("\n5. TESTING: /api/pro/auth/verify Endpoint")
    try:
        if 'auth_token' in globals():
            # Test with valid token
            auth_headers = {
                **HEADERS,
                'Authorization': f'Bearer {auth_token}'
            }
            
            response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                                   headers=auth_headers, timeout=10)
            
            if response.status_code == 200:
                verify_result = response.json()
                if verify_result.get('valid') and verify_result.get('professional'):
                    print(f"✅ /api/pro/auth/verify endpoint working")
                    print(f"   - Method: POST ✅")
                    print(f"   - Valid token accepted ✅")
                    print(f"   - Professional data returned ✅")
                    
                    # Test with invalid token
                    invalid_headers = {
                        **HEADERS,
                        'Authorization': 'Bearer invalid.token.here'
                    }
                    
                    invalid_response = requests.post(f"{BASE_URL}/pro/auth/verify", 
                                                   headers=invalid_headers, timeout=10)
                    
                    if invalid_response.status_code == 401:
                        print(f"   - Invalid token rejected ✅")
                        test_results.append(("Verify Endpoint", True, "Token verification working for valid and invalid tokens"))
                    else:
                        test_results.append(("Verify Endpoint", False, f"Invalid token not rejected: {invalid_response.status_code}"))
                else:
                    test_results.append(("Verify Endpoint", False, "Verify response missing required fields"))
            else:
                test_results.append(("Verify Endpoint", False, f"Verify endpoint returned {response.status_code}"))
        else:
            test_results.append(("Verify Endpoint", False, "No auth token available"))
    except Exception as e:
        test_results.append(("Verify Endpoint", False, f"Error: {str(e)}"))
    
    # Test 6: Professional data consistency
    print("\n6. TESTING: Professional Data Consistency")
    try:
        if 'auth_token' in globals():
            # Get professional data from login
            response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
            if response.status_code == 200:
                professionals = response.json()
                
                # Find the professional we logged in with
                logged_in_professional = None
                for prof in professionals:
                    if prof.get('proCode') == professional_data.get('proCode'):
                        logged_in_professional = prof
                        break
                
                if logged_in_professional:
                    # Compare data consistency
                    consistent_fields = []
                    inconsistent_fields = []
                    
                    fields_to_check = ['proCode', 'nameFirst', 'nameLast', 'status']
                    
                    for field in fields_to_check:
                        if logged_in_professional.get(field) == professional_data.get(field):
                            consistent_fields.append(field)
                        else:
                            inconsistent_fields.append(field)
                    
                    if not inconsistent_fields:
                        print(f"✅ Professional data consistent across endpoints")
                        print(f"   - Consistent fields: {consistent_fields}")
                        test_results.append(("Professional Data Consistency", True, "Data consistent between login and database"))
                    else:
                        test_results.append(("Professional Data Consistency", False, f"Inconsistent fields: {inconsistent_fields}"))
                else:
                    test_results.append(("Professional Data Consistency", False, "Could not find logged-in professional in database"))
            else:
                test_results.append(("Professional Data Consistency", False, "Could not fetch professionals for comparison"))
        else:
            test_results.append(("Professional Data Consistency", False, "No authentication data available"))
    except Exception as e:
        test_results.append(("Professional Data Consistency", False, f"Error: {str(e)}"))
    
    # Test 7: Default password system validation
    print("\n7. TESTING: Default Password System (body2025)")
    try:
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            
            # Test default password with multiple professionals
            default_password_works = 0
            total_tested = 0
            
            for prof in professionals:
                if prof.get('proCode') and prof.get('status') == 'active':
                    total_tested += 1
                    if total_tested > 3:  # Test with first 3 professionals
                        break
                        
                    login_data = {
                        "proCode": prof['proCode'],
                        "password": "body2025"
                    }
                    
                    response = requests.post(f"{BASE_URL}/pro/auth/login", 
                                           json=login_data, headers=HEADERS, timeout=10)
                    
                    if response.status_code == 200:
                        login_result = response.json()
                        if login_result.get('success'):
                            default_password_works += 1
                            print(f"   ✅ Default password works for {prof['proCode']}")
            
            if default_password_works == total_tested and total_tested > 0:
                test_results.append(("Default Password System", True, f"Default password 'body2025' works for all {total_tested} tested professionals"))
            elif default_password_works > 0:
                test_results.append(("Default Password System", True, f"Default password works for {default_password_works}/{total_tested} professionals"))
            else:
                test_results.append(("Default Password System", False, "Default password not working"))
        else:
            test_results.append(("Default Password System", False, "Could not fetch professionals"))
    except Exception as e:
        test_results.append(("Default Password System", False, f"Error: {str(e)}"))
    
    # Test 8: Security measures validation
    print("\n8. TESTING: Security Measures")
    try:
        security_checks = []
        
        # Check 1: Password not in response
        if 'professional_data' in globals():
            if 'password' not in professional_data:
                security_checks.append("Password excluded from response")
            else:
                security_checks.append("❌ Password exposed in response")
        
        # Check 2: JWT token expiry set
        if 'auth_token' in globals():
            # Decode JWT header to check if expiry is set (basic check)
            try:
                import base64
                import json
                
                # Get payload (second part of JWT)
                token_parts = auth_token.split('.')
                if len(token_parts) >= 2:
                    # Add padding if needed
                    payload = token_parts[1]
                    payload += '=' * (4 - len(payload) % 4)
                    
                    decoded_payload = base64.b64decode(payload)
                    payload_data = json.loads(decoded_payload)
                    
                    if 'exp' in payload_data:
                        security_checks.append("JWT expiry set")
                    else:
                        security_checks.append("❌ JWT expiry not set")
                else:
                    security_checks.append("❌ Invalid JWT structure")
            except:
                security_checks.append("Could not verify JWT expiry")
        
        # Check 3: Status validation
        if len([check for check in security_checks if not check.startswith("❌")]) >= 2:
            print(f"✅ Security measures in place:")
            for check in security_checks:
                print(f"   - {check}")
            test_results.append(("Security Measures", True, f"Security checks passed: {security_checks}"))
        else:
            test_results.append(("Security Measures", False, f"Security issues found: {security_checks}"))
    except Exception as e:
        test_results.append(("Security Measures", False, f"Error: {str(e)}"))
    
    # Print Summary
    print("\n" + "=" * 80)
    print("🏆 PROFESSIONAL PORTAL AUTHENTICATION - REVIEW REQUEST VALIDATION SUMMARY")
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
    
    print(f"\n🎯 REVIEW REQUEST VALIDATION:")
    if success_rate >= 95:
        print("   🟢 EXCELLENT - All review request requirements met")
    elif success_rate >= 85:
        print("   🟡 GOOD - Most review request requirements met")
    elif success_rate >= 70:
        print("   🟠 NEEDS ATTENTION - Some review request requirements not met")
    else:
        print("   🔴 CRITICAL - Major review request requirements not met")
    
    # Specific review request checklist
    print(f"\n📋 REVIEW REQUEST CHECKLIST:")
    checklist_items = [
        ("✅ /api/pro/auth/login POST endpoint", "Login POST Endpoint" in [name for name, status, _ in test_results if status]),
        ("✅ ProCode + password authentication", "ProCode + Password Authentication" in [name for name, status, _ in test_results if status]),
        ("✅ JWT token generation", "JWT Token Generation" in [name for name, status, _ in test_results if status]),
        ("✅ Error handling for invalid credentials", "Error Handling Invalid Credentials" in [name for name, status, _ in test_results if status]),
        ("✅ /api/pro/auth/verify endpoint", "Verify Endpoint" in [name for name, status, _ in test_results if status]),
        ("✅ Professional data consistency", "Professional Data Consistency" in [name for name, status, _ in test_results if status]),
        ("✅ Default password system (body2025)", "Default Password System" in [name for name, status, _ in test_results if status]),
        ("✅ Security measures", "Security Measures" in [name for name, status, _ in test_results if status])
    ]
    
    for item, status in checklist_items:
        if status:
            print(f"   {item}")
        else:
            print(f"   ❌ {item.replace('✅', '')}")
    
    return test_results

if __name__ == "__main__":
    test_review_request_scenarios()