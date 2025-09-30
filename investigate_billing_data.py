#!/usr/bin/env python3
"""
Professional Billing System - Data Investigation and Setup
"""

import requests
import json
import sys

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def get_auth_token():
    """Get authentication token"""
    response = requests.post(
        f"{BASE_URL}/pro/auth/login",
        json=MARIE_CREDENTIALS,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        data = response.json()
        return data.get('token')
    return None

def investigate_professional_data():
    """Investigate what professional data exists"""
    print("🔍 INVESTIGATING PROFESSIONAL DATA...")
    
    token = get_auth_token()
    if not token:
        print("❌ Could not get auth token")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Check credit history in detail
    print("\n💳 DETAILED CREDIT HISTORY INVESTIGATION:")
    response = requests.get(f"{BASE_URL}/pro/billing/credit-history", headers=headers)
    if response.status_code == 200:
        data = response.json()
        entries = data.get('entries', [])
        print(f"Found {len(entries)} credit ledger entries")
        
        if entries:
            print("\nFirst few entries:")
            for i, entry in enumerate(entries[:3]):
                print(f"Entry {i+1}:")
                for key, value in entry.items():
                    print(f"  {key}: {value}")
                print()
    
    # Check if there are any pro packs available
    print("\n📦 CHECKING PRO PACKS:")
    try:
        response = requests.get(f"{BASE_URL}/admin/pro-packs", headers=headers)
        if response.status_code == 200:
            packs = response.json()
            print(f"Found {len(packs)} pro packs")
            for pack in packs[:3]:
                print(f"  Pack: {pack.get('name')} - {pack.get('hoursIncluded')}h - CHF {pack.get('priceCHF')}")
        else:
            print(f"Pro packs endpoint returned: {response.status_code}")
    except:
        print("Pro packs endpoint not accessible")
    
    # Check if there are any purchases
    print("\n🛒 CHECKING PRO PURCHASES:")
    try:
        response = requests.get(f"{BASE_URL}/admin/pro-purchases", headers=headers)
        if response.status_code == 200:
            purchases = response.json()
            print(f"Found {len(purchases)} purchases")
            for purchase in purchases[:3]:
                print(f"  Purchase: {purchase.get('id')} - Pack: {purchase.get('packId')} - Date: {purchase.get('purchaseDate')}")
        else:
            print(f"Pro purchases endpoint returned: {response.status_code}")
    except:
        print("Pro purchases endpoint not accessible")

def create_test_purchase():
    """Create a test purchase to enable PDF testing"""
    print("\n🛒 CREATING TEST PURCHASE FOR PDF TESTING...")
    
    token = get_auth_token()
    if not token:
        print("❌ Could not get auth token")
        return False
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # First, let's try to create a pro pack if none exist
    test_pack = {
        "name": "Test Pack 10h",
        "type": "hours",
        "hoursIncluded": 10,
        "priceCHF": 400,
        "description": "Test pack for billing system testing"
    }
    
    try:
        # Try to create a pro pack
        response = requests.post(f"{BASE_URL}/admin/pro-packs", json=test_pack, headers=headers)
        if response.status_code in [200, 201]:
            pack_data = response.json()
            pack_id = pack_data.get('id')
            print(f"✅ Created test pro pack: {pack_id}")
            
            # Now create a purchase
            test_purchase = {
                "packId": pack_id,
                "professionalId": "BODY-MD78AB12",  # Marie's ID
                "purchaseDate": "2025-01-15T10:00:00Z",
                "notes": "Test purchase for billing system testing"
            }
            
            response = requests.post(f"{BASE_URL}/admin/pro-purchases", json=test_purchase, headers=headers)
            if response.status_code in [200, 201]:
                purchase_data = response.json()
                print(f"✅ Created test purchase: {purchase_data.get('id')}")
                return True
            else:
                print(f"❌ Failed to create purchase: {response.status_code} - {response.text}")
        else:
            print(f"❌ Failed to create pro pack: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"❌ Error creating test data: {str(e)}")
    
    return False

def main():
    """Main investigation function"""
    print("🔍 PROFESSIONAL BILLING SYSTEM - DATA INVESTIGATION")
    print("=" * 60)
    
    investigate_professional_data()
    
    # Try to create test data for PDF testing
    if create_test_purchase():
        print("\n✅ Test data created successfully!")
        print("You can now run the main billing tests again to test PDF generation.")
    else:
        print("\n⚠️ Could not create test data for PDF testing.")
        print("PDF generation tests will be skipped.")

if __name__ == "__main__":
    main()