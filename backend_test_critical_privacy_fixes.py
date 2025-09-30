#!/usr/bin/env python3
"""
CRITICAL PRIVACY, PHONE SYNC & NOTIFICATION SYSTEM VERIFICATION TEST
Testing the urgent fixes implemented for:
1. Calendar Privacy - Only authenticated professional's bookings visible
2. Phone Number Backend Sync - Phone field included in all endpoints
3. Notification Preferences API - GET/PUT endpoints working
"""

import requests
import json
import os
from datetime import datetime, timedelta

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

# Test credentials for Union Professional (no password set, uses default)
MARIE_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

def test_professional_login():
    """Test professional authentication and get JWT token"""
    print("🔐 Testing Professional Authentication...")
    
    try:
        response = requests.post(f"{API_BASE}/pro/auth/login", json=MARIE_CREDENTIALS)
        
        if response.status_code == 200:
            data = response.json()
            if 'token' in data:
                print(f"✅ Authentication successful for {MARIE_CREDENTIALS['proCode']}")
                return data['token']
            else:
                print(f"❌ No token in response: {data}")
                return None
        else:
            print(f"❌ Authentication failed: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Authentication error: {str(e)}")
        return None

def test_auth_verify_phone_sync(token):
    """Test that auth/verify includes phone field (CRITICAL PHONE SYNC FIX)"""
    print("\n📱 Testing Auth Verify Phone Number Sync...")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(f"{API_BASE}/pro/auth/verify", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            professional = data.get('professional', {})
            
            # Check if phone field is present
            if 'phone' in professional:
                phone = professional['phone']
                print(f"✅ CRITICAL FIX VERIFIED: Phone field present in auth/verify response")
                print(f"   Professional: {professional.get('nameFirst')} {professional.get('nameLast')}")
                print(f"   ProCode: {professional.get('proCode')}")
                print(f"   Phone: {phone}")
                print(f"   Email: {professional.get('email')}")
                return True
            else:
                print(f"❌ CRITICAL BUG: Phone field missing from auth/verify response")
                print(f"   Available fields: {list(professional.keys())}")
                return False
        else:
            print(f"❌ Auth verify failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Auth verify error: {str(e)}")
        return False

def test_profile_phone_update(token):
    """Test phone number update via profile API"""
    print("\n📞 Testing Profile Phone Number Update...")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        # Test phone number update
        test_phone = "+41 22 555 99 88"
        update_data = {"phone": test_phone}
        
        response = requests.put(f"{API_BASE}/pro/profile", json=update_data, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            profile = data.get('profile', {})
            
            if profile.get('phone') == test_phone:
                print(f"✅ Phone number update successful: {test_phone}")
                
                # Verify persistence by getting profile again
                get_response = requests.get(f"{API_BASE}/pro/profile", headers=headers)
                if get_response.status_code == 200:
                    get_data = get_response.json()
                    get_profile = get_data.get('profile', {})
                    
                    if get_profile.get('phone') == test_phone:
                        print(f"✅ Phone number persistence verified: {test_phone}")
                        return True
                    else:
                        print(f"❌ Phone number not persisted. Got: {get_profile.get('phone')}")
                        return False
                else:
                    print(f"❌ Failed to verify phone persistence: {get_response.status_code}")
                    return False
            else:
                print(f"❌ Phone update failed. Expected: {test_phone}, Got: {profile.get('phone')}")
                return False
        else:
            print(f"❌ Profile update failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Profile phone update error: {str(e)}")
        return False

def test_calendar_privacy_isolation(token):
    """Test CRITICAL PRIVACY FIX: Calendar only shows authenticated professional's bookings"""
    print("\n🔒 Testing CRITICAL CALENDAR PRIVACY FIX...")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        # Test calendar bookings with date range
        start_date = "2025-01-15"
        end_date = "2025-01-21"
        
        params = {
            "startDate": start_date,
            "endDate": end_date
        }
        
        response = requests.get(f"{API_BASE}/pro/calendar/bookings", params=params, headers=headers)
        
        if response.status_code == 200:
            bookings = response.json()
            print(f"✅ Calendar API accessible - Retrieved {len(bookings)} bookings")
            
            # CRITICAL PRIVACY CHECK: Verify all bookings belong to authenticated professional
            marie_professional_id = None
            other_professional_bookings = []
            
            for booking in bookings:
                professional_code = booking.get('professionalCode', '')
                professional_id = booking.get('professionalId', '')
                
                if professional_code == 'BODY-EG67NV02':
                    marie_professional_id = professional_id
                    print(f"   ✅ Marie's booking: {booking.get('roomName')} on {booking.get('date')}")
                else:
                    other_professional_bookings.append({
                        'code': professional_code,
                        'id': professional_id,
                        'room': booking.get('roomName'),
                        'date': booking.get('date')
                    })
            
            # CRITICAL PRIVACY VERIFICATION
            if len(other_professional_bookings) == 0:
                print(f"🔒 CRITICAL PRIVACY FIX VERIFIED: Only Marie's bookings visible")
                print(f"   Professional isolation working correctly")
                return True
            else:
                print(f"🚨 CRITICAL PRIVACY BREACH: Other professionals' bookings visible!")
                for other_booking in other_professional_bookings:
                    print(f"   ❌ BREACH: {other_booking['code']} booking visible: {other_booking['room']} on {other_booking['date']}")
                return False
                
        else:
            print(f"❌ Calendar API failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Calendar privacy test error: {str(e)}")
        return False

def test_notification_preferences_api(token):
    """Test notification preferences GET/PUT endpoints"""
    print("\n🔔 Testing Notification Preferences API...")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        # Test GET preferences
        get_response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
        
        if get_response.status_code == 200:
            get_data = get_response.json()
            preferences = get_data.get('preferences', {})
            
            print(f"✅ GET notification preferences successful")
            print(f"   Email enabled: {preferences.get('emailEnabled')}")
            print(f"   Language: {preferences.get('language')}")
            print(f"   Timezone: {preferences.get('timezone')}")
            print(f"   Booking confirmation: {preferences.get('bookingConfirmation')}")
            
            # Test PUT preferences (update)
            updated_preferences = {
                "emailEnabled": True,
                "smsEnabled": False,
                "language": "en",
                "timezone": "Europe/Zurich",
                "bookingConfirmation": True,
                "bookingCancellation": True,
                "reminder24h": True,
                "reminderEmail": True,
                "reminderSMS": False
            }
            
            put_response = requests.put(f"{API_BASE}/pro/notifications/preferences", 
                                      json=updated_preferences, headers=headers)
            
            if put_response.status_code == 200:
                put_data = put_response.json()
                
                if put_data.get('success'):
                    print(f"✅ PUT notification preferences successful")
                    
                    # Verify persistence by getting preferences again
                    verify_response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
                    if verify_response.status_code == 200:
                        verify_data = verify_response.json()
                        verify_preferences = verify_data.get('preferences', {})
                        
                        if verify_preferences.get('language') == 'en':
                            print(f"✅ Notification preferences persistence verified")
                            print(f"   Language updated to: {verify_preferences.get('language')}")
                            return True
                        else:
                            print(f"❌ Preferences not persisted correctly")
                            return False
                    else:
                        print(f"❌ Failed to verify preferences persistence")
                        return False
                else:
                    print(f"❌ PUT preferences failed: {put_data}")
                    return False
            else:
                print(f"❌ PUT preferences failed: {put_response.status_code} - {put_response.text}")
                return False
        else:
            print(f"❌ GET preferences failed: {get_response.status_code} - {get_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Notification preferences test error: {str(e)}")
        return False

def main():
    """Run all critical privacy and sync verification tests"""
    print("🚨 CRITICAL PRIVACY, PHONE SYNC & NOTIFICATION SYSTEM VERIFICATION")
    print("=" * 80)
    
    # Step 1: Authenticate
    token = test_professional_login()
    if not token:
        print("\n❌ CRITICAL FAILURE: Cannot authenticate - stopping all tests")
        return
    
    # Step 2: Test critical fixes
    test_results = []
    
    # Test 1: Phone number sync in auth/verify
    test_results.append(("Phone Sync in Auth/Verify", test_auth_verify_phone_sync(token)))
    
    # Test 2: Phone number update and persistence
    test_results.append(("Phone Number Update/Persistence", test_profile_phone_update(token)))
    
    # Test 3: CRITICAL - Calendar privacy isolation
    test_results.append(("CRITICAL Calendar Privacy Fix", test_calendar_privacy_isolation(token)))
    
    # Test 4: Notification preferences API
    test_results.append(("Notification Preferences API", test_notification_preferences_api(token)))
    
    # Summary
    print("\n" + "=" * 80)
    print("🎯 CRITICAL VERIFICATION RESULTS SUMMARY")
    print("=" * 80)
    
    passed_tests = 0
    total_tests = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        priority = "🚨 CRITICAL" if "CRITICAL" in test_name.upper() else "📋 HIGH"
        print(f"{priority} {test_name}: {status}")
        if result:
            passed_tests += 1
    
    success_rate = (passed_tests / total_tests) * 100
    print(f"\n📊 OVERALL SUCCESS RATE: {passed_tests}/{total_tests} ({success_rate:.1f}%)")
    
    if success_rate == 100:
        print("🎉 ALL CRITICAL FIXES VERIFIED SUCCESSFULLY!")
        print("   ✅ Calendar privacy protection working")
        print("   ✅ Phone number sync operational")
        print("   ✅ Notification system functional")
    else:
        print("🚨 CRITICAL ISSUES DETECTED!")
        failed_tests = [name for name, result in test_results if not result]
        for failed_test in failed_tests:
            print(f"   ❌ {failed_test}")

if __name__ == "__main__":
    main()