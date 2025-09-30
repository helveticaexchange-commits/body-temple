#!/usr/bin/env python3
"""
🎯 MARIE DUBOIS CREDIT BALANCE FIX TESTING
Testing the fix for Marie Dubois showing 0h instead of 31h credits.

This test verifies that all three authentication endpoints now return 
the correct credit balance of 31h for Marie Dubois (BODY-MD78AB12).
"""

import requests
import json
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

# Marie Dubois credentials
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def test_marie_credits_fix():
    """Test Marie Dubois credit balance fix across all authentication endpoints"""
    
    print("🎯 MARIE DUBOIS CREDIT BALANCE FIX TESTING")
    print("=" * 60)
    
    results = {
        "login_test": False,
        "verify_test": False,
        "dashboard_test": False,
        "consistency_check": False,
        "marie_token": None,
        "credit_values": {}
    }
    
    try:
        # TEST 1: Authentication API - Login with Marie's credentials
        print("\n1️⃣ TESTING /api/pro/auth/login with Marie's credentials")
        print(f"   ProCode: {MARIE_CREDENTIALS['proCode']}")
        print(f"   Password: {MARIE_CREDENTIALS['password']}")
        
        login_response = requests.post(
            f"{API_BASE}/pro/auth/login",
            json=MARIE_CREDENTIALS,
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"   Status: {login_response.status_code}")
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            
            if login_data.get('success') and 'token' in login_data:
                results["marie_token"] = login_data['token']
                marie_credits_login = login_data.get('professional', {}).get('ledgerBalanceHours', 0)
                results["credit_values"]["login"] = marie_credits_login
                
                print(f"   ✅ Login successful!")
                print(f"   📊 Credits from login: {marie_credits_login}h")
                
                if marie_credits_login == 31:
                    print(f"   🎉 CORRECT! Marie shows 31h credits (not 0h)")
                    results["login_test"] = True
                else:
                    print(f"   ❌ WRONG! Marie shows {marie_credits_login}h credits (expected 31h)")
                    
            else:
                print(f"   ❌ Login failed: {login_data}")
        else:
            print(f"   ❌ Login request failed: {login_response.text}")
            
        # TEST 2: Token Verification API
        if results["marie_token"]:
            print("\n2️⃣ TESTING /api/pro/auth/verify with Marie's JWT token")
            
            verify_response = requests.post(
                f"{API_BASE}/pro/auth/verify",
                headers={
                    'Authorization': f'Bearer {results["marie_token"]}',
                    'Content-Type': 'application/json'
                }
            )
            
            print(f"   Status: {verify_response.status_code}")
            
            if verify_response.status_code == 200:
                verify_data = verify_response.json()
                
                if verify_data.get('valid'):
                    marie_credits_verify_ledger = verify_data.get('professional', {}).get('ledgerBalanceHours', 0)
                    marie_credits_verify_credits = verify_data.get('professional', {}).get('credits', 0)
                    
                    results["credit_values"]["verify_ledger"] = marie_credits_verify_ledger
                    results["credit_values"]["verify_credits"] = marie_credits_verify_credits
                    
                    print(f"   ✅ Token verification successful!")
                    print(f"   📊 Credits from verify (ledgerBalanceHours): {marie_credits_verify_ledger}h")
                    print(f"   📊 Credits from verify (credits): {marie_credits_verify_credits}h")
                    
                    if marie_credits_verify_ledger == 31 and marie_credits_verify_credits == 31:
                        print(f"   🎉 CORRECT! Both credit fields show 31h")
                        results["verify_test"] = True
                    else:
                        print(f"   ❌ WRONG! Expected both to be 31h")
                        
                else:
                    print(f"   ❌ Token verification failed: {verify_data}")
            else:
                print(f"   ❌ Verify request failed: {verify_response.text}")
        else:
            print("\n2️⃣ SKIPPING token verification (no token from login)")
            
        # TEST 3: Dashboard Data API
        if results["marie_token"]:
            print("\n3️⃣ TESTING /api/pro/dashboard/data with Marie's JWT token")
            
            dashboard_response = requests.get(
                f"{API_BASE}/pro/dashboard/data",
                headers={
                    'Authorization': f'Bearer {results["marie_token"]}',
                    'Content-Type': 'application/json'
                }
            )
            
            print(f"   Status: {dashboard_response.status_code}")
            
            if dashboard_response.status_code == 200:
                dashboard_data = dashboard_response.json()
                
                marie_credits_dashboard_ledger = dashboard_data.get('professional', {}).get('ledgerBalanceHours', 0)
                marie_credits_dashboard_stats = dashboard_data.get('stats', {}).get('availableCredits', 0)
                
                results["credit_values"]["dashboard_ledger"] = marie_credits_dashboard_ledger
                results["credit_values"]["dashboard_stats"] = marie_credits_dashboard_stats
                
                print(f"   ✅ Dashboard data retrieved!")
                print(f"   📊 Credits from dashboard (professional.ledgerBalanceHours): {marie_credits_dashboard_ledger}h")
                print(f"   📊 Credits from dashboard (stats.availableCredits): {marie_credits_dashboard_stats}h")
                
                if marie_credits_dashboard_ledger == 31 and marie_credits_dashboard_stats == 31:
                    print(f"   🎉 CORRECT! Both dashboard credit fields show 31h")
                    results["dashboard_test"] = True
                else:
                    print(f"   ❌ WRONG! Expected both to be 31h")
                    
            else:
                print(f"   ❌ Dashboard request failed: {dashboard_response.text}")
        else:
            print("\n3️⃣ SKIPPING dashboard data (no token from login)")
            
        # TEST 4: Consistency Check
        print("\n4️⃣ CONSISTENCY CHECK - All endpoints should return identical credit values")
        
        credit_values = list(results["credit_values"].values())
        unique_values = set(credit_values)
        
        print(f"   Credit values across all endpoints: {results['credit_values']}")
        
        if len(unique_values) == 1 and 31 in unique_values:
            print(f"   🎉 PERFECT CONSISTENCY! All endpoints return 31h credits")
            results["consistency_check"] = True
        elif len(unique_values) == 1:
            print(f"   ⚠️ CONSISTENT but WRONG! All endpoints return {list(unique_values)[0]}h (expected 31h)")
        else:
            print(f"   ❌ INCONSISTENT! Different endpoints return different values")
            
    except Exception as e:
        print(f"❌ CRITICAL ERROR during testing: {str(e)}")
        
    # FINAL RESULTS
    print("\n" + "=" * 60)
    print("🏆 MARIE DUBOIS CREDIT BALANCE FIX - FINAL RESULTS")
    print("=" * 60)
    
    tests_passed = sum([
        results["login_test"],
        results["verify_test"], 
        results["dashboard_test"],
        results["consistency_check"]
    ])
    
    total_tests = 4
    success_rate = (tests_passed / total_tests) * 100
    
    print(f"📊 TESTS PASSED: {tests_passed}/{total_tests} ({success_rate:.1f}% success rate)")
    print()
    
    # Individual test results
    status_login = "✅ PASS" if results["login_test"] else "❌ FAIL"
    status_verify = "✅ PASS" if results["verify_test"] else "❌ FAIL"
    status_dashboard = "✅ PASS" if results["dashboard_test"] else "❌ FAIL"
    status_consistency = "✅ PASS" if results["consistency_check"] else "❌ FAIL"
    
    print(f"{status_login} - /api/pro/auth/login returns ledgerBalanceHours: 31")
    print(f"{status_verify} - /api/pro/auth/verify returns ledgerBalanceHours: 31 and credits: 31")
    print(f"{status_dashboard} - /api/pro/dashboard/data returns professional.ledgerBalanceHours: 31 and stats.availableCredits: 31")
    print(f"{status_consistency} - All values consistent across endpoints")
    
    print()
    if success_rate == 100:
        print("🎉 MARIE DUBOIS CREDIT BALANCE FIX SUCCESSFUL!")
        print("   All authentication endpoints now correctly return 31h credits")
        print("   Dashboard should display '31h' instead of '0h'")
    elif success_rate >= 75:
        print("⚠️ MARIE DUBOIS CREDIT BALANCE FIX PARTIALLY WORKING")
        print("   Most endpoints working but some issues remain")
    else:
        print("❌ MARIE DUBOIS CREDIT BALANCE FIX FAILED")
        print("   Critical issues still present - fix needs more work")
        
    return results

if __name__ == "__main__":
    test_marie_credits_fix()