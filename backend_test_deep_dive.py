#!/usr/bin/env python3
"""
🚨 DEEP DIVE INVESTIGATION - CREDIT LEDGER ANALYSIS
The manual adjustments appear to be applied but don't change the credit balance.
This suggests either:
1. Adjustments are not being saved to the ledger
2. The calculation logic is not including adjustments
3. There's a caching issue

Let's investigate the actual ledger entries and calculation logic.
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_PROCODE = "BODY-MD78AB12"
MARIE_DB_ID = "pro-marie-dubois"
MARIE_PASSWORD = "body2025"

def deep_dive_credit_investigation():
    """Deep investigation of credit ledger and calculation logic"""
    
    print("🚨 DEEP DIVE INVESTIGATION - CREDIT LEDGER ANALYSIS")
    print("=" * 70)
    
    # 1. MULTIPLE ADJUSTMENT TESTS
    print("1. 🔧 MULTIPLE ADJUSTMENT TESTS")
    print("-" * 40)
    
    # Test multiple adjustments to see if any take effect
    adjustments = [
        {"deltaHours": 5, "reason": "ADJUSTMENT", "note": "Test +5h adjustment"},
        {"deltaHours": -3, "reason": "REFUND", "note": "Test -3h refund"},
        {"deltaHours": 2, "reason": "PROMO", "note": "Test +2h promo"},
    ]
    
    print("Testing multiple adjustments to see if any affect the balance:")
    
    for i, adjustment in enumerate(adjustments, 1):
        try:
            print(f"\n   Test {i}: {adjustment['deltaHours']:+}h ({adjustment['reason']})")
            
            # Apply adjustment
            adjustment_response = requests.post(
                f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits",
                json=adjustment
            )
            
            if adjustment_response.status_code == 200:
                print(f"   ✅ Adjustment applied successfully")
                
                # Check credits immediately after
                login_data = {"proCode": MARIE_PROCODE, "password": MARIE_PASSWORD}
                login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
                
                if login_response.status_code == 200:
                    login_result = login_response.json()
                    credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
                    print(f"   📊 Credits after adjustment: {credits}h")
                else:
                    print(f"   ❌ Failed to check credits: {login_response.status_code}")
                    
            else:
                print(f"   ❌ Adjustment failed: {adjustment_response.status_code}")
                print(f"      Response: {adjustment_response.text}")
                
        except Exception as e:
            print(f"   ❌ Adjustment error: {str(e)}")
    
    # 2. CHECK CURRENT CREDIT STATE
    print(f"\n2. 📊 CURRENT CREDIT STATE VERIFICATION")
    print("-" * 50)
    
    try:
        # Get current state from all APIs
        login_data = {"proCode": MARIE_PROCODE, "password": MARIE_PASSWORD}
        login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
        
        if login_response.status_code == 200:
            login_result = login_response.json()
            current_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
            print(f"✅ Current credits: {current_credits}h")
            
            # Also check admin API
            admin_response = requests.get(f"{BASE_URL}/admin/professionals")
            if admin_response.status_code == 200:
                professionals = admin_response.json()
                marie = next((pro for pro in professionals if pro.get('id') == MARIE_DB_ID), None)
                if marie:
                    admin_credits = marie.get('ledgerBalanceHours', 0)
                    print(f"✅ Admin API credits: {admin_credits}h")
                    
                    if current_credits == admin_credits:
                        print(f"✅ APIs are synchronized")
                    else:
                        print(f"❌ API synchronization issue: Pro={current_credits}h, Admin={admin_credits}h")
                        
        else:
            print(f"❌ Failed to get current credits: {login_response.status_code}")
            
    except Exception as e:
        print(f"❌ Credit verification error: {str(e)}")
    
    # 3. TEST LARGE ADJUSTMENT
    print(f"\n3. 🎯 LARGE ADJUSTMENT TEST")
    print("-" * 40)
    
    try:
        # Try a large adjustment that should be very noticeable
        large_adjustment = {
            "deltaHours": -10,
            "reason": "ADJUSTMENT", 
            "note": "Large test adjustment to verify ledger functionality"
        }
        
        print(f"Applying large adjustment: {large_adjustment['deltaHours']:+}h")
        
        adjustment_response = requests.post(
            f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits",
            json=large_adjustment
        )
        
        if adjustment_response.status_code == 200:
            print(f"✅ Large adjustment applied successfully")
            
            # Check credits after large adjustment
            login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
            
            if login_response.status_code == 200:
                login_result = login_response.json()
                credits_after_large = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
                print(f"📊 Credits after large adjustment: {credits_after_large}h")
                
                # Reverse the large adjustment
                reverse_adjustment = {
                    "deltaHours": 10,
                    "reason": "ADJUSTMENT",
                    "note": "Reversing large test adjustment"
                }
                
                reverse_response = requests.post(
                    f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits",
                    json=reverse_adjustment
                )
                
                if reverse_response.status_code == 200:
                    print(f"✅ Reversed large adjustment")
                    
                    # Check final credits
                    final_login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
                    if final_login_response.status_code == 200:
                        final_result = final_login_response.json()
                        final_credits = final_result.get('professional', {}).get('ledgerBalanceHours', 0)
                        print(f"📊 Final credits after reversal: {final_credits}h")
                        
            else:
                print(f"❌ Failed to check credits after large adjustment: {login_response.status_code}")
                
        else:
            print(f"❌ Large adjustment failed: {adjustment_response.status_code}")
            print(f"   Response: {adjustment_response.text}")
            
    except Exception as e:
        print(f"❌ Large adjustment error: {str(e)}")
    
    # 4. INVESTIGATION SUMMARY
    print(f"\n4. 🎯 INVESTIGATION SUMMARY")
    print("-" * 40)
    
    print("FINDINGS:")
    print("1. Multiple small adjustments tested")
    print("2. Large adjustment (-10h/+10h) tested")
    print("3. API synchronization verified")
    print()
    print("POSSIBLE ISSUES:")
    print("1. Credit adjustments not being saved to proCreditLedger")
    print("2. calculateProfessionalCredits() not including adjustment entries")
    print("3. Professional ID mismatch between adjustment API and calculation")
    print("4. Database transaction issues")
    print()
    print("NEXT STEPS:")
    print("1. Check if adjustment endpoint is using correct professional ID")
    print("2. Verify proCreditLedger entries are being created")
    print("3. Review calculateProfessionalCredits() logic for adjustment types")
    
    # 5. FINAL CREDIT CHECK
    print(f"\n5. 📊 FINAL CREDIT STATE")
    print("-" * 30)
    
    try:
        login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
        if login_response.status_code == 200:
            login_result = login_response.json()
            final_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
            print(f"✅ Final credit balance: {final_credits}h")
            
            # Check if this matches user's expectation
            if final_credits == 36:
                print(f"🎯 MATCHES USER'S EXPECTED ADMIN VALUE")
            elif final_credits == 37:
                print(f"🎯 MATCHES USER'S REPORTED PRO DASHBOARD VALUE")
            else:
                print(f"❓ Different from user's reported values (36h admin, 37h pro)")
                
        else:
            print(f"❌ Failed final credit check: {login_response.status_code}")
            
    except Exception as e:
        print(f"❌ Final credit check error: {str(e)}")
    
    print(f"\n" + "=" * 70)
    print("🚨 DEEP DIVE INVESTIGATION COMPLETED")

if __name__ == "__main__":
    deep_dive_credit_investigation()