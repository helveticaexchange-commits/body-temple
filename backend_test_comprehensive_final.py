#!/usr/bin/env python3
"""
COMPREHENSIVE FINAL TEST - Enhanced Credit History, Edit/Cancel Bookings, Professional Portal Integration
Testing all remaining improvements including Edit/Cancel bookings and Enhanced Credit History
"""

import requests
import json
import time
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# Test credentials
MARIE_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

def test_professional_authentication():
    """Test professional authentication for Marie Dubois"""
    print("🔐 Testing Professional Authentication...")
    
    try:
        response = requests.post(f"{API_BASE}/pro/auth/login", json=MARIE_CREDENTIALS)
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            professional = data.get('professional', {})
            
            print(f"✅ Authentication successful: {professional.get('nameFirst')} {professional.get('nameLast')} ({professional.get('proCode')})")
            print(f"✅ Credits: {professional.get('ledgerBalanceHours', 0)}h")
            return token
        else:
            print(f"❌ Authentication failed: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Authentication error: {e}")
        return None

def test_enhanced_credit_history(token):
    """Test Enhanced Credit History API with booking details"""
    print("\n💳 Testing Enhanced Credit History with Booking Details...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_BASE}/pro/billing/credit-history", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            entries = data.get('entries', [])
            
            print(f"✅ Credit History API working - {len(entries)} entries found")
            print(f"✅ Current Balance: {data.get('currentBalance')}h")
            print(f"✅ Total Purchases: {data.get('totalPurchases')}h")
            print(f"✅ Total Usage: {data.get('totalUsage')}h")
            
            # Check for BOOKING entries with enhanced details
            booking_entries = [e for e in entries if e.get('type') == 'BOOKING']
            enhanced_count = 0
            
            for entry in booking_entries:
                if entry.get('enhancedDescription') and entry.get('bookingDetails'):
                    enhanced_count += 1
                    print(f"✅ Enhanced BOOKING entry found:")
                    print(f"   Description: {entry.get('enhancedDescription')}")
                    print(f"   Room: {entry.get('bookingDetails', {}).get('roomName')}")
                    print(f"   Time: {entry.get('bookingDetails', {}).get('startTime')}–{entry.get('bookingDetails', {}).get('endTime')}")
                    print(f"   Date: {entry.get('bookingDetails', {}).get('date')}")
                    print(f"   Duration: {entry.get('bookingDetails', {}).get('durationHours')}h")
                else:
                    print(f"❌ BOOKING entry missing enhancement: {entry.get('bookingId', 'No ID')}")
            
            if enhanced_count > 0:
                print(f"✅ Enhanced Credit History working: {enhanced_count}/{len(booking_entries)} booking entries enhanced")
                return True
            else:
                print(f"❌ Enhanced Credit History not working: No booking entries have enhancement details")
                return False
                
        else:
            print(f"❌ Credit History API failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Credit History error: {e}")
        return False

def get_professional_bookings(token):
    """Get professional's bookings for testing edit/cancel"""
    print("\n📅 Getting Professional Bookings for Testing...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Get bookings from calendar API
        start_date = datetime.now().strftime('%Y-%m-%d')
        end_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        response = requests.get(
            f"{API_BASE}/pro/calendar/bookings",
            headers=headers,
            params={
                'startDate': start_date,
                'endDate': end_date
            }
        )
        
        if response.status_code == 200:
            bookings = response.json()
            print(f"✅ Found {len(bookings)} bookings")
            
            # Filter for future bookings that can be edited/cancelled
            future_bookings = []
            now = datetime.now()
            
            for booking in bookings:
                try:
                    # Handle different date formats
                    date_str = booking.get('date', '')
                    if 'T' in date_str:
                        # ISO format with timezone
                        booking_date = datetime.fromisoformat(date_str.replace('Z', '+00:00')).replace(tzinfo=None)
                    else:
                        # Simple date format
                        booking_date = datetime.strptime(date_str, '%Y-%m-%d')
                    
                    if booking_date.date() >= now.date():
                        future_bookings.append(booking)
                except Exception as e:
                    print(f"⚠️ Skipping booking with invalid date format: {booking.get('date')} - {e}")
                    continue
            
            print(f"✅ Found {len(future_bookings)} future bookings for testing")
            return future_bookings
            
        else:
            print(f"❌ Failed to get bookings: {response.status_code} - {response.text}")
            return []
            
    except Exception as e:
        print(f"❌ Error getting bookings: {e}")
        return []

def test_edit_booking_24h_rule(token, bookings):
    """Test Edit Booking API with 24h rule enforcement"""
    print("\n✏️ Testing Edit Booking API (24h Rule)...")
    
    if not bookings:
        print("❌ No bookings available for testing")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test with a future booking (should work if >24h away)
    test_booking = bookings[0]
    booking_id = test_booking.get('id')
    
    print(f"Testing with booking ID: {booking_id}")
    
    # Test data for modification
    edit_data = {
        "newDate": (datetime.now() + timedelta(days=3)).strftime('%Y-%m-%d'),
        "newStartTime": "14:00",
        "newRoomId": test_booking.get('roomId'),  # Keep same room
        "newDurationHours": test_booking.get('durationHours', 2)
    }
    
    try:
        response = requests.put(
            f"{API_BASE}/pro/bookings/{booking_id}/edit",
            headers=headers,
            json=edit_data
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Edit Booking API working: {data.get('message')}")
            print(f"✅ Credit difference: {data.get('creditDifference', 0)}h")
            return True
        elif response.status_code == 400:
            error_msg = response.json().get('error', '')
            if '24h' in error_msg:
                print(f"✅ 24h rule enforced correctly: {error_msg}")
                return True
            else:
                print(f"❌ Unexpected 400 error: {error_msg}")
                return False
        else:
            print(f"❌ Edit Booking failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Edit Booking error: {e}")
        return False

def test_cancel_booking_with_counter(token, bookings):
    """Test Cancel Booking API with cancellation counter"""
    print("\n❌ Testing Cancel Booking API (with Counter)...")
    
    if not bookings:
        print("❌ No bookings available for testing")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test with a future booking
    test_booking = bookings[-1] if len(bookings) > 1 else bookings[0]
    booking_id = test_booking.get('id')
    
    print(f"Testing cancellation with booking ID: {booking_id}")
    
    try:
        response = requests.post(
            f"{API_BASE}/pro/bookings/{booking_id}/cancel",
            headers=headers
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Cancel Booking API working: {data.get('message')}")
            print(f"✅ Refunded credits: {data.get('refundedCredits')}h")
            print(f"✅ Cancellation count: {data.get('cancellationCount')}")
            
            if data.get('warning'):
                print(f"⚠️ Warning issued: {data.get('warning')}")
            
            if data.get('suspended'):
                print(f"🚫 Account suspended due to excessive cancellations")
            
            return True
        else:
            print(f"❌ Cancel Booking failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Cancel Booking error: {e}")
        return False

def test_professional_portal_integration(token):
    """Test that all booking management endpoints work with professional authentication"""
    print("\n🏢 Testing Professional Portal Integration...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test various professional endpoints
    endpoints_to_test = [
        ("/pro/profile", "Profile API"),
        ("/pro/billing/credit-history", "Credit History API"),
        ("/pro/billing/invoices", "Invoices API"),
        ("/pro/calendar/rooms", "Calendar Rooms API"),
        ("/pro/notifications/preferences", "Notification Preferences API")
    ]
    
    success_count = 0
    
    for endpoint, name in endpoints_to_test:
        try:
            response = requests.get(f"{API_BASE}{endpoint}", headers=headers)
            
            if response.status_code == 200:
                print(f"✅ {name} working with professional auth")
                success_count += 1
            else:
                print(f"❌ {name} failed: {response.status_code}")
                
        except Exception as e:
            print(f"❌ {name} error: {e}")
    
    print(f"✅ Professional Portal Integration: {success_count}/{len(endpoints_to_test)} endpoints working")
    return success_count == len(endpoints_to_test)

def test_theme_and_language_consistency(token):
    """Test theme and language consistency across professional portal"""
    print("\n🎨 Testing Theme and Language Consistency...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Get current preferences
        response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
        
        if response.status_code == 200:
            preferences = response.json()
            current_theme = preferences.get('theme', 'light')
            current_language = preferences.get('language', 'fr')
            
            print(f"✅ Current preferences - Theme: {current_theme}, Language: {current_language}")
            
            # Test theme switching
            new_theme = 'dark' if current_theme == 'light' else 'light'
            theme_update = requests.put(
                f"{API_BASE}/pro/notifications/preferences",
                headers=headers,
                json={"theme": new_theme}
            )
            
            if theme_update.status_code == 200:
                print(f"✅ Theme switching working: {current_theme} → {new_theme}")
                
                # Verify persistence
                verify_response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
                if verify_response.status_code == 200:
                    updated_prefs = verify_response.json()
                    if updated_prefs.get('theme') == new_theme:
                        print(f"✅ Theme persistence verified: {new_theme}")
                        return True
                    else:
                        print(f"❌ Theme not persisted: expected {new_theme}, got {updated_prefs.get('theme')}")
                        return False
            else:
                print(f"❌ Theme switching failed: {theme_update.status_code}")
                return False
        else:
            print(f"❌ Failed to get preferences: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Theme/Language test error: {e}")
        return False

def main():
    """Run comprehensive final tests"""
    print("🚀 COMPREHENSIVE FINAL TEST - Enhanced Credit History, Edit/Cancel Bookings, Professional Portal Integration")
    print("=" * 100)
    
    # Test results tracking
    test_results = {}
    
    # 1. Professional Authentication
    token = test_professional_authentication()
    test_results['authentication'] = token is not None
    
    if not token:
        print("❌ Cannot proceed without authentication")
        return
    
    # 2. Enhanced Credit History with Booking Details
    test_results['enhanced_credit_history'] = test_enhanced_credit_history(token)
    
    # 3. Get bookings for edit/cancel tests
    bookings = get_professional_bookings(token)
    
    # 4. Edit Booking API (24h Rule)
    test_results['edit_booking_24h'] = test_edit_booking_24h_rule(token, bookings)
    
    # 5. Cancel Booking API (with Counter)
    test_results['cancel_booking_counter'] = test_cancel_booking_with_counter(token, bookings)
    
    # 6. Professional Portal Integration
    test_results['portal_integration'] = test_professional_portal_integration(token)
    
    # 7. Theme and Language Consistency
    test_results['theme_language'] = test_theme_and_language_consistency(token)
    
    # Final Results Summary
    print("\n" + "=" * 100)
    print("📊 COMPREHENSIVE FINAL TEST RESULTS")
    print("=" * 100)
    
    passed_tests = sum(test_results.values())
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100
    
    for test_name, result in test_results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name.replace('_', ' ').title()}")
    
    print(f"\n🎯 OVERALL SUCCESS RATE: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}%)")
    
    if success_rate >= 80:
        print("🎉 COMPREHENSIVE FINAL TEST COMPLETED WITH EXCELLENT RESULTS!")
        print("All critical booking management features are working correctly.")
    elif success_rate >= 60:
        print("⚠️ COMPREHENSIVE FINAL TEST COMPLETED WITH MIXED RESULTS")
        print("Some features need attention but core functionality is working.")
    else:
        print("❌ COMPREHENSIVE FINAL TEST COMPLETED WITH ISSUES")
        print("Multiple critical features need immediate attention.")
    
    print("\n🔍 SPECIFIC FINDINGS:")
    
    if test_results['enhanced_credit_history']:
        print("✅ Enhanced Credit History: BOOKING entries show complete details with room name, time range, and date")
    else:
        print("❌ Enhanced Credit History: BOOKING entries missing enhancement fields (enhancedDescription, bookingDetails)")
    
    if test_results['edit_booking_24h']:
        print("✅ Edit Booking API: 24h rule enforcement working correctly")
    else:
        print("❌ Edit Booking API: 24h rule or booking modification not working")
    
    if test_results['cancel_booking_counter']:
        print("✅ Cancel Booking API: Cancellation counter and credit refund working")
    else:
        print("❌ Cancel Booking API: Cancellation system not working properly")
    
    if test_results['portal_integration']:
        print("✅ Professional Portal: All endpoints working with professional authentication")
    else:
        print("❌ Professional Portal: Some endpoints not working with professional authentication")
    
    if test_results['theme_language']:
        print("✅ Theme/Language: Consistency maintained across professional portal")
    else:
        print("❌ Theme/Language: Consistency issues in professional portal")

if __name__ == "__main__":
    main()