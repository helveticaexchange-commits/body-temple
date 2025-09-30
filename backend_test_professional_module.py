#!/usr/bin/env python3
"""
COMPREHENSIVE PROFESSIONAL MODULE BACKEND TESTING - PHASE 1
Body Temple Spa - Professional Room Rental System

Testing all 6 core API endpoints:
1. Rooms Management (/api/admin/rooms)
2. Professionals Management (/api/admin/professionals) 
3. Professional Credit Management (/api/admin/professionals/:id/credits)
4. Pro Packs Management (/api/admin/propacks)
5. Pro Purchases Management (/api/admin/propurchases)
6. Pro Bookings Management (/api/admin/probookings)

Key Features to Validate:
✅ Data Models (6 collections)
✅ Business Logic (proCode generation, credit system, overlap prevention)
✅ Validation & Error Handling
✅ Credit Ledger System
✅ Database Seeding Verification
"""

import requests
import json
import os
from datetime import datetime, timedelta
import time

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_professional_module():
    """Comprehensive Professional Module Backend Testing"""
    
    print("🏢 COMPREHENSIVE PROFESSIONAL MODULE BACKEND TESTING - PHASE 1")
    print("=" * 80)
    
    test_results = []
    
    # Test 1: Database Seeding Verification
    print("\n1️⃣ TESTING: Database Seeding Verification")
    try:
        # Check rooms
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        # Check pro packs
        propacks_response = requests.get(f"{API_BASE}/admin/propacks")
        propacks_data = propacks_response.json()
        
        # Check professionals
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        if (rooms_response.status_code == 200 and len(rooms_data) >= 5 and
            propacks_response.status_code == 200 and len(propacks_data) >= 6 and
            professionals_response.status_code == 200 and len(professionals_data) >= 4):
            
            print(f"✅ Database seeding verified: {len(rooms_data)} rooms, {len(propacks_data)} pro packs, {len(professionals_data)} professionals")
            test_results.append(("Database Seeding Verification", True, f"Found {len(rooms_data)} rooms, {len(propacks_data)} packs, {len(professionals_data)} professionals"))
        else:
            print(f"❌ Database seeding incomplete or failed")
            test_results.append(("Database Seeding Verification", False, "Missing expected seeded data"))
            
    except Exception as e:
        print(f"❌ Database seeding check failed: {e}")
        test_results.append(("Database Seeding Verification", False, str(e)))
    
    # Test 2: Rooms Management CRUD
    print("\n2️⃣ TESTING: Rooms Management CRUD Operations")
    try:
        # GET all rooms
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        # POST create new room
        new_room_data = {
            "name": "Test Room Premium",
            "capacity": 2,
            "features": ["Luxury Amenities", "Sound System", "Climate Control"],
            "description": "Premium test room for automated testing",
            "hourlyRateCHF": 55,
            "isActive": True
        }
        
        create_response = requests.post(f"{API_BASE}/admin/rooms", json=new_room_data)
        created_room = create_response.json()
        
        if create_response.status_code == 200 and 'id' in created_room:
            room_id = created_room['id']
            
            # PUT update room
            update_data = {
                "name": "Test Room Premium Updated",
                "hourlyRateCHF": 60,
                "isActive": True
            }
            
            update_response = requests.put(f"{API_BASE}/admin/rooms/{room_id}", json=update_data)
            
            # DELETE room
            delete_response = requests.delete(f"{API_BASE}/admin/rooms/{room_id}")
            
            if (rooms_response.status_code == 200 and 
                update_response.status_code == 200 and 
                delete_response.status_code == 200):
                
                print(f"✅ Rooms CRUD operations working: GET ({len(rooms_data)} rooms), POST, PUT, DELETE")
                test_results.append(("Rooms Management CRUD", True, f"All CRUD operations successful, {len(rooms_data)} rooms found"))
            else:
                print(f"❌ Rooms CRUD operations failed")
                test_results.append(("Rooms Management CRUD", False, "CRUD operations failed"))
        else:
            print(f"❌ Room creation failed")
            test_results.append(("Rooms Management CRUD", False, "Room creation failed"))
            
    except Exception as e:
        print(f"❌ Rooms management test failed: {e}")
        test_results.append(("Rooms Management CRUD", False, str(e)))
    
    # Test 3: Professionals Management with ProCode Generation
    print("\n3️⃣ TESTING: Professionals Management & ProCode Generation")
    try:
        # GET all professionals
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        # POST create new professional
        new_professional_data = {
            "nameFirst": "Test",
            "nameLast": "Professional",
            "status": "active",
            "visibilityPublic": True,
            "bio": "Test professional for automated testing",
            "hourlyRateCHF": 45,
            "expertiseServiceIds": [],
            "allowedServiceIds": []
        }
        
        create_response = requests.post(f"{API_BASE}/admin/professionals", json=new_professional_data)
        created_professional = create_response.json()
        
        if create_response.status_code == 200 and 'proCode' in created_professional:
            professional_id = created_professional['id']
            pro_code = created_professional['proCode']
            
            # Verify proCode format (BODY-AB12CD34)
            if pro_code.startswith('BODY-') and len(pro_code) == 13:
                print(f"✅ ProCode generation working: {pro_code}")
                
                # PUT update professional
                update_data = {
                    "nameFirst": "Test Updated",
                    "status": "active",
                    "strikes": 1
                }
                
                update_response = requests.put(f"{API_BASE}/admin/professionals/{professional_id}", json=update_data)
                
                # DELETE professional (should work since no active bookings)
                delete_response = requests.delete(f"{API_BASE}/admin/professionals/{professional_id}")
                
                if update_response.status_code == 200 and delete_response.status_code == 200:
                    print(f"✅ Professionals CRUD operations working: GET ({len(professionals_data)} professionals), POST, PUT, DELETE")
                    test_results.append(("Professionals Management & ProCode", True, f"All operations successful, proCode format correct: {pro_code}"))
                else:
                    print(f"❌ Professional update/delete failed")
                    test_results.append(("Professionals Management & ProCode", False, "Update/delete operations failed"))
            else:
                print(f"❌ ProCode format incorrect: {pro_code}")
                test_results.append(("Professionals Management & ProCode", False, f"ProCode format incorrect: {pro_code}"))
        else:
            print(f"❌ Professional creation failed")
            test_results.append(("Professionals Management & ProCode", False, "Professional creation failed"))
            
    except Exception as e:
        print(f"❌ Professionals management test failed: {e}")
        test_results.append(("Professionals Management & ProCode", False, str(e)))
    
    # Test 4: Professional Search and Filters
    print("\n4️⃣ TESTING: Professional Search and Filters")
    try:
        # Test search by name
        search_response = requests.get(f"{API_BASE}/admin/professionals?query=Marie")
        search_data = search_response.json()
        
        # Test status filter
        status_response = requests.get(f"{API_BASE}/admin/professionals?status=active")
        status_data = status_response.json()
        
        # Test public visibility filter
        public_response = requests.get(f"{API_BASE}/admin/professionals?public=public")
        public_data = public_response.json()
        
        if (search_response.status_code == 200 and 
            status_response.status_code == 200 and 
            public_response.status_code == 200):
            
            print(f"✅ Professional filters working: Search ({len(search_data)} results), Status ({len(status_data)} active), Public ({len(public_data)} public)")
            test_results.append(("Professional Search & Filters", True, f"All filters working correctly"))
        else:
            print(f"❌ Professional filters failed")
            test_results.append(("Professional Search & Filters", False, "Filter operations failed"))
            
    except Exception as e:
        print(f"❌ Professional filters test failed: {e}")
        test_results.append(("Professional Search & Filters", False, str(e)))
    
    # Test 5: Pro Packs Management
    print("\n5️⃣ TESTING: Pro Packs Management")
    try:
        # GET all pro packs
        propacks_response = requests.get(f"{API_BASE}/admin/propacks")
        propacks_data = propacks_response.json()
        
        # POST create new pro pack
        new_propack_data = {
            "title": "Test Hour Pack",
            "description": "Test pack for automated testing",
            "type": "HOUR_PACK",
            "hoursIncluded": 15,
            "validityDays": 60,
            "priceCHF": 570,
            "discountLabel": "CHF 30 savings",
            "autoRenew": False,
            "active": True
        }
        
        create_response = requests.post(f"{API_BASE}/admin/propacks", json=new_propack_data)
        created_propack = create_response.json()
        
        if create_response.status_code == 200 and 'id' in created_propack:
            propack_id = created_propack['id']
            
            # PUT update pro pack
            update_data = {
                "title": "Test Hour Pack Updated",
                "priceCHF": 600,
                "active": True
            }
            
            update_response = requests.put(f"{API_BASE}/admin/propacks/{propack_id}", json=update_data)
            
            # DELETE pro pack (should work since no active purchases)
            delete_response = requests.delete(f"{API_BASE}/admin/propacks/{propack_id}")
            
            if update_response.status_code == 200 and delete_response.status_code == 200:
                print(f"✅ Pro Packs CRUD operations working: GET ({len(propacks_data)} packs), POST, PUT, DELETE")
                test_results.append(("Pro Packs Management", True, f"All CRUD operations successful, {len(propacks_data)} packs found"))
            else:
                print(f"❌ Pro pack update/delete failed")
                test_results.append(("Pro Packs Management", False, "Update/delete operations failed"))
        else:
            print(f"❌ Pro pack creation failed")
            test_results.append(("Pro Packs Management", False, "Pro pack creation failed"))
            
    except Exception as e:
        print(f"❌ Pro packs management test failed: {e}")
        test_results.append(("Pro Packs Management", False, str(e)))
    
    # Test 6: Pro Pack Types Validation
    print("\n6️⃣ TESTING: Pro Pack Types (HOUR_PACK, MONTHLY, ANNUAL)")
    try:
        # Check for different pack types in seeded data
        propacks_response = requests.get(f"{API_BASE}/admin/propacks")
        propacks_data = propacks_response.json()
        
        hour_packs = [p for p in propacks_data if p.get('type') == 'HOUR_PACK']
        monthly_packs = [p for p in propacks_data if p.get('type') == 'MONTHLY']
        annual_packs = [p for p in propacks_data if p.get('type') == 'ANNUAL']
        
        if len(hour_packs) >= 3 and len(monthly_packs) >= 2 and len(annual_packs) >= 1:
            print(f"✅ Pro pack types verified: {len(hour_packs)} hour packs, {len(monthly_packs)} monthly, {len(annual_packs)} annual")
            test_results.append(("Pro Pack Types Validation", True, f"All pack types found: {len(hour_packs)} hour, {len(monthly_packs)} monthly, {len(annual_packs)} annual"))
        else:
            print(f"❌ Pro pack types incomplete")
            test_results.append(("Pro Pack Types Validation", False, "Missing expected pack types"))
            
    except Exception as e:
        print(f"❌ Pro pack types test failed: {e}")
        test_results.append(("Pro Pack Types Validation", False, str(e)))
    
    # Test 7: Pro Purchases Management & Credit Ledger
    print("\n7️⃣ TESTING: Pro Purchases Management & Credit Ledger System")
    try:
        # Get a professional and a pro pack for testing
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        propacks_response = requests.get(f"{API_BASE}/admin/propacks")
        propacks_data = propacks_response.json()
        
        if professionals_data and propacks_data:
            professional_id = professionals_data[0]['id']
            propack_id = propacks_data[0]['id']
            
            # POST create purchase (assign pack to professional)
            purchase_data = {
                "professionalId": professional_id,
                "proPackId": propack_id,
                "startDate": datetime.now().isoformat()
            }
            
            create_response = requests.post(f"{API_BASE}/admin/propurchases", json=purchase_data)
            created_purchase = create_response.json()
            
            if create_response.status_code == 200 and 'id' in created_purchase:
                # GET purchases for professional
                purchases_response = requests.get(f"{API_BASE}/admin/propurchases?professionalId={professional_id}")
                purchases_data = purchases_response.json()
                
                # GET credit history for professional
                credits_response = requests.get(f"{API_BASE}/admin/professionals/{professional_id}/credits")
                credits_data = credits_response.json()
                
                if (purchases_response.status_code == 200 and 
                    credits_response.status_code == 200 and 
                    len(credits_data) > 0):
                    
                    print(f"✅ Pro purchases & credit ledger working: Purchase created, {len(purchases_data)} purchases, {len(credits_data)} ledger entries")
                    test_results.append(("Pro Purchases & Credit Ledger", True, f"Purchase system working, {len(credits_data)} ledger entries"))
                else:
                    print(f"❌ Pro purchases or credit ledger failed")
                    test_results.append(("Pro Purchases & Credit Ledger", False, "Purchase or ledger operations failed"))
            else:
                print(f"❌ Purchase creation failed")
                test_results.append(("Pro Purchases & Credit Ledger", False, "Purchase creation failed"))
        else:
            print(f"❌ No professionals or pro packs available for testing")
            test_results.append(("Pro Purchases & Credit Ledger", False, "No test data available"))
            
    except Exception as e:
        print(f"❌ Pro purchases test failed: {e}")
        test_results.append(("Pro Purchases & Credit Ledger", False, str(e)))
    
    # Test 8: Manual Credit Adjustments
    print("\n8️⃣ TESTING: Manual Credit Adjustments")
    try:
        # Get a professional for testing
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        if professionals_data:
            professional_id = professionals_data[0]['id']
            
            # POST manual credit adjustment
            adjustment_data = {
                "deltaHours": 5,
                "reason": "ADJUSTMENT",
                "note": "Test manual credit adjustment"
            }
            
            adjustment_response = requests.post(f"{API_BASE}/admin/professionals/{professional_id}/credits", json=adjustment_data)
            adjustment_result = adjustment_response.json()
            
            if adjustment_response.status_code == 200 and 'id' in adjustment_result:
                print(f"✅ Manual credit adjustments working: Added 5 hours via ADJUSTMENT")
                test_results.append(("Manual Credit Adjustments", True, "Credit adjustment successful"))
            else:
                print(f"❌ Manual credit adjustment failed")
                test_results.append(("Manual Credit Adjustments", False, "Credit adjustment failed"))
        else:
            print(f"❌ No professionals available for credit adjustment testing")
            test_results.append(("Manual Credit Adjustments", False, "No test data available"))
            
    except Exception as e:
        print(f"❌ Manual credit adjustments test failed: {e}")
        test_results.append(("Manual Credit Adjustments", False, str(e)))
    
    # Test 9: Pro Bookings Management & Room Overlap Prevention
    print("\n9️⃣ TESTING: Pro Bookings Management & Room Overlap Prevention")
    try:
        # Get professionals, rooms for testing
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        if professionals_data and rooms_data:
            professional_id = professionals_data[0]['id']
            room_id = rooms_data[0]['id']
            
            # Create booking for tomorrow
            tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
            
            booking_data = {
                "professionalId": professional_id,
                "roomId": room_id,
                "date": tomorrow,
                "startTime": "10:00",
                "endTime": "12:00"
            }
            
            # First booking should succeed
            first_booking_response = requests.post(f"{API_BASE}/admin/probookings", json=booking_data)
            first_booking = first_booking_response.json()
            
            if first_booking_response.status_code == 200:
                # Second overlapping booking should fail (overlap prevention)
                overlapping_booking_data = {
                    "professionalId": professional_id,
                    "roomId": room_id,
                    "date": tomorrow,
                    "startTime": "11:00",
                    "endTime": "13:00"
                }
                
                second_booking_response = requests.post(f"{API_BASE}/admin/probookings", json=overlapping_booking_data)
                
                if second_booking_response.status_code == 409:  # Conflict expected
                    print(f"✅ Room overlap prevention working: First booking succeeded, second blocked with 409 Conflict")
                    test_results.append(("Pro Bookings & Overlap Prevention", True, "Booking system and overlap prevention working"))
                else:
                    print(f"❌ Room overlap prevention failed: Second booking should have been blocked")
                    test_results.append(("Pro Bookings & Overlap Prevention", False, "Overlap prevention not working"))
            else:
                print(f"❌ First booking failed: {first_booking}")
                test_results.append(("Pro Bookings & Overlap Prevention", False, "Initial booking failed"))
        else:
            print(f"❌ No professionals or rooms available for booking testing")
            test_results.append(("Pro Bookings & Overlap Prevention", False, "No test data available"))
            
    except Exception as e:
        print(f"❌ Pro bookings test failed: {e}")
        test_results.append(("Pro Bookings & Overlap Prevention", False, str(e)))
    
    # Test 10: Credit Deduction on Booking
    print("\n🔟 TESTING: Credit Deduction on Booking")
    try:
        # Get professionals with credits
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        # Find a professional with credits
        professional_with_credits = None
        for pro in professionals_data:
            if pro.get('ledgerBalanceHours', 0) > 0:
                professional_with_credits = pro
                break
        
        if professional_with_credits and rooms_data:
            professional_id = professional_with_credits['id']
            room_id = rooms_data[0]['id']
            initial_credits = professional_with_credits['ledgerBalanceHours']
            
            # Create booking for tomorrow
            tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
            
            booking_data = {
                "professionalId": professional_id,
                "roomId": room_id,
                "date": tomorrow,
                "startTime": "14:00",
                "endTime": "15:30"  # 1.5 hours
            }
            
            booking_response = requests.post(f"{API_BASE}/admin/probookings", json=booking_data)
            
            if booking_response.status_code == 200:
                # Check if credits were deducted
                updated_professionals_response = requests.get(f"{API_BASE}/admin/professionals")
                updated_professionals_data = updated_professionals_response.json()
                
                updated_professional = next((p for p in updated_professionals_data if p['id'] == professional_id), None)
                
                if updated_professional:
                    new_credits = updated_professional.get('ledgerBalanceHours', 0)
                    credits_deducted = initial_credits - new_credits
                    
                    if credits_deducted == 1.5:  # 1.5 hours should be deducted
                        print(f"✅ Credit deduction working: {credits_deducted} hours deducted from {initial_credits} hours")
                        test_results.append(("Credit Deduction on Booking", True, f"Correct deduction: {credits_deducted} hours"))
                    else:
                        print(f"❌ Credit deduction incorrect: Expected 1.5, got {credits_deducted}")
                        test_results.append(("Credit Deduction on Booking", False, f"Incorrect deduction: {credits_deducted}"))
                else:
                    print(f"❌ Could not find updated professional data")
                    test_results.append(("Credit Deduction on Booking", False, "Could not verify credit deduction"))
            else:
                print(f"❌ Booking with credit deduction failed")
                test_results.append(("Credit Deduction on Booking", False, "Booking failed"))
        else:
            print(f"❌ No professional with credits available for testing")
            test_results.append(("Credit Deduction on Booking", False, "No professional with credits available"))
            
    except Exception as e:
        print(f"❌ Credit deduction test failed: {e}")
        test_results.append(("Credit Deduction on Booking", False, str(e)))
    
    # Test 11: Booking Status Management & Cancellation
    print("\n1️⃣1️⃣ TESTING: Booking Status Management & Cancellation")
    try:
        # Get existing bookings
        bookings_response = requests.get(f"{API_BASE}/admin/probookings")
        bookings_data = bookings_response.json()
        
        if bookings_data:
            # Find a booking to cancel
            booking_to_cancel = bookings_data[0]
            booking_id = booking_to_cancel['id']
            
            # Cancel booking
            cancel_data = {
                "status": "canceled"
            }
            
            cancel_response = requests.put(f"{API_BASE}/admin/probookings/{booking_id}", json=cancel_data)
            
            if cancel_response.status_code == 200:
                print(f"✅ Booking cancellation working: Booking {booking_id} canceled successfully")
                test_results.append(("Booking Status Management", True, "Booking cancellation successful"))
            else:
                print(f"❌ Booking cancellation failed")
                test_results.append(("Booking Status Management", False, "Booking cancellation failed"))
        else:
            print(f"❌ No bookings available for cancellation testing")
            test_results.append(("Booking Status Management", False, "No bookings available"))
            
    except Exception as e:
        print(f"❌ Booking status management test failed: {e}")
        test_results.append(("Booking Status Management", False, str(e)))
    
    # Test 12: Business Logic Validation
    print("\n1️⃣2️⃣ TESTING: Business Logic Validation")
    try:
        # Test past booking prevention
        yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
        
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        if professionals_data and rooms_data:
            past_booking_data = {
                "professionalId": professionals_data[0]['id'],
                "roomId": rooms_data[0]['id'],
                "date": yesterday,
                "startTime": "10:00",
                "endTime": "11:00"
            }
            
            past_booking_response = requests.post(f"{API_BASE}/admin/probookings", json=past_booking_data)
            
            if past_booking_response.status_code == 400:  # Should be rejected
                print(f"✅ Past booking prevention working: Past booking correctly rejected with 400")
                test_results.append(("Business Logic Validation", True, "Past booking prevention working"))
            else:
                print(f"❌ Past booking prevention failed: Should have been rejected")
                test_results.append(("Business Logic Validation", False, "Past booking prevention not working"))
        else:
            print(f"❌ No test data available for business logic validation")
            test_results.append(("Business Logic Validation", False, "No test data available"))
            
    except Exception as e:
        print(f"❌ Business logic validation test failed: {e}")
        test_results.append(("Business Logic Validation", False, str(e)))
    
    # Test 13: Professional Status Validation
    print("\n1️⃣3️⃣ TESTING: Professional Status Validation")
    try:
        # Check for professionals with different statuses
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        active_professionals = [p for p in professionals_data if p.get('status') == 'active']
        suspended_professionals = [p for p in professionals_data if p.get('status') == 'suspended']
        
        if active_professionals and suspended_professionals:
            print(f"✅ Professional status validation: {len(active_professionals)} active, {len(suspended_professionals)} suspended")
            test_results.append(("Professional Status Validation", True, f"{len(active_professionals)} active, {len(suspended_professionals)} suspended"))
        else:
            print(f"❌ Professional status validation incomplete")
            test_results.append(("Professional Status Validation", False, "Missing status variety"))
            
    except Exception as e:
        print(f"❌ Professional status validation test failed: {e}")
        test_results.append(("Professional Status Validation", False, str(e)))
    
    # Test 14: Default Settings Verification
    print("\n1️⃣4️⃣ TESTING: Default Settings Verification")
    try:
        # Check default hourly rate in rooms and professionals
        rooms_response = requests.get(f"{API_BASE}/admin/rooms")
        rooms_data = rooms_response.json()
        
        professionals_response = requests.get(f"{API_BASE}/admin/professionals")
        professionals_data = professionals_response.json()
        
        default_room_rate = 40  # CHF 40 as specified
        rooms_with_default_rate = [r for r in rooms_data if r.get('hourlyRateCHF') == default_room_rate]
        
        if rooms_with_default_rate:
            print(f"✅ Default settings verified: CHF {default_room_rate} hourly rate found in {len(rooms_with_default_rate)} rooms")
            test_results.append(("Default Settings Verification", True, f"Default CHF {default_room_rate} rate verified"))
        else:
            print(f"❌ Default settings verification failed")
            test_results.append(("Default Settings Verification", False, "Default rate not found"))
            
    except Exception as e:
        print(f"❌ Default settings verification test failed: {e}")
        test_results.append(("Default Settings Verification", False, str(e)))
    
    # Test 15: Complete Professional Lifecycle
    print("\n1️⃣5️⃣ TESTING: Complete Professional Lifecycle")
    try:
        # Create Professional → Assign Pack → Book Room → Validate Credits
        
        # Step 1: Create Professional
        new_professional_data = {
            "nameFirst": "Lifecycle",
            "nameLast": "Test",
            "status": "active",
            "visibilityPublic": True,
            "bio": "Test professional for lifecycle testing",
            "hourlyRateCHF": 40
        }
        
        create_pro_response = requests.post(f"{API_BASE}/admin/professionals", json=new_professional_data)
        created_professional = create_pro_response.json()
        
        if create_pro_response.status_code == 200:
            professional_id = created_professional['id']
            
            # Step 2: Assign Pack
            propacks_response = requests.get(f"{API_BASE}/admin/propacks")
            propacks_data = propacks_response.json()
            
            if propacks_data:
                propack_id = propacks_data[0]['id']
                
                purchase_data = {
                    "professionalId": professional_id,
                    "proPackId": propack_id
                }
                
                purchase_response = requests.post(f"{API_BASE}/admin/propurchases", json=purchase_data)
                
                if purchase_response.status_code == 200:
                    # Step 3: Book Room
                    rooms_response = requests.get(f"{API_BASE}/admin/rooms")
                    rooms_data = rooms_response.json()
                    
                    if rooms_data:
                        room_id = rooms_data[0]['id']
                        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
                        
                        booking_data = {
                            "professionalId": professional_id,
                            "roomId": room_id,
                            "date": tomorrow,
                            "startTime": "16:00",
                            "endTime": "17:00"
                        }
                        
                        booking_response = requests.post(f"{API_BASE}/admin/probookings", json=booking_data)
                        
                        if booking_response.status_code == 200:
                            # Step 4: Validate Credits
                            credits_response = requests.get(f"{API_BASE}/admin/professionals/{professional_id}/credits")
                            credits_data = credits_response.json()
                            
                            if len(credits_data) >= 2:  # Should have purchase and booking entries
                                print(f"✅ Complete professional lifecycle working: Create → Assign Pack → Book Room → Credits Validated")
                                test_results.append(("Complete Professional Lifecycle", True, "Full lifecycle successful"))
                            else:
                                print(f"❌ Credit validation failed in lifecycle")
                                test_results.append(("Complete Professional Lifecycle", False, "Credit validation failed"))
                        else:
                            print(f"❌ Room booking failed in lifecycle")
                            test_results.append(("Complete Professional Lifecycle", False, "Room booking failed"))
                    else:
                        print(f"❌ No rooms available for lifecycle test")
                        test_results.append(("Complete Professional Lifecycle", False, "No rooms available"))
                else:
                    print(f"❌ Pack assignment failed in lifecycle")
                    test_results.append(("Complete Professional Lifecycle", False, "Pack assignment failed"))
            else:
                print(f"❌ No pro packs available for lifecycle test")
                test_results.append(("Complete Professional Lifecycle", False, "No pro packs available"))
        else:
            print(f"❌ Professional creation failed in lifecycle")
            test_results.append(("Complete Professional Lifecycle", False, "Professional creation failed"))
            
    except Exception as e:
        print(f"❌ Complete professional lifecycle test failed: {e}")
        test_results.append(("Complete Professional Lifecycle", False, str(e)))
    
    # Final Results Summary
    print("\n" + "=" * 80)
    print("🏆 PROFESSIONAL MODULE BACKEND TESTING RESULTS")
    print("=" * 80)
    
    passed_tests = sum(1 for _, passed, _ in test_results if passed)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100 if total_tests > 0 else 0
    
    print(f"\n📊 SUMMARY: {passed_tests}/{total_tests} tests passed ({success_rate:.1f}% success rate)")
    
    print(f"\n✅ PASSED TESTS ({passed_tests}):")
    for test_name, passed, details in test_results:
        if passed:
            print(f"   ✅ {test_name}: {details}")
    
    if passed_tests < total_tests:
        print(f"\n❌ FAILED TESTS ({total_tests - passed_tests}):")
        for test_name, passed, details in test_results:
            if not passed:
                print(f"   ❌ {test_name}: {details}")
    
    print(f"\n🎯 PROFESSIONAL MODULE TESTING COMPLETED!")
    
    if success_rate >= 90:
        print("🏆 EXCELLENT: Professional Module is production-ready!")
    elif success_rate >= 75:
        print("✅ GOOD: Professional Module is mostly functional with minor issues")
    elif success_rate >= 50:
        print("⚠️ MODERATE: Professional Module has significant issues that need attention")
    else:
        print("❌ CRITICAL: Professional Module has major issues and is not ready for production")
    
    return test_results

if __name__ == "__main__":
    test_professional_module()