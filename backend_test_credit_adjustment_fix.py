#!/usr/bin/env python3
"""
🔧 URGENT CREDIT ADJUSTMENT FIX VERIFICATION
Testing the fix for Marie Dubois credit synchronization bug

SITUATION:
- Bug was: endpoint saved with ProCode but calculateProfessionalCredits searched with Database ID
- Fix applied: endpoint now finds professional and uses professional.id for ledger
- Need to verify: credit adjustments now work and sync across all APIs

TEST PLAN:
1. Check current Marie Dubois credit state across all APIs
2. Apply credit adjustment via admin API
3. Verify synchronization across Admin/Pro APIs
4. Confirm real-time updates
"""

import requests
import json
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_credit_adjustment_fix():
    """Test the credit adjustment fix for Marie Dubois"""
    
    print("🔧 TESTING CREDIT ADJUSTMENT FIX - MARIE DUBOIS")
    print("=" * 60)
    
    # Marie Dubois identifiers
    MARIE_PROCODE = "BODY-MD78AB12"
    MARIE_PASSWORD = "body2025"  # Default password for all professionals
    
    results = {
        'tests_passed': 0,
        'tests_failed': 0,
        'critical_issues': []
    }
    
    try:
        # ========== TEST 1: CURRENT CREDIT STATE VERIFICATION ==========
        print("\n📊 TEST 1: CURRENT CREDIT STATE VERIFICATION")
        print("-" * 50)
        
        # Get Admin API credits (calculate from ledger entries)
        admin_response = requests.get(f"{API_BASE}/admin/professionals/{MARIE_PROCODE}/credits")
        if admin_response.status_code == 200:
            ledger_entries = admin_response.json()
            # Calculate total credits from ledger entries
            admin_credits = sum(entry.get('deltaHours', 0) for entry in ledger_entries)
            print(f"✅ Admin API Credits: {admin_credits}h (calculated from {len(ledger_entries)} ledger entries)")
        else:
            admin_credits = "ERROR"
            print(f"❌ Admin API Error: {admin_response.status_code}")
            results['critical_issues'].append("Admin API not accessible")
        
        # Get Pro Login API credits
        login_response = requests.post(f"{API_BASE}/pro/auth/login", json={
            'proCode': MARIE_PROCODE,
            'password': MARIE_PASSWORD
        })
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            pro_login_credits = login_data.get('professional', {}).get('ledgerBalanceHours', 0)
            jwt_token = login_data.get('token', '')
            print(f"✅ Pro Login API Credits: {pro_login_credits}h")
        else:
            pro_login_credits = "ERROR"
            jwt_token = ""
            print(f"❌ Pro Login API Error: {login_response.status_code}")
            results['critical_issues'].append("Pro Login API not accessible")
        
        # Get Pro Dashboard API credits
        if jwt_token:
            headers = {'Authorization': f'Bearer {jwt_token}'}
            dashboard_response = requests.get(f"{API_BASE}/pro/dashboard/data", headers=headers)
            
            if dashboard_response.status_code == 200:
                dashboard_data = dashboard_response.json()
                pro_dashboard_credits = dashboard_data.get('professional', {}).get('ledgerBalanceHours', 0)
                print(f"✅ Pro Dashboard API Credits: {pro_dashboard_credits}h")
            else:
                pro_dashboard_credits = "ERROR"
                print(f"❌ Pro Dashboard API Error: {dashboard_response.status_code}")
                results['critical_issues'].append("Pro Dashboard API not accessible")
        else:
            pro_dashboard_credits = "ERROR"
            print("❌ Pro Dashboard API: No JWT token available")
        
        # Verify synchronization BEFORE adjustment
        print(f"\n🔍 SYNCHRONIZATION CHECK (BEFORE ADJUSTMENT):")
        print(f"   Admin API: {admin_credits}h")
        print(f"   Pro Login: {pro_login_credits}h") 
        print(f"   Pro Dashboard: {pro_dashboard_credits}h")
        
        if admin_credits == pro_login_credits == pro_dashboard_credits and admin_credits != "ERROR":
            print("✅ All APIs synchronized BEFORE adjustment")
            results['tests_passed'] += 1
            initial_credits = admin_credits
        else:
            print("❌ APIs NOT synchronized BEFORE adjustment")
            results['tests_failed'] += 1
            results['critical_issues'].append("APIs not synchronized before adjustment")
            initial_credits = admin_credits if admin_credits != "ERROR" else 0
        
        # ========== TEST 2: APPLY CREDIT ADJUSTMENT ==========
        print(f"\n🔧 TEST 2: APPLY CREDIT ADJUSTMENT")
        print("-" * 50)
        
        # Apply -1h adjustment as requested
        adjustment_data = {
            'deltaHours': -1,
            'reason': 'ADJUSTMENT',
            'note': 'Test adjustment to verify fix - reducing 1h as requested'
        }
        
        adjustment_response = requests.post(
            f"{API_BASE}/admin/professionals/{MARIE_PROCODE}/credits",
            json=adjustment_data
        )
        
        if adjustment_response.status_code == 200:
            adjustment_result = adjustment_response.json()
            print(f"✅ Credit adjustment applied successfully")
            print(f"   Delta: {adjustment_data['deltaHours']}h")
            print(f"   Reason: {adjustment_data['reason']}")
            print(f"   Expected new balance: {initial_credits + adjustment_data['deltaHours']}h")
            results['tests_passed'] += 1
        else:
            print(f"❌ Credit adjustment FAILED: {adjustment_response.status_code}")
            print(f"   Response: {adjustment_response.text}")
            results['tests_failed'] += 1
            results['critical_issues'].append("Credit adjustment API failed")
            return results
        
        # ========== TEST 3: VERIFY REAL-TIME SYNCHRONIZATION ==========
        print(f"\n🔄 TEST 3: VERIFY REAL-TIME SYNCHRONIZATION")
        print("-" * 50)
        
        # Re-check Admin API credits (calculate from ledger entries)
        admin_response_after = requests.get(f"{API_BASE}/admin/professionals/{MARIE_PROCODE}/credits")
        if admin_response_after.status_code == 200:
            ledger_entries_after = admin_response_after.json()
            # Calculate total credits from ledger entries
            admin_credits_after = sum(entry.get('deltaHours', 0) for entry in ledger_entries_after)
            print(f"✅ Admin API Credits (after): {admin_credits_after}h (calculated from {len(ledger_entries_after)} ledger entries)")
        else:
            admin_credits_after = "ERROR"
            print(f"❌ Admin API Error (after): {admin_response_after.status_code}")
        
        # Re-check Pro Login API credits
        login_response_after = requests.post(f"{API_BASE}/pro/auth/login", json={
            'proCode': MARIE_PROCODE,
            'password': MARIE_PASSWORD
        })
        
        if login_response_after.status_code == 200:
            login_data_after = login_response_after.json()
            pro_login_credits_after = login_data_after.get('professional', {}).get('ledgerBalanceHours', 0)
            jwt_token_after = login_data_after.get('token', '')
            print(f"✅ Pro Login API Credits (after): {pro_login_credits_after}h")
        else:
            pro_login_credits_after = "ERROR"
            jwt_token_after = ""
            print(f"❌ Pro Login API Error (after): {login_response_after.status_code}")
        
        # Re-check Pro Dashboard API credits
        if jwt_token_after:
            headers_after = {'Authorization': f'Bearer {jwt_token_after}'}
            dashboard_response_after = requests.get(f"{API_BASE}/pro/dashboard/data", headers=headers_after)
            
            if dashboard_response_after.status_code == 200:
                dashboard_data_after = dashboard_response_after.json()
                pro_dashboard_credits_after = dashboard_data_after.get('professional', {}).get('ledgerBalanceHours', 0)
                print(f"✅ Pro Dashboard API Credits (after): {pro_dashboard_credits_after}h")
            else:
                pro_dashboard_credits_after = "ERROR"
                print(f"❌ Pro Dashboard API Error (after): {dashboard_response_after.status_code}")
        else:
            pro_dashboard_credits_after = "ERROR"
            print("❌ Pro Dashboard API: No JWT token available (after)")
        
        # ========== TEST 4: SYNCHRONIZATION VERIFICATION ==========
        print(f"\n🎯 TEST 4: SYNCHRONIZATION VERIFICATION")
        print("-" * 50)
        
        expected_credits = initial_credits + adjustment_data['deltaHours']
        
        print(f"📊 CREDIT COMPARISON:")
        print(f"   Expected: {expected_credits}h")
        print(f"   Admin API: {admin_credits_after}h")
        print(f"   Pro Login: {pro_login_credits_after}h")
        print(f"   Pro Dashboard: {pro_dashboard_credits_after}h")
        
        # Check if all APIs show the expected credits
        all_apis_correct = (
            admin_credits_after == expected_credits and
            pro_login_credits_after == expected_credits and
            pro_dashboard_credits_after == expected_credits
        )
        
        if all_apis_correct:
            print("🎉 PERFECT! All APIs show correct updated credits")
            print("✅ Credit adjustment fix is working correctly")
            print("✅ Real-time synchronization confirmed")
            results['tests_passed'] += 3
        else:
            print("❌ SYNCHRONIZATION ISSUE: APIs show different credits")
            results['tests_failed'] += 1
            results['critical_issues'].append("APIs not synchronized after adjustment")
            
            # Detailed analysis
            if admin_credits_after != expected_credits:
                results['critical_issues'].append(f"Admin API shows {admin_credits_after}h instead of {expected_credits}h")
            if pro_login_credits_after != expected_credits:
                results['critical_issues'].append(f"Pro Login shows {pro_login_credits_after}h instead of {expected_credits}h")
            if pro_dashboard_credits_after != expected_credits:
                results['critical_issues'].append(f"Pro Dashboard shows {pro_dashboard_credits_after}h instead of {expected_credits}h")
        
        # ========== TEST 5: LEDGER VERIFICATION ==========
        print(f"\n📋 TEST 5: LEDGER VERIFICATION")
        print("-" * 50)
        
        # Get ledger entries to verify the adjustment was recorded correctly
        ledger_response = requests.get(f"{API_BASE}/admin/professionals/{MARIE_PROCODE}/credits")
        if ledger_response.status_code == 200:
            ledger_entries = ledger_response.json()
            
            # Find the most recent adjustment entry
            recent_adjustments = [entry for entry in ledger_entries if entry.get('reason') == 'ADJUSTMENT']
            
            if recent_adjustments:
                latest_adjustment = max(recent_adjustments, key=lambda x: x.get('createdAt', ''))
                print(f"✅ Latest adjustment found in ledger:")
                print(f"   Delta: {latest_adjustment.get('deltaHours')}h")
                print(f"   Reason: {latest_adjustment.get('reason')}")
                print(f"   Note: {latest_adjustment.get('note', 'N/A')}")
                results['tests_passed'] += 1
            else:
                print("❌ No adjustment entries found in ledger")
                results['tests_failed'] += 1
                results['critical_issues'].append("Adjustment not recorded in ledger")
        else:
            print(f"❌ Could not retrieve ledger: {ledger_response.status_code}")
            results['tests_failed'] += 1
        
    except Exception as e:
        print(f"❌ CRITICAL ERROR: {str(e)}")
        results['critical_issues'].append(f"Test execution error: {str(e)}")
        results['tests_failed'] += 1
    
    # ========== FINAL RESULTS ==========
    print(f"\n🏆 FINAL TEST RESULTS")
    print("=" * 60)
    print(f"✅ Tests Passed: {results['tests_passed']}")
    print(f"❌ Tests Failed: {results['tests_failed']}")
    print(f"📊 Success Rate: {results['tests_passed']}/{results['tests_passed'] + results['tests_failed']} ({100 * results['tests_passed'] / max(1, results['tests_passed'] + results['tests_failed']):.1f}%)")
    
    if results['critical_issues']:
        print(f"\n🚨 CRITICAL ISSUES:")
        for issue in results['critical_issues']:
            print(f"   • {issue}")
    
    if results['tests_passed'] >= 6 and len(results['critical_issues']) == 0:
        print(f"\n🎉 CREDIT ADJUSTMENT FIX VERIFICATION: SUCCESS!")
        print("✅ Marie Dubois credit adjustments now work correctly")
        print("✅ All APIs synchronized in real-time")
        print("✅ Admin panel adjustments properly affect Pro Dashboard")
    else:
        print(f"\n⚠️ CREDIT ADJUSTMENT FIX VERIFICATION: ISSUES FOUND")
        print("❌ Credit adjustment system needs further investigation")
    
    return results

if __name__ == "__main__":
    test_credit_adjustment_fix()