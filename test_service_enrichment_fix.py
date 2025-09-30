#!/usr/bin/env python3
"""
Quick test to verify the service enrichment fix
"""

import requests
import json

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {'Content-Type': 'application/json', 'Accept': 'application/json'}

def test_service_enrichment_fix():
    print("🔧 TESTING SERVICE ENRICHMENT FIX")
    print("=" * 50)
    
    # Create a test booking with a valid treatmentId
    print("1. Creating test booking with valid treatmentId...")
    booking_data = {
        "clientName": "Service Test Client",
        "clientEmail": "service.test@example.com",
        "clientPhone": "+41 22 555 77 88",
        "treatmentId": "relaxation-massage-solo",  # Valid treatment ID from treatments collection
        "therapistId": "no_preference",
        "date": "2025-09-28",
        "time": "16:00",
        "duration": 60,
        "totalPrice": 120.00,
        "status": "confirmed",
        "paymentStatus": "paid",
        "notes": "Test booking for service enrichment verification"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/admin/bookings",
            headers=HEADERS,
            json=booking_data,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            booking_id = result.get('booking', {}).get('id')
            print(f"   ✅ Test booking created: {booking_id}")
        else:
            print(f"   ❌ Failed to create test booking: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Error creating test booking: {e}")
        return False
    
    print()
    
    # Get bookings and check if service names are enriched
    print("2. Checking service name enrichment...")
    try:
        response = requests.get(
            f"{BASE_URL}/admin/bookings",
            headers=HEADERS,
            timeout=30
        )
        
        if response.status_code == 200:
            bookings = response.json()
            
            # Find our test booking
            test_booking = None
            for booking in bookings:
                if booking.get('clientEmail') == 'service.test@example.com':
                    test_booking = booking
                    break
            
            if test_booking:
                treatment_id = test_booking.get('treatmentId', '')
                service_name = test_booking.get('serviceName', '')
                
                print(f"   Treatment ID: {treatment_id}")
                print(f"   Service Name: {service_name}")
                
                # Check if service name is enriched (not just the ID)
                if service_name and service_name != treatment_id and service_name != 'Service Missing':
                    print(f"   ✅ Service name is enriched: '{service_name}'")
                    return True
                else:
                    print(f"   ❌ Service name is NOT enriched (still showing: '{service_name}')")
                    print("   🔧 The issue is that the service lookup is using 'services' collection instead of 'treatments'")
                    return False
            else:
                print("   ❌ Test booking not found")
                return False
        else:
            print(f"   ❌ Failed to get bookings: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Error getting bookings: {e}")
        return False

if __name__ == "__main__":
    success = test_service_enrichment_fix()
    print()
    if success:
        print("🎉 SERVICE ENRICHMENT IS WORKING!")
    else:
        print("❌ SERVICE ENRICHMENT NEEDS TO BE FIXED")
        print("💡 SOLUTION: Change 'servicesCollection' to 'treatmentsCollection' in the booking enrichment code")