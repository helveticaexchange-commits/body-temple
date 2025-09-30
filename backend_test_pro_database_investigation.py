#!/usr/bin/env python3
"""
Professional Database Investigation
Check what professionals exist in the database and their ProCodes
"""

import requests
import json
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_admin_professionals_endpoint():
    """Test the admin professionals endpoint to see what professionals exist"""
    print("🔍 INVESTIGATING PROFESSIONALS DATABASE")
    print("=" * 80)
    
    try:
        # Try to get all professionals from admin endpoint
        response = requests.get(
            f"{API_BASE}/admin/professionals",
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print(f"Admin Professionals Endpoint Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ PROFESSIONALS DATA RETRIEVED!")
            
            if isinstance(data, list):
                professionals = data
            elif isinstance(data, dict) and 'professionals' in data:
                professionals = data['professionals']
            else:
                professionals = []
            
            print(f"Total professionals found: {len(professionals)}")
            
            if professionals:
                print("\nPROFESSIONALS IN DATABASE:")
                print("-" * 50)
                
                for i, prof in enumerate(professionals, 1):
                    print(f"\n{i}. Professional ID: {prof.get('id', 'N/A')}")
                    print(f"   ProCode: {prof.get('proCode', 'N/A')}")
                    print(f"   Name: {prof.get('nameFirst', 'N/A')} {prof.get('nameLast', 'N/A')}")
                    print(f"   Email: {prof.get('email', 'N/A')}")
                    print(f"   Status: {prof.get('status', 'N/A')}")
                    print(f"   Has Password: {'Yes' if prof.get('password') else 'No (uses default)'}")
                    
                    # Check if this is our target professional
                    if prof.get('proCode') == 'BODY-UNION-EG72KE07':
                        print(f"   🎯 THIS IS THE TARGET PROFESSIONAL!")
                        print(f"   Full data: {json.dumps(prof, indent=6, default=str)}")
                
                return professionals
            else:
                print("No professionals found in database")
                return []
        else:
            print(f"❌ Failed to retrieve professionals: {response.status_code}")
            print(f"Response: {response.text}")
            return []
            
    except Exception as e:
        print(f"❌ Error retrieving professionals: {e}")
        return []

def test_professionals_endpoint():
    """Test the public professionals endpoint"""
    print("\n🔍 TESTING PUBLIC PROFESSIONALS ENDPOINT")
    print("=" * 80)
    
    try:
        response = requests.get(
            f"{API_BASE}/professionals",
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print(f"Public Professionals Endpoint Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ PUBLIC PROFESSIONALS DATA RETRIEVED!")
            print(f"Total professionals found: {len(data)}")
            
            if data:
                print("\nPUBLIC PROFESSIONALS:")
                print("-" * 50)
                
                for i, prof in enumerate(data, 1):
                    print(f"\n{i}. Professional ID: {prof.get('id', 'N/A')}")
                    print(f"   ProCode: {prof.get('proCode', 'N/A')}")
                    print(f"   Name: {prof.get('nameFirst', 'N/A')} {prof.get('nameLast', 'N/A')}")
                    print(f"   Status: {prof.get('status', 'N/A')}")
                    
            return data
        else:
            print(f"❌ Failed to retrieve public professionals: {response.status_code}")
            print(f"Response: {response.text}")
            return []
            
    except Exception as e:
        print(f"❌ Error retrieving public professionals: {e}")
        return []

def test_with_found_professionals(professionals):
    """Test authentication with professionals found in database"""
    if not professionals:
        print("\n⚠️ No professionals found to test with")
        return
    
    print("\n🔐 TESTING AUTHENTICATION WITH FOUND PROFESSIONALS")
    print("=" * 80)
    
    default_passwords = ["body2025", "BODY2025", "Body2025"]
    
    for prof in professionals[:3]:  # Test first 3 professionals
        procode = prof.get('proCode')
        if not procode:
            continue
            
        print(f"\nTesting Professional: {procode}")
        print(f"Name: {prof.get('nameFirst', 'N/A')} {prof.get('nameLast', 'N/A')}")
        print(f"Status: {prof.get('status', 'N/A')}")
        print("-" * 50)
        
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
                    print(f"    ✅ SUCCESS!")
                    data = response.json()
                    print(f"    Token received: {data.get('token', 'N/A')[:50]}...")
                    print(f"    Professional: {data.get('professional', {}).get('nameFirst', 'N/A')} {data.get('professional', {}).get('nameLast', 'N/A')}")
                    
                    # If this is our target professional, highlight it
                    if procode == 'BODY-UNION-EG72KE07':
                        print(f"    🎯 THIS IS THE TARGET PROFESSIONAL - AUTHENTICATION WORKING!")
                    
                    return True
                    
                elif response.status_code == 401:
                    try:
                        error_data = response.json()
                        error_msg = error_data.get('error', '')
                        if 'suspended' in error_msg.lower() or 'inactive' in error_msg.lower():
                            print(f"    ⚠️ Account suspended/inactive")
                        else:
                            print(f"    ❌ Auth failed: {error_msg}")
                    except:
                        print(f"    ❌ Auth failed (could not parse error)")
                else:
                    print(f"    ❓ Unexpected status: {response.status_code}")
                    
            except Exception as e:
                print(f"    ❌ Error: {e}")
    
    return False

def check_database_seeding():
    """Check if the database has been properly seeded with professionals"""
    print("\n🌱 CHECKING DATABASE SEEDING")
    print("=" * 80)
    
    # Check various endpoints to see if data exists
    endpoints_to_check = [
        ("/admin/rooms", "Rooms"),
        ("/admin/propacks", "Professional Packs"),
        ("/admin/probookings", "Professional Bookings"),
    ]
    
    for endpoint, name in endpoints_to_check:
        try:
            response = requests.get(
                f"{API_BASE}{endpoint}",
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            print(f"{name} endpoint ({endpoint}): Status {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    count = len(data)
                elif isinstance(data, dict):
                    # Try to find count in various possible keys
                    count = len(data.get('data', data.get('items', data.get('results', []))))
                else:
                    count = "Unknown"
                
                print(f"  Data count: {count}")
            else:
                print(f"  Error: {response.text[:100]}")
                
        except Exception as e:
            print(f"  Error checking {name}: {e}")

def main():
    """Run all investigation tests"""
    print("🔍 PROFESSIONAL DATABASE INVESTIGATION")
    print("Testing to find why BODY-UNION-EG72KE07 authentication is failing")
    print("=" * 80)
    print(f"API Base URL: {API_BASE}")
    print(f"Test Time: {datetime.now().isoformat()}")
    print()
    
    # Check database seeding
    check_database_seeding()
    
    # Test admin professionals endpoint
    professionals = test_admin_professionals_endpoint()
    
    # Test public professionals endpoint
    public_professionals = test_professionals_endpoint()
    
    # Test authentication with found professionals
    if professionals:
        success = test_with_found_professionals(professionals)
    else:
        success = False
    
    # Summary
    print("\n📊 INVESTIGATION SUMMARY")
    print("=" * 80)
    
    if professionals:
        print(f"✅ Found {len(professionals)} professionals in database")
        
        target_found = any(p.get('proCode') == 'BODY-UNION-EG72KE07' for p in professionals)
        if target_found:
            print("✅ Target professional BODY-UNION-EG72KE07 found in database")
            target_prof = next(p for p in professionals if p.get('proCode') == 'BODY-UNION-EG72KE07')
            print(f"   Status: {target_prof.get('status', 'N/A')}")
            print(f"   Name: {target_prof.get('nameFirst', 'N/A')} {target_prof.get('nameLast', 'N/A')}")
        else:
            print("❌ Target professional BODY-UNION-EG72KE07 NOT found in database")
            print("Available ProCodes:")
            for p in professionals:
                print(f"   - {p.get('proCode', 'N/A')}")
    else:
        print("❌ No professionals found in database")
        print("This suggests the professional module database seeding may not have run")
    
    if success:
        print("✅ Authentication working with at least one professional")
    else:
        print("❌ Authentication not working with any found professionals")
    
    print(f"\nInvestigation completed at: {datetime.now().isoformat()}")
    
    return professionals

if __name__ == "__main__":
    main()