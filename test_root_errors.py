#!/usr/bin/env python3
"""
Quick test to verify no "Root Not Found" errors in admin endpoints
"""

import requests

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_no_root_errors():
    """Test that admin endpoints don't return 'Root Not Found' errors"""
    
    endpoints_to_test = [
        "/admin/overview",
        "/admin/bookings", 
        "/admin/therapists",
        "/admin/rooms",
        "/admin/packs",
        "/admin/giftcards", 
        "/admin/services",
        "/admin/configuration",
        "/admin/packs/categories"
    ]
    
    print("🔍 TESTING FOR 'ROOT NOT FOUND' ERRORS")
    print("=" * 50)
    
    root_errors = 0
    working_endpoints = 0
    
    for endpoint in endpoints_to_test:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", headers=HEADERS)
            
            if response.status_code == 200:
                working_endpoints += 1
                print(f"✅ {endpoint} - Working (200)")
            elif "root not found" in response.text.lower():
                root_errors += 1
                print(f"❌ {endpoint} - ROOT NOT FOUND ERROR")
            else:
                print(f"⚠️ {endpoint} - HTTP {response.status_code} (not root error)")
                
        except Exception as e:
            print(f"❌ {endpoint} - Exception: {str(e)}")
    
    print("=" * 50)
    print(f"✅ WORKING ENDPOINTS: {working_endpoints}/{len(endpoints_to_test)}")
    print(f"❌ ROOT NOT FOUND ERRORS: {root_errors}")
    
    if root_errors == 0:
        print("🎉 SUCCESS: No 'Root Not Found' errors detected!")
        return True
    else:
        print("🚨 ISSUE: Root Not Found errors still present")
        return False

if __name__ == "__main__":
    test_no_root_errors()