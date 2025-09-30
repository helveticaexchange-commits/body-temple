#!/usr/bin/env python3
"""
URGENT PRODUCTION TEST - BILLING CONFIGURATION SAVE AND PDF PREVIEW
Testing critical functions that user reports are broken:
1. Save Configuration Function (POST /api/admin/billing-config)
2. PDF Preview Generation (POST /api/admin/billing-config/preview-pdf)
3. End-to-End Production Test
"""

import requests
import json
import time
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

def test_billing_config_save():
    """Test POST /api/admin/billing-config with nested structure"""
    print("🔧 TESTING BILLING CONFIGURATION SAVE...")
    
    # Test configuration with nested structure
    test_config = {
        "header": {
            "useBusinessLogo": False,
            "logoUrl": "https://example.com/custom-logo.png",
            "customText": "Custom Spa Branding Test",
            "showDate": True,
            "showInvoiceNumber": True
        },
        "watermark": {
            "enabled": True,
            "imageUrl": "https://example.com/watermark.png",
            "opacity": 0.2,
            "position": "center"
        },
        "footer": {
            "text": "© 2025 Custom Test Footer - Test Address, Tel: +41 22 999 88 77",
            "imageUrl": "",
            "showPageNumbers": True
        },
        "colors": {
            "primary": "#FF5722",
            "secondary": "#4CAF50",
            "text": "#333333",
            "background": "#FFFFFF"
        },
        "fonts": {
            "family": "Arial, sans-serif",
            "size": 14,
            "headerSize": 18,
            "footerSize": 11
        },
        "invoice": {
            "prefix": "TEST",
            "includeClientDetails": True,
            "includePaymentStatus": True,
            "includeQRCode": False
        }
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/admin/billing-config",
            json=test_config,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print("✅ BILLING CONFIGURATION SAVE: SUCCESS")
                return True
            else:
                print("❌ BILLING CONFIGURATION SAVE: Failed - No success flag")
                return False
        else:
            print(f"❌ BILLING CONFIGURATION SAVE: Failed with status {response.status_code}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ BILLING CONFIGURATION SAVE: TIMEOUT - Infinite loading issue confirmed!")
        return False
    except Exception as e:
        print(f"❌ BILLING CONFIGURATION SAVE: Error - {str(e)}")
        return False

def test_billing_config_get():
    """Test GET /api/admin/billing-config to verify save worked"""
    print("📖 TESTING BILLING CONFIGURATION RETRIEVAL...")
    
    try:
        response = requests.get(
            f"{API_BASE}/admin/billing-config",
            timeout=15
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            config = data.get('config', {})
            
            # Check if our test values are present
            header = config.get('header', {})
            colors = config.get('colors', {})
            invoice = config.get('invoice', {})
            
            print(f"Header customText: {header.get('customText')}")
            print(f"Primary color: {colors.get('primary')}")
            print(f"Invoice prefix: {invoice.get('prefix')}")
            
            if (header.get('customText') == 'Custom Spa Branding Test' and 
                colors.get('primary') == '#FF5722' and 
                invoice.get('prefix') == 'TEST'):
                print("✅ BILLING CONFIGURATION GET: SUCCESS - Configuration persisted correctly")
                return True
            else:
                print("⚠️ BILLING CONFIGURATION GET: Configuration not fully persisted")
                return False
        else:
            print(f"❌ BILLING CONFIGURATION GET: Failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ BILLING CONFIGURATION GET: Error - {str(e)}")
        return False

def test_pdf_preview_generation():
    """Test POST /api/admin/billing-config/preview-pdf"""
    print("📄 TESTING PDF PREVIEW GENERATION...")
    
    try:
        # Empty body since PDF should use saved configuration
        response = requests.post(
            f"{API_BASE}/admin/billing-config/preview-pdf",
            json={},
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Content-Type: {response.headers.get('Content-Type')}")
        print(f"Content-Disposition: {response.headers.get('Content-Disposition')}")
        print(f"Response Size: {len(response.content)} bytes")
        
        if response.status_code == 200:
            content_type = response.headers.get('Content-Type', '')
            content_disposition = response.headers.get('Content-Disposition', '')
            
            if 'application/pdf' in content_type:
                # Check if it's a valid PDF
                pdf_content = response.content
                if pdf_content.startswith(b'%PDF'):
                    print("✅ PDF PREVIEW GENERATION: SUCCESS - Valid PDF generated")
                    
                    # Check if custom values appear in PDF
                    pdf_text = pdf_content.decode('latin-1', errors='ignore')
                    if 'Custom Spa Branding Test' in pdf_text and 'TEST-' in pdf_text:
                        print("✅ PDF PREVIEW GENERATION: Custom configuration applied correctly")
                        return True
                    else:
                        print("⚠️ PDF PREVIEW GENERATION: PDF generated but custom config not applied")
                        return False
                else:
                    print("❌ PDF PREVIEW GENERATION: Invalid PDF format")
                    return False
            else:
                print(f"❌ PDF PREVIEW GENERATION: Wrong content type - {content_type}")
                return False
        else:
            print(f"❌ PDF PREVIEW GENERATION: Failed with status {response.status_code}")
            print(f"Error response: {response.text}")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ PDF PREVIEW GENERATION: TIMEOUT - Server not responding!")
        return False
    except Exception as e:
        print(f"❌ PDF PREVIEW GENERATION: Error - {str(e)}")
        return False

def test_pdf_download_mechanism():
    """Test that PDF downloads properly"""
    print("💾 TESTING PDF DOWNLOAD MECHANISM...")
    
    try:
        response = requests.post(
            f"{API_BASE}/admin/billing-config/preview-pdf",
            json={},
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if response.status_code == 200:
            content_disposition = response.headers.get('Content-Disposition', '')
            
            if 'attachment' in content_disposition and 'filename=' in content_disposition:
                # Extract filename
                filename_part = content_disposition.split('filename=')[1]
                filename = filename_part.strip('"')
                
                print(f"✅ PDF DOWNLOAD: Proper download headers - filename: {filename}")
                
                # Check filename format
                if filename.startswith('invoice-preview-') and filename.endswith('.pdf'):
                    print("✅ PDF DOWNLOAD: Correct filename format")
                    return True
                else:
                    print(f"⚠️ PDF DOWNLOAD: Unexpected filename format - {filename}")
                    return False
            else:
                print("❌ PDF DOWNLOAD: Missing download headers")
                return False
        else:
            print("❌ PDF DOWNLOAD: PDF generation failed")
            return False
            
    except Exception as e:
        print(f"❌ PDF DOWNLOAD: Error - {str(e)}")
        return False

def test_end_to_end_production():
    """End-to-end test: Save config -> Generate PDF -> Verify"""
    print("🔄 TESTING END-TO-END PRODUCTION WORKFLOW...")
    
    # Step 1: Save a specific configuration
    production_config = {
        "header": {
            "useBusinessLogo": True,
            "logoUrl": "",
            "customText": "Body Temple Production Test",
            "showDate": True,
            "showInvoiceNumber": True
        },
        "watermark": {
            "enabled": False,
            "imageUrl": "",
            "opacity": 0.1,
            "position": "center"
        },
        "footer": {
            "text": "© 2025 Body Temple Production - Chemin Louis-Hubert 2, 1213 Petit-Lancy",
            "imageUrl": "",
            "showPageNumbers": True
        },
        "colors": {
            "primary": "#1E2A38",
            "secondary": "#4CAF50",
            "text": "#333333",
            "background": "#FFFFFF"
        },
        "fonts": {
            "family": "Helvetica Neue, Arial, sans-serif",
            "size": 12,
            "headerSize": 16,
            "footerSize": 10
        },
        "invoice": {
            "prefix": "BT",
            "includeClientDetails": True,
            "includePaymentStatus": True,
            "includeQRCode": True
        }
    }
    
    try:
        # Step 1: Save configuration
        print("Step 1: Saving production configuration...")
        save_response = requests.post(
            f"{API_BASE}/admin/billing-config",
            json=production_config,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if save_response.status_code != 200:
            print(f"❌ END-TO-END: Save failed with status {save_response.status_code}")
            return False
        
        print("✅ Step 1: Configuration saved")
        
        # Step 2: Generate PDF immediately after
        print("Step 2: Generating PDF with saved configuration...")
        pdf_response = requests.post(
            f"{API_BASE}/admin/billing-config/preview-pdf",
            json={},
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if pdf_response.status_code != 200:
            print(f"❌ END-TO-END: PDF generation failed with status {pdf_response.status_code}")
            return False
        
        print("✅ Step 2: PDF generated")
        
        # Step 3: Verify PDF contains saved configuration
        pdf_content = pdf_response.content.decode('latin-1', errors='ignore')
        
        if 'Body Temple Production Test' in pdf_content and 'BT-' in pdf_content:
            print("✅ Step 3: PDF reflects saved configuration")
            print("✅ END-TO-END PRODUCTION TEST: SUCCESS")
            return True
        else:
            print("❌ Step 3: PDF does not reflect saved configuration")
            return False
            
    except requests.exceptions.Timeout:
        print("❌ END-TO-END: TIMEOUT during production workflow")
        return False
    except Exception as e:
        print(f"❌ END-TO-END: Error - {str(e)}")
        return False

def main():
    """Run all critical billing configuration tests"""
    print("=" * 80)
    print("🚨 URGENT PRODUCTION TEST - BILLING CONFIGURATION SYSTEM")
    print("Testing critical functions reported broken by user")
    print("=" * 80)
    
    test_results = []
    
    # Test 1: Save Configuration Function
    print("\n" + "=" * 50)
    print("TEST 1: SAVE CONFIGURATION FUNCTION")
    print("=" * 50)
    result1 = test_billing_config_save()
    test_results.append(("Save Configuration", result1))
    
    # Test 2: Verify Configuration Persistence
    print("\n" + "=" * 50)
    print("TEST 2: CONFIGURATION PERSISTENCE")
    print("=" * 50)
    result2 = test_billing_config_get()
    test_results.append(("Configuration Persistence", result2))
    
    # Test 3: PDF Preview Generation
    print("\n" + "=" * 50)
    print("TEST 3: PDF PREVIEW GENERATION")
    print("=" * 50)
    result3 = test_pdf_preview_generation()
    test_results.append(("PDF Preview Generation", result3))
    
    # Test 4: PDF Download Mechanism
    print("\n" + "=" * 50)
    print("TEST 4: PDF DOWNLOAD MECHANISM")
    print("=" * 50)
    result4 = test_pdf_download_mechanism()
    test_results.append(("PDF Download Mechanism", result4))
    
    # Test 5: End-to-End Production Test
    print("\n" + "=" * 50)
    print("TEST 5: END-TO-END PRODUCTION TEST")
    print("=" * 50)
    result5 = test_end_to_end_production()
    test_results.append(("End-to-End Production", result5))
    
    # Summary
    print("\n" + "=" * 80)
    print("🏆 CRITICAL BILLING CONFIGURATION TEST RESULTS")
    print("=" * 80)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:<30} {status}")
        if result:
            passed += 1
    
    success_rate = (passed / total) * 100
    print(f"\nSUCCESS RATE: {passed}/{total} ({success_rate:.1f}%)")
    
    if success_rate == 100:
        print("\n🎉 ALL CRITICAL FUNCTIONS WORKING - PRODUCTION READY!")
    elif success_rate >= 80:
        print("\n⚠️ MOST FUNCTIONS WORKING - MINOR ISSUES DETECTED")
    else:
        print("\n🚨 CRITICAL ISSUES DETECTED - IMMEDIATE ATTENTION REQUIRED!")
    
    print("\n" + "=" * 80)
    
    return success_rate >= 80

if __name__ == "__main__":
    main()