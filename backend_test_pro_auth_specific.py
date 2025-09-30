#!/usr/bin/env python3
"""
Professional Portal Authentication Testing - Specific Credentials
Testing the exact credentials reported by the user: BODY-UNION-EG72KE07 / BODY2025
"""

import requests
import json
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_specific_professional_authentication():
    """Test authentication with the exact credentials provided by the user"""
    print("🔐 TESTING SPECIFIC PROFESSIONAL AUTHENTICATION")
    print("=" * 80)
    
    # Test credentials from user report
    test_credentials = {
        "proCode": "BODY-UNION-EG72KE07",
        "password": "BODY2025"
    }
    
    print(f"Testing with ProCode: {test_credentials['proCode']}")
    print(f"Testing with Password: {test_credentials['password']}")
    print()
    
    try:
        # Test 1: Login with exact credentials
        print("TEST 1: Login with exact user credentials")
        print("-" * 50)
        
        response = requests.post(
            f"{API_BASE}/pro/auth/login",
            json=test_credentials,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ LOGIN SUCCESSFUL!")
            print(f"Token received: {data.get('token', 'N/A')[:50]}...")
            print(f"Professional ID: {data.get('professional', {}).get('id', 'N/A')}")
            print(f"Professional Name: {data.get('professional', {}).get('nameFirst', 'N/A')} {data.get('professional', {}).get('nameLast', 'N/A')}")
            print(f"Professional Status: {data.get('professional', {}).get('status', 'N/A')}")
            print(f"Professional Email: {data.get('professional', {}).get('email', 'N/A')}")
            
            # Store token for further tests
            token = data.get('token')
            
            # Test 2: Verify the token
            if token:
                print("\nTEST 2: Token verification")
                print("-" * 50)
                
                verify_response = requests.post(
                    f"{API_BASE}/pro/auth/verify",
                    headers={
                        'Authorization': f'Bearer {token}',
                        'Content-Type': 'application/json'
                    },
                    timeout=10
                )
                
                print(f"Verify Status Code: {verify_response.status_code}")
                
                if verify_response.status_code == 200:
                    verify_data = verify_response.json()
                    print("✅ TOKEN VERIFICATION SUCCESSFUL!")
                    print(f"Valid: {verify_data.get('valid', False)}")
                    print(f"Professional verified: {verify_data.get('professional', {}).get('proCode', 'N/A')}")
                else:
                    print("❌ TOKEN VERIFICATION FAILED!")
                    print(f"Error: {verify_response.text}")
            
            return True
            
        else:
            print("❌ LOGIN FAILED!")
            print(f"Error Response: {response.text}")
            
            # Try to parse error details
            try:
                error_data = response.json()
                print(f"Error Message: {error_data.get('error', 'Unknown error')}")
            except:
                print("Could not parse error response as JSON")
            
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ REQUEST ERROR: {e}")
        return False
    except Exception as e:
        print(f"❌ UNEXPECTED ERROR: {e}")
        return False

def test_case_sensitivity():
    """Test different case variations of the credentials"""
    print("\n🔤 TESTING CASE SENSITIVITY")
    print("=" * 80)
    
    test_cases = [
        {"proCode": "BODY-UNION-EG72KE07", "password": "BODY2025", "description": "Original (all caps)"},
        {"proCode": "body-union-eg72ke07", "password": "body2025", "description": "All lowercase"},
        {"proCode": "Body-Union-Eg72ke07", "password": "Body2025", "description": "Mixed case"},
        {"proCode": "BODY-UNION-EG72KE07", "password": "body2025", "description": "ProCode caps, password lower"},
        {"proCode": "body-union-eg72ke07", "password": "BODY2025", "description": "ProCode lower, password caps"},
    ]
    
    results = []
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\nTEST {i}: {test_case['description']}")
        print(f"ProCode: {test_case['proCode']}")
        print(f"Password: {test_case['password']}")
        print("-" * 50)
        
        try:
            response = requests.post(
                f"{API_BASE}/pro/auth/login",
                json={
                    "proCode": test_case["proCode"],
                    "password": test_case["password"]
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            success = response.status_code == 200
            results.append({
                "case": test_case["description"],
                "success": success,
                "status_code": response.status_code,
                "response": response.text[:200] if not success else "SUCCESS"
            })
            
            if success:
                print("✅ SUCCESS")
            else:
                print(f"❌ FAILED - Status: {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"Error: {error_data.get('error', 'Unknown')}")
                except:
                    print(f"Raw response: {response.text[:100]}")
                    
        except Exception as e:
            print(f"❌ ERROR: {e}")
            results.append({
                "case": test_case["description"],
                "success": False,
                "status_code": "ERROR",
                "response": str(e)
            })
    
    return results

def test_professional_database_lookup():
    """Test if the professional exists in the database"""
    print("\n🗄️ TESTING PROFESSIONAL DATABASE LOOKUP")
    print("=" * 80)
    
    # We can't directly query MongoDB from here, but we can test various ProCode formats
    # to see which one exists in the database
    
    procode_variations = [
        "BODY-UNION-EG72KE07",
        "body-union-eg72ke07", 
        "Body-Union-Eg72ke07",
        "BODYUNIONEEG72KE07",  # Without dashes
        "body_union_eg72ke07",  # With underscores
    ]
    
    print("Testing ProCode variations to find the correct format in database:")
    
    for procode in procode_variations:
        print(f"\nTesting ProCode: {procode}")
        try:
            response = requests.post(
                f"{API_BASE}/pro/auth/login",
                json={
                    "proCode": procode,
                    "password": "wrongpassword"  # Use wrong password to test if ProCode exists
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 401:
                try:
                    error_data = response.json()
                    error_msg = error_data.get('error', '')
                    
                    if 'Invalid ProCode or password' in error_msg:
                        print(f"  🔍 ProCode format might exist (got password error)")
                    elif 'Account is suspended' in error_msg:
                        print(f"  ⚠️ ProCode exists but account is suspended!")
                    else:
                        print(f"  ❓ Unclear error: {error_msg}")
                except:
                    print(f"  ❓ Could not parse error response")
            else:
                print(f"  ❌ Unexpected status code: {response.status_code}")
                
        except Exception as e:
            print(f"  ❌ Error testing {procode}: {e}")

def test_default_password_system():
    """Test if the default password system is working"""
    print("\n🔑 TESTING DEFAULT PASSWORD SYSTEM")
    print("=" * 80)
    
    # Test with a few different ProCodes to see if default password works
    test_procodes = [
        "BODY-UNION-EG72KE07",
        "BODY-TEST-12345678",  # Likely non-existent
        "BODY-ADMIN-00000001"  # Likely non-existent
    ]
    
    default_passwords = ["body2025", "BODY2025", "Body2025"]
    
    for procode in test_procodes:
        print(f"\nTesting ProCode: {procode}")
        for password in default_passwords:
            print(f"  Testing with password: {password}")
            try:
                response = requests.post(
                    f"{API_BASE}/pro/auth/login",
                    json={
                        "proCode": procode,
                        "password": password
                    },
                    headers={'Content-Type': 'application/json'},
                    timeout=10
                )
                
                if response.status_code == 200:
                    print(f"    ✅ SUCCESS with {procode} / {password}")
                    data = response.json()
                    print(f"    Professional: {data.get('professional', {}).get('nameFirst', 'N/A')} {data.get('professional', {}).get('nameLast', 'N/A')}")
                elif response.status_code == 401:
                    try:
                        error_data = response.json()
                        error_msg = error_data.get('error', '')
                        if 'suspended' in error_msg.lower():
                            print(f"    ⚠️ Account suspended for {procode}")
                        else:
                            print(f"    ❌ Auth failed: {error_msg}")
                    except:
                        print(f"    ❌ Auth failed (could not parse error)")
                else:
                    print(f"    ❓ Unexpected status: {response.status_code}")
                    
            except Exception as e:
                print(f"    ❌ Error: {e}")

def main():
    """Run all authentication tests"""
    print("🏢 PROFESSIONAL PORTAL AUTHENTICATION - SPECIFIC CREDENTIALS TEST")
    print("Testing exact credentials: BODY-UNION-EG72KE07 / BODY2025")
    print("=" * 80)
    print(f"API Base URL: {API_BASE}")
    print(f"Test Time: {datetime.now().isoformat()}")
    print()
    
    # Test 1: Specific credentials
    success = test_specific_professional_authentication()
    
    # Test 2: Case sensitivity
    case_results = test_case_sensitivity()
    
    # Test 3: Database lookup
    test_professional_database_lookup()
    
    # Test 4: Default password system
    test_default_password_system()
    
    # Summary
    print("\n📊 TEST SUMMARY")
    print("=" * 80)
    
    if success:
        print("✅ PRIMARY TEST: Authentication with BODY-UNION-EG72KE07 / BODY2025 SUCCESSFUL")
    else:
        print("❌ PRIMARY TEST: Authentication with BODY-UNION-EG72KE07 / BODY2025 FAILED")
    
    print("\nCase sensitivity test results:")
    for result in case_results:
        status = "✅" if result["success"] else "❌"
        print(f"  {status} {result['case']}: Status {result['status_code']}")
    
    print(f"\nTest completed at: {datetime.now().isoformat()}")
    
    return success

if __name__ == "__main__":
    main()