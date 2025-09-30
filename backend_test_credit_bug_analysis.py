#!/usr/bin/env python3
"""
🔍 DETAILED CREDIT CALCULATION BUG INVESTIGATION
Marie Dubois Credit Balance Issue - Deep Dive Analysis

This test investigates the exact bug in credit calculation logic
where database shows 31h but API returns 0h.
"""

import requests
import json
import os
from datetime import datetime

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_credit_calculation_bug():
    """
    Deep dive investigation of credit calculation bug
    """
    print("🔍 DETAILED CREDIT CALCULATION BUG INVESTIGATION")
    print("=" * 80)
    
    # Step 1: Get Marie's raw database record
    print("\n1️⃣ RAW DATABASE RECORD ANALYSIS")
    print("-" * 60)
    
    try:
        response = requests.get(f"{API_BASE}/admin/professionals")
        
        if response.status_code == 200:
            professionals = response.json()
            marie = None
            
            for pro in professionals:
                if pro.get('proCode') == 'BODY-MD78AB12':
                    marie = pro
                    break
            
            if marie:
                print("✅ MARIE'S RAW DATABASE RECORD:")
                print(json.dumps(marie, indent=2, default=str))
                
                # Check specific field types and values
                ledger_balance = marie.get('ledgerBalanceHours')
                print(f"\n🔍 FIELD ANALYSIS:")
                print(f"   - ledgerBalanceHours value: {ledger_balance}")
                print(f"   - ledgerBalanceHours type: {type(ledger_balance)}")
                print(f"   - ledgerBalanceHours || 0 would be: {ledger_balance or 0}")
                
                # Test authentication to see what gets returned
                print("\n2️⃣ AUTHENTICATION RESPONSE ANALYSIS")
                print("-" * 60)
                
                auth_data = {
                    "proCode": "BODY-MD78AB12",
                    "password": "body2025"
                }
                
                auth_response = requests.post(f"{API_BASE}/pro/auth/login", json=auth_data)
                
                if auth_response.status_code == 200:
                    auth_result = auth_response.json()
                    returned_professional = auth_result.get('professional', {})
                    
                    print("✅ AUTHENTICATION API RESPONSE:")
                    print(json.dumps(returned_professional, indent=2, default=str))
                    
                    returned_credits = returned_professional.get('ledgerBalanceHours')
                    print(f"\n🔍 RETURNED CREDITS ANALYSIS:")
                    print(f"   - Returned ledgerBalanceHours: {returned_credits}")
                    print(f"   - Returned type: {type(returned_credits)}")
                    print(f"   - Database value: {ledger_balance}")
                    print(f"   - Values match: {returned_credits == ledger_balance}")
                    
                    # Test dashboard API
                    token = auth_result.get('token')
                    if token:
                        print("\n3️⃣ DASHBOARD API RESPONSE ANALYSIS")
                        print("-" * 60)
                        
                        headers = {"Authorization": f"Bearer {token}"}
                        dashboard_response = requests.get(f"{API_BASE}/pro/dashboard/data", headers=headers)
                        
                        if dashboard_response.status_code == 200:
                            dashboard_data = dashboard_response.json()
                            
                            print("✅ DASHBOARD API RESPONSE:")
                            print(json.dumps(dashboard_data, indent=2, default=str))
                            
                            dashboard_professional = dashboard_data.get('professional', {})
                            dashboard_stats = dashboard_data.get('stats', {})
                            
                            dashboard_credits = dashboard_professional.get('ledgerBalanceHours')
                            stats_credits = dashboard_stats.get('availableCredits')
                            
                            print(f"\n🔍 DASHBOARD CREDITS ANALYSIS:")
                            print(f"   - Dashboard professional.ledgerBalanceHours: {dashboard_credits}")
                            print(f"   - Dashboard stats.availableCredits: {stats_credits}")
                            print(f"   - Database value: {ledger_balance}")
                            print(f"   - Professional credits match DB: {dashboard_credits == ledger_balance}")
                            print(f"   - Stats credits match DB: {stats_credits == ledger_balance}")
                        else:
                            print(f"❌ Dashboard API failed: {dashboard_response.status_code}")
                            print(f"   Response: {dashboard_response.text}")
                    
                    # Test token verification
                    print("\n4️⃣ TOKEN VERIFICATION RESPONSE ANALYSIS")
                    print("-" * 60)
                    
                    if token:
                        headers = {"Authorization": f"Bearer {token}"}
                        verify_response = requests.post(f"{API_BASE}/pro/auth/verify", headers=headers)
                        
                        if verify_response.status_code == 200:
                            verify_data = verify_response.json()
                            
                            print("✅ TOKEN VERIFICATION API RESPONSE:")
                            print(json.dumps(verify_data, indent=2, default=str))
                            
                            verify_professional = verify_data.get('professional', {})
                            verify_credits = verify_professional.get('ledgerBalanceHours')
                            verify_credits_alt = verify_professional.get('credits')
                            
                            print(f"\n🔍 VERIFICATION CREDITS ANALYSIS:")
                            print(f"   - Verify professional.ledgerBalanceHours: {verify_credits}")
                            print(f"   - Verify professional.credits: {verify_credits_alt}")
                            print(f"   - Database value: {ledger_balance}")
                            print(f"   - Verification credits match DB: {verify_credits == ledger_balance}")
                        else:
                            print(f"❌ Token verification failed: {verify_response.status_code}")
                            print(f"   Response: {verify_response.text}")
                
                else:
                    print(f"❌ Authentication failed: {auth_response.status_code}")
                    print(f"   Response: {auth_response.text}")
            
            else:
                print("❌ Marie not found in database")
        
        else:
            print(f"❌ Failed to get professionals: {response.status_code}")
    
    except Exception as e:
        print(f"❌ Investigation error: {str(e)}")
    
    # Step 5: Test direct database query simulation
    print("\n5️⃣ DIRECT DATABASE QUERY SIMULATION")
    print("-" * 60)
    
    try:
        # Test if there's a specific professional endpoint that might work differently
        response = requests.get(f"{API_BASE}/admin/professionals/pro-marie-dubois")
        
        if response.status_code == 200:
            specific_marie = response.json()
            print("✅ SPECIFIC PROFESSIONAL RECORD:")
            print(json.dumps(specific_marie, indent=2, default=str))
            
            specific_credits = specific_marie.get('ledgerBalanceHours')
            print(f"\n🔍 SPECIFIC RECORD CREDITS: {specific_credits}")
        else:
            print(f"❌ Specific professional query failed: {response.status_code}")
    
    except Exception as e:
        print(f"❌ Direct query error: {str(e)}")
    
    print("\n" + "=" * 80)
    print("🎯 BUG ANALYSIS SUMMARY")
    print("=" * 80)
    
    print("🔍 INVESTIGATION COMPLETE")
    print("📊 This detailed analysis will help identify the exact point where")
    print("   the credit value gets lost or incorrectly calculated.")
    
    return True

if __name__ == "__main__":
    test_credit_calculation_bug()