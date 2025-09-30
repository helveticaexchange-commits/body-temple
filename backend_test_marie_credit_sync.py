#!/usr/bin/env python3
"""
🚨 URGENT CREDIT SYNCHRONIZATION BUG INVESTIGATION - MARIE DUBOIS
Testing reported issue: Admin shows 36h but Pro Dashboard shows 37h

INVESTIGATION PLAN:
1. Check Marie Dubois database state in proCreditLedger
2. Test all relevant APIs for credit consistency
3. Perform manual credit adjustment test
4. Identify exact source of synchronization discrepancy
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_DUBOIS_ID = "BODY-MD78AB12"
MARIE_PASSWORD = "body2025"

def test_marie_credit_investigation():
    """Comprehensive investigation of Marie Dubois credit synchronization issue"""
    
    print("🚨 URGENT CREDIT SYNCHRONIZATION BUG INVESTIGATION - MARIE DUBOIS")
    print("=" * 80)
    
    results = {
        'database_state': None,
        'admin_api_credits': None,
        'pro_login_credits': None,
        'pro_verify_credits': None,
        'pro_dashboard_credits': None,
        'manual_adjustment_test': None,
        'synchronization_status': 'UNKNOWN'
    }
    
    # 1. INVESTIGATE DATABASE STATE - Check proCreditLedger directly
    print("\n1. 🔍 INVESTIGATING DATABASE STATE - proCreditLedger for Marie Dubois")
    print("-" * 60)
    
    try:
        # We'll use admin API to get professional details which should show ledger calculation
        admin_response = requests.get(f"{BASE_URL}/admin/professionals")
        
        if admin_response.status_code == 200:
            professionals = admin_response.json()
            marie = None
            
            for pro in professionals:
                if pro.get('id') == MARIE_DUBOIS_ID:
                    marie = pro
                    break
            
            if marie:
                admin_credits = marie.get('ledgerBalanceHours', 0)
                results['admin_api_credits'] = admin_credits
                results['database_state'] = {
                    'professional_found': True,
                    'admin_api_credits': admin_credits,
                    'professional_status': marie.get('status', 'unknown'),
                    'professional_name': f"{marie.get('firstName', '')} {marie.get('lastName', '')}"
                }
                
                print(f"✅ Marie Dubois found in database")
                print(f"   - Professional ID: {marie.get('id')}")
                print(f"   - Name: {marie.get('firstName')} {marie.get('lastName')}")
                print(f"   - Status: {marie.get('status')}")
                print(f"   - Admin API Credits: {admin_credits}h")
                
            else:
                print(f"❌ Marie Dubois (ID: {MARIE_DUBOIS_ID}) NOT FOUND in professionals")
                results['database_state'] = {'professional_found': False}
                
        else:
            print(f"❌ Failed to get admin professionals: {admin_response.status_code}")
            
    except Exception as e:
        print(f"❌ Database investigation error: {str(e)}")
    
    # 2. TEST PRO LOGIN API
    print("\n2. 🔐 TESTING PRO LOGIN API")
    print("-" * 40)
    
    try:
        login_data = {
            "proCode": MARIE_DUBOIS_ID,
            "password": MARIE_PASSWORD
        }
        
        login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
        
        if login_response.status_code == 200:
            login_result = login_response.json()
            pro_login_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
            results['pro_login_credits'] = pro_login_credits
            
            print(f"✅ Pro Login successful")
            print(f"   - Credits returned: {pro_login_credits}h")
            
            # Store token for further tests
            token = login_result.get('token')
            
            # 3. TEST PRO VERIFY API
            print("\n3. 🔍 TESTING PRO VERIFY API")
            print("-" * 40)
            
            if token:
                headers = {"Authorization": f"Bearer {token}"}
                verify_response = requests.get(f"{BASE_URL}/pro/auth/verify", headers=headers)
                
                if verify_response.status_code == 200:
                    verify_result = verify_response.json()
                    pro_verify_credits = verify_result.get('professional', {}).get('ledgerBalanceHours', 0)
                    results['pro_verify_credits'] = pro_verify_credits
                    
                    print(f"✅ Pro Verify successful")
                    print(f"   - Credits returned: {pro_verify_credits}h")
                    
                else:
                    print(f"❌ Pro Verify failed: {verify_response.status_code}")
                    
                # 4. TEST PRO DASHBOARD DATA API
                print("\n4. 📊 TESTING PRO DASHBOARD DATA API")
                print("-" * 40)
                
                dashboard_response = requests.get(f"{BASE_URL}/pro/dashboard/data", headers=headers)
                
                if dashboard_response.status_code == 200:
                    dashboard_result = dashboard_response.json()
                    pro_dashboard_credits = dashboard_result.get('professional', {}).get('ledgerBalanceHours', 0)
                    results['pro_dashboard_credits'] = pro_dashboard_credits
                    
                    print(f"✅ Pro Dashboard Data successful")
                    print(f"   - Credits returned: {pro_dashboard_credits}h")
                    
                else:
                    print(f"❌ Pro Dashboard Data failed: {dashboard_response.status_code}")
            
        else:
            print(f"❌ Pro Login failed: {login_response.status_code}")
            if login_response.status_code == 401:
                print("   - Invalid credentials - Marie's ProCode or password incorrect")
            
    except Exception as e:
        print(f"❌ Pro authentication error: {str(e)}")
    
    # 5. MANUAL ADJUSTMENT TEST
    print("\n5. 🔧 MANUAL ADJUSTMENT TEST")
    print("-" * 40)
    
    try:
        # Test adding +1h adjustment to see if all APIs update
        adjustment_data = {
            "deltaHours": 1,
            "reason": "ADJUSTMENT",
            "note": "Test adjustment for synchronization investigation"
        }
        
        adjustment_response = requests.post(
            f"{BASE_URL}/admin/professionals/{MARIE_DUBOIS_ID}/credits",
            json=adjustment_data
        )
        
        if adjustment_response.status_code == 200:
            print("✅ Manual adjustment (+1h) applied successfully")
            
            # Re-test all APIs to see if they update
            print("\n   📊 RE-TESTING ALL APIs AFTER ADJUSTMENT:")
            
            # Re-test Admin API
            admin_response = requests.get(f"{BASE_URL}/admin/professionals")
            if admin_response.status_code == 200:
                professionals = admin_response.json()
                marie = next((pro for pro in professionals if pro.get('id') == MARIE_DUBOIS_ID), None)
                if marie:
                    new_admin_credits = marie.get('ledgerBalanceHours', 0)
                    print(f"   - Admin API: {results['admin_api_credits']}h → {new_admin_credits}h")
                    
            # Re-test Pro Login
            login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
            if login_response.status_code == 200:
                login_result = login_response.json()
                new_pro_login_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
                print(f"   - Pro Login: {results['pro_login_credits']}h → {new_pro_login_credits}h")
                
                # Re-test Pro Verify with new token
                token = login_result.get('token')
                if token:
                    headers = {"Authorization": f"Bearer {token}"}
                    verify_response = requests.get(f"{BASE_URL}/pro/auth/verify", headers=headers)
                    if verify_response.status_code == 200:
                        verify_result = verify_response.json()
                        new_pro_verify_credits = verify_result.get('professional', {}).get('ledgerBalanceHours', 0)
                        print(f"   - Pro Verify: {results['pro_verify_credits']}h → {new_pro_verify_credits}h")
                        
                    # Re-test Pro Dashboard
                    dashboard_response = requests.get(f"{BASE_URL}/pro/dashboard/data", headers=headers)
                    if dashboard_response.status_code == 200:
                        dashboard_result = dashboard_response.json()
                        new_pro_dashboard_credits = dashboard_result.get('professional', {}).get('ledgerBalanceHours', 0)
                        print(f"   - Pro Dashboard: {results['pro_dashboard_credits']}h → {new_pro_dashboard_credits}h")
            
            results['manual_adjustment_test'] = 'SUCCESS'
            
        else:
            print(f"❌ Manual adjustment failed: {adjustment_response.status_code}")
            results['manual_adjustment_test'] = 'FAILED'
            
    except Exception as e:
        print(f"❌ Manual adjustment error: {str(e)}")
        results['manual_adjustment_test'] = 'ERROR'
    
    # 6. SYNCHRONIZATION ANALYSIS
    print("\n6. 🔍 SYNCHRONIZATION ANALYSIS")
    print("-" * 40)
    
    admin_credits = results.get('admin_api_credits')
    pro_login_credits = results.get('pro_login_credits')
    pro_verify_credits = results.get('pro_verify_credits')
    pro_dashboard_credits = results.get('pro_dashboard_credits')
    
    all_credits = [admin_credits, pro_login_credits, pro_verify_credits, pro_dashboard_credits]
    valid_credits = [c for c in all_credits if c is not None]
    
    if len(valid_credits) > 0:
        if len(set(valid_credits)) == 1:
            results['synchronization_status'] = 'SYNCHRONIZED'
            print(f"✅ ALL APIs SYNCHRONIZED: All return {valid_credits[0]}h")
        else:
            results['synchronization_status'] = 'DESYNCHRONIZED'
            print(f"❌ SYNCHRONIZATION ISSUE DETECTED:")
            if admin_credits is not None:
                print(f"   - Admin API: {admin_credits}h")
            if pro_login_credits is not None:
                print(f"   - Pro Login: {pro_login_credits}h")
            if pro_verify_credits is not None:
                print(f"   - Pro Verify: {pro_verify_credits}h")
            if pro_dashboard_credits is not None:
                print(f"   - Pro Dashboard: {pro_dashboard_credits}h")
    
    # 7. FINAL VERDICT
    print("\n7. 🎯 INVESTIGATION VERDICT")
    print("-" * 40)
    
    if results['synchronization_status'] == 'SYNCHRONIZED':
        print("✅ VERDICT: Credit synchronization is working correctly")
        print("   - All APIs return identical credit values")
        print("   - User's reported issue may be due to:")
        print("     1. Browser cache not refreshing")
        print("     2. Manual adjustments not actually applied")
        print("     3. User viewing different professional's data")
        
    elif results['synchronization_status'] == 'DESYNCHRONIZED':
        print("❌ VERDICT: Credit synchronization bug confirmed")
        print("   - Different APIs return different credit values")
        print("   - Root cause needs immediate investigation")
        print("   - Possible issues:")
        print("     1. calculateProfessionalCredits() function inconsistency")
        print("     2. Different credit calculation logic in different endpoints")
        print("     3. Database ledger entries corruption")
        
    else:
        print("⚠️  VERDICT: Investigation incomplete")
        print("   - Unable to determine synchronization status")
        print("   - Technical issues prevented full testing")
    
    print("\n" + "=" * 80)
    print("🚨 URGENT INVESTIGATION COMPLETED")
    
    return results

if __name__ == "__main__":
    test_marie_credit_investigation()