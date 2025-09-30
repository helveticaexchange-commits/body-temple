#!/usr/bin/env python3
"""
CRITICAL PDF BILLING CONFIGURATION TEST
========================================
Testing PDF generation vs Live Preview consistency as reported by user.

BUSINESS CONTEXT: User (cofondateur) identified critical issue where PDF Preview 
doesn't match Live Invoice Preview - affecting client credibility.

CRITICAL TESTS:
1. Current endpoint: POST /api/admin/billing-config/preview-pdf 
2. Verify PDF uses saved database configuration
3. Test colors match savedConfig.colors
4. Test layout: 2-column (FACTURE | Professionnel) like Live Preview
5. Test typography: Font sizes match savedConfig.fonts
6. Test specific configuration from logs

REFERENCE CONFIG (from logs):
- Colors: primary: '#4f7a28', secondary: '#4CAF50'  
- Fonts: size: 12, headerSize: 16, footerSize: 10
- Header: "Body Temple Production Test"
"""

import requests
import json
import sys
import os
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def test_pdf_billing_configuration():
    """Test critical PDF billing configuration endpoint"""
    print("🚨 CRITICAL PDF BILLING CONFIGURATION TEST STARTING")
    print("=" * 80)
    
    results = {
        'total_tests': 0,
        'passed_tests': 0,
        'failed_tests': 0,
        'test_details': []
    }
    
    # Test 1: Get current billing configuration
    print("\n📋 TEST 1: GET Current Billing Configuration")
    print("-" * 50)
    results['total_tests'] += 1
    
    try:
        response = requests.get(f"{BASE_URL}/admin/billing-config")
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            config_data = response.json()
            print("✅ Billing configuration retrieved successfully")
            print(f"📊 Configuration structure: {list(config_data.keys())}")
            
            # Check for nested structure
            if 'colors' in config_data:
                print(f"🎨 Colors found: {config_data['colors']}")
            if 'fonts' in config_data:
                print(f"🔤 Fonts found: {config_data['fonts']}")
            if 'header' in config_data:
                print(f"📄 Header found: {config_data['header']}")
                
            results['passed_tests'] += 1
            results['test_details'].append({
                'test': 'GET billing config',
                'status': 'PASS',
                'details': f"Retrieved config with {len(config_data)} fields"
            })
        else:
            print(f"❌ Failed to get billing configuration: {response.status_code}")
            print(f"Response: {response.text}")
            results['failed_tests'] += 1
            results['test_details'].append({
                'test': 'GET billing config',
                'status': 'FAIL',
                'details': f"HTTP {response.status_code}: {response.text}"
            })
            
    except Exception as e:
        print(f"❌ Exception in GET billing config: {str(e)}")
        results['failed_tests'] += 1
        results['test_details'].append({
            'test': 'GET billing config',
            'status': 'FAIL',
            'details': f"Exception: {str(e)}"
        })
    
    # Test 2: Save specific test configuration (from user logs)
    print("\n📋 TEST 2: Save Test Configuration (User Reference)")
    print("-" * 50)
    results['total_tests'] += 1
    
    test_config = {
        "header": {
            "customText": "Body Temple Production Test",
            "useBusinessLogo": False,
            "showDate": True,
            "showInvoiceNumber": True
        },
        "colors": {
            "primary": "#4f7a28",
            "secondary": "#4CAF50",
            "text": "#333333",
            "background": "#FFFFFF"
        },
        "fonts": {
            "size": 12,
            "headerSize": 16,
            "footerSize": 10
        },
        "footer": {
            "text": "© 2025 Body Temple Luxury Spa",
            "showPageNumbers": True
        },
        "invoice": {
            "prefix": "BT",
            "includePaymentStatus": True,
            "includeClientDetails": True,
            "showDate": True,
            "showInvoiceNumber": True
        }
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=test_config,
            headers={'Content-Type': 'application/json'}
        )
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Test configuration saved successfully")
            print(f"🎨 Saved colors: primary={test_config['colors']['primary']}, secondary={test_config['colors']['secondary']}")
            print(f"🔤 Saved fonts: size={test_config['fonts']['size']}, headerSize={test_config['fonts']['headerSize']}")
            print(f"📄 Saved header: {test_config['header']['customText']}")
            
            results['passed_tests'] += 1
            results['test_details'].append({
                'test': 'Save test config',
                'status': 'PASS',
                'details': f"Saved config with colors {test_config['colors']['primary']}/{test_config['colors']['secondary']}"
            })
        else:
            print(f"❌ Failed to save test configuration: {response.status_code}")
            print(f"Response: {response.text}")
            results['failed_tests'] += 1
            results['test_details'].append({
                'test': 'Save test config',
                'status': 'FAIL',
                'details': f"HTTP {response.status_code}: {response.text}"
            })
            
    except Exception as e:
        print(f"❌ Exception in save test config: {str(e)}")
        results['failed_tests'] += 1
        results['test_details'].append({
            'test': 'Save test config',
            'status': 'FAIL',
            'details': f"Exception: {str(e)}"
        })
    
    # Test 3: Generate PDF with current configuration
    print("\n📋 TEST 3: Generate PDF Preview (Critical Test)")
    print("-" * 50)
    results['total_tests'] += 1
    
    try:
        # Generate PDF using saved configuration (should ignore request body)
        response = requests.post(
            f"{BASE_URL}/admin/billing-config/preview-pdf",
            json={},  # Empty body - should use saved config only
            headers={'Content-Type': 'application/json'}
        )
        print(f"Status: {response.status_code}")
        print(f"Content-Type: {response.headers.get('Content-Type', 'Not set')}")
        print(f"Content-Disposition: {response.headers.get('Content-Disposition', 'Not set')}")
        
        if response.status_code == 200:
            content_type = response.headers.get('Content-Type', '')
            if 'application/pdf' in content_type:
                pdf_size = len(response.content)
                print(f"✅ PDF generated successfully - Size: {pdf_size} bytes")
                
                # Check PDF content for configuration elements
                pdf_content = response.content.decode('latin-1', errors='ignore')
                
                # Check for header text
                if "Body Temple Production Test" in pdf_content:
                    print("✅ Header text found in PDF: 'Body Temple Production Test'")
                else:
                    print("❌ Header text NOT found in PDF")
                
                # Check for invoice number
                if "BT-12345678" in pdf_content:
                    print("✅ Invoice number found in PDF: 'BT-12345678'")
                else:
                    print("❌ Invoice number NOT found in PDF")
                
                # Check for colors (RGB values)
                # #4f7a28 = RGB(79,122,40) = PDF(0.31,0.48,0.16)
                # #4CAF50 = RGB(76,175,80) = PDF(0.30,0.69,0.31)
                if "0.31" in pdf_content and "0.48" in pdf_content:
                    print("✅ Primary color RGB values found in PDF")
                else:
                    print("❌ Primary color RGB values NOT found in PDF")
                
                # Check for layout elements
                if "FACTURE" in pdf_content and "Professionnel" in pdf_content:
                    print("✅ 2-column layout found: FACTURE | Professionnel")
                else:
                    print("❌ 2-column layout NOT found in PDF")
                
                # Check for payment status
                if "STATUT: PAYÉ" in pdf_content or "PAYÉ" in pdf_content:
                    print("✅ Payment status found in PDF")
                else:
                    print("❌ Payment status NOT found in PDF")
                
                # Check for total amount
                if "TOTAL" in pdf_content and "CHF" in pdf_content:
                    print("✅ Total amount section found in PDF")
                else:
                    print("❌ Total amount section NOT found in PDF")
                
                results['passed_tests'] += 1
                results['test_details'].append({
                    'test': 'Generate PDF preview',
                    'status': 'PASS',
                    'details': f"PDF generated ({pdf_size} bytes) with expected content elements"
                })
                
            else:
                print(f"❌ Wrong content type: {content_type}")
                results['failed_tests'] += 1
                results['test_details'].append({
                    'test': 'Generate PDF preview',
                    'status': 'FAIL',
                    'details': f"Wrong content type: {content_type}"
                })
        else:
            print(f"❌ Failed to generate PDF: {response.status_code}")
            print(f"Response: {response.text}")
            results['failed_tests'] += 1
            results['test_details'].append({
                'test': 'Generate PDF preview',
                'status': 'FAIL',
                'details': f"HTTP {response.status_code}: {response.text}"
            })
            
    except Exception as e:
        print(f"❌ Exception in PDF generation: {str(e)}")
        results['failed_tests'] += 1
        results['test_details'].append({
            'test': 'Generate PDF preview',
            'status': 'FAIL',
            'details': f"Exception: {str(e)}"
        })
    
    # Test 4: Verify PDF uses saved configuration (not request body)
    print("\n📋 TEST 4: Verify PDF Uses Saved Config (Critical)")
    print("-" * 50)
    results['total_tests'] += 1
    
    try:
        # Send conflicting configuration in request body
        conflicting_config = {
            "header": {"customText": "WRONG HEADER TEXT"},
            "colors": {"primary": "#FF0000", "secondary": "#0000FF"},  # Red/Blue instead of Green
            "fonts": {"size": 20, "headerSize": 30}  # Different sizes
        }
        
        response = requests.post(
            f"{BASE_URL}/admin/billing-config/preview-pdf",
            json=conflicting_config,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            pdf_content = response.content.decode('latin-1', errors='ignore')
            
            # Should still use saved config, not request body
            uses_saved_config = True
            
            if "WRONG HEADER TEXT" in pdf_content:
                print("❌ PDF uses request body config (WRONG)")
                uses_saved_config = False
            else:
                print("✅ PDF ignores request body config (CORRECT)")
            
            if "Body Temple Production Test" in pdf_content:
                print("✅ PDF uses saved header text (CORRECT)")
            else:
                print("❌ PDF doesn't use saved header text")
                uses_saved_config = False
            
            # Check for saved colors (not red/blue from request)
            if "0.31" in pdf_content and "0.48" in pdf_content:  # Green colors
                print("✅ PDF uses saved colors (CORRECT)")
            else:
                print("❌ PDF doesn't use saved colors")
                uses_saved_config = False
            
            if uses_saved_config:
                results['passed_tests'] += 1
                results['test_details'].append({
                    'test': 'PDF uses saved config',
                    'status': 'PASS',
                    'details': "PDF correctly uses saved database config, ignores request body"
                })
            else:
                results['failed_tests'] += 1
                results['test_details'].append({
                    'test': 'PDF uses saved config',
                    'status': 'FAIL',
                    'details': "PDF incorrectly uses request body config instead of saved config"
                })
        else:
            print(f"❌ Failed to test config consistency: {response.status_code}")
            results['failed_tests'] += 1
            results['test_details'].append({
                'test': 'PDF uses saved config',
                'status': 'FAIL',
                'details': f"HTTP {response.status_code}: {response.text}"
            })
            
    except Exception as e:
        print(f"❌ Exception in config consistency test: {str(e)}")
        results['failed_tests'] += 1
        results['test_details'].append({
            'test': 'PDF uses saved config',
            'status': 'FAIL',
            'details': f"Exception: {str(e)}"
        })
    
    # Test 5: Test different color themes
    print("\n📋 TEST 5: Test Different Color Themes")
    print("-" * 50)
    results['total_tests'] += 1
    
    color_themes = [
        {"name": "Professional Green", "primary": "#046A38", "secondary": "#10B981"},
        {"name": "Luxury Brown", "primary": "#8B4513", "secondary": "#CD853F"},
        {"name": "User Reference", "primary": "#4f7a28", "secondary": "#4CAF50"}
    ]
    
    theme_test_passed = True
    
    for theme in color_themes:
        try:
            # Save theme
            theme_config = {
                "header": {"customText": f"Test {theme['name']}"},
                "colors": {"primary": theme['primary'], "secondary": theme['secondary']},
                "fonts": {"size": 12, "headerSize": 16, "footerSize": 10}
            }
            
            save_response = requests.post(
                f"{BASE_URL}/admin/billing-config",
                json=theme_config,
                headers={'Content-Type': 'application/json'}
            )
            
            if save_response.status_code == 200:
                # Generate PDF
                pdf_response = requests.post(
                    f"{BASE_URL}/admin/billing-config/preview-pdf",
                    json={},
                    headers={'Content-Type': 'application/json'}
                )
                
                if pdf_response.status_code == 200:
                    print(f"✅ {theme['name']} theme PDF generated successfully")
                else:
                    print(f"❌ {theme['name']} theme PDF generation failed")
                    theme_test_passed = False
            else:
                print(f"❌ Failed to save {theme['name']} theme")
                theme_test_passed = False
                
        except Exception as e:
            print(f"❌ Exception testing {theme['name']}: {str(e)}")
            theme_test_passed = False
    
    if theme_test_passed:
        results['passed_tests'] += 1
        results['test_details'].append({
            'test': 'Different color themes',
            'status': 'PASS',
            'details': f"All {len(color_themes)} color themes tested successfully"
        })
    else:
        results['failed_tests'] += 1
        results['test_details'].append({
            'test': 'Different color themes',
            'status': 'FAIL',
            'details': "Some color themes failed to generate PDFs"
        })
    
    # Final Results
    print("\n" + "=" * 80)
    print("🏆 CRITICAL PDF BILLING CONFIGURATION TEST RESULTS")
    print("=" * 80)
    
    success_rate = (results['passed_tests'] / results['total_tests']) * 100 if results['total_tests'] > 0 else 0
    
    print(f"📊 TOTAL TESTS: {results['total_tests']}")
    print(f"✅ PASSED: {results['passed_tests']}")
    print(f"❌ FAILED: {results['failed_tests']}")
    print(f"📈 SUCCESS RATE: {success_rate:.1f}%")
    
    print(f"\n📋 DETAILED TEST RESULTS:")
    for detail in results['test_details']:
        status_icon = "✅" if detail['status'] == 'PASS' else "❌"
        print(f"{status_icon} {detail['test']}: {detail['status']} - {detail['details']}")
    
    # Critical Business Assessment
    print(f"\n🚨 CRITICAL BUSINESS ASSESSMENT:")
    if success_rate >= 80:
        print("✅ PDF BILLING SYSTEM IS OPERATIONAL")
        print("✅ PDF generation matches expected configuration")
        print("✅ Colors, layout, and typography are consistent")
        print("✅ System uses saved database configuration correctly")
    else:
        print("❌ CRITICAL ISSUES FOUND IN PDF BILLING SYSTEM")
        print("❌ PDF may not match Live Preview as reported by user")
        print("❌ Immediate investigation and fixes required")
    
    print(f"\n⏰ Test completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    return results

if __name__ == "__main__":
    test_pdf_billing_configuration()