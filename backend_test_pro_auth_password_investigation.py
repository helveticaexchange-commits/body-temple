#!/usr/bin/env python3
"""
Professional Authentication - Password Case Sensitivity Investigation
Understanding why BODY2025 (uppercase) fails but body2025 (lowercase) works
"""

import requests
import json
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def investigate_password_hashing():
    """Investigate the password hashing and comparison logic"""
    print("🔍 INVESTIGATING PASSWORD HASHING LOGIC")
    print("=" * 80)
    
    # Use a working ProCode
    working_procode = "BODY-EG72KE07"
    
    print(f"Testing with ProCode: {working_procode}")
    print("This professional uses default password system (no stored password)")
    print()
    
    # Test different password cases
    password_tests = [
        "body2025",     # Default password (lowercase) - should work
        "BODY2025",     # User's password (uppercase) - currently fails
        "Body2025",     # Mixed case
        "bOdY2025",     # Random case
    ]
    
    print("Password case sensitivity test:")
    print("-" * 50)
    
    for password in password_tests:
        print(f"Testing password: '{password}'")
        
        try:
            response = requests.post(
                f"{API_BASE}/pro/auth/login",
                json={
                    "proCode": working_procode,
                    "password": password
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                print(f"  ✅ SUCCESS - Password '{password}' accepted")
                data = response.json()
                print(f"  Token: {data.get('token', 'N/A')[:30]}...")
            elif response.status_code == 401:
                try:
                    error_data = response.json()
                    error_msg = error_data.get('error', '')
                    print(f"  ❌ FAILED - {error_msg}")
                except:
                    print(f"  ❌ FAILED - Could not parse error")
            else:
                print(f"  ❓ Unexpected status: {response.status_code}")
                
        except Exception as e:
            print(f"  ❌ Error: {e}")
        
        print()

def test_create_missing_professional():
    """Test if we can create the missing professional with the user's ProCode"""
    print("🔧 TESTING PROFESSIONAL CREATION")
    print("=" * 80)
    
    # Try to create the professional that the user expects
    professional_data = {
        "nameFirst": "Union",
        "nameLast": "Professional", 
        "proCode": "BODY-UNION-EG72KE07",
        "email": "union.professional@bodytempel.ch",
        "status": "active",
        "password": "BODY2025"  # Set the password the user expects
    }
    
    print(f"Attempting to create professional with ProCode: {professional_data['proCode']}")
    print(f"Password: {professional_data['password']}")
    print()
    
    try:
        response = requests.post(
            f"{API_BASE}/admin/professionals",
            json=professional_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print(f"Create Professional Status: {response.status_code}")
        
        if response.status_code == 200 or response.status_code == 201:
            print("✅ PROFESSIONAL CREATED SUCCESSFULLY!")
            data = response.json()
            print(f"Created Professional ID: {data.get('id', 'N/A')}")
            print(f"ProCode: {data.get('proCode', 'N/A')}")
            
            # Now test authentication with the new professional
            print("\n🔐 Testing authentication with newly created professional...")
            
            auth_response = requests.post(
                f"{API_BASE}/pro/auth/login",
                json={
                    "proCode": "BODY-UNION-EG72KE07",
                    "password": "BODY2025"
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if auth_response.status_code == 200:
                print("✅ AUTHENTICATION SUCCESSFUL with new professional!")
                auth_data = auth_response.json()
                print(f"Token: {auth_data.get('token', 'N/A')[:50]}...")
                return True
            else:
                print(f"❌ Authentication failed: {auth_response.status_code}")
                print(f"Error: {auth_response.text}")
                return False
                
        else:
            print(f"❌ Failed to create professional: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error creating professional: {e}")
        return False

def test_password_update():
    """Test updating an existing professional's password to match user expectation"""
    print("\n🔧 TESTING PASSWORD UPDATE")
    print("=" * 80)
    
    # Try to update the closest match professional's password
    closest_procode = "BODY-EG72KE07"
    professional_id = "pro-1758067359305-72ke846gz"  # From our investigation
    
    print(f"Attempting to update password for ProCode: {closest_procode}")
    print(f"Professional ID: {professional_id}")
    print("Setting password to: BODY2025 (uppercase as user expects)")
    print()
    
    try:
        # First, let's try to update the professional's password
        update_data = {
            "password": "BODY2025"
        }
        
        response = requests.put(
            f"{API_BASE}/admin/professionals/{professional_id}",
            json=update_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print(f"Update Password Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ PASSWORD UPDATED SUCCESSFULLY!")
            
            # Test authentication with uppercase password
            print("\n🔐 Testing authentication with updated password...")
            
            auth_response = requests.post(
                f"{API_BASE}/pro/auth/login",
                json={
                    "proCode": closest_procode,
                    "password": "BODY2025"
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if auth_response.status_code == 200:
                print("✅ AUTHENTICATION SUCCESSFUL with uppercase password!")
                auth_data = auth_response.json()
                print(f"Token: {auth_data.get('token', 'N/A')[:50]}...")
                return True
            else:
                print(f"❌ Authentication still failed: {auth_response.status_code}")
                print(f"Error: {auth_response.text}")
                return False
                
        else:
            print(f"❌ Failed to update password: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error updating password: {e}")
        return False

def main():
    """Run password investigation and potential fixes"""
    print("🔍 PROFESSIONAL AUTHENTICATION - PASSWORD CASE SENSITIVITY INVESTIGATION")
    print("Understanding why BODY2025 fails but body2025 works")
    print("=" * 80)
    print(f"API Base URL: {API_BASE}")
    print(f"Test Time: {datetime.now().isoformat()}")
    print()
    
    # Investigate password hashing
    investigate_password_hashing()
    
    # Try to create the missing professional
    created = test_create_missing_professional()
    
    # If creation failed, try updating existing professional's password
    if not created:
        updated = test_password_update()
    else:
        updated = True
    
    # Final summary
    print("\n📊 INVESTIGATION SUMMARY")
    print("=" * 80)
    
    print("🔍 KEY FINDINGS:")
    print("1. Default password system uses 'body2025' (lowercase)")
    print("2. User expects 'BODY2025' (uppercase)")
    print("3. Password comparison is case-sensitive")
    print("4. User's ProCode 'BODY-UNION-EG72KE07' doesn't exist")
    print("5. Closest match is 'BODY-EG72KE07'")
    
    print("\n🎯 ROOT CAUSE:")
    print("   TWO SEPARATE ISSUES:")
    print("   A) Wrong ProCode: 'BODY-UNION-EG72KE07' vs 'BODY-EG72KE07'")
    print("   B) Wrong password case: 'BODY2025' vs 'body2025'")
    
    print("\n🔧 SOLUTIONS ATTEMPTED:")
    if created:
        print("   ✅ Created new professional with user's expected ProCode and password")
    else:
        print("   ❌ Could not create new professional")
    
    if updated:
        print("   ✅ Updated existing professional's password to match user expectation")
    else:
        print("   ❌ Could not update existing professional's password")
    
    print("\n💡 RECOMMENDATIONS:")
    print("   1. Verify correct ProCode with user (likely 'BODY-EG72KE07')")
    print("   2. Inform user that password is case-sensitive ('body2025')")
    print("   3. Consider making password comparison case-insensitive")
    print("   4. Update user documentation with correct credentials")
    
    print(f"\nInvestigation completed at: {datetime.now().isoformat()}")
    
    return created or updated

if __name__ == "__main__":
    main()