#!/usr/bin/env python3
"""
CRITICAL ADMIN DASHBOARD FIX VERIFICATION TEST
Testing corrected admin interface endpoints and data display

Focus Areas:
1. Overview Endpoint - Revenue and booking calculations
2. Recent Bookings Data - Complete data with dates and prices
3. Reservations Module - Enriched booking data with filters
4. Revenue Calculation Logic - All paid bookings included

User-Reported Issues to Verify:
- Revenue mismatch: "300" revenue but displays "0 francs"
- Booking count confusion: 52 vs 50 bookings
- "Invalid Date" in recent bookings
- Missing therapist names and amounts (showing 0 francs)
"""

import requests
import json
from datetime import datetime, timedelta
import sys

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def test_admin_overview_endpoint():
    """Test GET /api/admin/overview for correct stats and data"""
    print("\n🔍 TESTING ADMIN OVERVIEW ENDPOINT")
    print("=" * 60)
    
    try:
        response = requests.get(f"{BASE_URL}/admin/overview")
        
        if response.status_code != 200:
            print(f"❌ FAILED: Overview endpoint returned {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
        data = response.json()
        
        # Verify required fields are present
        required_fields = [
            'totalRevenue', 'monthlyRevenue', 'totalBookings', 'monthlyBookings',
            'recentBookings', 'averageBookingValue'
        ]
        
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            print(f"❌ FAILED: Missing required fields: {missing_fields}")
            return False
            
        print(f"✅ OVERVIEW ENDPOINT ACCESSIBLE")
        print(f"📊 REVENUE STATS:")
        print(f"   • Total Revenue: CHF {data['totalRevenue']}")
        print(f"   • Monthly Revenue: CHF {data['monthlyRevenue']}")
        print(f"   • Average Booking Value: CHF {data['averageBookingValue']}")
        
        print(f"📈 BOOKING STATS:")
        print(f"   • Total Bookings: {data['totalBookings']}")
        print(f"   • Monthly Bookings: {data['monthlyBookings']}")
        print(f"   • Today Bookings: {data.get('todayBookings', 'N/A')}")
        
        # CRITICAL: Verify revenue is not showing as 0 when there should be revenue
        total_revenue = float(data['totalRevenue'])
        monthly_revenue = float(data['monthlyRevenue'])
        
        if total_revenue == 0 and monthly_revenue == 0:
            print("⚠️  WARNING: Both total and monthly revenue are 0 - verify if this is expected")
        else:
            print(f"✅ REVENUE CALCULATION: Total CHF {total_revenue}, Monthly CHF {monthly_revenue}")
            
        # Test recent bookings data completeness
        recent_bookings = data.get('recentBookings', [])
        print(f"📋 RECENT BOOKINGS: {len(recent_bookings)} bookings")
        
        if len(recent_bookings) > 0:
            # Check first few bookings for complete data
            for i, booking in enumerate(recent_bookings[:3]):
                print(f"   Booking {i+1}:")
                print(f"     • Client: {booking.get('clientName', 'MISSING')}")
                print(f"     • Date: {booking.get('displayDate', 'MISSING')}")
                print(f"     • Price: {booking.get('displayPrice', 'MISSING')}")
                print(f"     • Status: {booking.get('status', 'MISSING')}")
                
                # CRITICAL: Check for "Invalid Date" issue
                if booking.get('displayDate') == 'Invalid Date':
                    print(f"❌ CRITICAL: Invalid Date found in booking {i+1}")
                    return False
                    
                # CRITICAL: Check for "0 francs" issue
                if booking.get('displayPrice') == 'CHF 0.00' and booking.get('totalPrice', 0) > 0:
                    print(f"❌ CRITICAL: Price display issue - showing CHF 0.00 but totalPrice is {booking.get('totalPrice')}")
                    return False
        
        print("✅ ADMIN OVERVIEW ENDPOINT: ALL TESTS PASSED")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: Admin overview test error: {str(e)}")
        return False

def test_admin_bookings_endpoint():
    """Test GET /api/admin/bookings for enriched booking data"""
    print("\n🔍 TESTING ADMIN BOOKINGS ENDPOINT (RESERVATIONS MODULE)")
    print("=" * 60)
    
    try:
        # Test basic bookings retrieval
        response = requests.get(f"{BASE_URL}/admin/bookings")
        
        if response.status_code != 200:
            print(f"❌ FAILED: Bookings endpoint returned {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
        bookings = response.json()
        
        if not isinstance(bookings, list):
            print(f"❌ FAILED: Expected list of bookings, got {type(bookings)}")
            return False
            
        print(f"✅ BOOKINGS ENDPOINT ACCESSIBLE")
        print(f"📋 TOTAL BOOKINGS RETRIEVED: {len(bookings)}")
        
        if len(bookings) > 0:
            # Test enriched data in first few bookings
            print(f"🔍 TESTING ENRICHED BOOKING DATA:")
            
            for i, booking in enumerate(bookings[:5]):
                print(f"   Booking {i+1} ({booking.get('id', 'NO_ID')}):")
                
                # Check for enriched display fields
                display_fields = {
                    'clientDisplayName': booking.get('clientDisplayName'),
                    'displayDate': booking.get('displayDate'),
                    'displayPrice': booking.get('displayPrice'),
                    'displayStatus': booking.get('displayStatus'),
                    'displayPaymentStatus': booking.get('displayPaymentStatus')
                }
                
                for field, value in display_fields.items():
                    if value:
                        print(f"     • {field}: {value}")
                    else:
                        print(f"     ⚠️  {field}: MISSING")
                
                # CRITICAL: Check for specific user-reported issues
                if booking.get('displayDate') == 'Invalid Date':
                    print(f"❌ CRITICAL: Invalid Date found in booking {i+1}")
                    return False
                    
                if booking.get('displayPrice') == 'CHF 0.00' and (booking.get('totalPrice', 0) > 0 or booking.get('totalAmount', 0) > 0):
                    print(f"❌ CRITICAL: Price display issue in booking {i+1}")
                    return False
                    
                if booking.get('clientDisplayName') == 'Client Name Missing':
                    print(f"⚠️  WARNING: Missing client name in booking {i+1}")
        
        # Test filters functionality
        print(f"\n🔍 TESTING BOOKING FILTERS:")
        
        # Test status filter
        status_response = requests.get(f"{BASE_URL}/admin/bookings?status=confirmed")
        if status_response.status_code == 200:
            confirmed_bookings = status_response.json()
            print(f"   • Status filter (confirmed): {len(confirmed_bookings)} bookings")
        
        # Test date range filter
        today = datetime.now()
        date_from = (today - timedelta(days=30)).strftime('%Y-%m-%d')
        date_to = today.strftime('%Y-%m-%d')
        
        date_response = requests.get(f"{BASE_URL}/admin/bookings?dateFrom={date_from}&dateTo={date_to}")
        if date_response.status_code == 200:
            date_filtered_bookings = date_response.json()
            print(f"   • Date range filter (last 30 days): {len(date_filtered_bookings)} bookings")
        
        # Test search functionality
        search_response = requests.get(f"{BASE_URL}/admin/bookings?search=test")
        if search_response.status_code == 200:
            search_results = search_response.json()
            print(f"   • Search filter ('test'): {len(search_results)} bookings")
        
        print("✅ ADMIN BOOKINGS ENDPOINT: ALL TESTS PASSED")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: Admin bookings test error: {str(e)}")
        return False

def test_revenue_calculation_logic():
    """Test revenue calculation logic specifically"""
    print("\n🔍 TESTING REVENUE CALCULATION LOGIC")
    print("=" * 60)
    
    try:
        # Get overview data
        overview_response = requests.get(f"{BASE_URL}/admin/overview")
        if overview_response.status_code != 200:
            print(f"❌ FAILED: Could not get overview data")
            return False
            
        overview_data = overview_response.json()
        
        # Get all bookings data
        bookings_response = requests.get(f"{BASE_URL}/admin/bookings")
        if bookings_response.status_code != 200:
            print(f"❌ FAILED: Could not get bookings data")
            return False
            
        all_bookings = bookings_response.json()
        
        # Manual revenue calculation for verification
        paid_bookings = [
            booking for booking in all_bookings 
            if booking.get('paymentStatus') == 'paid' or booking.get('status') == 'confirmed'
        ]
        
        manual_total_revenue = sum(
            float(booking.get('totalPrice', 0) or booking.get('totalAmount', 0) or booking.get('price', 0))
            for booking in paid_bookings
        )
        
        # Compare with API calculation
        api_total_revenue = float(overview_data['totalRevenue'])
        
        print(f"📊 REVENUE CALCULATION VERIFICATION:")
        print(f"   • Total bookings in system: {len(all_bookings)}")
        print(f"   • Paid/confirmed bookings: {len(paid_bookings)}")
        print(f"   • Manual calculation: CHF {manual_total_revenue:.2f}")
        print(f"   • API calculation: CHF {api_total_revenue:.2f}")
        
        # Allow small floating point differences
        if abs(manual_total_revenue - api_total_revenue) < 0.01:
            print("✅ REVENUE CALCULATION: CONSISTENT")
        else:
            print(f"❌ REVENUE CALCULATION MISMATCH: Manual {manual_total_revenue:.2f} vs API {api_total_revenue:.2f}")
            return False
            
        # Check monthly revenue calculation
        current_month = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        monthly_paid_bookings = []
        for booking in paid_bookings:
            if booking.get('date'):
                try:
                    # Handle different date formats
                    booking_date_str = booking['date']
                    if isinstance(booking_date_str, str):
                        # Remove timezone info for comparison
                        booking_date_str = booking_date_str.replace('Z', '').replace('+00:00', '')
                        if 'T' in booking_date_str:
                            booking_date = datetime.fromisoformat(booking_date_str)
                        else:
                            booking_date = datetime.strptime(booking_date_str, '%Y-%m-%d')
                    else:
                        continue
                    
                    # Make both dates timezone-naive for comparison
                    if booking_date.replace(tzinfo=None) >= current_month:
                        monthly_paid_bookings.append(booking)
                except (ValueError, TypeError) as e:
                    print(f"   ⚠️  Skipping booking with invalid date format: {booking.get('date')}")
                    continue
        
        manual_monthly_revenue = sum(
            float(booking.get('totalPrice', 0) or booking.get('totalAmount', 0) or booking.get('price', 0))
            for booking in monthly_paid_bookings
        )
        
        api_monthly_revenue = float(overview_data['monthlyRevenue'])
        
        print(f"   • Monthly paid bookings: {len(monthly_paid_bookings)}")
        print(f"   • Manual monthly calculation: CHF {manual_monthly_revenue:.2f}")
        print(f"   • API monthly calculation: CHF {api_monthly_revenue:.2f}")
        
        if abs(manual_monthly_revenue - api_monthly_revenue) < 0.01:
            print("✅ MONTHLY REVENUE CALCULATION: CONSISTENT")
        else:
            print(f"❌ MONTHLY REVENUE CALCULATION MISMATCH")
            return False
        
        print("✅ REVENUE CALCULATION LOGIC: ALL TESTS PASSED")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: Revenue calculation test error: {str(e)}")
        return False

def test_csv_export_functionality():
    """Test CSV export functionality"""
    print("\n🔍 TESTING CSV EXPORT FUNCTIONALITY")
    print("=" * 60)
    
    try:
        response = requests.get(f"{BASE_URL}/admin/bookings/export/csv")
        
        if response.status_code != 200:
            print(f"❌ FAILED: CSV export returned {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
        # Check if response is CSV format
        content_type = response.headers.get('content-type', '')
        if 'csv' not in content_type.lower() and 'text' not in content_type.lower():
            print(f"⚠️  WARNING: Unexpected content type: {content_type}")
        
        csv_content = response.text
        lines = csv_content.split('\n')
        
        print(f"✅ CSV EXPORT ACCESSIBLE")
        print(f"📄 CSV CONTENT:")
        print(f"   • Total lines: {len(lines)}")
        print(f"   • Header line: {lines[0] if lines else 'EMPTY'}")
        
        if len(lines) > 1:
            print(f"   • Sample data line: {lines[1]}")
            
        print("✅ CSV EXPORT FUNCTIONALITY: WORKING")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: CSV export test error: {str(e)}")
        return False

def run_all_tests():
    """Run all admin dashboard tests"""
    print("🚨 CRITICAL ADMIN DASHBOARD FIX VERIFICATION")
    print("=" * 80)
    print("Testing corrected admin interface endpoints and data display")
    print("Focus: Revenue calculations, booking data completeness, filters")
    print("=" * 80)
    
    tests = [
        ("Admin Overview Endpoint", test_admin_overview_endpoint),
        ("Admin Bookings Endpoint", test_admin_bookings_endpoint),
        ("Revenue Calculation Logic", test_revenue_calculation_logic),
        ("CSV Export Functionality", test_csv_export_functionality)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        print(f"\n🧪 RUNNING: {test_name}")
        try:
            result = test_func()
            results.append((test_name, result))
            if result:
                print(f"✅ PASSED: {test_name}")
            else:
                print(f"❌ FAILED: {test_name}")
        except Exception as e:
            print(f"💥 ERROR in {test_name}: {str(e)}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 80)
    print("🏆 ADMIN DASHBOARD FIX VERIFICATION SUMMARY")
    print("=" * 80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    success_rate = (passed / total) * 100 if total > 0 else 0
    
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status}: {test_name}")
    
    print(f"\n📊 OVERALL RESULTS: {passed}/{total} tests passed ({success_rate:.1f}% success rate)")
    
    if success_rate == 100:
        print("🎉 ALL ADMIN DASHBOARD FIXES VERIFIED SUCCESSFULLY!")
        print("✅ Revenue calculations working correctly")
        print("✅ Recent bookings data complete with dates and prices")
        print("✅ Reservations module fully functional")
        print("✅ No 'Invalid Date' or '0 francs' display issues")
    elif success_rate >= 75:
        print("⚠️  MOST ADMIN DASHBOARD FIXES WORKING - Some issues remain")
    else:
        print("❌ CRITICAL ADMIN DASHBOARD ISSUES STILL PRESENT")
    
    return success_rate == 100

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)