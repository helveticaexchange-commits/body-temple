#!/usr/bin/env python3
"""
CRITICAL USER ISSUES VALIDATION TEST
=====================================

Testing specific user-reported issues:
1. Calendar shows past time slots (11h when it's 20h)
2. Next day shows no availability
3. Gift cards integration
4. API synchronization (13 offers)
5. Menu/navbar validation

Focus: Timezone Europe/Zurich validation at current time (~19:30)
"""

import requests
import json
from datetime import datetime, timedelta
import pytz

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def test_timezone_availability_critical():
    """
    CRITICAL TEST: User reports calendar shows 11h when it's 20h
    Test today's availability at current time (~19:30 Zurich) - should show NO slots
    Test tomorrow's availability - should show proper slots
    """
    print("\n🚨 CRITICAL TIMEZONE AVAILABILITY TEST")
    print("=" * 60)
    
    # Get current time in Zurich timezone
    zurich_tz = pytz.timezone('Europe/Zurich')
    now_zurich = datetime.now(zurich_tz)
    
    print(f"Current Zurich time: {now_zurich.strftime('%Y-%m-%d %H:%M:%S %Z')}")
    print(f"Expected: Today should show 0 slots (all past), Tomorrow should show 8+ slots")
    
    # Test today's availability
    today = now_zurich.strftime('%Y-%m-%d')
    print(f"\n📅 Testing TODAY ({today}) availability:")
    
    try:
        response = requests.get(f"{BASE_URL}/availability", params={
            'date': today,
            'duration': 60
        }, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            available_slots = len(data)
            print(f"✅ Today's available slots: {available_slots}")
            
            if available_slots == 0:
                print("✅ CORRECT: No slots available today (all past)")
            else:
                print(f"❌ ISSUE: {available_slots} slots still available today - timezone filtering may be broken")
                # Show first few slots for debugging
                for i, slot in enumerate(data[:3]):
                    print(f"   Slot {i+1}: {slot.get('startTime', 'N/A')}")
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")
    
    # Test tomorrow's availability
    tomorrow = (now_zurich + timedelta(days=1)).strftime('%Y-%m-%d')
    print(f"\n📅 Testing TOMORROW ({tomorrow}) availability:")
    
    try:
        response = requests.get(f"{BASE_URL}/availability", params={
            'date': tomorrow,
            'duration': 60
        }, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            available_slots = len(data)
            print(f"✅ Tomorrow's available slots: {available_slots}")
            
            if available_slots >= 8:
                print("✅ CORRECT: Good availability tomorrow")
            else:
                print(f"❌ ISSUE: Only {available_slots} slots tomorrow - should be 8+")
                
            # Show sample slots
            print("Sample slots:")
            for i, slot in enumerate(data[:3]):
                print(f"   Slot {i+1}: {slot.get('startTime', 'N/A')} - {len(slot.get('availableTherapists', []))} therapists")
                
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")

def test_offers_synchronization():
    """
    Test GET /api/offers returns 13 offers from MongoDB
    Verify Pack Évasion 30 séances is included
    """
    print("\n🔄 API SYNCHRONIZATION TEST")
    print("=" * 40)
    
    try:
        response = requests.get(f"{BASE_URL}/offers", timeout=10)
        
        if response.status_code == 200:
            offers = response.json()
            total_offers = len(offers)
            print(f"✅ Total offers returned: {total_offers}")
            
            if total_offers == 13:
                print("✅ CORRECT: Exactly 13 offers as expected")
            else:
                print(f"❌ ISSUE: Expected 13 offers, got {total_offers}")
            
            # Check for Pack Évasion 30 séances
            pack_evasion = None
            for offer in offers:
                if 'évasion' in offer.get('title', '').lower() and offer.get('sessions') == 30:
                    pack_evasion = offer
                    break
            
            if pack_evasion:
                print(f"✅ Pack Évasion 30 séances found: {pack_evasion.get('title')} - CHF {pack_evasion.get('price')}")
            else:
                print("❌ ISSUE: Pack Évasion 30 séances not found")
                
            # Show offer categories
            categories = {}
            for offer in offers:
                cat = offer.get('category', 'unknown')
                categories[cat] = categories.get(cat, 0) + 1
            
            print(f"Offer categories: {categories}")
            
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")

def test_gift_cards_integration():
    """
    Test that gift cards are properly integrated
    Verify CHF 100, 200, 500 options are available
    Test experience gift cards (90min massage, Ritual Émeraude)
    """
    print("\n🎁 GIFT CARDS INTEGRATION TEST")
    print("=" * 40)
    
    try:
        response = requests.get(f"{BASE_URL}/offers", timeout=10)
        
        if response.status_code == 200:
            offers = response.json()
            
            # Filter gift cards (both standard and experience)
            gift_cards = [offer for offer in offers if 'carte_cadeau' in offer.get('category', '')]
            print(f"✅ Gift cards found: {len(gift_cards)}")
            
            # Check for standard amounts
            standard_amounts = [100, 200, 500]
            found_amounts = []
            
            for offer in gift_cards:
                price = offer.get('price')
                if price in standard_amounts and offer.get('category') == 'carte_cadeau':
                    found_amounts.append(price)
                    print(f"✅ Gift card CHF {price}: {offer.get('title')}")
            
            missing_amounts = set(standard_amounts) - set(found_amounts)
            if missing_amounts:
                print(f"❌ Missing gift card amounts: CHF {list(missing_amounts)}")
            else:
                print("✅ All standard gift card amounts available")
            
            # Check for experience gift cards
            experience_cards = [offer for offer in gift_cards if 'massage' in offer.get('title', '').lower() or 'ritual' in offer.get('title', '').lower()]
            print(f"✅ Experience gift cards found: {len(experience_cards)}")
            
            for card in experience_cards[:3]:  # Show first 3
                print(f"   - {card.get('title')} - CHF {card.get('price')}")
                
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")

def test_api_root_validation():
    """
    Test API root endpoint for system information
    """
    print("\n🏠 API ROOT VALIDATION")
    print("=" * 30)
    
    try:
        response = requests.get(BASE_URL, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ API Name: {data.get('name')}")
            print(f"✅ Version: {data.get('version')}")
            print(f"✅ Database: {data.get('database')}")
            print(f"✅ Features: {data.get('features')}")
            
            expected_features = ['anti-double-booking', 'real-time-availability', 'memberships', 'gift-cards']
            actual_features = data.get('features', [])
            
            for feature in expected_features:
                if feature in actual_features:
                    print(f"✅ Feature {feature}: Available")
                else:
                    print(f"❌ Feature {feature}: Missing")
                    
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")

def test_treatments_api():
    """
    Quick validation of treatments API
    """
    print("\n💆 TREATMENTS API VALIDATION")
    print("=" * 35)
    
    try:
        response = requests.get(f"{BASE_URL}/treatments", timeout=10)
        
        if response.status_code == 200:
            treatments = response.json()
            print(f"✅ Total treatments: {len(treatments)}")
            
            # Check categories
            categories = set(treatment.get('category') for treatment in treatments)
            print(f"✅ Categories: {list(categories)}")
            
            # Show sample treatment
            if treatments:
                sample = treatments[0]
                print(f"✅ Sample treatment: {sample.get('name')} - {sample.get('durations')}")
                
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"❌ Request failed: {e}")

def main():
    """
    Run all critical user issue validation tests
    """
    print("🚨 CRITICAL USER ISSUES VALIDATION")
    print("=" * 50)
    print("Testing user-reported issues:")
    print("1. Calendar shows past time slots (11h when it's 20h)")
    print("2. Next day shows no availability")
    print("3. Gift cards integration")
    print("4. API synchronization (13 offers)")
    print("=" * 50)
    
    # Run all tests
    test_api_root_validation()
    test_timezone_availability_critical()
    test_offers_synchronization()
    test_gift_cards_integration()
    test_treatments_api()
    
    print("\n" + "=" * 50)
    print("🎯 CRITICAL VALIDATION COMPLETED")
    print("Check results above for user-reported issues")
    print("=" * 50)

if __name__ == "__main__":
    main()