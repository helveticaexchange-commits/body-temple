#!/usr/bin/env python3
"""
FOCUSED TEST - Enhanced Credit History Investigation
Deep dive into the Enhanced Credit History API issue
"""

import requests
import json

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# Test credentials
MARIE_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

def test_enhanced_credit_history_deep_dive():
    """Deep investigation of Enhanced Credit History API"""
    print("🔍 ENHANCED CREDIT HISTORY - DEEP INVESTIGATION")
    print("=" * 60)
    
    # 1. Authenticate
    print("🔐 Authenticating...")
    response = requests.post(f"{API_BASE}/pro/auth/login", json=MARIE_CREDENTIALS)
    
    if response.status_code != 200:
        print(f"❌ Authentication failed: {response.status_code}")
        return
    
    token = response.json().get('token')
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Get credit history
    print("\n💳 Getting Credit History...")
    response = requests.get(f"{API_BASE}/pro/billing/credit-history", headers=headers)
    
    if response.status_code != 200:
        print(f"❌ Credit History API failed: {response.status_code}")
        return
    
    data = response.json()
    entries = data.get('entries', [])
    
    print(f"✅ Found {len(entries)} credit ledger entries")
    
    # 3. Analyze each entry in detail
    print("\n📊 DETAILED ENTRY ANALYSIS:")
    print("-" * 60)
    
    booking_entries = []
    for i, entry in enumerate(entries):
        entry_type = entry.get('type', 'UNKNOWN')
        delta_hours = entry.get('deltaHours', 0)
        booking_id = entry.get('bookingId')
        
        print(f"\nEntry {i+1}:")
        print(f"  Type: {entry_type}")
        print(f"  Delta Hours: {delta_hours}")
        print(f"  Booking ID: {booking_id}")
        print(f"  Reason: {entry.get('reason', 'N/A')}")
        print(f"  Created: {entry.get('createdAt', 'N/A')}")
        
        if entry_type == 'BOOKING':
            booking_entries.append(entry)
            print(f"  🔍 BOOKING ENTRY DETAILS:")
            print(f"    Enhanced Description: {entry.get('enhancedDescription', 'MISSING')}")
            print(f"    Booking Details: {entry.get('bookingDetails', 'MISSING')}")
            
            if entry.get('bookingDetails'):
                details = entry.get('bookingDetails')
                print(f"      Room Name: {details.get('roomName', 'N/A')}")
                print(f"      Start Time: {details.get('startTime', 'N/A')}")
                print(f"      End Time: {details.get('endTime', 'N/A')}")
                print(f"      Date: {details.get('date', 'N/A')}")
                print(f"      Duration: {details.get('durationHours', 'N/A')}h")
    
    print(f"\n📈 SUMMARY:")
    print(f"Total entries: {len(entries)}")
    print(f"BOOKING entries: {len(booking_entries)}")
    
    if booking_entries:
        enhanced_count = sum(1 for entry in booking_entries if entry.get('enhancedDescription') and entry.get('bookingDetails'))
        print(f"Enhanced BOOKING entries: {enhanced_count}/{len(booking_entries)}")
        
        if enhanced_count == 0:
            print("\n❌ CRITICAL ISSUE: No BOOKING entries have enhancement details!")
            print("This confirms the issue reported in test_result.md")
            
            # 4. Check if bookings exist in proBookings collection
            print("\n🔍 INVESTIGATING BOOKING DATA...")
            for entry in booking_entries:
                booking_id = entry.get('bookingId')
                if booking_id:
                    print(f"\nChecking booking ID: {booking_id}")
                    # We can't directly query the database, but we can check if the booking exists
                    # by trying to get calendar bookings and see if this ID appears
        else:
            print(f"✅ Enhancement working for {enhanced_count}/{len(booking_entries)} entries")
    else:
        print("ℹ️ No BOOKING entries found in credit history")
    
    # 5. Get calendar bookings to cross-reference
    print("\n📅 CROSS-REFERENCING WITH CALENDAR BOOKINGS...")
    from datetime import datetime, timedelta
    
    start_date = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
    end_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
    
    response = requests.get(
        f"{API_BASE}/pro/calendar/bookings",
        headers=headers,
        params={'startDate': start_date, 'endDate': end_date}
    )
    
    if response.status_code == 200:
        calendar_bookings = response.json()
        print(f"✅ Found {len(calendar_bookings)} calendar bookings")
        
        # Check if any calendar booking IDs match credit ledger booking IDs
        calendar_ids = [b.get('id') for b in calendar_bookings]
        ledger_booking_ids = [e.get('bookingId') for e in booking_entries if e.get('bookingId')]
        
        print(f"\nCalendar booking IDs: {calendar_ids}")
        print(f"Ledger booking IDs: {ledger_booking_ids}")
        
        matches = set(calendar_ids) & set(ledger_booking_ids)
        print(f"Matching IDs: {list(matches)}")
        
        if not matches:
            print("⚠️ No matching booking IDs between calendar and credit ledger!")
            print("This might explain why enhancement is not working - different collections or ID formats")
    else:
        print(f"❌ Failed to get calendar bookings: {response.status_code}")

if __name__ == "__main__":
    test_enhanced_credit_history_deep_dive()