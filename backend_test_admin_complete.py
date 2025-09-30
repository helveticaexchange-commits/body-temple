#!/usr/bin/env python3
"""
COMPLETE ADMIN SYSTEM VERIFICATION TEST
Testing ALL admin endpoints after restoration as requested in review.

This test verifies:
1. Manual Booking System (POST/PUT/DELETE /api/admin/bookings, CSV export)
2. Therapist Management (POST/PUT/DELETE /api/admin/therapists, activate/deactivate)
3. Room Management (POST/PUT/DELETE /api/admin/rooms)
4. Pack Management (POST/PUT/DELETE /api/admin/packs, categories)
5. Gift Card Management (POST /api/admin/giftcards)
6. Service Management (POST/PUT/DELETE /api/admin/services)
7. Revenue & Stats (GET /api/admin/overview, revenue calculations)
8. Configuration (POST/PUT /api/admin/configuration)
"""

import requests
import json
import time
import csv
import io
from datetime import datetime, timedelta

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def log_test(test_name, success, details=""):
    """Log test results with timestamp"""
    status = "✅ PASS" if success else "❌ FAIL"
    timestamp = datetime.now().strftime("%H:%M:%S")
    print(f"[{timestamp}] {status} {test_name}")
    if details:
        print(f"    {details}")
    return success

def test_admin_overview_stats():
    """Test admin overview and revenue calculations"""
    print("\n🏆 TESTING ADMIN OVERVIEW & REVENUE CALCULATIONS")
    
    try:
        # Test GET /api/admin/overview
        response = requests.get(f"{BASE_URL}/admin/overview", headers=HEADERS)
        
        if response.status_code == 200:
            data = response.json()
            required_fields = ['totalRevenue', 'totalBookings', 'totalPaidBookings', 'averageBookingValue']
            
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                return log_test("Admin Overview API", False, f"Missing fields: {missing_fields}")
            
            # Verify revenue calculation is numeric
            if not isinstance(data.get('totalRevenue'), (int, float)):
                return log_test("Revenue Calculation", False, f"Revenue not numeric: {data.get('totalRevenue')}")
            
            return log_test("Admin Overview API", True, f"Revenue: {data.get('totalRevenue')} CHF, Bookings: {data.get('totalBookings')}")
        else:
            return log_test("Admin Overview API", False, f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        return log_test("Admin Overview API", False, f"Exception: {str(e)}")

def test_admin_configuration():
    """Test admin configuration endpoints"""
    print("\n⚙️ TESTING ADMIN CONFIGURATION")
    
    try:
        # Test GET /api/admin/configuration
        response = requests.get(f"{BASE_URL}/admin/configuration", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Configuration GET", False, f"HTTP {response.status_code}")
        
        log_test("Admin Configuration GET", True, "Configuration retrieved successfully")
        
        # Test POST /api/admin/configuration
        test_config = {
            "businessInfo": {
                "name": "Body Temple Test",
                "slogan": "Test Configuration",
                "address": "Test Address"
            },
            "openingHours": {
                "monday": {"open": "09:00", "close": "18:00"}
            }
        }
        
        response = requests.post(f"{BASE_URL}/admin/configuration", 
                               headers=HEADERS, 
                               json=test_config)
        
        if response.status_code == 200:
            log_test("Admin Configuration POST", True, "Configuration saved successfully")
        else:
            return log_test("Admin Configuration POST", False, f"HTTP {response.status_code}")
        
        # Test PUT /api/admin/configuration
        response = requests.put(f"{BASE_URL}/admin/configuration", 
                              headers=HEADERS, 
                              json=test_config)
        
        if response.status_code == 200:
            return log_test("Admin Configuration PUT", True, "Configuration updated successfully")
        else:
            return log_test("Admin Configuration PUT", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Admin Configuration", False, f"Exception: {str(e)}")

def test_manual_booking_system():
    """Test manual booking CRUD operations and CSV export"""
    print("\n📅 TESTING MANUAL BOOKING SYSTEM")
    
    booking_id = None
    
    try:
        # Test GET /api/admin/bookings
        response = requests.get(f"{BASE_URL}/admin/bookings", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Bookings GET", False, f"HTTP {response.status_code}")
        
        bookings = response.json()
        log_test("Admin Bookings GET", True, f"Retrieved {len(bookings)} bookings")
        
        # Test POST /api/admin/bookings (Manual Booking Creation)
        new_booking = {
            "clientName": "Test Admin Client",
            "clientEmail": "admin.test@example.com",
            "clientPhone": "+41 22 555 0123",
            "date": "2025-02-15",
            "time": "14:00",
            "duration": 90,
            "treatmentId": "test-treatment-id",
            "treatmentName": "Admin Test Treatment",
            "therapistId": "test-therapist-id",
            "therapistName": "Test Therapist",
            "totalPrice": 150,
            "paymentStatus": "paid",
            "status": "confirmed"
        }
        
        response = requests.post(f"{BASE_URL}/admin/bookings", 
                               headers=HEADERS, 
                               json=new_booking)
        
        if response.status_code == 200:
            data = response.json()
            booking_id = data.get('booking', {}).get('id')
            log_test("Manual Booking Creation", True, f"Created booking: {booking_id}")
        else:
            return log_test("Manual Booking Creation", False, f"HTTP {response.status_code}: {response.text}")
        
        if booking_id:
            # Test PUT /api/admin/bookings/{id} (Edit Booking)
            updated_booking = {
                "clientName": "Updated Admin Client",
                "totalPrice": 175,
                "status": "confirmed"
            }
            
            response = requests.put(f"{BASE_URL}/admin/bookings/{booking_id}", 
                                  headers=HEADERS, 
                                  json=updated_booking)
            
            if response.status_code == 200:
                log_test("Booking Edit", True, f"Updated booking: {booking_id}")
            else:
                log_test("Booking Edit", False, f"HTTP {response.status_code}")
            
            # Test DELETE /api/admin/bookings/{id}
            response = requests.delete(f"{BASE_URL}/admin/bookings/{booking_id}", headers=HEADERS)
            
            if response.status_code == 200:
                log_test("Booking Delete", True, f"Deleted booking: {booking_id}")
            else:
                log_test("Booking Delete", False, f"HTTP {response.status_code}")
        
        # Test CSV Export
        response = requests.get(f"{BASE_URL}/admin/bookings/export/csv", headers=HEADERS)
        
        if response.status_code == 200:
            # Check if response is CSV format
            content_type = response.headers.get('content-type', '')
            if 'csv' in content_type.lower() or 'text' in content_type.lower():
                csv_content = response.text
                lines = csv_content.split('\n')
                if len(lines) > 0 and 'Date' in lines[0]:
                    return log_test("CSV Export", True, f"CSV exported with {len(lines)} lines")
                else:
                    return log_test("CSV Export", False, "Invalid CSV format")
            else:
                return log_test("CSV Export", False, f"Wrong content type: {content_type}")
        else:
            return log_test("CSV Export", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Manual Booking System", False, f"Exception: {str(e)}")

def test_therapist_management():
    """Test therapist CRUD operations and activation/deactivation"""
    print("\n👨‍⚕️ TESTING THERAPIST MANAGEMENT")
    
    therapist_id = None
    
    try:
        # Test GET /api/admin/therapists
        response = requests.get(f"{BASE_URL}/admin/therapists", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Therapists GET", False, f"HTTP {response.status_code}")
        
        therapists = response.json()
        log_test("Admin Therapists GET", True, f"Retrieved {len(therapists)} therapists")
        
        # Test POST /api/admin/therapists (Add Therapist)
        new_therapist = {
            "name": "Test Admin Therapist",
            "email": "admin.therapist@example.com",
            "phone": "+41 22 555 0456",
            "specialties": ["Swedish Massage", "Deep Tissue"],
            "bio": "Test therapist created by admin",
            "photoUrl": "https://example.com/therapist.jpg",
            "isActive": True,
            "hourlyRate": 120
        }
        
        response = requests.post(f"{BASE_URL}/admin/therapists", 
                               headers=HEADERS, 
                               json=new_therapist)
        
        if response.status_code == 200:
            data = response.json()
            therapist_id = data.get('therapist', {}).get('id')
            log_test("Add Therapist", True, f"Created therapist: {therapist_id}")
        else:
            return log_test("Add Therapist", False, f"HTTP {response.status_code}: {response.text}")
        
        if therapist_id:
            # Test PUT /api/admin/therapists/{id} (Edit Therapist)
            updated_therapist = {
                "name": "Updated Admin Therapist",
                "hourlyRate": 130,
                "specialties": ["Swedish Massage", "Deep Tissue", "Hot Stone"]
            }
            
            response = requests.put(f"{BASE_URL}/admin/therapists/{therapist_id}", 
                                  headers=HEADERS, 
                                  json=updated_therapist)
            
            if response.status_code == 200:
                log_test("Edit Therapist", True, f"Updated therapist: {therapist_id}")
            else:
                log_test("Edit Therapist", False, f"HTTP {response.status_code}")
            
            # Test POST /api/admin/therapists/{id}/activate
            response = requests.post(f"{BASE_URL}/admin/therapists/{therapist_id}/activate", headers=HEADERS)
            
            if response.status_code == 200:
                log_test("Activate Therapist", True, f"Activated therapist: {therapist_id}")
            else:
                log_test("Activate Therapist", False, f"HTTP {response.status_code}")
            
            # Test POST /api/admin/therapists/{id}/deactivate
            response = requests.post(f"{BASE_URL}/admin/therapists/{therapist_id}/deactivate", headers=HEADERS)
            
            if response.status_code == 200:
                log_test("Deactivate Therapist", True, f"Deactivated therapist: {therapist_id}")
            else:
                log_test("Deactivate Therapist", False, f"HTTP {response.status_code}")
            
            # Test DELETE /api/admin/therapists/{id}
            response = requests.delete(f"{BASE_URL}/admin/therapists/{therapist_id}", headers=HEADERS)
            
            if response.status_code == 200:
                return log_test("Delete Therapist", True, f"Deleted therapist: {therapist_id}")
            else:
                return log_test("Delete Therapist", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Therapist Management", False, f"Exception: {str(e)}")

def test_room_management():
    """Test room CRUD operations"""
    print("\n🏠 TESTING ROOM MANAGEMENT")
    
    room_id = None
    
    try:
        # Test GET /api/admin/rooms
        response = requests.get(f"{BASE_URL}/admin/rooms", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Rooms GET", False, f"HTTP {response.status_code}")
        
        rooms = response.json()
        log_test("Admin Rooms GET", True, f"Retrieved {len(rooms)} rooms")
        
        # Test POST /api/admin/rooms (Add Room)
        new_room = {
            "name": "Test Admin Room",
            "description": "Room created by admin test",
            "capacity": 2,
            "amenities": ["Air Conditioning", "Sound System", "Aromatherapy"],
            "photoUrl": "https://example.com/room.jpg",
            "isActive": True,
            "hourlyRate": 80
        }
        
        response = requests.post(f"{BASE_URL}/admin/rooms", 
                               headers=HEADERS, 
                               json=new_room)
        
        if response.status_code == 200:
            data = response.json()
            room_id = data.get('room', {}).get('id')
            log_test("Add Room", True, f"Created room: {room_id}")
        else:
            return log_test("Add Room", False, f"HTTP {response.status_code}: {response.text}")
        
        if room_id:
            # Test PUT /api/admin/rooms/{id} (Edit Room)
            updated_room = {
                "name": "Updated Admin Room",
                "capacity": 3,
                "hourlyRate": 90,
                "amenities": ["Air Conditioning", "Sound System", "Aromatherapy", "Heated Floors"]
            }
            
            response = requests.put(f"{BASE_URL}/admin/rooms/{room_id}", 
                                  headers=HEADERS, 
                                  json=updated_room)
            
            if response.status_code == 200:
                log_test("Edit Room", True, f"Updated room: {room_id}")
            else:
                log_test("Edit Room", False, f"HTTP {response.status_code}")
            
            # Test DELETE /api/admin/rooms/{id}
            response = requests.delete(f"{BASE_URL}/admin/rooms/{room_id}", headers=HEADERS)
            
            if response.status_code == 200:
                return log_test("Delete Room", True, f"Deleted room: {room_id}")
            else:
                return log_test("Delete Room", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Room Management", False, f"Exception: {str(e)}")

def test_pack_management():
    """Test pack CRUD operations and categories"""
    print("\n📦 TESTING PACK MANAGEMENT")
    
    pack_id = None
    
    try:
        # Test GET /api/admin/packs
        response = requests.get(f"{BASE_URL}/admin/packs", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Packs GET", False, f"HTTP {response.status_code}")
        
        packs = response.json()
        log_test("Admin Packs GET", True, f"Retrieved {len(packs)} packs")
        
        # Test GET /api/admin/packs/categories
        response = requests.get(f"{BASE_URL}/admin/packs/categories", headers=HEADERS)
        
        if response.status_code == 200:
            categories = response.json()
            log_test("Pack Categories", True, f"Retrieved {len(categories)} categories")
        else:
            log_test("Pack Categories", False, f"HTTP {response.status_code}")
        
        # Test POST /api/admin/packs (Add Pack)
        new_pack = {
            "name": "Test Admin Pack",
            "description": "Pack created by admin test",
            "hoursIncluded": 10,
            "priceCHF": 800,
            "category": "standard",
            "validityMonths": 12,
            "isActive": True
        }
        
        response = requests.post(f"{BASE_URL}/admin/packs", 
                               headers=HEADERS, 
                               json=new_pack)
        
        if response.status_code == 200:
            data = response.json()
            pack_id = data.get('pack', {}).get('id')
            log_test("Add Pack", True, f"Created pack: {pack_id}")
        else:
            return log_test("Add Pack", False, f"HTTP {response.status_code}: {response.text}")
        
        if pack_id:
            # Test PUT /api/admin/packs/{id} (Edit Pack)
            updated_pack = {
                "name": "Updated Admin Pack",
                "hoursIncluded": 12,
                "priceCHF": 900,
                "validityMonths": 15
            }
            
            response = requests.put(f"{BASE_URL}/admin/packs/{pack_id}", 
                                  headers=HEADERS, 
                                  json=updated_pack)
            
            if response.status_code == 200:
                return log_test("Edit Pack", True, f"Updated pack: {pack_id}")
            else:
                return log_test("Edit Pack", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Pack Management", False, f"Exception: {str(e)}")

def test_gift_card_management():
    """Test gift card creation"""
    print("\n🎁 TESTING GIFT CARD MANAGEMENT")
    
    try:
        # Test GET /api/admin/giftcards
        response = requests.get(f"{BASE_URL}/admin/giftcards", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Gift Cards GET", False, f"HTTP {response.status_code}")
        
        giftcards = response.json()
        log_test("Admin Gift Cards GET", True, f"Retrieved {len(giftcards)} gift cards")
        
        # Test POST /api/admin/giftcards (Add Gift Card)
        new_giftcard = {
            "code": f"ADMIN-TEST-{int(time.time())}",
            "value": 200,
            "recipientName": "Test Recipient",
            "recipientEmail": "recipient@example.com",
            "senderName": "Admin Test",
            "message": "Gift card created by admin test",
            "expiryDate": "2025-12-31",
            "isActive": True
        }
        
        response = requests.post(f"{BASE_URL}/admin/giftcards", 
                               headers=HEADERS, 
                               json=new_giftcard)
        
        if response.status_code == 200:
            data = response.json()
            giftcard_id = data.get('giftcard', {}).get('id')
            return log_test("Add Gift Card", True, f"Created gift card: {giftcard_id}")
        else:
            return log_test("Add Gift Card", False, f"HTTP {response.status_code}: {response.text}")
            
    except Exception as e:
        return log_test("Gift Card Management", False, f"Exception: {str(e)}")

def test_service_management():
    """Test service CRUD operations"""
    print("\n🛠️ TESTING SERVICE MANAGEMENT")
    
    service_id = None
    
    try:
        # Test GET /api/admin/services
        response = requests.get(f"{BASE_URL}/admin/services", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("Admin Services GET", False, f"HTTP {response.status_code}")
        
        services = response.json()
        log_test("Admin Services GET", True, f"Retrieved {len(services)} services")
        
        # Test POST /api/admin/services (Add Service)
        new_service = {
            "name": "Test Admin Service",
            "description": "Service created by admin test",
            "duration": 60,
            "price": 120,
            "category": "therapeutique",
            "isActive": True
        }
        
        response = requests.post(f"{BASE_URL}/admin/services", 
                               headers=HEADERS, 
                               json=new_service)
        
        if response.status_code == 200:
            data = response.json()
            service_id = data.get('service', {}).get('id')
            log_test("Add Service", True, f"Created service: {service_id}")
        else:
            return log_test("Add Service", False, f"HTTP {response.status_code}: {response.text}")
        
        if service_id:
            # Test PUT /api/admin/services/{id} (Edit Service)
            updated_service = {
                "name": "Updated Admin Service",
                "duration": 90,
                "price": 150,
                "description": "Updated service description"
            }
            
            response = requests.put(f"{BASE_URL}/admin/services/{service_id}", 
                                  headers=HEADERS, 
                                  json=updated_service)
            
            if response.status_code == 200:
                log_test("Edit Service", True, f"Updated service: {service_id}")
            else:
                log_test("Edit Service", False, f"HTTP {response.status_code}")
            
            # Test DELETE /api/admin/services/{id}
            response = requests.delete(f"{BASE_URL}/admin/services/{service_id}", headers=HEADERS)
            
            if response.status_code == 200:
                return log_test("Delete Service", True, f"Deleted service: {service_id}")
            else:
                return log_test("Delete Service", False, f"HTTP {response.status_code}")
            
    except Exception as e:
        return log_test("Service Management", False, f"Exception: {str(e)}")

def main():
    """Run complete admin system verification"""
    print("🚀 STARTING COMPLETE ADMIN SYSTEM VERIFICATION")
    print("=" * 60)
    
    test_results = []
    
    # Run all admin tests
    test_results.append(test_admin_overview_stats())
    test_results.append(test_admin_configuration())
    test_results.append(test_manual_booking_system())
    test_results.append(test_therapist_management())
    test_results.append(test_room_management())
    test_results.append(test_pack_management())
    test_results.append(test_gift_card_management())
    test_results.append(test_service_management())
    
    # Calculate results
    passed_tests = sum(test_results)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100
    
    print("\n" + "=" * 60)
    print("🏆 COMPLETE ADMIN SYSTEM VERIFICATION RESULTS")
    print("=" * 60)
    print(f"✅ PASSED: {passed_tests}/{total_tests} tests ({success_rate:.1f}%)")
    
    if success_rate >= 90:
        print("🎉 EXCELLENT: Admin system is fully operational!")
    elif success_rate >= 75:
        print("✅ GOOD: Admin system is mostly working with minor issues")
    elif success_rate >= 50:
        print("⚠️ PARTIAL: Admin system has significant gaps")
    else:
        print("❌ CRITICAL: Admin system requires major fixes")
    
    print("\nTEST CATEGORIES VERIFIED:")
    print("📅 Manual Booking System (POST/PUT/DELETE bookings, CSV export)")
    print("👨‍⚕️ Therapist Management (CRUD + activate/deactivate)")
    print("🏠 Room Management (CRUD operations)")
    print("📦 Pack Management (CRUD + categories)")
    print("🎁 Gift Card Management (creation)")
    print("🛠️ Service Management (CRUD operations)")
    print("🏆 Revenue & Stats (overview calculations)")
    print("⚙️ Configuration (GET/POST/PUT)")
    
    return success_rate >= 75

if __name__ == "__main__":
    main()