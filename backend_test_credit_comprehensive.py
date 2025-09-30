#!/usr/bin/env python3
"""
🚨 COMPREHENSIVE CREDIT INVESTIGATION
Deep dive into Marie Dubois credit ledger and manual adjustments

This test will:
1. Check current credit ledger entries for Marie
2. Test manual credit adjustment API
3. Verify if adjustments are being applied
4. Compare before/after states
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

def get_current_credits():
    """Get current credits from all APIs"""
    print("📊 CHECKING CURRENT CREDIT BALANCE")
    
    # Admin API
    admin_response = requests.get(f"{BASE_URL}/admin/professionals")
    admin_credits = 0
    if admin_response.status_code == 200:
        professionals = admin_response.json()
        marie = next((p for p in professionals if p.get('id') == MARIE_DUBOIS_ID), None)
        if marie:
            admin_credits = marie.get('ledgerBalanceHours', 0)
            print(f"   Admin API: {admin_credits}h")
    
    # Pro Login API
    login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=MARIE_CREDENTIALS)
    pro_credits = 0
    token = None
    if login_response.status_code == 200:
        login_data = login_response.json()
        pro_credits = login_data.get('professional', {}).get('ledgerBalanceHours', 0)
        token = login_data.get('token')
        print(f"   Pro API: {pro_credits}h")
    
    return admin_credits, pro_credits, token

def get_credit_ledger():
    """Get Marie's credit ledger entries"""
    print("\n🗄️  CHECKING CREDIT LEDGER ENTRIES")
    
    response = requests.get(f"{BASE_URL}/admin/professionals/{MARIE_DUBOIS_ID}/credits")
    
    if response.status_code == 200:
        ledger_entries = response.json()
        print(f"   Found {len(ledger_entries)} ledger entries")
        
        total_credits = 0
        adjustment_credits = 0
        
        print("\n   📋 LEDGER ENTRIES:")
        for i, entry in enumerate(ledger_entries, 1):
            delta = entry.get('deltaHours', 0)
            reason = entry.get('reason', 'UNKNOWN')
            created = entry.get('createdAt', '')
            note = entry.get('note', '')
            
            total_credits += delta
            if reason == 'ADJUSTMENT':
                adjustment_credits += delta
                
            print(f"   {i:2d}. {delta:+6.1f}h | {reason:12s} | {created[:19]} | {note}")
        
        print(f"\n   📊 TOTALS:")
        print(f"   Total Credits: {total_credits}h")
        print(f"   Adjustment Credits: {adjustment_credits}h")
        print(f"   Expected Final: {total_credits}h")
        
        return ledger_entries, total_credits, adjustment_credits
    else:
        print(f"   ❌ Failed to get ledger: {response.status_code}")
        return [], 0, 0

def test_manual_adjustment():
    """Test creating a manual credit adjustment"""
    print("\n🔧 TESTING MANUAL CREDIT ADJUSTMENT")
    
    # Get current state
    admin_before, pro_before, token = get_current_credits()
    print(f"   Before: Admin={admin_before}h, Pro={pro_before}h")
    
    # Create test adjustment
    adjustment_data = {
        "deltaHours": 2.0,
        "reason": "ADJUSTMENT",
        "note": "Test adjustment for investigation - should be +2h"
    }
    
    print(f"   Creating adjustment: +{adjustment_data['deltaHours']}h")
    response = requests.post(f"{BASE_URL}/admin/professionals/{MARIE_DUBOIS_ID}/credits", json=adjustment_data)
    
    if response.status_code == 200:
        adjustment = response.json()
        print(f"   ✅ Adjustment created: {json.dumps(adjustment, indent=2, default=str)}")
        
        # Wait a moment for processing
        import time
        time.sleep(1)
        
        # Check new state
        admin_after, pro_after, _ = get_current_credits()
        print(f"   After: Admin={admin_after}h, Pro={pro_after}h")
        
        # Verify changes
        admin_change = admin_after - admin_before
        pro_change = pro_after - pro_before
        
        print(f"   Changes: Admin={admin_change:+.1f}h, Pro={pro_change:+.1f}h")
        
        if admin_change == 2.0 and pro_change == 2.0:
            print("   ✅ SUCCESS: Adjustment applied correctly to both APIs")
            return True
        elif admin_change == 2.0 and pro_change == 0:
            print("   ❌ CRITICAL: Adjustment applied to Admin but NOT to Pro API")
            return False
        elif admin_change == 0 and pro_change == 0:
            print("   ❌ CRITICAL: Adjustment NOT applied to either API")
            return False
        else:
            print(f"   ❌ UNEXPECTED: Admin changed by {admin_change}h, Pro by {pro_change}h")
            return False
            
    else:
        print(f"   ❌ Adjustment failed: {response.status_code}")
        print(f"   Response: {response.text}")
        return False

def investigate_calculation_function():
    """Investigate the calculateProfessionalCredits function"""
    print("\n🔍 INVESTIGATING CALCULATION LOGIC")
    
    # Get ledger entries
    ledger_entries, manual_total, adjustment_total = get_credit_ledger()
    
    # Get current API responses
    admin_credits, pro_credits, token = get_current_credits()
    
    print(f"\n   📊 COMPARISON:")
    print(f"   Manual calculation from ledger: {manual_total}h")
    print(f"   Admin API returns: {admin_credits}h")
    print(f"   Pro API returns: {pro_credits}h")
    
    if manual_total == admin_credits == pro_credits:
        print("   ✅ All calculations match - system working correctly")
        return True
    elif manual_total != admin_credits:
        print("   ❌ CRITICAL: Manual calculation ≠ Admin API")
        print("   This suggests calculateProfessionalCredits function has a bug")
        return False
    elif admin_credits != pro_credits:
        print("   ❌ CRITICAL: Admin API ≠ Pro API")
        print("   This suggests Pro APIs not using calculateProfessionalCredits")
        return False
    else:
        print("   ❓ UNEXPECTED: Complex mismatch detected")
        return False

def main():
    print("🚨 COMPREHENSIVE CREDIT INVESTIGATION")
    print("=" * 80)
    print(f"Target: {BASE_URL}")
    print(f"Professional: Marie Dubois ({MARIE_DUBOIS_ID})")
    print(f"ProCode: {MARIE_CREDENTIALS['proCode']}")
    
    # Step 1: Check current state
    print("\n" + "=" * 80)
    print("STEP 1: CURRENT STATE ANALYSIS")
    print("=" * 80)
    
    admin_credits, pro_credits, token = get_current_credits()
    ledger_entries, manual_total, adjustment_total = get_credit_ledger()
    
    # Step 2: Investigate calculation logic
    print("\n" + "=" * 80)
    print("STEP 2: CALCULATION LOGIC INVESTIGATION")
    print("=" * 80)
    
    calculation_working = investigate_calculation_function()
    
    # Step 3: Test manual adjustments
    print("\n" + "=" * 80)
    print("STEP 3: MANUAL ADJUSTMENT TEST")
    print("=" * 80)
    
    adjustment_working = test_manual_adjustment()
    
    # Step 4: Final analysis
    print("\n" + "=" * 80)
    print("🎯 FINAL ANALYSIS")
    print("=" * 80)
    
    print(f"Current Credits: Admin={admin_credits}h, Pro={pro_credits}h")
    print(f"Ledger Total: {manual_total}h")
    print(f"Adjustment Credits: {adjustment_total}h")
    
    if manual_total == 37:
        print("✅ Database contains expected 37h (31h + 6h adjustments)")
        if admin_credits == 37 and pro_credits == 37:
            print("✅ SUCCESS: All APIs correctly show 37h")
        else:
            print("❌ CRITICAL: APIs not reflecting database state")
    elif manual_total == 31:
        print("⚠️  Database shows 31h - manual adjustments missing")
        if adjustment_working:
            print("✅ Manual adjustment API working - adjustments should be applied")
        else:
            print("❌ Manual adjustment API broken")
    else:
        print(f"❓ Unexpected database state: {manual_total}h")
    
    # Recommendations
    print("\n🔧 RECOMMENDATIONS:")
    if not calculation_working:
        print("1. Fix calculateProfessionalCredits function")
        print("2. Ensure it includes ALL ledger entry types (PURCHASE, BOOKING, ADJUSTMENT)")
    if not adjustment_working:
        print("3. Fix manual adjustment API endpoint")
        print("4. Verify ledger entries are being created correctly")
    if manual_total != 37:
        print("5. Apply missing manual adjustments to reach 37h")
        print("6. Check if previous adjustments were lost or not applied")
    
    print("\n" + "=" * 80)

if __name__ == "__main__":
    main()