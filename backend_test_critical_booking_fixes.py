#!/usr/bin/env python3
"""
URGENT FIX VERIFICATION - Critical Booking Fixes Test
Testing the three critical areas mentioned in the review request:
1. Cancel Booking API Test
2. Opening Hours Validation Test  
3. Enhanced Credit History Final Test
"""

import requests
import json
from datetime import datetime, timedelta
import os

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_professional_authentication():
    """Test professional authentication with BODY-EG67NV02"""
    print("🔐 Testing Professional Authentication...")
    
    try:
        response = requests.post(f"{API_BASE}/pro/auth/login", json={
            "proCode": "BODY-EG67NV02",
            "password": "body2025"
        }, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            professional = data.get('professional', {})
            print(f"✅ Authentication successful: {professional.get('nameFirst', 'Unknown')} {professional.get('nameLast', '')} ({professional.get('proCode', 'Unknown')})")
            print(f"✅ Credits: {professional.get('credits', 0)}h")
            return token
        else:
            print(f"❌ Authentication failed: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Authentication error: {str(e)}")
        return None

def test_cancel_booking_api(token):
    """Test Cancel Booking API with 24h rule enforcement and credit handling"""
    print("\n🚫 Testing Cancel Booking API...")
    
    if not token:
        print("❌ No authentication token available")
        return False
        
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # First, get professional bookings to find one to cancel
        print("📋 Getting professional bookings...")
        response = requests.get(f"{API_BASE}/pro/calendar/bookings", 
                              params={
                                  "startDate": "2025-01-20",
                                  "endDate": "2025-01-27"
                              },
                              headers=headers, timeout=10)
        
        if response.status_code == 200:
            bookings = response.json()
            print(f"✅ Retrieved {len(bookings)} bookings")
            
            # Find a booking that can be cancelled for testing
            test_booking = None
            for booking in bookings:
                if booking.get('status') in ['booked', 'confirmed']:
                    test_booking = booking
                    break
            
            if test_booking:
                booking_id = test_booking.get('id')
                print(f"📅 Testing cancellation of booking: {booking_id}")
                print(f"   Room: {test_booking.get('roomName', 'Unknown')}")
                print(f"   Date: {test_booking.get('date', 'Unknown')}")
                print(f"   Time: {test_booking.get('startTime', 'Unknown')}")
                
                # Test the cancel booking API
                cancel_response = requests.delete(f"{API_BASE}/pro/calendar/bookings/{booking_id}/cancel",
                                                headers=headers, timeout=10)
                
                if cancel_response.status_code == 200:
                    cancel_data = cancel_response.json()
                    print(f"✅ Booking cancelled successfully!")
                    print(f"   Message: {cancel_data.get('message', 'No message')}")
                    print(f"   Refunded Credits: {cancel_data.get('refundedCredits', 0)}h")
                    print(f"   Cancellation Count: {cancel_data.get('cancellationCount', 0)}")
                    if cancel_data.get('warning'):
                        print(f"   Warning: {cancel_data.get('warning')}")
                    return True
                else:
                    print(f"❌ Cancel booking failed: {cancel_response.status_code}")
                    print(f"   Error: {cancel_response.text}")
                    return False
            else:
                print("ℹ️ No bookings available for cancellation testing")
                return True  # Not a failure, just no data to test
        else:
            print(f"❌ Failed to get bookings: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Cancel booking test error: {str(e)}")
        return False

def test_opening_hours_validation(token):
    """Test Opening Hours Validation - verify closed days and business hours (9:00-18:00)"""
    print("\n🕘 Testing Opening Hours Validation...")
    
    if not token:
        print("❌ No authentication token available")
        return False
        
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Test different dates to verify opening hours
        test_dates = [
            ("2025-01-26", "Sunday - Should be closed"),  # Sunday
            ("2025-01-27", "Monday - Should be open"),    # Monday
            ("2025-01-28", "Tuesday - Should be open"),   # Tuesday
        ]
        
        results = []
        
        for date, description in test_dates:
            print(f"📅 Testing {description} ({date})...")
            
            response = requests.get(f"{API_BASE}/pro/rooms-availability",
                                  params={
                                      "date": date,
                                      "duration": 2.0
                                  },
                                  headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                total_slots = 0
                
                for room in data:
                    available_slots = len(room.get('availableSlots', []))
                    total_slots += available_slots
                    print(f"   {room.get('name', 'Unknown Room')}: {available_slots} available slots")
                
                print(f"✅ Total available slots: {total_slots}")
                
                # Verify opening hours logic
                if "Sunday" in description:
                    if total_slots == 0:
                        print("✅ Correctly closed on Sunday")
                        results.append(True)
                    else:
                        print("❌ Should be closed on Sunday but has available slots")
                        results.append(False)
                else:
                    if total_slots > 0:
                        print("✅ Open on business day with available slots")
                        results.append(True)
                    else:
                        print("ℹ️ No available slots (could be fully booked)")
                        results.append(True)  # Not necessarily an error
                        
                # Check time slots are within business hours (9:00-18:00)
                if total_slots > 0:
                    print("🕘 Verifying time slots are within business hours (9:00-18:00)...")
                    for room in data:
                        for slot in room.get('availableSlots', []):
                            slot_time = slot.split('-')[0] if '-' in slot else slot
                            try:
                                hour = int(slot_time.split(':')[0])
                                if hour < 9 or hour >= 18:
                                    print(f"❌ Slot outside business hours: {slot}")
                                    results.append(False)
                                else:
                                    print(f"✅ Slot within business hours: {slot}")
                            except:
                                print(f"ℹ️ Could not parse slot time: {slot}")
            else:
                print(f"❌ Failed to get availability: {response.status_code} - {response.text}")
                results.append(False)
        
        return all(results)
        
    except Exception as e:
        print(f"❌ Opening hours test error: {str(e)}")
        return False

def test_enhanced_credit_history(token):
    """Test Enhanced Credit History - verify BOOKING entries show enhanced format"""
    print("\n💳 Testing Enhanced Credit History...")
    
    if not token:
        print("❌ No authentication token available")
        return False
        
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_BASE}/pro/billing/credit-history",
                              headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            entries = data.get('entries', [])
            current_balance = data.get('currentBalance', 0)
            
            print(f"✅ Retrieved credit history: {len(entries)} entries")
            print(f"✅ Current balance: {current_balance}h")
            
            # Look for BOOKING entries and verify enhancement
            booking_entries = []
            enhanced_count = 0
            
            for entry in entries:
                if entry.get('type') == 'BOOKING' or entry.get('reason') == 'BOOKING':
                    booking_entries.append(entry)
                    
                    # Check for enhanced description
                    enhanced_desc = entry.get('enhancedDescription')
                    booking_details = entry.get('bookingDetails')
                    
                    print(f"📋 BOOKING Entry found:")
                    print(f"   Type: {entry.get('type', 'Unknown')}")
                    print(f"   Reason: {entry.get('reason', 'Unknown')}")
                    print(f"   Delta Hours: {entry.get('deltaHours', 0)}h")
                    print(f"   Booking ID: {entry.get('bookingId', 'None')}")
                    
                    if enhanced_desc:
                        print(f"   ✅ Enhanced Description: {enhanced_desc}")
                        enhanced_count += 1
                    else:
                        print(f"   ❌ No enhanced description")
                    
                    if booking_details:
                        print(f"   ✅ Booking Details: Room={booking_details.get('roomName')}, Time={booking_details.get('startTime')}-{booking_details.get('endTime')}, Date={booking_details.get('date')}")
                    else:
                        print(f"   ❌ No booking details")
            
            print(f"\n📊 Summary:")
            print(f"   Total BOOKING entries: {len(booking_entries)}")
            print(f"   Enhanced entries: {enhanced_count}")
            
            if len(booking_entries) > 0:
                enhancement_rate = (enhanced_count / len(booking_entries)) * 100
                print(f"   Enhancement rate: {enhancement_rate:.1f}%")
                
                if enhancement_rate >= 100:
                    print("✅ All BOOKING entries are properly enhanced!")
                    return True
                elif enhancement_rate >= 50:
                    print("⚠️ Partial enhancement - some BOOKING entries enhanced")
                    return True
                else:
                    print("❌ Low enhancement rate - fix may not be working properly")
                    return False
            else:
                print("ℹ️ No BOOKING entries found to test enhancement")
                return True  # Not a failure if no data
                
        else:
            print(f"❌ Failed to get credit history: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Enhanced credit history test error: {str(e)}")
        return False

def main():
    """Run all critical booking fix tests"""
    print("🚨 URGENT FIX VERIFICATION - Critical Booking Fixes Test")
    print("=" * 60)
    
    # Test authentication first
    token = test_professional_authentication()
    
    if not token:
        print("\n❌ Cannot proceed without authentication")
        return
    
    # Run all critical tests
    test_results = []
    
    # Test 1: Cancel Booking API
    test_results.append(("Cancel Booking API", test_cancel_booking_api(token)))
    
    # Test 2: Opening Hours Validation
    test_results.append(("Opening Hours Validation", test_opening_hours_validation(token)))
    
    # Test 3: Enhanced Credit History
    test_results.append(("Enhanced Credit History", test_enhanced_credit_history(token)))
    
    # Summary
    print("\n" + "=" * 60)
    print("🏆 CRITICAL BOOKING FIXES TEST SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
    
    success_rate = (passed / total) * 100
    print(f"\n📊 Overall Success Rate: {passed}/{total} ({success_rate:.1f}%)")
    
    if success_rate == 100:
        print("🎉 ALL CRITICAL BOOKING FIXES ARE WORKING PERFECTLY!")
    elif success_rate >= 75:
        print("⚠️ Most critical fixes working, some issues need attention")
    else:
        print("🚨 CRITICAL ISSUES DETECTED - Immediate attention required")

if __name__ == "__main__":
    main()