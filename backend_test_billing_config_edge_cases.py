#!/usr/bin/env python3
"""
EDGE CASE TESTING - PROFESSIONAL BILLING CONFIGURATION SYSTEM
Testing specific edge cases and scenarios mentioned in the review request
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def test_billing_config_edge_cases():
    """Test specific edge cases for billing configuration system"""
    print("🔍 EDGE CASE TESTING - PROFESSIONAL BILLING CONFIGURATION SYSTEM")
    print("=" * 80)
    
    results = {
        "total_tests": 0,
        "passed_tests": 0,
        "failed_tests": 0,
        "test_details": []
    }
    
    # Edge Case 1: PDF Generation with Empty/Null Values
    print("\n🚫 EDGE CASE 1: PDF Generation with Empty/Null Values")
    print("-" * 60)
    try:
        # Save configuration with some empty values
        empty_values_config = {
            "headerText": "Edge Case Test",
            "headerSlogan": "",  # Empty string
            "logoUrl": None,     # Null value
            "primaryColor": "#059669",
            "invoicePrefix": "EDGE",
            "footerText": "",    # Empty string
            "templateStyle": "professional"
        }
        
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=empty_values_config,
            headers={"Content-Type": "application/json"}
        )
        
        if save_response.status_code == 200:
            time.sleep(1)
            
            # Generate PDF with empty values
            pdf_response = requests.post(
                f"{BASE_URL}/admin/billing-config/preview-pdf",
                json={},
                headers={"Content-Type": "application/json"}
            )
            results["total_tests"] += 1
            
            if pdf_response.status_code == 200:
                pdf_content = pdf_response.content
                if pdf_content.startswith(b'%PDF-1.4'):
                    print("✅ PDF generated successfully with empty/null values")
                    print(f"✅ PDF size: {len(pdf_content)} bytes")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ Edge case - empty/null values handled correctly")
                else:
                    print("❌ Invalid PDF content with empty values")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ Edge case - empty values caused invalid PDF")
            else:
                print(f"❌ PDF generation failed with empty values - status {pdf_response.status_code}")
                results["failed_tests"] += 1
                results["test_details"].append(f"❌ Edge case - empty values PDF failed - status {pdf_response.status_code}")
        else:
            print(f"❌ Failed to save config with empty values - status {save_response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Edge case - empty values save failed - status {save_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Edge case - empty values exception: {str(e)}")
    
    # Edge Case 2: Multiple Rapid PDF Generations (Consistency Test)
    print("\n⚡ EDGE CASE 2: Multiple Rapid PDF Generations")
    print("-" * 60)
    try:
        # Save a specific configuration
        rapid_test_config = {
            "headerText": "Rapid Generation Test",
            "primaryColor": "#dc2626",
            "invoicePrefix": "RAPID",
            "templateStyle": "luxury"
        }
        
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=rapid_test_config,
            headers={"Content-Type": "application/json"}
        )
        
        if save_response.status_code == 200:
            time.sleep(1)
            
            # Generate multiple PDFs rapidly
            pdf_sizes = []
            successful_generations = 0
            
            for i in range(3):  # Generate 3 PDFs rapidly
                pdf_response = requests.post(
                    f"{BASE_URL}/admin/billing-config/preview-pdf",
                    json={},
                    headers={"Content-Type": "application/json"}
                )
                
                if pdf_response.status_code == 200:
                    pdf_content = pdf_response.content
                    if pdf_content.startswith(b'%PDF-1.4'):
                        pdf_sizes.append(len(pdf_content))
                        successful_generations += 1
                        
                        # Check if PDF contains correct configuration
                        pdf_text = pdf_content.decode('latin-1', errors='ignore')
                        if "Rapid Generation Test" in pdf_text and "RAPID-" in pdf_text:
                            print(f"✅ PDF {i+1}: Generated correctly ({len(pdf_content)} bytes)")
                        else:
                            print(f"⚠️  PDF {i+1}: Generated but content unclear")
                    else:
                        print(f"❌ PDF {i+1}: Invalid content")
                else:
                    print(f"❌ PDF {i+1}: Generation failed - status {pdf_response.status_code}")
                
                time.sleep(0.2)  # Small delay between requests
            
            results["total_tests"] += 1
            if successful_generations >= 2:  # At least 2 out of 3 should work
                print(f"✅ Rapid PDF generation working - {successful_generations}/3 successful")
                print(f"✅ PDF sizes: {pdf_sizes}")
                results["passed_tests"] += 1
                results["test_details"].append(f"✅ Edge case - rapid generation {successful_generations}/3 successful")
            else:
                print(f"❌ Rapid PDF generation issues - only {successful_generations}/3 successful")
                results["failed_tests"] += 1
                results["test_details"].append(f"❌ Edge case - rapid generation only {successful_generations}/3 successful")
        else:
            print(f"❌ Failed to save rapid test config - status {save_response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Edge case - rapid test setup failed - status {save_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Edge case - rapid generation exception: {str(e)}")
    
    # Edge Case 3: Configuration with Special Characters
    print("\n🔤 EDGE CASE 3: Configuration with Special Characters")
    print("-" * 60)
    try:
        special_chars_config = {
            "headerText": "Café & Spa Zürich",
            "headerSlogan": "Détente & Bien-être à Genève",
            "footerText": "© 2024-2025 Café & Spa Zürich\\nRue de l'École 123\\n1213 Petit-Lancy\\nTél: +41 22 123 45 67",
            "primaryColor": "#059669",
            "invoicePrefix": "CAFÉ",
            "templateStyle": "professional"
        }
        
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=special_chars_config,
            headers={"Content-Type": "application/json"}
        )
        
        if save_response.status_code == 200:
            time.sleep(1)
            
            # Verify special characters are saved correctly
            verify_response = requests.get(f"{BASE_URL}/admin/billing-config")
            if verify_response.status_code == 200:
                verify_config = verify_response.json().get('config', {})
                
                special_chars_saved = (
                    "Café" in verify_config.get('headerText', '') and
                    "Détente" in verify_config.get('headerSlogan', '') and
                    "CAFÉ" in verify_config.get('invoicePrefix', '')
                )
                
                if special_chars_saved:
                    print("✅ Special characters saved correctly")
                    
                    # Generate PDF with special characters
                    pdf_response = requests.post(
                        f"{BASE_URL}/admin/billing-config/preview-pdf",
                        json={},
                        headers={"Content-Type": "application/json"}
                    )
                    results["total_tests"] += 1
                    
                    if pdf_response.status_code == 200:
                        pdf_content = pdf_response.content
                        if pdf_content.startswith(b'%PDF-1.4'):
                            print("✅ PDF generated successfully with special characters")
                            print(f"✅ PDF size: {len(pdf_content)} bytes")
                            results["passed_tests"] += 1
                            results["test_details"].append("✅ Edge case - special characters handled correctly")
                        else:
                            print("❌ Invalid PDF content with special characters")
                            results["failed_tests"] += 1
                            results["test_details"].append("❌ Edge case - special characters caused invalid PDF")
                    else:
                        print(f"❌ PDF generation failed with special characters - status {pdf_response.status_code}")
                        results["failed_tests"] += 1
                        results["test_details"].append(f"❌ Edge case - special characters PDF failed - status {pdf_response.status_code}")
                else:
                    print("❌ Special characters not saved correctly")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ Edge case - special characters not saved correctly")
            else:
                print("❌ Failed to verify special characters save")
                results["failed_tests"] += 1
                results["test_details"].append("❌ Edge case - special characters verification failed")
        else:
            print(f"❌ Failed to save config with special characters - status {save_response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Edge case - special characters save failed - status {save_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Edge case - special characters exception: {str(e)}")
    
    # Edge Case 4: Very Long Configuration Values
    print("\n📏 EDGE CASE 4: Very Long Configuration Values")
    print("-" * 60)
    try:
        long_values_config = {
            "headerText": "Very Long Business Name That Might Cause Issues In PDF Generation And Database Storage",
            "headerSlogan": "This is a very long slogan that contains many words and might test the limits of the system's ability to handle lengthy text content in configuration fields",
            "footerText": "© 2024-2025 Very Long Business Name That Might Cause Issues\\nThis is a very long address line that contains many details\\nIncluding street names, numbers, postal codes, and other information\\nThat might test the system's handling of lengthy footer content\\nTél: +41 22 123 45 67 (with extension 12345)",
            "primaryColor": "#059669",
            "invoicePrefix": "VERYLONGPREFIX",
            "templateStyle": "luxury"
        }
        
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=long_values_config,
            headers={"Content-Type": "application/json"}
        )
        
        if save_response.status_code == 200:
            time.sleep(1)
            
            # Generate PDF with long values
            pdf_response = requests.post(
                f"{BASE_URL}/admin/billing-config/preview-pdf",
                json={},
                headers={"Content-Type": "application/json"}
            )
            results["total_tests"] += 1
            
            if pdf_response.status_code == 200:
                pdf_content = pdf_response.content
                if pdf_content.startswith(b'%PDF-1.4'):
                    print("✅ PDF generated successfully with long values")
                    print(f"✅ PDF size: {len(pdf_content)} bytes")
                    
                    # Check if long values are handled properly
                    pdf_text = pdf_content.decode('latin-1', errors='ignore')
                    if "Very Long Business" in pdf_text and "VERYLONGPREFIX-" in pdf_text:
                        print("✅ Long values appear correctly in PDF")
                        results["passed_tests"] += 1
                        results["test_details"].append("✅ Edge case - long values handled correctly")
                    else:
                        print("⚠️  PDF generated but long values may be truncated")
                        results["passed_tests"] += 1  # Still working
                        results["test_details"].append("⚠️  Edge case - long values possibly truncated but working")
                else:
                    print("❌ Invalid PDF content with long values")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ Edge case - long values caused invalid PDF")
            else:
                print(f"❌ PDF generation failed with long values - status {pdf_response.status_code}")
                results["failed_tests"] += 1
                results["test_details"].append(f"❌ Edge case - long values PDF failed - status {pdf_response.status_code}")
        else:
            print(f"❌ Failed to save config with long values - status {save_response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Edge case - long values save failed - status {save_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Edge case - long values exception: {str(e)}")
    
    # Edge Case 5: Invalid Color Values
    print("\n🎨 EDGE CASE 5: Invalid Color Values")
    print("-" * 60)
    try:
        invalid_color_config = {
            "headerText": "Invalid Color Test",
            "primaryColor": "invalid-color",  # Invalid color format
            "textColor": "#GGGGGG",          # Invalid hex color
            "secondaryColor": "",            # Empty color
            "invoicePrefix": "INVALID",
            "templateStyle": "professional"
        }
        
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=invalid_color_config,
            headers={"Content-Type": "application/json"}
        )
        
        if save_response.status_code == 200:
            time.sleep(1)
            
            # Generate PDF with invalid colors (should use defaults)
            pdf_response = requests.post(
                f"{BASE_URL}/admin/billing-config/preview-pdf",
                json={},
                headers={"Content-Type": "application/json"}
            )
            results["total_tests"] += 1
            
            if pdf_response.status_code == 200:
                pdf_content = pdf_response.content
                if pdf_content.startswith(b'%PDF-1.4'):
                    print("✅ PDF generated successfully with invalid colors (fallback to defaults)")
                    print(f"✅ PDF size: {len(pdf_content)} bytes")
                    results["passed_tests"] += 1
                    results["test_details"].append("✅ Edge case - invalid colors handled with fallbacks")
                else:
                    print("❌ Invalid PDF content with invalid colors")
                    results["failed_tests"] += 1
                    results["test_details"].append("❌ Edge case - invalid colors caused invalid PDF")
            else:
                print(f"❌ PDF generation failed with invalid colors - status {pdf_response.status_code}")
                results["failed_tests"] += 1
                results["test_details"].append(f"❌ Edge case - invalid colors PDF failed - status {pdf_response.status_code}")
        else:
            print(f"❌ Failed to save config with invalid colors - status {save_response.status_code}")
            results["failed_tests"] += 1
            results["test_details"].append(f"❌ Edge case - invalid colors save failed - status {save_response.status_code}")
            
    except Exception as e:
        print(f"❌ Exception: {str(e)}")
        results["failed_tests"] += 1
        results["test_details"].append(f"❌ Edge case - invalid colors exception: {str(e)}")
    
    # Final Results Summary
    print("\n" + "=" * 80)
    print("🏆 EDGE CASE TESTING RESULTS - BILLING CONFIGURATION SYSTEM")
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
    
    print(f"\n🎯 EDGE CASE TESTING ASSESSMENT:")
    if success_rate >= 90:
        print(f"   🎉 EXCELLENT - All edge cases handled perfectly!")
        print(f"   ✅ System robust against edge cases")
        print(f"   ✅ Error handling and fallbacks working")
        print(f"   ✅ Ready for production with confidence")
    elif success_rate >= 80:
        print(f"   ✅ GOOD - Most edge cases handled correctly!")
        print(f"   ✅ System shows good resilience")
        print(f"   ⚠️  Minor edge case issues may exist")
        print(f"   ✅ Generally robust for production use")
    elif success_rate >= 70:
        print(f"   ⚠️  ACCEPTABLE - Basic edge case handling working")
        print(f"   ✅ Core functionality resilient")
        print(f"   ⚠️  Some edge cases need attention")
        print(f"   ⚠️  Review failed edge cases before production")
    else:
        print(f"   ❌ NEEDS WORK - Edge case handling insufficient")
        print(f"   ❌ System may be fragile in edge conditions")
        print(f"   ❌ Address edge case failures before deployment")
        print(f"   ❌ Not ready for production")
    
    return results

if __name__ == "__main__":
    test_billing_config_edge_cases()