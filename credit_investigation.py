#!/usr/bin/env python3
"""
Professional Credit System Investigation
Focus: Understanding why credits are not being added properly
"""

import requests
import json

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def investigate_credit_system():
    print("🔍 PROFESSIONAL CREDIT SYSTEM INVESTIGATION")
    print("=" * 60)
    
    try:
        # Get professionals
        prof_response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=15)
        professionals = prof_response.json()
        active_profs = [p for p in professionals if p.get('status') == 'active']
        
        if not active_profs:
            print("❌ No active professionals found")
            return
            
        professional = active_profs[0]
        professional_id = professional['id']
        
        print(f"✅ Professional: {professional.get('firstName', 'Unknown')} {professional.get('lastName', '')}")
        print(f"   ID: {professional_id}")
        print(f"   Status: {professional.get('status', 'Unknown')}")
        
        # Check current credit history
        print(f"\n--- Current Credit History ---")
        credit_response = requests.get(f"{BASE_URL}/admin/professionals/{professional_id}/credits", 
                                     headers=HEADERS, timeout=15)
        
        if credit_response.status_code == 200:
            credit_history = credit_response.json()
            print(f"Credit history entries: {len(credit_history)}")
            
            total_credits = 0
            for entry in credit_history:
                delta = entry.get('deltaHours', 0)
                total_credits += delta
                print(f"  - {entry.get('reason', 'Unknown')}: {delta:+.1f}h | Note: {entry.get('note', 'No note')}")
            
            print(f"Total credit balance: {total_credits:.1f} hours")
        else:
            print(f"❌ Failed to get credit history: {credit_response.text}")
        
        # Check purchases (this might be where the credits come from)
        print(f"\n--- Professional Purchases ---")
        purchases_response = requests.get(f"{BASE_URL}/admin/professionals/{professional_id}/purchases", 
                                        headers=HEADERS, timeout=15)
        
        if purchases_response.status_code == 200:
            purchases = purchases_response.json()
            print(f"Purchases: {len(purchases)}")
            
            total_remaining = 0
            for purchase in purchases:
                remaining = purchase.get('creditsRemainingHours', 0)
                used = purchase.get('creditsUsedHours', 0)
                total = purchase.get('creditsTotalHours', 0)
                status = purchase.get('status', 'Unknown')
                
                print(f"  - {purchase.get('packName', 'Unknown Pack')}: {remaining:.1f}h remaining / {total:.1f}h total | Status: {status}")
                
                if status == 'active':
                    total_remaining += remaining
            
            print(f"Total remaining credits from active purchases: {total_remaining:.1f} hours")
        else:
            print(f"❌ Failed to get purchases: {purchases_response.text}")
        
        # Try to add credits using manual adjustment
        print(f"\n--- Adding Credits (Manual Adjustment) ---")
        credit_data = {
            "deltaHours": 5,
            "reason": "ADJUSTMENT",
            "note": "Manual credit addition for testing"
        }
        
        add_credit_response = requests.post(f"{BASE_URL}/admin/professionals/{professional_id}/credits", 
                                          headers=HEADERS, json=credit_data, timeout=15)
        
        if add_credit_response.status_code == 200:
            result = add_credit_response.json()
            print(f"✅ Credit adjustment added: {result.get('deltaHours', 0)} hours")
        else:
            print(f"❌ Failed to add credits: {add_credit_response.text}")
        
        # Check credit history again
        print(f"\n--- Updated Credit History ---")
        credit_response = requests.get(f"{BASE_URL}/admin/professionals/{professional_id}/credits", 
                                     headers=HEADERS, timeout=15)
        
        if credit_response.status_code == 200:
            credit_history = credit_response.json()
            print(f"Credit history entries: {len(credit_history)}")
            
            total_credits = 0
            for entry in credit_history[-5:]:  # Show last 5 entries
                delta = entry.get('deltaHours', 0)
                total_credits += delta
                print(f"  - {entry.get('reason', 'Unknown')}: {delta:+.1f}h | Note: {entry.get('note', 'No note')}")
        
        # Try to create a simple purchase to give the professional credits
        print(f"\n--- Creating Pro Pack Purchase ---")
        
        # First, get available pro packs
        packs_response = requests.get(f"{BASE_URL}/admin/propacks", headers=HEADERS, timeout=15)
        if packs_response.status_code == 200:
            packs = packs_response.json()
            if packs:
                pack = packs[0]  # Use first available pack
                print(f"Using pack: {pack.get('name', 'Unknown')} - {pack.get('creditHours', 0)} hours")
                
                purchase_data = {
                    "professionalId": professional_id,
                    "packId": pack['id'],
                    "paymentMethod": "manual",
                    "notes": "Test purchase for capacity testing"
                }
                
                purchase_response = requests.post(f"{BASE_URL}/admin/propurchases", 
                                                headers=HEADERS, json=purchase_data, timeout=15)
                
                if purchase_response.status_code == 200:
                    purchase_result = purchase_response.json()
                    print(f"✅ Purchase created: {purchase_result.get('id', 'Unknown')}")
                else:
                    print(f"❌ Failed to create purchase: {purchase_response.text}")
            else:
                print("❌ No pro packs available")
        else:
            print(f"❌ Failed to get pro packs: {packs_response.text}")
        
        print(f"\n" + "=" * 60)
        print(f"🎯 CREDIT SYSTEM ANALYSIS COMPLETE")
        
    except Exception as e:
        print(f"❌ Error during investigation: {e}")

if __name__ == "__main__":
    investigate_credit_system()