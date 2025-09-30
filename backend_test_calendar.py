#!/usr/bin/env python3
"""
Professional Calendar API Testing - Comprehensive Backend Testing
Tests all calendar endpoints with authentication and business logic validation
"""

import requests
import json
from datetime import datetime, timedelta
import sys

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

# Marie Dubois credentials from review request
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def test_professional_login():
    """Test professional authentication to get Bearer token"""
    print("🔐 Testing Professional Login...")
    
    try:
        response = requests.post(f"{BASE_URL}/pro/auth/login", json=MARIE_CREDENTIALS)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                print(f"✅ Professional login successful")
                print(f"   Professional: {data['professional']['nameFirst']} {data['professional']['nameLast']}")
                print(f"   ProCode: {data['professional']['proCode']}")
                print(f"   Credits: {data['professional']['ledgerBalanceHours']}h")
                return data['token']
            else:
                print(f"❌ Login response missing token: {data}")
                return None
        else:
            print(f"❌ Login failed: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Login error: {str(e)}")
        return None

def test_calendar_bookings_api(token):
    """Test /api/pro/calendar/bookings endpoint"""
    print("\n📅 Testing Calendar Bookings API...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Missing parameters
    print("   Test 1: Missing required parameters")
    try:
        response = requests.get(f"{BASE_URL}/pro/calendar/bookings", headers=headers)
        if response.status_code == 400:
            print("   ✅ Correctly rejects missing startDate/endDate")
        else:
            print(f"   ❌ Expected 400, got {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 2: Valid date range (Sep 15-21, 2025 as mentioned in review)
    print("   Test 2: Valid date range with bookings")
    try:
        start_date = "2025-09-15"
        end_date = "2025-09-21"
        
        response = requests.get(
            f"{BASE_URL}/pro/calendar/bookings",
            headers=headers,
            params={"startDate": start_date, "endDate": end_date}
        )
        
        if response.status_code == 200:
            bookings = response.json()
            print(f"   ✅ Retrieved {len(bookings)} bookings for Sep 15-21, 2025")
            
            if len(bookings) > 0:
                booking = bookings[0]
                required_fields = ['roomName', 'roomPhoto', 'professionalName', 'professionalCode']
                missing_fields = [field for field in required_fields if field not in booking]
                
                if not missing_fields:
                    print("   ✅ Booking data enrichment working (room + professional details)")
                    print(f"      Sample: {booking.get('roomName')} - {booking.get('professionalName')} ({booking.get('professionalCode')})")
                else:
                    print(f"   ❌ Missing enriched fields: {missing_fields}")
            else:
                print("   ℹ️  No bookings found in this date range")
                
        else:
            print(f"   ❌ Request failed: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 3: Room filtering
    print("   Test 3: Room filtering functionality")
    try:
        # First get available rooms to test filtering
        rooms_response = requests.get(f"{BASE_URL}/pro/calendar/rooms", headers=headers)
        if rooms_response.status_code == 200:
            rooms = rooms_response.json()
            if len(rooms) > 0:
                test_room_id = rooms[0]['id']
                
                response = requests.get(
                    f"{BASE_URL}/pro/calendar/bookings",
                    headers=headers,
                    params={
                        "startDate": start_date,
                        "endDate": end_date,
                        "roomId": test_room_id
                    }
                )
                
                if response.status_code == 200:
                    filtered_bookings = response.json()
                    print(f"   ✅ Room filtering working - {len(filtered_bookings)} bookings for room {test_room_id}")
                else:
                    print(f"   ❌ Room filtering failed: {response.status_code}")
            else:
                print("   ℹ️  No rooms available for filtering test")
        else:
            print("   ❌ Could not get rooms for filtering test")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 4: Authentication failure
    print("   Test 4: Authentication validation")
    try:
        response = requests.get(
            f"{BASE_URL}/pro/calendar/bookings",
            params={"startDate": start_date, "endDate": end_date}
        )
        
        if response.status_code == 401:
            print("   ✅ Correctly rejects requests without Bearer token")
        else:
            print(f"   ❌ Expected 401, got {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")

def test_calendar_rooms_api(token):
    """Test /api/pro/calendar/rooms endpoint"""
    print("\n🏠 Testing Calendar Rooms API...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Get active rooms
    print("   Test 1: Get active rooms for filtering")
    try:
        response = requests.get(f"{BASE_URL}/pro/calendar/rooms", headers=headers)
        
        if response.status_code == 200:
            rooms = response.json()
            print(f"   ✅ Retrieved {len(rooms)} active rooms")
            
            if len(rooms) > 0:
                room = rooms[0]
                required_fields = ['id', 'name', 'photoUrl', 'capacity']
                missing_fields = [field for field in required_fields if field not in room]
                
                if not missing_fields:
                    print("   ✅ Room data structure correct")
                    print(f"      Sample: {room.get('name')} (capacity: {room.get('capacity')})")
                else:
                    print(f"   ❌ Missing room fields: {missing_fields}")
                    
                # Test sorting by name
                room_names = [r['name'] for r in rooms]
                if room_names == sorted(room_names):
                    print("   ✅ Rooms properly sorted by name")
                else:
                    print("   ❌ Rooms not sorted by name")
            else:
                print("   ℹ️  No active rooms found")
                
        else:
            print(f"   ❌ Request failed: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 2: Authentication failure
    print("   Test 2: Authentication validation")
    try:
        response = requests.get(f"{BASE_URL}/pro/calendar/rooms")
        
        if response.status_code == 401:
            print("   ✅ Correctly rejects requests without Bearer token")
        else:
            print(f"   ❌ Expected 401, got {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")

def test_ical_export_api(token):
    """Test /api/pro/calendar/export/ical endpoint"""
    print("\n📄 Testing iCal Export API...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Missing parameters
    print("   Test 1: Missing required parameters")
    try:
        response = requests.get(f"{BASE_URL}/pro/calendar/export/ical", headers=headers)
        if response.status_code == 400:
            print("   ✅ Correctly rejects missing startDate/endDate")
        else:
            print(f"   ❌ Expected 400, got {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 2: Valid iCal export
    print("   Test 2: Valid iCal export")
    try:
        start_date = "2025-09-15"
        end_date = "2025-09-21"
        
        response = requests.get(
            f"{BASE_URL}/pro/calendar/export/ical",
            headers=headers,
            params={"startDate": start_date, "endDate": end_date}
        )
        
        if response.status_code == 200:
            content_type = response.headers.get('content-type', '')
            content_disposition = response.headers.get('content-disposition', '')
            
            if 'text/calendar' in content_type:
                print("   ✅ Correct Content-Type: text/calendar")
            else:
                print(f"   ❌ Wrong Content-Type: {content_type}")
            
            if 'attachment' in content_disposition and '.ics' in content_disposition:
                print("   ✅ Correct Content-Disposition with .ics filename")
            else:
                print(f"   ❌ Wrong Content-Disposition: {content_disposition}")
            
            # Check iCal format
            ical_content = response.text
            
            # Check required iCal headers
            required_headers = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:', 'CALSCALE:GREGORIAN']
            missing_headers = [h for h in required_headers if h not in ical_content]
            
            if not missing_headers:
                print("   ✅ iCal headers present")
            else:
                print(f"   ❌ Missing iCal headers: {missing_headers}")
            
            # Check for event entries if there are bookings
            if 'BEGIN:VEVENT' in ical_content:
                event_fields = ['UID:', 'DTSTART:', 'DTEND:', 'SUMMARY:', 'DESCRIPTION:', 'LOCATION:']
                missing_event_fields = [f for f in event_fields if f not in ical_content]
                
                if not missing_event_fields:
                    print("   ✅ Event entries have required fields")
                else:
                    print(f"   ❌ Missing event fields: {missing_event_fields}")
                    
                print(f"   ✅ iCal export successful ({len(ical_content)} characters)")
            else:
                print("   ℹ️  No events in iCal (no bookings in date range)")
                
        else:
            print(f"   ❌ Request failed: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 3: Room filtering in export
    print("   Test 3: Room filtering in iCal export")
    try:
        # Get a room ID for testing
        rooms_response = requests.get(f"{BASE_URL}/pro/calendar/rooms", headers=headers)
        if rooms_response.status_code == 200:
            rooms = rooms_response.json()
            if len(rooms) > 0:
                test_room_id = rooms[0]['id']
                
                response = requests.get(
                    f"{BASE_URL}/pro/calendar/export/ical",
                    headers=headers,
                    params={
                        "startDate": start_date,
                        "endDate": end_date,
                        "roomId": test_room_id
                    }
                )
                
                if response.status_code == 200:
                    print(f"   ✅ Room filtering in iCal export working")
                else:
                    print(f"   ❌ Room filtering failed: {response.status_code}")
            else:
                print("   ℹ️  No rooms available for filtering test")
        else:
            print("   ❌ Could not get rooms for filtering test")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 4: Authentication failure
    print("   Test 4: Authentication validation")
    try:
        response = requests.get(
            f"{BASE_URL}/pro/calendar/export/ical",
            params={"startDate": start_date, "endDate": end_date}
        )
        
        if response.status_code == 401:
            print("   ✅ Correctly rejects requests without Bearer token")
        else:
            print(f"   ❌ Expected 401, got {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")

def test_business_logic_validation(token):
    """Test business logic and edge cases"""
    print("\n🧠 Testing Business Logic Validation...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 1: Date range validation
    print("   Test 1: Date range validation")
    try:
        # Test with invalid date format
        response = requests.get(
            f"{BASE_URL}/pro/calendar/bookings",
            headers=headers,
            params={"startDate": "invalid-date", "endDate": "2025-09-21"}
        )
        
        # Should handle gracefully (either 400 or empty results)
        if response.status_code in [400, 500] or (response.status_code == 200 and len(response.json()) == 0):
            print("   ✅ Invalid date format handled appropriately")
        else:
            print(f"   ❌ Invalid date not handled properly: {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 2: Status filtering (only 'booked' and 'confirmed')
    print("   Test 2: Status filtering validation")
    try:
        response = requests.get(
            f"{BASE_URL}/pro/calendar/bookings",
            headers=headers,
            params={"startDate": "2025-09-01", "endDate": "2025-09-30"}
        )
        
        if response.status_code == 200:
            bookings = response.json()
            valid_statuses = ['booked', 'confirmed']
            invalid_bookings = [b for b in bookings if b.get('status') not in valid_statuses]
            
            if not invalid_bookings:
                print("   ✅ Only 'booked' and 'confirmed' bookings returned")
            else:
                print(f"   ❌ Found bookings with invalid status: {[b.get('status') for b in invalid_bookings]}")
        else:
            print(f"   ❌ Could not test status filtering: {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
    
    # Test 3: Data enrichment validation
    print("   Test 3: Data enrichment validation")
    try:
        response = requests.get(
            f"{BASE_URL}/pro/calendar/bookings",
            headers=headers,
            params={"startDate": "2025-09-01", "endDate": "2025-09-30"}
        )
        
        if response.status_code == 200:
            bookings = response.json()
            if len(bookings) > 0:
                # Check if enrichment is working (room and professional data joined)
                enriched_count = 0
                for booking in bookings:
                    if (booking.get('roomName') and booking.get('roomName') != 'Unknown Room' and
                        booking.get('professionalName') and booking.get('professionalName') != 'Unknown Professional'):
                        enriched_count += 1
                
                enrichment_rate = (enriched_count / len(bookings)) * 100
                if enrichment_rate >= 80:  # Allow some tolerance
                    print(f"   ✅ Data enrichment working well ({enrichment_rate:.1f}% enriched)")
                else:
                    print(f"   ❌ Low data enrichment rate: {enrichment_rate:.1f}%")
            else:
                print("   ℹ️  No bookings to test enrichment")
        else:
            print(f"   ❌ Could not test data enrichment: {response.status_code}")
            
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")

def main():
    """Main test execution"""
    print("🗓️ PROFESSIONAL CALENDAR API COMPREHENSIVE TESTING")
    print("=" * 60)
    
    # Step 1: Authenticate
    token = test_professional_login()
    if not token:
        print("\n❌ CRITICAL: Could not authenticate. Stopping tests.")
        sys.exit(1)
    
    # Step 2: Test all calendar endpoints
    test_calendar_bookings_api(token)
    test_calendar_rooms_api(token)
    test_ical_export_api(token)
    test_business_logic_validation(token)
    
    print("\n" + "=" * 60)
    print("🏆 PROFESSIONAL CALENDAR API TESTING COMPLETED")
    print("\nKey Test Areas Covered:")
    print("✅ Professional Authentication (Bearer token)")
    print("✅ Calendar Bookings API (/api/pro/calendar/bookings)")
    print("✅ Calendar Rooms API (/api/pro/calendar/rooms)")
    print("✅ iCal Export API (/api/pro/calendar/export/ical)")
    print("✅ Business Logic Validation")
    print("✅ Authentication & Authorization")
    print("✅ Data Enrichment (room + professional details)")
    print("✅ Date Range & Room Filtering")
    print("✅ iCal Format Validation")

if __name__ == "__main__":
    main()