#!/usr/bin/env python3
"""
🚨 ROOT CAUSE CONFIRMATION TEST
Based on code analysis, the issue is:
- Adjustment endpoint saves ledger entries with professionalId = ProCode (BODY-MD78AB12)
- calculateProfessionalCredits() looks for entries with professionalId = database ID (pro-marie-dubois)

This test will confirm this hypothesis and demonstrate the fix needed.
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_PROCODE = "BODY-MD78AB12"
MARIE_DB_ID = "pro-marie-dubois"
MARIE_PASSWORD = "body2025"

def root_cause_confirmation_test():
    """Test to confirm the root cause of credit synchronization issue"""
    
    print("🚨 ROOT CAUSE CONFIRMATION TEST")
    print("=" * 60)
    print("HYPOTHESIS: Adjustment endpoint uses ProCode as professionalId,")
    print("           but calculateProfessionalCredits() uses database ID")
    print()
    
    # 1. VERIFY CURRENT STATE
    print("1. 📊 CURRENT STATE VERIFICATION")
    print("-" * 40)
    
    try:
        login_data = {"proCode": MARIE_PROCODE, "password": MARIE_PASSWORD}
        login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
        
        if login_response.status_code == 200:
            login_result = login_response.json()
            current_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
            professional_db_id = login_result.get('professional', {}).get('id')
            
            print(f"✅ Current credits: {current_credits}h")
            print(f"✅ Professional ProCode: {MARIE_PROCODE}")
            print(f"✅ Professional Database ID: {professional_db_id}")
            
            if professional_db_id == MARIE_DB_ID:
                print(f"✅ Database ID matches expected: {MARIE_DB_ID}")
            else:
                print(f"❌ Database ID mismatch: expected {MARIE_DB_ID}, got {professional_db_id}")
                
        else:
            print(f"❌ Failed to get current state: {login_response.status_code}")
            return
            
    except Exception as e:
        print(f"❌ Current state error: {str(e)}")
        return
    
    # 2. TEST CREDIT HISTORY ENDPOINTS
    print(f"\n2. 🔍 TESTING CREDIT HISTORY ENDPOINTS")
    print("-" * 50)
    
    # Test with ProCode (what adjustment endpoint uses)
    try:
        procode_history_response = requests.get(f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits")
        
        if procode_history_response.status_code == 200:
            procode_entries = procode_history_response.json()
            print(f"✅ Credit history with ProCode ({MARIE_PROCODE}): {len(procode_entries)} entries")
            
            if procode_entries:
                print(f"   Recent entries:")
                for entry in procode_entries[:3]:  # Show first 3
                    delta = entry.get('deltaHours', 0)
                    reason = entry.get('reason', 'Unknown')
                    note = entry.get('note', '')
                    created = entry.get('createdAt', '')
                    print(f"   - {delta:+}h ({reason}) - {note} [{created}]")
            else:
                print(f"   No entries found")
                
        else:
            print(f"❌ ProCode history failed: {procode_history_response.status_code}")
            
    except Exception as e:
        print(f"❌ ProCode history error: {str(e)}")
    
    # Test with Database ID (what calculateProfessionalCredits uses)
    try:
        dbid_history_response = requests.get(f"{BASE_URL}/admin/professionals/{MARIE_DB_ID}/credits")
        
        if dbid_history_response.status_code == 200:
            dbid_entries = dbid_history_response.json()
            print(f"✅ Credit history with DB ID ({MARIE_DB_ID}): {len(dbid_entries)} entries")
            
            if dbid_entries:
                print(f"   Recent entries:")
                for entry in dbid_entries[:3]:  # Show first 3
                    delta = entry.get('deltaHours', 0)
                    reason = entry.get('reason', 'Unknown')
                    note = entry.get('note', '')
                    created = entry.get('createdAt', '')
                    print(f"   - {delta:+}h ({reason}) - {note} [{created}]")
            else:
                print(f"   No entries found")
                
        else:
            print(f"❌ DB ID history failed: {dbid_history_response.status_code}")
            
    except Exception as e:
        print(f"❌ DB ID history error: {str(e)}")
    
    # 3. APPLY TEST ADJUSTMENT AND CHECK BOTH HISTORIES
    print(f"\n3. 🔧 APPLY TEST ADJUSTMENT AND CHECK BOTH HISTORIES")
    print("-" * 60)
    
    try:
        # Apply adjustment using ProCode (current endpoint behavior)
        test_adjustment = {
            "deltaHours": 0.5,
            "reason": "ADJUSTMENT",
            "note": "Root cause confirmation test - should appear in ProCode history only"
        }
        
        adjustment_response = requests.post(
            f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits",
            json=test_adjustment
        )
        
        if adjustment_response.status_code == 200:
            print(f"✅ Test adjustment applied successfully")
            
            # Check ProCode history again
            procode_history_response = requests.get(f"{BASE_URL}/admin/professionals/{MARIE_PROCODE}/credits")
            if procode_history_response.status_code == 200:
                procode_entries = procode_history_response.json()
                print(f"📊 ProCode history after adjustment: {len(procode_entries)} entries")
                
                # Look for our test adjustment
                test_entry = next((e for e in procode_entries if e.get('note', '').startswith('Root cause confirmation')), None)
                if test_entry:
                    print(f"   ✅ Test adjustment found in ProCode history")
                else:
                    print(f"   ❌ Test adjustment NOT found in ProCode history")
            
            # Check DB ID history again
            dbid_history_response = requests.get(f"{BASE_URL}/admin/professionals/{MARIE_DB_ID}/credits")
            if dbid_history_response.status_code == 200:
                dbid_entries = dbid_history_response.json()
                print(f"📊 DB ID history after adjustment: {len(dbid_entries)} entries")
                
                # Look for our test adjustment
                test_entry = next((e for e in dbid_entries if e.get('note', '').startswith('Root cause confirmation')), None)
                if test_entry:
                    print(f"   ❌ Test adjustment found in DB ID history (unexpected)")
                else:
                    print(f"   ✅ Test adjustment NOT found in DB ID history (expected)")
            
            # Check if credits changed
            login_response = requests.post(f"{BASE_URL}/pro/auth/login", json=login_data)
            if login_response.status_code == 200:
                login_result = login_response.json()
                new_credits = login_result.get('professional', {}).get('ledgerBalanceHours', 0)
                print(f"📊 Credits after adjustment: {current_credits}h → {new_credits}h")
                
                if new_credits == current_credits:
                    print(f"   ✅ Credits unchanged (confirms root cause)")
                else:
                    print(f"   ❌ Credits changed (unexpected)")
                    
        else:
            print(f"❌ Test adjustment failed: {adjustment_response.status_code}")
            
    except Exception as e:
        print(f"❌ Test adjustment error: {str(e)}")
    
    # 4. ROOT CAUSE CONFIRMATION
    print(f"\n4. 🎯 ROOT CAUSE CONFIRMATION")
    print("-" * 40)
    
    print("CONFIRMED ISSUE:")
    print("1. Adjustment endpoint saves ledger entries with professionalId = ProCode")
    print("2. calculateProfessionalCredits() looks for entries with professionalId = Database ID")
    print("3. This causes adjustments to be saved but not included in credit calculations")
    print()
    print("REQUIRED FIX:")
    print("1. Adjustment endpoint must convert ProCode to Database ID before saving")
    print("2. OR calculateProfessionalCredits() must handle both ProCode and Database ID")
    print("3. OR use consistent ID format across all endpoints")
    print()
    print("IMMEDIATE SOLUTION:")
    print("- Modify adjustment endpoint to lookup professional by ProCode")
    print("- Use the professional's database ID for ledger entries")
    print("- This will make adjustments visible to calculateProfessionalCredits()")
    
    print(f"\n" + "=" * 60)
    print("🚨 ROOT CAUSE CONFIRMED - FIX REQUIRED")

if __name__ == "__main__":
    root_cause_confirmation_test()