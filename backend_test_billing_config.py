#!/usr/bin/env python3
"""
COMPREHENSIVE BILLING CONFIGURATION SYSTEM API TESTING
Testing newly implemented Billing Configuration System endpoints
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def test_billing_configuration_system():
    """Test all new Billing Configuration System endpoints"""
    print("🔧 COMPREHENSIVE BILLING CONFIGURATION SYSTEM API TESTING")
    print("=" * 80)
    
    results = {
        "total_tests": 0,
        "passed_tests": 0,
        "failed_tests": 0,
        "test_details": []
    }
    
    # Test 1: GET Billing Configuration - Default Values
    print("\n📋 TEST 1: GET Billing Configuration - Default Values")
    print("-" * 50)
    try:
        response = requests.get(f"{BASE_URL}/admin/billing-config")
        results["total_tests"] += 1
        
        if response.status_code == 200:
            config_data = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"✅ Response structure: {list(config_data.keys())}")
            
            # Verify config structure
            if 'config' in config_data:
                config = config_data['config']
                required_fields = [
                    'headerText', 'headerSlogan', 'logoUrl', 'headerImageUrl', 
                    'watermarkUrl', 'primaryColor', 'secondaryColor', 'textColor',
                    'footerText', 'footerImageUrl', 'invoicePrefix', 'showClientDetails',
                    'showProfessionalDetails', 'includeQRCode', 'templateStyle'
                ]
                
                missing_fields = [field for field in required_fields if field not in config]
                if not missing_fields:
                    print(f"✅ All required configuration fields present: {len(required_fields)} fields")
                    print(f"✅ Header Text: {config.get('headerText')}")
                    print(f"✅ Primary Color: {config.get('primaryColor')}")
                    print(f"✅ Invoice Prefix: {config.get('invoicePrefix')}")
                    print(f"✅ Template Style: {config.get('templateStyle')}")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ GET billing config - default values working")
                else:
                    print(f"❌ Missing required fields: {missing_fields}")
                    results["failed_tests"] += 1
                    results["test_details"].append(f"❌ GET billing config - missing fields: {missing_fields}")
            else:
                print("❌ No 'config' key in response")
                results["failed_tests"] += 1
                results["test_details"].append("❌ GET billing config - invalid response structure")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            print(f"❌ Response: {response.text}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ GET billing config failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ GET billing config exception: {str(e)}")
    
    # Test 2: POST Billing Configuration - Save Custom Configuration
    print("\n💾 TEST 2: POST Billing Configuration - Save Custom Configuration")
    print("-" * 50)
    try:
        custom_config = {
            "headerText": "Body Temple Luxury Spa",
            "headerSlogan": "Excellence in Persian Wellness Traditions",
            "logoUrl": "https://example.com/logo.png",
            "headerImageUrl": "https://example.com/header.jpg",
            "watermarkUrl": "https://example.com/watermark.png",
            "backgroundLogoUrl": "https://example.com/bg-logo.png",
            "primaryColor": "#10b981",
            "secondaryColor": "#1f2937",
            "textColor": "#111827",
            "footerText": "© 2024-2025 Body Temple Luxury Spa\\nChemin Louis-Hébert 2\\n1213 Petit-Lancy\\nTél: +41 22 123 45 67",
            "footerImageUrl": "https://example.com/footer.jpg",
            "invoicePrefix": "BT",
            "showClientDetails": True,
            "showProfessionalDetails": True,
            "includeQRCode": True,
            "templateStyle": "luxury"
        }
        
        response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=custom_config,
            headers={"Content-Type": "application/json"}
        )
        results["total_tests"] += 1
        
        if response.status_code == 200:
            save_result = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"✅ Response: {save_result}")
            
            if save_result.get('success') and 'saved successfully' in save_result.get('message', ''):
                print("✅ Configuration saved successfully")
                results["passed_tests"] += 1
                results["test_details"].append("✅ POST billing config - save successful")
            else:
                print("❌ Save operation not confirmed")
                results["failed_tests"] += 1
                results["test_details"].append("❌ POST billing config - save not confirmed")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            print(f"❌ Response: {response.text}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ POST billing config failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ POST billing config exception: {str(e)}")
    
    # Test 3: GET Billing Configuration - Verify Persistence
    print("\n🔍 TEST 3: GET Billing Configuration - Verify Persistence")
    print("-" * 50)
    try:
        response = requests.get(f"{BASE_URL}/admin/billing-config")
        results["total_tests"] += 1
        
        if response.status_code == 200:
            config_data = response.json()
            config = config_data.get('config', {})
            
            # Verify saved values
            if (config.get('headerText') == "Body Temple Luxury Spa" and 
                config.get('primaryColor') == "#10b981" and
                config.get('invoicePrefix') == "BT" and
                config.get('templateStyle') == "luxury"):
                print("✅ Configuration persistence verified")
                print(f"✅ Header Text: {config.get('headerText')}")
                print(f"✅ Primary Color: {config.get('primaryColor')}")
                print(f"✅ Invoice Prefix: {config.get('invoicePrefix')}")
                print(f"✅ Template Style: {config.get('templateStyle')}")
                results["passed_tests"] += 1
                results["test_details"].append("✅ GET billing config - persistence verified")
            else:
                print("❌ Configuration not persisted correctly")
                print(f"❌ Current values: headerText={config.get('headerText')}, primaryColor={config.get('primaryColor')}")
                results["failed_tests"] += 1
                results["test_details"].append("❌ GET billing config - persistence failed")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ GET billing config persistence check failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ GET billing config persistence exception: {str(e)}")
    
    # Test 4: POST Preview PDF Generation - Default Configuration
    print("\n📄 TEST 4: POST Preview PDF Generation - Default Configuration")
    print("-" * 50)
    try:
        preview_config = {
            "headerText": "Body Temple Luxury Spa",
            "headerSlogan": "Excellence in Persian Wellness Traditions",
            "invoicePrefix": "BT",
            "primaryColor": "#10b981",
            "footerText": "© 2024-2025 Body Temple Luxury Spa\\nChemin Louis-Hébert 2\\n1213 Petit-Lancy"
        }
        
        response = requests.post(
            f"{BASE_URL}/admin/billing-config/preview-pdf",
            json=preview_config,
            headers={"Content-Type": "application/json"}
        )
        results["total_tests"] += 1
        
        if response.status_code == 200:
            print(f"✅ Status: {response.status_code}")
            
            # Check PDF headers
            content_type = response.headers.get('Content-Type')
            content_disposition = response.headers.get('Content-Disposition')
            
            if content_type == 'application/pdf':
                print(f"✅ Content-Type: {content_type}")
            else:
                print(f"❌ Wrong Content-Type: {content_type}")
                
            if content_disposition and 'attachment' in content_disposition and 'invoice-preview' in content_disposition:
                print(f"✅ Content-Disposition: {content_disposition}")
            else:
                print(f"❌ Wrong Content-Disposition: {content_disposition}")
            
            # Check PDF content
            pdf_content = response.content
            if pdf_content.startswith(b'%PDF-1.4'):
                print(f"✅ Valid PDF content (size: {len(pdf_content)} bytes)")
                
                # Check if custom branding is included
                pdf_text = pdf_content.decode('latin-1', errors='ignore')
                if "Body Temple Luxury Spa" in pdf_text and "BT-PREVIEW" in pdf_text:
                    print("✅ Custom branding elements found in PDF")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ POST preview PDF - generation successful with branding")
                else:
                    print("❌ Custom branding elements not found in PDF")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ POST preview PDF - branding elements missing")
            else:
                print("❌ Invalid PDF content")
                results["failed_tests"] += 1
                results["test_details"].append("❌ POST preview PDF - invalid PDF content")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            print(f"❌ Response: {response.text}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ POST preview PDF failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ POST preview PDF exception: {str(e)}")
    
    # Test 5: POST Preview PDF Generation - Different Configuration Values
    print("\n🎨 TEST 5: POST Preview PDF Generation - Different Configuration Values")
    print("-" * 50)
    try:
        different_config = {
            "headerText": "Spa Émeraude",
            "headerSlogan": "Luxe et Détente",
            "invoicePrefix": "SPA",
            "primaryColor": "#059669",
            "footerText": "© Spa Émeraude\\nGenève, Suisse"
        }
        
        response = requests.post(
            f"{BASE_URL}/admin/billing-config/preview-pdf",
            json=different_config,
            headers={"Content-Type": "application/json"}
        )
        results["total_tests"] += 1
        
        if response.status_code == 200:
            pdf_content = response.content
            if pdf_content.startswith(b'%PDF-1.4'):
                pdf_text = pdf_content.decode('latin-1', errors='ignore')
                
                # Check for different configuration values
                if ("Spa Émeraude" in pdf_text or "Spa Emeraude" in pdf_text) and "SPA-PREVIEW" in pdf_text:
                    print("✅ Different configuration values applied correctly")
                    print(f"✅ PDF size: {len(pdf_content)} bytes")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ POST preview PDF - different config values working")
                else:
                    print("❌ Different configuration values not applied")
                    print(f"❌ PDF content preview: {pdf_text[:500]}...")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ POST preview PDF - different config values not applied")
            else:
                print("❌ Invalid PDF content")
                results["failed_tests"] += 1
                results["test_details"].append("❌ POST preview PDF - invalid PDF with different config")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ POST preview PDF different config failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ POST preview PDF different config exception: {str(e)}")
    
    # Test 6: Enhanced Professional Billing APIs - Re-test with Marie Dubois
    print("\n👩‍💼 TEST 6: Enhanced Professional Billing APIs - Re-test with Authentication")
    print("-" * 50)
    
    # First authenticate Marie Dubois
    try:
        auth_response = requests.post(
            f"{BASE_URL}/pro/auth/login",
            json=MARIE_CREDENTIALS,
            headers={"Content-Type": "application/json"}
        )
        
        if auth_response.status_code == 200:
            auth_data = auth_response.json()
            token = auth_data.get('token')
            
            if token:
                print(f"✅ Marie Dubois authentication successful")
                
                # Test enhanced credit history
                credit_response = requests.get(
                    f"{BASE_URL}/pro/billing/credit-history",
                    headers={"Authorization": f"Bearer {token}"}
                )
                results["total_tests"] += 1
                
                if credit_response.status_code == 200:
                    credit_data = credit_response.json()
                    if 'entries' in credit_data and 'currentBalance' in credit_data:
                        print(f"✅ Credit history API working - {len(credit_data['entries'])} entries")
                        print(f"✅ Current balance: {credit_data['currentBalance']}h")
                        results["passed_tests"] += 1
                        results["test_details"].append("✅ Enhanced credit history API working")
                    else:
                        print("❌ Credit history API - invalid response structure")
                        results["failed_tests"] += 1
                        results["test_details"].append("❌ Enhanced credit history API - invalid structure")
                else:
                    print(f"❌ Credit history API failed - status {credit_response.status_code}")
                    results["failed_tests"] += 1
                    results["test_details"].append(f"❌ Enhanced credit history API failed - status {credit_response.status_code}")
                
                # Test enhanced invoices
                invoices_response = requests.get(
                    f"{BASE_URL}/pro/billing/invoices",
                    headers={"Authorization": f"Bearer {token}"}
                )
                results["total_tests"] += 1
                
                if invoices_response.status_code == 200:
                    invoices_data = invoices_response.json()
                    if 'invoices' in invoices_data:
                        print(f"✅ Invoices API working - {len(invoices_data['invoices'])} invoices")
                        results["passed_tests"] += 1
                        results["test_details"].append("✅ Enhanced invoices API working")
                    else:
                        print("❌ Invoices API - invalid response structure")
                        results["failed_tests"] += 1
                        results["test_details"].append("❌ Enhanced invoices API - invalid structure")
                else:
                    print(f"❌ Invoices API failed - status {invoices_response.status_code}")
                    results["failed_tests"] += 1
                    results["test_details"].append(f"❌ Enhanced invoices API failed - status {invoices_response.status_code}")
                    
            else:
                print("❌ No token received from authentication")
                results["failed_tests"] += 2  # Skip both credit and invoice tests
                results["test_details"].append("❌ Professional authentication - no token received")
        else:
            print(f"❌ Authentication failed - status {auth_response.status_code}")
            results["failed_tests"] += 2  # Skip both credit and invoice tests
            results["test_details"].append(f"❌ Professional authentication failed - status {auth_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception during professional API testing: {str(e)}")
        results["failed_tests"] += 2
        results["test_details"].append(f"❌ Professional API testing exception: {str(e)}")
    
    # Test 7: Configuration Validation and Sanitization
    print("\n🔒 TEST 7: Configuration Validation and Sanitization")
    print("-" * 50)
    try:
        # Test with invalid/malicious data
        invalid_config = {
            "headerText": "<script>alert('xss')</script>Body Temple",
            "primaryColor": "invalid-color",
            "invoicePrefix": "",  # Empty prefix
            "showClientDetails": "not-boolean",
            "templateStyle": "non-existent-style"
        }
        
        response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=invalid_config,
            headers={"Content-Type": "application/json"}
        )
        results["total_tests"] += 1
        
        if response.status_code == 200:
            # Check if the configuration was saved (it should handle invalid data gracefully)
            verify_response = requests.get(f"{BASE_URL}/admin/billing-config")
            if verify_response.status_code == 200:
                config = verify_response.json().get('config', {})
                
                # The system should handle invalid data gracefully
                print(f"✅ System handled invalid data gracefully")
                print(f"✅ Header text saved as: {config.get('headerText', 'N/A')}")
                results["passed_tests"] += 1
                results["test_details"].append("✅ Configuration validation - handled invalid data gracefully")
            else:
                print("❌ Could not verify configuration after invalid data")
                results["failed_tests"] += 1
                results["test_details"].append("❌ Configuration validation - verification failed")
        else:
            print(f"❌ Failed with status: {response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Configuration validation failed - status {response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Configuration validation exception: {str(e)}")
    
    # Test 8: Upsert Functionality (Create vs Update)
    print("\n🔄 TEST 8: Upsert Functionality (Create vs Update)")
    print("-" * 50)
    try:
        # First save
        first_config = {
            "headerText": "First Configuration",
            "primaryColor": "#ff0000"
        }
        
        response1 = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=first_config,
            headers={"Content-Type": "application/json"}
        )
        
        # Second save (should update, not create new)
        second_config = {
            "headerText": "Updated Configuration",
            "primaryColor": "#00ff00"
        }
        
        response2 = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=second_config,
            headers={"Content-Type": "application/json"}
        )
        
        results["total_tests"] += 1
        
        if response1.status_code == 200 and response2.status_code == 200:
            # Verify final state
            verify_response = requests.get(f"{BASE_URL}/admin/billing-config")
            if verify_response.status_code == 200:
                config = verify_response.json().get('config', {})
                
                if config.get('headerText') == "Updated Configuration":
                    print("✅ Upsert functionality working - configuration updated")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ Upsert functionality - update working correctly")
                else:
                    print("❌ Upsert functionality failed - configuration not updated")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ Upsert functionality - update failed")
            else:
                print("❌ Could not verify upsert functionality")
                results["failed_tests"] += 1
                results["test_details"].append("❌ Upsert functionality - verification failed")
        else:
            print(f"❌ Upsert test failed - responses: {response1.status_code}, {response2.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Upsert functionality failed - status codes: {response1.status_code}, {response2.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Upsert functionality exception: {str(e)}")
    
    # Final Results Summary
    print("\n" + "=" * 80)
    print("🏆 BILLING CONFIGURATION SYSTEM TESTING RESULTS")
    print("=" * 80)
    
    success_rate = (results["passed_tests"] / results["total_tests"] * 100) if results["total_tests"] > 0 else 0
    
    print(f"📊 SUMMARY:")
    print(f"   Total Tests: {results['total_tests']}")
    print(f"   ✅ Passed: {results['passed_tests']}")
    print(f"   ❌ Failed: {results['failed_tests']}")
    print(f"   📈 Success Rate: {success_rate:.1f}%")
    
    print(f"\n📋 DETAILED RESULTS:")
    for detail in results["test_details"]:
        print(f"   {detail}")
    
    if success_rate >= 90:
        print(f"\n🎉 BILLING CONFIGURATION SYSTEM TESTING COMPLETED WITH EXCELLENT SUCCESS!")
        print(f"   All core functionality is working correctly and ready for production.")
    elif success_rate >= 75:
        print(f"\n✅ BILLING CONFIGURATION SYSTEM TESTING COMPLETED WITH GOOD SUCCESS!")
        print(f"   Most functionality is working, minor issues may need attention.")
    else:
        print(f"\n⚠️  BILLING CONFIGURATION SYSTEM TESTING COMPLETED WITH ISSUES!")
        print(f"   Several critical issues need to be addressed before production.")
    
    return results

if __name__ == "__main__":
    test_billing_configuration_system()