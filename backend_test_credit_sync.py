#!/usr/bin/env python3
"""
🚨 URGENT: Credit Synchronization Bug Investigation
Backend testing for Marie Dubois credit synchronization issue

PROBLEM REPORTED:
- Admin panel shows 37h (31h + 2 manual adjustments = 37h)
- Pro Dashboard shows 31h (not updated)
- Manual adjustments not reflecting in Pro Dashboard

INVESTIGATION PLAN:
1. Check proCreditLedger collection for Marie Dubois
2. Compare Admin API vs Pro API responses
3. Test calculateProfessionalCredits function
4. Test real-time synchronization
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_DUBOIS_ID = "pro-marie-dubois"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def test_credit_synchronization():
    """Test credit synchronization between Admin and Pro APIs"""
    print("🚨 URGENT: CREDIT SYNCHRONIZATION BUG INVESTIGATION")
    print("=" * 80)
    
    results = {
        "database_check": False,
        "admin_api_credits": 0,
        "pro_login_credits": 0,
        "pro_verify_credits": 0,
        "pro_dashboard_credits": 0,
        "synchronization_working": False
    }
    
    try:
        # 1. CHECK ADMIN API - Should show 37h
        print("\n1. 🔍 TESTING ADMIN API (/api/admin/professionals)")
        admin_response = requests.get(f"{BASE_URL}/admin/professionals")
        
        if admin_response.status_code == 200:
            professionals = admin_response.json()
            marie = next((p for p in professionals if p.get('id') == MARIE_DUBOIS_ID), None)
            
            if marie:
                admin_credits = marie.get('ledgerBalanceHours', 0)
                results["admin_api_credits"] = admin_credits
                print(f"   ✅ Admin API Response: {admin_credits}h credits for Marie Dubois")
                print(f"   📊 Marie's Admin Data: {json.dumps(marie, indent=2, default=str)}")
                
                if admin_credits == 37:
                    print("   🎯 EXPECTED: Admin shows 37h (31h + 2 adjustments)")
                    results["database_check"] = True
                elif admin_credits == 31:
                    print("   ⚠️  ISSUE: Admin shows 31h (adjustments not applied)")
                else:
                    print(f"   ❌ UNEXPECTED: Admin shows {admin_credits}h")
            else:
                print(f"   ❌ Marie Dubois not found in admin API (ID: {MARIE_DUBOIS_ID})")
        else:
            print(f"   ❌ Admin API failed: {admin_response.status_code}")
            
        # 2. TEST PRO LOGIN API
        print("\n2. 🔐 TESTING PRO LOGIN API (/api/pro/auth/login)")
        login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=MARIE_CREDENTIALS)
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            pro_credits = login_data.get('professional', {}).get('ledgerBalanceHours', 0)
            results["pro_login_credits"] = pro_credits
            token = login_data.get('token')
            
            print(f"   ✅ Pro Login Response: {pro_credits}h credits for Marie")
            print(f"   🔑 JWT Token: {token[:50]}...")
            
            # 3. TEST PRO VERIFY API
            print("\n3. 🔍 TESTING PRO VERIFY API (/api/pro/auth/verify)")
            headers = {"Authorization": f"Bearer {token}"}
            verify_response = requests.post(f"{BASE_URL}/pro/auth/verify", headers=headers)
            
            if verify_response.status_code == 200:
                verify_data = verify_response.json()
                verify_credits = verify_data.get('professional', {}).get('ledgerBalanceHours', 0)
                results["pro_verify_credits"] = verify_credits
                
                print(f"   ✅ Pro Verify Response: {verify_credits}h credits for Marie")
                print(f"   📊 Verify Data: {json.dumps(verify_data.get('professional', {}), indent=2, default=str)}")
            else:
                print(f"   ❌ Pro Verify failed: {verify_response.status_code}")
                
            # 4. TEST PRO DASHBOARD API
            print("\n4. 📊 TESTING PRO DASHBOARD API (/api/pro/dashboard/data)")
            dashboard_response = requests.get(f"{BASE_URL}/pro/dashboard/data", headers=headers)
            
            if dashboard_response.status_code == 200:
                dashboard_data = dashboard_response.json()
                dashboard_credits = dashboard_data.get('professional', {}).get('ledgerBalanceHours', 0)
                results["pro_dashboard_credits"] = dashboard_credits
                
                print(f"   ✅ Pro Dashboard Response: {dashboard_credits}h credits for Marie")
                print(f"   📊 Dashboard Data: {json.dumps(dashboard_data.get('professional', {}), indent=2, default=str)}")
            else:
                print(f"   ❌ Pro Dashboard failed: {dashboard_response.status_code}")
                
        else:
            print(f"   ❌ Pro Login failed: {login_response.status_code}")
            print(f"   📝 Response: {login_response.text}")
            
        # 5. ANALYZE SYNCHRONIZATION
        print("\n5. 🔄 SYNCHRONIZATION ANALYSIS")
        print("=" * 50)
        
        admin_credits = results["admin_api_credits"]
        pro_login_credits = results["pro_login_credits"]
        pro_verify_credits = results["pro_verify_credits"]
        pro_dashboard_credits = results["pro_dashboard_credits"]
        
        print(f"Admin API Credits:     {admin_credits}h")
        print(f"Pro Login Credits:     {pro_login_credits}h")
        print(f"Pro Verify Credits:    {pro_verify_credits}h")
        print(f"Pro Dashboard Credits: {pro_dashboard_credits}h")
        
        # Check if all APIs return the same value
        all_credits = [admin_credits, pro_login_credits, pro_verify_credits, pro_dashboard_credits]
        unique_credits = set(all_credits)
        
        if len(unique_credits) == 1:
            credit_value = list(unique_credits)[0]
            results["synchronization_working"] = True
            print(f"\n✅ SYNCHRONIZATION WORKING: All APIs return {credit_value}h")
            
            if credit_value == 37:
                print("🎯 SUCCESS: Manual adjustments are reflected correctly (37h)")
            elif credit_value == 31:
                print("⚠️  ISSUE: Manual adjustments not applied (still showing 31h)")
            else:
                print(f"❓ UNEXPECTED: All APIs show {credit_value}h")
        else:
            print(f"\n❌ SYNCHRONIZATION BROKEN: APIs return different values")
            print(f"   Unique values found: {sorted(unique_credits)}")
            
            # Identify which APIs are out of sync
            if admin_credits != pro_login_credits:
                print(f"   🔥 CRITICAL: Admin ({admin_credits}h) ≠ Pro Login ({pro_login_credits}h)")
            if pro_login_credits != pro_verify_credits:
                print(f"   🔥 CRITICAL: Pro Login ({pro_login_credits}h) ≠ Pro Verify ({pro_verify_credits}h)")
            if pro_verify_credits != pro_dashboard_credits:
                print(f"   🔥 CRITICAL: Pro Verify ({pro_verify_credits}h) ≠ Pro Dashboard ({pro_dashboard_credits}h)")
                
        # 6. DIRECT DATABASE INVESTIGATION
        print("\n6. 🗄️  DATABASE INVESTIGATION RECOMMENDATIONS")
        print("=" * 50)
        print("To investigate further, check MongoDB directly:")
        print(f"1. Query proCreditLedger collection for professionalId: '{MARIE_DUBOIS_ID}'")
        print("2. Sum all deltaHours values to get total credits")
        print("3. Look for recent ADJUSTMENT entries")
        print("4. Verify calculateProfessionalCredits function logic")
        
        return results
        
    except Exception as e:
        print(f"❌ CRITICAL ERROR: {str(e)}")
        return results

def test_manual_credit_adjustments():
    """Test if manual credit adjustments are properly stored"""
    print("\n7. 🔧 MANUAL CREDIT ADJUSTMENTS TEST")
    print("=" * 50)
    
    try:
        # Test creating a manual adjustment
        print("Testing manual credit adjustment creation...")
        
        adjustment_data = {
            "professionalId": MARIE_DUBOIS_ID,
            "deltaHours": 1.0,
            "type": "ADJUSTMENT",
            "description": "Test manual adjustment for investigation",
            "adminUserId": "test-admin"
        }
        
        response = requests.post(f"{BASE_URL}/admin/professionals/{MARIE_DUBOIS_ID}/credits", json=adjustment_data)
        
        if response.status_code == 200:
            print("✅ Manual adjustment API endpoint working")
            return True
        else:
            print(f"❌ Manual adjustment failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Manual adjustment test error: {str(e)}")
        return False

if __name__ == "__main__":
    print("🚨 BODY TEMPLE - CREDIT SYNCHRONIZATION BUG INVESTIGATION")
    print("Testing Marie Dubois credit synchronization issue...")
    print(f"Target: {BASE_URL}")
    print(f"Professional ID: {MARIE_DUBOIS_ID}")
    print(f"ProCode: {MARIE_CREDENTIALS['proCode']}")
    
    # Run main investigation
    results = test_credit_synchronization()
    
    # Test manual adjustments
    adjustment_working = test_manual_credit_adjustments()
    
    # Final summary
    print("\n" + "=" * 80)
    print("🎯 INVESTIGATION SUMMARY")
    print("=" * 80)
    
    if results["synchronization_working"]:
        if results["admin_api_credits"] == 37:
            print("✅ SUCCESS: Credit synchronization working correctly (37h)")
            print("   Manual adjustments are properly reflected across all APIs")
        else:
            print(f"⚠️  PARTIAL: APIs synchronized but showing {results['admin_api_credits']}h instead of expected 37h")
            print("   Manual adjustments may not be applied correctly")
    else:
        print("❌ CRITICAL BUG CONFIRMED: Credit synchronization broken")
        print("   Different APIs returning different credit values")
        
    print(f"\nAdmin API:     {results['admin_api_credits']}h")
    print(f"Pro Login:     {results['pro_login_credits']}h")
    print(f"Pro Verify:    {results['pro_verify_credits']}h")
    print(f"Pro Dashboard: {results['pro_dashboard_credits']}h")
    
    if not results["synchronization_working"]:
        print("\n🔧 RECOMMENDED FIXES:")
        print("1. Verify calculateProfessionalCredits function includes ALL ledger entry types")
        print("2. Check if manual ADJUSTMENT entries are properly saved to proCreditLedger")
        print("3. Ensure all Pro APIs use calculateProfessionalCredits consistently")
        print("4. Test database query for Marie's proCreditLedger entries")
        
    print("\n" + "=" * 80)