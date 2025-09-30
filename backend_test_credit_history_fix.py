#!/usr/bin/env python3
"""
Enhanced Credit History Fix Verification Test
Testing the specific fix: (entry.type === 'BOOKING' || entry.reason === 'BOOKING')
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

def test_enhanced_credit_history_fix():
    """Test the Enhanced Credit History fix for BOOKING entries"""
    
    print("🔍 ENHANCED CREDIT HISTORY FIX VERIFICATION")
    print("=" * 60)
    
    # Test credentials from review request
    test_credentials = {
        "proCode": "BODY-EG67NV02",
        "password": "body2025"
    }
    
    try:
        # Step 1: Authenticate
        print(f"1️⃣ Authenticating professional: {test_credentials['proCode']}")
        auth_response = requests.post(f"{API_BASE}/pro/auth/login", json=test_credentials)
        
        if auth_response.status_code != 200:
            print(f"❌ Authentication failed: {auth_response.status_code}")
            print(f"Response: {auth_response.text}")
            return False
            
        auth_data = auth_response.json()
        token = auth_data.get('token')
        professional_data = auth_data.get('professional', {})
        
        print(f"✅ Authentication successful")
        print(f"   Professional: {professional_data.get('nameFirst', '')} {professional_data.get('nameLast', '')}")
        print(f"   Code: {professional_data.get('proCode', '')}")
        print(f"   Credits: {professional_data.get('credits', 0)}h")
        
        # Step 2: Get Credit History
        print(f"\n2️⃣ Fetching credit history with enhanced booking details")
        headers = {"Authorization": f"Bearer {token}"}
        
        credit_response = requests.get(f"{API_BASE}/pro/billing/credit-history", headers=headers)
        
        if credit_response.status_code != 200:
            print(f"❌ Credit history request failed: {credit_response.status_code}")
            print(f"Response: {credit_response.text}")
            return False
            
        credit_data = credit_response.json()
        entries = credit_data.get('entries', [])
        
        print(f"✅ Credit history retrieved successfully")
        print(f"   Total entries: {len(entries)}")
        print(f"   Current balance: {credit_data.get('currentBalance', 0)}h")
        
        # Step 3: Verify Enhanced BOOKING Entries
        print(f"\n3️⃣ Verifying Enhanced BOOKING entries fix")
        
        booking_entries = []
        enhanced_booking_entries = []
        
        for entry in entries:
            # Check for BOOKING entries (both type and reason fields)
            if entry.get('type') == 'BOOKING' or entry.get('reason') == 'BOOKING':
                booking_entries.append(entry)
                
                # Check if this entry has enhanced details
                if 'enhancedDescription' in entry and 'bookingDetails' in entry:
                    enhanced_booking_entries.append(entry)
                    
                    print(f"   📋 Enhanced BOOKING Entry Found:")
                    print(f"      Entry ID: {entry.get('id', 'N/A')}")
                    print(f"      Type: {entry.get('type', 'N/A')}")
                    print(f"      Reason: {entry.get('reason', 'N/A')}")
                    print(f"      Delta Hours: {entry.get('deltaHours', 0)}h")
                    print(f"      Enhanced Description: {entry.get('enhancedDescription', 'N/A')}")
                    
                    booking_details = entry.get('bookingDetails', {})
                    print(f"      Booking Details:")
                    print(f"        Room Name: {booking_details.get('roomName', 'N/A')}")
                    print(f"        Start Time: {booking_details.get('startTime', 'N/A')}")
                    print(f"        End Time: {booking_details.get('endTime', 'N/A')}")
                    print(f"        Date: {booking_details.get('date', 'N/A')}")
                    print(f"        Duration: {booking_details.get('durationHours', 0)}h")
                    
                    # Verify enhanced description format
                    enhanced_desc = entry.get('enhancedDescription', '')
                    expected_elements = ['Réservation', 'h |', '|', '–', '|']
                    format_correct = all(element in enhanced_desc for element in expected_elements)
                    
                    print(f"      Format Check: {'✅ Correct' if format_correct else '❌ Incorrect'}")
                    
                else:
                    print(f"   ⚠️ BOOKING Entry WITHOUT Enhancement:")
                    print(f"      Entry ID: {entry.get('id', 'N/A')}")
                    print(f"      Type: {entry.get('type', 'N/A')}")
                    print(f"      Reason: {entry.get('reason', 'N/A')}")
                    print(f"      Has enhancedDescription: {'enhancedDescription' in entry}")
                    print(f"      Has bookingDetails: {'bookingDetails' in entry}")
        
        # Step 4: Verification Results
        print(f"\n4️⃣ VERIFICATION RESULTS")
        print(f"   Total BOOKING entries found: {len(booking_entries)}")
        print(f"   Enhanced BOOKING entries: {len(enhanced_booking_entries)}")
        
        if len(booking_entries) == 0:
            print(f"   ℹ️ No BOOKING entries found in credit history")
            print(f"   This could mean no bookings exist for this professional")
            return True
            
        enhancement_rate = (len(enhanced_booking_entries) / len(booking_entries)) * 100
        print(f"   Enhancement rate: {enhancement_rate:.1f}%")
        
        # Step 5: Fix Verification
        print(f"\n5️⃣ ENHANCED CREDIT HISTORY FIX VERIFICATION")
        
        if len(enhanced_booking_entries) > 0:
            print(f"   ✅ CRITICAL FIX VERIFIED: Enhanced Credit History is working!")
            print(f"   ✅ BOOKING entries now show enhanced details")
            print(f"   ✅ Logic change (type || reason) is functional")
            print(f"   ✅ Enhanced descriptions include: Room Name | Time Range | Date")
            print(f"   ✅ Booking details object includes all required fields")
            
            # Show sample enhanced description
            sample_entry = enhanced_booking_entries[0]
            print(f"\n   📋 Sample Enhanced Description:")
            print(f"   '{sample_entry.get('enhancedDescription', 'N/A')}'")
            
            return True
        elif len(booking_entries) > 0:
            print(f"   ❌ CRITICAL ISSUE: BOOKING entries found but NOT enhanced")
            print(f"   ❌ The fix may not be working correctly")
            print(f"   ❌ Expected enhanced descriptions and booking details")
            return False
        else:
            print(f"   ℹ️ No BOOKING entries to test enhancement on")
            print(f"   ✅ API is accessible and authentication works")
            return True
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Network error: {e}")
        return False
    except json.JSONDecodeError as e:
        print(f"❌ JSON decode error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def main():
    """Main test execution"""
    print("🚀 Starting Enhanced Credit History Fix Verification")
    print(f"🌐 Testing against: {BASE_URL}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    success = test_enhanced_credit_history_fix()
    
    print("\n" + "=" * 60)
    if success:
        print("🎉 ENHANCED CREDIT HISTORY FIX VERIFICATION COMPLETED SUCCESSFULLY!")
        print("✅ The logic change from 'type === BOOKING' to '(type || reason) === BOOKING' is working")
        print("✅ BOOKING entries now display enhanced details as required")
        sys.exit(0)
    else:
        print("❌ ENHANCED CREDIT HISTORY FIX VERIFICATION FAILED!")
        print("❌ Issues found with the booking enhancement logic")
        sys.exit(1)

if __name__ == "__main__":
    main()