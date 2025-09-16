#!/usr/bin/env python3
"""
TIMEZONE DEBUG TEST - CRITICAL ISSUE INVESTIGATION
Testing the timezone handling issue where system shows 11h when it's 18h10 in Zurich
"""

import requests
import json
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'http://localhost:3000')
API_BASE = f"{BASE_URL}/api"

def test_timezone_debug():
    """Test timezone handling with debug information"""
    print("🔍 TIMEZONE DEBUG TEST - CRITICAL ISSUE INVESTIGATION")
    print("=" * 60)
    
    # Test with today's date
    today = datetime.now().strftime('%Y-%m-%d')
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    
    print(f"📅 Testing dates:")
    print(f"   Today: {today}")
    print(f"   Tomorrow: {tomorrow}")
    print()
    
    # Test availability for today - this should show the timezone debug logs
    print("🕐 TESTING TODAY'S AVAILABILITY (should show timezone debug):")
    try:
        response = requests.get(f"{API_BASE}/availability", params={
            'date': today,
            'duration': 60
        }, timeout=10)
        
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Available slots today: {len(data)}")
            
            if len(data) > 0:
                print("   First few slots:")
                for i, slot in enumerate(data[:3]):
                    start_time = slot.get('startTime', 'N/A')
                    print(f"     {i+1}. {start_time}")
            else:
                print("   ⚠️  NO SLOTS AVAILABLE TODAY - This could indicate timezone issue!")
        else:
            print(f"   ❌ Error: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Exception: {e}")
    
    print()
    
    # Test availability for tomorrow for comparison
    print("🕐 TESTING TOMORROW'S AVAILABILITY (for comparison):")
    try:
        response = requests.get(f"{API_BASE}/availability", params={
            'date': tomorrow,
            'duration': 60
        }, timeout=10)
        
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Available slots tomorrow: {len(data)}")
            
            if len(data) > 0:
                print("   First few slots:")
                for i, slot in enumerate(data[:3]):
                    start_time = slot.get('startTime', 'N/A')
                    print(f"     {i+1}. {start_time}")
        else:
            print(f"   ❌ Error: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Exception: {e}")
    
    print()
    
    # Test with specific time slots to understand the filtering
    print("🔍 TIMEZONE ANALYSIS:")
    print("   If user reports it's 18h10 but system shows 11h, there's a 7+ hour difference")
    print("   This suggests the system might be using UTC instead of Europe/Zurich")
    print("   Expected behavior:")
    print("     - At 18h10 Zurich time, only slots after 18h40 should be available today")
    print("     - Slots before 18h40 should be filtered out as 'past'")
    print()
    
    return True

def test_current_time_comparison():
    """Test to understand the current time handling"""
    print("🕐 CURRENT TIME COMPARISON TEST:")
    print("=" * 40)
    
    # This will help us understand what the server thinks the current time is
    # by checking which slots are available today
    
    today = datetime.now().strftime('%Y-%m-%d')
    
    try:
        response = requests.get(f"{API_BASE}/availability", params={
            'date': today,
            'duration': 60
        }, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print(f"📊 Analysis of today's availability:")
            print(f"   Total slots available: {len(data)}")
            
            if len(data) == 0:
                print("   🚨 CRITICAL: No slots available today!")
                print("   This could mean:")
                print("     1. All slots are in the past (timezone issue)")
                print("     2. All slots are booked")
                print("     3. System time is incorrect")
            else:
                print("   Available time slots:")
                for slot in data:
                    start_time = slot.get('startTime', 'N/A')
                    print(f"     - {start_time}")
                
                # Analyze the earliest available slot
                if data:
                    earliest = data[0].get('startTime', '')
                    if earliest:
                        try:
                            # Extract hour from the time string
                            time_part = earliest.split('T')[1] if 'T' in earliest else earliest
                            hour = int(time_part.split(':')[0])
                            print(f"   📍 Earliest slot: {hour}:xx")
                            
                            if hour < 12:
                                print("   ⚠️  WARNING: Earliest slot is in morning - possible timezone issue!")
                            elif hour >= 18:
                                print("   ✅ Earliest slot is evening - timezone filtering working")
                            else:
                                print("   ℹ️  Earliest slot is afternoon")
                                
                        except:
                            print("   ❌ Could not parse time format")
        else:
            print(f"   ❌ API Error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   ❌ Exception: {e}")
    
    print()

if __name__ == "__main__":
    print("🚨 URGENT TIMEZONE CORRECTION TEST")
    print("User reports: System shows 11h when it's actually 18h10 in Zurich")
    print("=" * 70)
    print()
    
    # Run the tests
    test_timezone_debug()
    test_current_time_comparison()
    
    print("🔍 NEXT STEPS:")
    print("1. Check server logs for TIMEZONE DEBUG output")
    print("2. Verify if slots are being filtered correctly")
    print("3. Confirm Europe/Zurich timezone is working properly")
    print("4. If issue persists, the timezone conversion logic needs fixing")
    print()
    print("💡 EXPECTED BEHAVIOR:")
    print("   At 18h10 Zurich time:")
    print("   - Today should show 0-2 slots (only 18h30 if available)")
    print("   - Tomorrow should show full range of slots")
    print("   - No slots before current time + 30min buffer")