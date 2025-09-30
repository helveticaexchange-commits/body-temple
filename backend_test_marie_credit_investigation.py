#!/usr/bin/env python3
"""
🚨 CRITICAL PRO DASHBOARD CREDIT BALANCE INVESTIGATION
Marie Dubois (BODY-MD78AB12) Credit Balance Issue

This test investigates why Marie Dubois shows 0h credits on Pro Dashboard 
instead of expected 31h from previous testing results.
"""

import requests
import json
import os
from datetime import datetime

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_marie_credit_investigation():
    """
    Comprehensive investigation of Marie Dubois credit balance issue
    """
    print("🚨 CRITICAL PRO DASHBOARD CREDIT BALANCE INVESTIGATION")
    print("=" * 80)
    
    results = {
        'database_investigation': False,
        'authentication_test': False,
        'dashboard_api_test': False,
        'credit_calculation_test': False,
        'ledger_verification': False
    }
    
    # Test 1: Database Investigation - Check Marie's actual data
    print("\n1️⃣ DATABASE INVESTIGATION - Marie Dubois (BODY-MD78AB12)")
    print("-" * 60)
    
    try:
        # Get all professionals to find Marie
        response = requests.get(f"{API_BASE}/admin/professionals")
        
        if response.status_code == 200:
            professionals = response.json()
            marie = None
            
            # Find Marie Dubois by ProCode
            for pro in professionals:
                if pro.get('proCode') == 'BODY-MD78AB12':
                    marie = pro
                    break
            
            if marie:
                print(f"✅ MARIE FOUND IN DATABASE:")
                print(f"   - ID: {marie.get('id')}")
                print(f"   - Name: {marie.get('nameFirst')} {marie.get('nameLast')}")
                print(f"   - ProCode: {marie.get('proCode')}")
                print(f"   - Status: {marie.get('status')}")
                print(f"   - ledgerBalanceHours: {marie.get('ledgerBalanceHours', 'NOT SET')}")
                print(f"   - Email: {marie.get('email', 'NOT SET')}")
                print(f"   - Created: {marie.get('createdAt')}")
                
                # Check if ledgerBalanceHours field exists and its value
                if 'ledgerBalanceHours' in marie:
                    actual_credits = marie['ledgerBalanceHours']
                    print(f"   - ACTUAL CREDIT BALANCE: {actual_credits}h")
                    
                    if actual_credits == 0:
                        print("   ❌ ISSUE CONFIRMED: Marie has 0h credits in database")
                    else:
                        print(f"   ✅ Marie has {actual_credits}h credits in database")
                else:
                    print("   ❌ CRITICAL: ledgerBalanceHours field missing from Marie's record")
                
                results['database_investigation'] = True
            else:
                print("❌ MARIE NOT FOUND: ProCode 'BODY-MD78AB12' not in database")
                
                # List all ProCodes to see what's available
                print("\n📋 AVAILABLE PROCODES:")
                for pro in professionals[:10]:  # Show first 10
                    print(f"   - {pro.get('proCode')} ({pro.get('nameFirst')} {pro.get('nameLast')})")
        else:
            print(f"❌ Failed to get professionals: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Database investigation error: {str(e)}")
    
    # Test 2: Authentication Test with Marie's credentials
    print("\n2️⃣ AUTHENTICATION TEST - Marie's Credentials")
    print("-" * 60)
    
    try:
        # Test authentication with Marie's ProCode
        auth_data = {
            "proCode": "BODY-MD78AB12",
            "password": "body2025"
        }
        
        response = requests.post(f"{API_BASE}/pro/auth/login", json=auth_data)
        
        if response.status_code == 200:
            auth_result = response.json()
            token = auth_result.get('token')
            professional = auth_result.get('professional', {})
            
            print("✅ AUTHENTICATION SUCCESSFUL")
            print(f"   - Token received: {token[:20]}..." if token else "No token")
            print(f"   - Professional ID: {professional.get('id')}")
            print(f"   - Name: {professional.get('nameFirst')} {professional.get('nameLast')}")
            print(f"   - ProCode: {professional.get('proCode')}")
            print(f"   - ledgerBalanceHours: {professional.get('ledgerBalanceHours', 'NOT SET')}")
            print(f"   - credits: {professional.get('credits', 'NOT SET')}")
            
            results['authentication_test'] = True
            
            # Test 3: Dashboard API Test
            print("\n3️⃣ DASHBOARD API TEST - /api/pro/dashboard/data")
            print("-" * 60)
            
            if token:
                headers = {"Authorization": f"Bearer {token}"}
                dashboard_response = requests.get(f"{API_BASE}/pro/dashboard/data", headers=headers)
                
                if dashboard_response.status_code == 200:
                    dashboard_data = dashboard_response.json()
                    professional_data = dashboard_data.get('professional', {})
                    stats = dashboard_data.get('stats', {})
                    
                    print("✅ DASHBOARD API SUCCESSFUL")
                    print(f"   - Professional ledgerBalanceHours: {professional_data.get('ledgerBalanceHours', 'NOT SET')}")
                    print(f"   - Stats availableCredits: {stats.get('availableCredits', 'NOT SET')}")
                    print(f"   - This Month Bookings: {stats.get('thisMonthBookings', 0)}")
                    print(f"   - Today Bookings: {stats.get('todayBookings', 0)}")
                    print(f"   - Status: {stats.get('status')}")
                    
                    results['dashboard_api_test'] = True
                else:
                    print(f"❌ Dashboard API failed: {dashboard_response.status_code}")
                    print(f"   Response: {dashboard_response.text}")
            
            # Test 4: Token Verification Test
            print("\n4️⃣ TOKEN VERIFICATION TEST - /api/pro/auth/verify")
            print("-" * 60)
            
            if token:
                headers = {"Authorization": f"Bearer {token}"}
                verify_response = requests.post(f"{API_BASE}/pro/auth/verify", headers=headers)
                
                if verify_response.status_code == 200:
                    verify_data = verify_response.json()
                    
                    print("✅ TOKEN VERIFICATION SUCCESSFUL")
                    print(f"   - ledgerBalanceHours: {verify_data.get('ledgerBalanceHours', 'NOT SET')}")
                    print(f"   - credits: {verify_data.get('credits', 'NOT SET')}")
                    print(f"   - Name: {verify_data.get('nameFirst')} {verify_data.get('nameLast')}")
                    print(f"   - ProCode: {verify_data.get('proCode')}")
                    print(f"   - Status: {verify_data.get('status')}")
                else:
                    print(f"❌ Token verification failed: {verify_response.status_code}")
                    print(f"   Response: {verify_response.text}")
        
        elif response.status_code == 401:
            print("❌ AUTHENTICATION FAILED: Invalid credentials")
            print("   - ProCode 'BODY-MD78AB12' or password 'body2025' incorrect")
        else:
            print(f"❌ Authentication error: {response.status_code}")
            print(f"   Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Authentication test error: {str(e)}")
    
    # Test 5: Credit Ledger Investigation
    print("\n5️⃣ CREDIT LEDGER INVESTIGATION")
    print("-" * 60)
    
    try:
        # Check proCreditLedger collection for Marie's transactions
        response = requests.get(f"{API_BASE}/admin/pro-credit-ledger")
        
        if response.status_code == 200:
            ledger_entries = response.json()
            marie_entries = []
            
            # Find entries for Marie
            for entry in ledger_entries:
                if entry.get('professionalId') == marie.get('id') if marie else None:
                    marie_entries.append(entry)
            
            print(f"✅ CREDIT LEDGER ENTRIES FOR MARIE: {len(marie_entries)}")
            
            if marie_entries:
                total_credits = 0
                for entry in marie_entries:
                    delta = entry.get('deltaHours', 0)
                    total_credits += delta
                    print(f"   - {entry.get('type')}: {delta}h ({entry.get('description')})")
                
                print(f"   - CALCULATED TOTAL: {total_credits}h")
                results['ledger_verification'] = True
            else:
                print("   ❌ NO CREDIT LEDGER ENTRIES FOUND FOR MARIE")
                print("   - This explains why she has 0h credits!")
        else:
            print(f"❌ Failed to get credit ledger: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Credit ledger investigation error: {str(e)}")
    
    # Test 6: Pro Purchases Investigation
    print("\n6️⃣ PRO PURCHASES INVESTIGATION")
    print("-" * 60)
    
    try:
        # Check proPurchases collection for Marie's purchases
        response = requests.get(f"{API_BASE}/admin/pro-purchases")
        
        if response.status_code == 200:
            purchases = response.json()
            marie_purchases = []
            
            # Find purchases for Marie
            for purchase in purchases:
                if purchase.get('professionalId') == marie.get('id') if marie else None:
                    marie_purchases.append(purchase)
            
            print(f"✅ PRO PURCHASES FOR MARIE: {len(marie_purchases)}")
            
            if marie_purchases:
                for purchase in marie_purchases:
                    print(f"   - Pack: {purchase.get('packName')} ({purchase.get('hours')}h)")
                    print(f"   - Status: {purchase.get('status')}")
                    print(f"   - Date: {purchase.get('createdAt')}")
            else:
                print("   ❌ NO PRO PURCHASES FOUND FOR MARIE")
                print("   - Marie has never been assigned any credit packs!")
        else:
            print(f"❌ Failed to get pro purchases: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Pro purchases investigation error: {str(e)}")
    
    # Summary and Root Cause Analysis
    print("\n" + "=" * 80)
    print("🎯 ROOT CAUSE ANALYSIS SUMMARY")
    print("=" * 80)
    
    passed_tests = sum(results.values())
    total_tests = len(results)
    
    print(f"Tests Passed: {passed_tests}/{total_tests}")
    
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"   - {test_name.replace('_', ' ').title()}: {status}")
    
    print("\n🔍 INVESTIGATION FINDINGS:")
    
    if marie:
        actual_credits = marie.get('ledgerBalanceHours', 0)
        if actual_credits == 0:
            print("❌ CONFIRMED ISSUE: Marie Dubois has 0h credits in database")
            print("🎯 ROOT CAUSE: Marie's ledgerBalanceHours field is 0")
            print("💡 LIKELY CAUSES:")
            print("   1. Marie was never assigned any credit packs")
            print("   2. Credit ledger entries are missing or not calculated")
            print("   3. Database seeding didn't include Marie's credits")
            print("   4. Credit calculation logic has a bug")
        else:
            print(f"✅ Marie has {actual_credits}h credits in database")
            print("🎯 ISSUE: Frontend display problem, not backend data")
    else:
        print("❌ CRITICAL: Marie Dubois (BODY-MD78AB12) not found in database")
        print("🎯 ROOT CAUSE: ProCode mismatch or missing professional record")
    
    print("\n🚀 RECOMMENDED ACTIONS:")
    print("1. Verify Marie's ProCode is correct in database")
    print("2. Check if Marie has been assigned any credit packs")
    print("3. Verify credit ledger entries exist for Marie")
    print("4. Test credit calculation logic")
    print("5. Re-seed professional data if necessary")
    
    return results

if __name__ == "__main__":
    test_marie_credit_investigation()