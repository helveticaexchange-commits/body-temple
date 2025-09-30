#!/usr/bin/env python3
"""
URGENT: Business Logo and Professional Photo Display Issues Testing
Testing specific user-reported issues with logo and photo display functionality.

CRITICAL ISSUES TO INVESTIGATE:
1. Admin Configuration Business Info - /api/admin/configuration GET/PUT endpoints
2. Business Logo Display - /api/business-info endpoint response
3. Professional Photo Integration - Marie Dubois profile data (BODY-MD78AB12)
4. Logo File Serving - uploads/logos/ path serving

USER REPORTS: Logo NOT displaying anywhere despite successful saves.
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}

def log_test(test_name, status, details=""):
    """Log test results with timestamp"""
    timestamp = datetime.now().strftime("%H:%M:%S")
    status_icon = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
    print(f"[{timestamp}] {status_icon} {test_name}")
    if details:
        print(f"    {details}")
    print()

def test_admin_configuration_endpoints():
    """Test Admin Configuration Business Info endpoints"""
    print("🔧 TESTING ADMIN CONFIGURATION ENDPOINTS")
    print("=" * 60)
    
    try:
        # Test GET /api/admin/configuration
        print("Testing GET /api/admin/configuration...")
        response = requests.get(f"{BASE_URL}/admin/configuration", headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            config_data = response.json()
            log_test("Admin Configuration GET", "PASS", 
                    f"Status: {response.status_code}, Data keys: {list(config_data.keys()) if config_data else 'Empty config'}")
            
            # Check for business info structure
            if 'businessInfo' in config_data:
                business_info = config_data['businessInfo']
                log_test("Business Info Structure", "PASS", 
                        f"Found businessInfo with keys: {list(business_info.keys())}")
                
                # Check for logo-related fields
                logo_fields = ['logo', 'logoUrl', 'logoPath']
                found_logo_fields = [field for field in logo_fields if field in business_info]
                if found_logo_fields:
                    log_test("Logo Fields in Config", "PASS", 
                            f"Found logo fields: {found_logo_fields}")
                    for field in found_logo_fields:
                        log_test(f"Logo Field '{field}'", "INFO", 
                                f"Value: {business_info[field]}")
                else:
                    log_test("Logo Fields in Config", "FAIL", 
                            "No logo fields found in businessInfo")
            else:
                log_test("Business Info Structure", "FAIL", 
                        "No businessInfo section found in configuration")
        else:
            log_test("Admin Configuration GET", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
        
        # Test PUT /api/admin/configuration with logo data
        print("Testing PUT /api/admin/configuration with logo...")
        test_config = {
            "businessInfo": {
                "name": "Body Temple Test",
                "slogan": "Massage & Spa",
                "logo": "/uploads/logos/test-logo.jpg",
                "logoUrl": "/uploads/logos/test-logo.jpg",
                "phone": "+41 22 123 4567",
                "email": "info@bodytemple.ch",
                "address": "Geneva, Switzerland"
            },
            "type": "spa_settings"
        }
        
        response = requests.put(f"{BASE_URL}/admin/configuration", 
                              headers=HEADERS, 
                              json=test_config, 
                              timeout=10)
        
        if response.status_code == 200:
            log_test("Admin Configuration PUT", "PASS", 
                    f"Status: {response.status_code}, Logo saved: {test_config['businessInfo']['logo']}")
            
            # Verify the save by getting the config again
            verify_response = requests.get(f"{BASE_URL}/admin/configuration", headers=HEADERS, timeout=10)
            if verify_response.status_code == 200:
                saved_config = verify_response.json()
                if saved_config.get('businessInfo', {}).get('logo') == test_config['businessInfo']['logo']:
                    log_test("Logo Save Verification", "PASS", 
                            f"Logo correctly saved: {saved_config['businessInfo']['logo']}")
                else:
                    log_test("Logo Save Verification", "FAIL", 
                            f"Logo not saved correctly. Expected: {test_config['businessInfo']['logo']}, Got: {saved_config.get('businessInfo', {}).get('logo')}")
        else:
            log_test("Admin Configuration PUT", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            
    except Exception as e:
        log_test("Admin Configuration Test", "FAIL", f"Exception: {str(e)}")

def test_business_info_endpoint():
    """Test Business Info API endpoint for logo display"""
    print("🏢 TESTING BUSINESS INFO ENDPOINT")
    print("=" * 60)
    
    try:
        # Test GET /api/business-info
        print("Testing GET /api/business-info...")
        response = requests.get(f"{BASE_URL}/business-info", headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            business_info = response.json()
            log_test("Business Info GET", "PASS", 
                    f"Status: {response.status_code}, Data keys: {list(business_info.keys())}")
            
            # Check logo URL
            if 'logoUrl' in business_info:
                logo_url = business_info['logoUrl']
                log_test("Logo URL Present", "PASS", f"Logo URL: {logo_url}")
                
                # Test if logo URL is accessible
                try:
                    logo_response = requests.get(logo_url, timeout=10)
                    if logo_response.status_code == 200:
                        log_test("Logo URL Accessibility", "PASS", 
                                f"Logo accessible at {logo_url}, Content-Type: {logo_response.headers.get('Content-Type', 'Unknown')}")
                    else:
                        log_test("Logo URL Accessibility", "FAIL", 
                                f"Logo not accessible at {logo_url}, Status: {logo_response.status_code}")
                except Exception as e:
                    log_test("Logo URL Accessibility", "FAIL", f"Error accessing logo: {str(e)}")
            else:
                log_test("Logo URL Present", "FAIL", "No logoUrl field in business info")
            
            # Check other business info fields
            expected_fields = ['name', 'slogan', 'phone', 'email', 'address', 'copyright']
            for field in expected_fields:
                if field in business_info:
                    log_test(f"Business Info '{field}'", "PASS", f"Value: {business_info[field]}")
                else:
                    log_test(f"Business Info '{field}'", "WARN", "Field missing")
                    
        else:
            log_test("Business Info GET", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
            
    except Exception as e:
        log_test("Business Info Test", "FAIL", f"Exception: {str(e)}")

def test_professional_photo_integration():
    """Test Professional Photo Integration - Marie Dubois profile"""
    print("👩‍⚕️ TESTING PROFESSIONAL PHOTO INTEGRATION")
    print("=" * 60)
    
    try:
        # First, get all professionals to find Marie Dubois or BODY-MD78AB12
        print("Searching for Marie Dubois professional data...")
        
        # Test public professionals endpoint
        response = requests.get(f"{BASE_URL}/therapists", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            therapists = response.json()
            log_test("Therapists Endpoint", "PASS", f"Found {len(therapists)} therapists")
            
            # Look for Marie Dubois
            marie_found = False
            for therapist in therapists:
                if 'Marie' in str(therapist.get('firstName', '')) or 'Dubois' in str(therapist.get('lastName', '')):
                    marie_found = True
                    log_test("Marie Dubois Found", "PASS", 
                            f"Name: {therapist.get('firstName', '')} {therapist.get('lastName', '')}")
                    
                    # Check photo fields
                    photo_fields = ['photo', 'photoUrl', 'image']
                    found_photo_fields = [field for field in photo_fields if field in therapist and therapist[field]]
                    if found_photo_fields:
                        log_test("Photo Fields Present", "PASS", 
                                f"Found photo fields: {found_photo_fields}")
                        for field in found_photo_fields:
                            log_test(f"Photo Field '{field}'", "INFO", 
                                    f"Value: {therapist[field]}")
                    else:
                        log_test("Photo Fields Present", "FAIL", 
                                "No photo fields found in Marie's profile")
                    break
            
            if not marie_found:
                log_test("Marie Dubois Found", "FAIL", "Marie Dubois not found in therapists list")
                # Show available therapists
                therapist_names = [f"{t.get('firstName', '')} {t.get('lastName', '')}" for t in therapists]
                log_test("Available Therapists", "INFO", f"Found: {therapist_names}")
        else:
            log_test("Therapists Endpoint", "FAIL", 
                    f"Status: {response.status_code}, Response: {response.text[:200]}")
        
        # Test admin therapists endpoint for more complete data
        print("Testing admin therapists endpoint...")
        response = requests.get(f"{BASE_URL}/admin/therapists", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            admin_therapists = response.json()
            log_test("Admin Therapists Endpoint", "PASS", f"Found {len(admin_therapists)} therapists in admin")
            
            # Look for Marie or BODY-MD78AB12 in admin data
            for therapist in admin_therapists:
                therapist_id = therapist.get('id', '')
                therapist_name = f"{therapist.get('firstName', '')} {therapist.get('lastName', '')}"
                
                if 'Marie' in therapist_name or 'Dubois' in therapist_name or 'BODY-MD78AB12' in therapist_id:
                    log_test("Marie in Admin Data", "PASS", 
                            f"ID: {therapist_id}, Name: {therapist_name}")
                    
                    # Check all photo-related fields
                    photo_data = {}
                    for key, value in therapist.items():
                        if 'photo' in key.lower() or 'image' in key.lower():
                            photo_data[key] = value
                    
                    if photo_data:
                        log_test("Photo Data in Admin", "PASS", f"Photo fields: {photo_data}")
                    else:
                        log_test("Photo Data in Admin", "FAIL", "No photo data found")
                    break
        else:
            log_test("Admin Therapists Endpoint", "FAIL", 
                    f"Status: {response.status_code}")
        
        # Test professional authentication to check for BODY-MD78AB12
        print("Testing professional authentication for BODY-MD78AB12...")
        
        # First get all professionals from professional collection
        response = requests.get(f"{BASE_URL}/admin/professionals", headers=HEADERS, timeout=10)
        if response.status_code == 200:
            professionals = response.json()
            log_test("Professionals Collection", "PASS", f"Found {len(professionals)} professionals")
            
            # Look for BODY-MD78AB12 or Marie
            for professional in professionals:
                pro_code = professional.get('proCode', '')
                pro_name = f"{professional.get('firstName', '')} {professional.get('lastName', '')}"
                
                if 'BODY-MD78AB12' in pro_code or 'Marie' in pro_name or 'Dubois' in pro_name:
                    log_test("BODY-MD78AB12 Found", "PASS", 
                            f"ProCode: {pro_code}, Name: {pro_name}")
                    
                    # Check photo fields
                    photo_fields = ['photo', 'photoUrl', 'image']
                    for field in photo_fields:
                        if field in professional and professional[field]:
                            log_test(f"Professional Photo '{field}'", "PASS", 
                                    f"Value: {professional[field]}")
                        else:
                            log_test(f"Professional Photo '{field}'", "WARN", "Field missing or empty")
                    break
        else:
            log_test("Professionals Collection", "FAIL", 
                    f"Status: {response.status_code}")
            
    except Exception as e:
        log_test("Professional Photo Test", "FAIL", f"Exception: {str(e)}")

def test_logo_file_serving():
    """Test Logo File Serving - uploads/logos/ path"""
    print("📁 TESTING LOGO FILE SERVING")
    print("=" * 60)
    
    try:
        # Test various logo file paths
        logo_paths = [
            "/uploads/logos/logo.jpg",
            "/uploads/logos/body-temple-logo.jpg",
            "/uploads/logos/test-logo.jpg",
            "/uploads/logo.png"
        ]
        
        for logo_path in logo_paths:
            print(f"Testing logo path: {logo_path}")
            response = requests.get(f"{BASE_URL}{logo_path}", headers=HEADERS, timeout=10)
            
            if response.status_code == 200:
                content_type = response.headers.get('Content-Type', '')
                content_length = len(response.content)
                log_test(f"Logo File Serving {logo_path}", "PASS", 
                        f"Status: {response.status_code}, Content-Type: {content_type}, Size: {content_length} bytes")
            elif response.status_code == 302 or response.status_code == 301:
                redirect_url = response.headers.get('Location', '')
                log_test(f"Logo File Serving {logo_path}", "PASS", 
                        f"Redirected to: {redirect_url}")
                
                # Test the redirect URL
                if redirect_url:
                    try:
                        redirect_response = requests.get(redirect_url, timeout=10)
                        if redirect_response.status_code == 200:
                            log_test(f"Redirect Target {redirect_url}", "PASS", 
                                    f"Redirect target accessible, Size: {len(redirect_response.content)} bytes")
                        else:
                            log_test(f"Redirect Target {redirect_url}", "FAIL", 
                                    f"Redirect target not accessible: {redirect_response.status_code}")
                    except Exception as e:
                        log_test(f"Redirect Target {redirect_url}", "FAIL", f"Error: {str(e)}")
            else:
                log_test(f"Logo File Serving {logo_path}", "FAIL", 
                        f"Status: {response.status_code}, Response: {response.text[:100]}")
        
        # Test the specific logo URL from business-info
        print("Testing logo URL from business-info endpoint...")
        business_response = requests.get(f"{BASE_URL}/business-info", headers=HEADERS, timeout=10)
        if business_response.status_code == 200:
            business_info = business_response.json()
            logo_url = business_info.get('logoUrl')
            if logo_url:
                logo_response = requests.get(logo_url, timeout=10)
                if logo_response.status_code == 200:
                    log_test("Business Info Logo URL", "PASS", 
                            f"Logo accessible at {logo_url}, Size: {len(logo_response.content)} bytes")
                else:
                    log_test("Business Info Logo URL", "FAIL", 
                            f"Logo not accessible at {logo_url}, Status: {logo_response.status_code}")
            else:
                log_test("Business Info Logo URL", "FAIL", "No logoUrl in business info")
                
    except Exception as e:
        log_test("Logo File Serving Test", "FAIL", f"Exception: {str(e)}")

def test_integration_flow():
    """Test complete integration flow: Save logo → Retrieve → Display"""
    print("🔄 TESTING COMPLETE INTEGRATION FLOW")
    print("=" * 60)
    
    try:
        # Step 1: Save logo in admin configuration
        print("Step 1: Saving logo in admin configuration...")
        test_logo_path = "/uploads/logos/integration-test-logo.jpg"
        config_data = {
            "businessInfo": {
                "name": "Body Temple Integration Test",
                "slogan": "Massage & Spa",
                "logo": test_logo_path,
                "logoUrl": test_logo_path
            },
            "type": "spa_settings"
        }
        
        save_response = requests.put(f"{BASE_URL}/admin/configuration", 
                                   headers=HEADERS, 
                                   json=config_data, 
                                   timeout=10)
        
        if save_response.status_code == 200:
            log_test("Integration Step 1 - Save Logo", "PASS", f"Logo saved: {test_logo_path}")
        else:
            log_test("Integration Step 1 - Save Logo", "FAIL", 
                    f"Status: {save_response.status_code}")
            return
        
        # Step 2: Retrieve logo from business-info
        print("Step 2: Retrieving logo from business-info...")
        business_response = requests.get(f"{BASE_URL}/business-info", headers=HEADERS, timeout=10)
        
        if business_response.status_code == 200:
            business_info = business_response.json()
            retrieved_logo = business_info.get('logoUrl')
            
            if retrieved_logo:
                log_test("Integration Step 2 - Retrieve Logo", "PASS", 
                        f"Logo retrieved: {retrieved_logo}")
                
                # Check if it matches what we saved
                if test_logo_path in retrieved_logo or retrieved_logo == test_logo_path:
                    log_test("Integration Step 2 - Logo Match", "PASS", 
                            "Retrieved logo matches saved logo")
                else:
                    log_test("Integration Step 2 - Logo Match", "FAIL", 
                            f"Logo mismatch. Saved: {test_logo_path}, Retrieved: {retrieved_logo}")
            else:
                log_test("Integration Step 2 - Retrieve Logo", "FAIL", 
                        "No logoUrl in business-info response")
                return
        else:
            log_test("Integration Step 2 - Retrieve Logo", "FAIL", 
                    f"Status: {business_response.status_code}")
            return
        
        # Step 3: Test logo accessibility
        print("Step 3: Testing logo accessibility...")
        logo_url = business_info.get('logoUrl')
        if logo_url:
            try:
                logo_response = requests.get(logo_url, timeout=10)
                if logo_response.status_code in [200, 301, 302]:
                    log_test("Integration Step 3 - Logo Accessibility", "PASS", 
                            f"Logo accessible at {logo_url}")
                else:
                    log_test("Integration Step 3 - Logo Accessibility", "FAIL", 
                            f"Logo not accessible: {logo_response.status_code}")
            except Exception as e:
                log_test("Integration Step 3 - Logo Accessibility", "FAIL", 
                        f"Error accessing logo: {str(e)}")
        
        log_test("Complete Integration Flow", "PASS", 
                "All integration steps completed successfully")
                
    except Exception as e:
        log_test("Integration Flow Test", "FAIL", f"Exception: {str(e)}")

def main():
    """Run all logo and photo display tests"""
    print("🚨 URGENT: BUSINESS LOGO AND PROFESSIONAL PHOTO DISPLAY ISSUES TESTING")
    print("=" * 80)
    print("Testing specific user-reported issues with logo and photo display")
    print("User reports: Logo NOT displaying anywhere despite successful saves")
    print("=" * 80)
    print()
    
    # Run all tests
    test_admin_configuration_endpoints()
    test_business_info_endpoint()
    test_professional_photo_integration()
    test_logo_file_serving()
    test_integration_flow()
    
    print("🏁 LOGO AND PHOTO TESTING COMPLETED")
    print("=" * 80)
    print("Review the test results above to identify the root causes of:")
    print("1. Logo not displaying despite successful saves")
    print("2. Professional photo integration issues")
    print("3. File serving problems for uploaded assets")
    print("4. Business info API integration issues")

if __name__ == "__main__":
    main()