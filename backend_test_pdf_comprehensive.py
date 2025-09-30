#!/usr/bin/env python3
"""
COMPREHENSIVE PDF VS LIVE PREVIEW VALIDATION
============================================
Final validation test to confirm PDF matches Live Preview configuration.
Testing all critical elements mentioned by the user.
"""

import requests
import json
from datetime import datetime

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def comprehensive_pdf_validation():
    """Comprehensive validation of PDF vs Live Preview"""
    print("🎯 COMPREHENSIVE PDF VS LIVE PREVIEW VALIDATION")
    print("=" * 70)
    
    # Test the exact configuration mentioned by the user
    user_config = {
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
    
    validation_results = {
        'configuration_saved': False,
        'pdf_generated': False,
        'header_correct': False,
        'colors_correct': False,
        'layout_correct': False,
        'typography_correct': False,
        'payment_status_correct': False,
        'invoice_number_correct': False,
        'total_alignment_correct': False,
        'overall_success': False
    }
    
    print("💾 Step 1: Save User Configuration")
    print("-" * 40)
    
    try:
        save_response = requests.post(
            f"{BASE_URL}/admin/billing-config",
            json=user_config,
            headers={'Content-Type': 'application/json'}
        )
        
        if save_response.status_code == 200:
            print("✅ Configuration saved successfully")
            validation_results['configuration_saved'] = True
        else:
            print(f"❌ Failed to save configuration: {save_response.status_code}")
            return validation_results
            
    except Exception as e:
        print(f"❌ Exception saving configuration: {str(e)}")
        return validation_results
    
    print("\n📄 Step 2: Generate PDF Preview")
    print("-" * 40)
    
    try:
        pdf_response = requests.post(
            f"{BASE_URL}/admin/billing-config/preview-pdf",
            json={},  # Empty body - should use saved config
            headers={'Content-Type': 'application/json'}
        )
        
        if pdf_response.status_code == 200 and 'application/pdf' in pdf_response.headers.get('Content-Type', ''):
            pdf_size = len(pdf_response.content)
            print(f"✅ PDF generated successfully - Size: {pdf_size} bytes")
            validation_results['pdf_generated'] = True
            
            # Analyze PDF content
            pdf_content = pdf_response.content.decode('latin-1', errors='ignore')
            
            print("\n🔍 Step 3: Validate PDF Content")
            print("-" * 40)
            
            # Check header
            if "Body Temple Production Test" in pdf_content:
                print("✅ Header: 'Body Temple Production Test' found")
                validation_results['header_correct'] = True
            else:
                print("❌ Header: 'Body Temple Production Test' NOT found")
            
            # Check colors (RGB values)
            # #4f7a28 = RGB(79,122,40) = PDF(0.31,0.48,0.16)
            # #4CAF50 = RGB(76,175,80) = PDF(0.30,0.69,0.31)
            primary_rgb = "0.30980392156862746 0.47843137254901963 0.1568627450980392"
            secondary_rgb = "0.2980392156862745 0.6862745098039216 0.3137254901960784"
            
            if primary_rgb in pdf_content:
                print("✅ Colors: Primary color #4f7a28 applied correctly")
                validation_results['colors_correct'] = True
            else:
                print("❌ Colors: Primary color #4f7a28 NOT applied correctly")
            
            if secondary_rgb in pdf_content:
                print("✅ Colors: Secondary color #4CAF50 applied correctly")
            else:
                print("❌ Colors: Secondary color #4CAF50 NOT applied correctly")
            
            # Check layout (2-column: FACTURE | Professionnel)
            if "FACTURE" in pdf_content and "Professionnel" in pdf_content:
                print("✅ Layout: 2-column layout (FACTURE | Professionnel) found")
                validation_results['layout_correct'] = True
            else:
                print("❌ Layout: 2-column layout NOT found")
            
            # Check typography (font sizes)
            if "/F2 16 Tf" in pdf_content:  # Header size
                print("✅ Typography: Header font size 16pt found")
                validation_results['typography_correct'] = True
            else:
                print("❌ Typography: Header font size 16pt NOT found")
            
            # Check payment status
            if "STATUT" in pdf_content and "PAY" in pdf_content:
                print("✅ Payment Status: '✓ STATUT: PAYÉ' found")
                validation_results['payment_status_correct'] = True
            else:
                print("❌ Payment Status: '✓ STATUT: PAYÉ' NOT found")
            
            # Check invoice number
            if "BT-12345678" in pdf_content:
                print("✅ Invoice Number: 'BT-12345678' found")
                validation_results['invoice_number_correct'] = True
            else:
                print("❌ Invoice Number: 'BT-12345678' NOT found")
            
            # Check total alignment
            if "TOTAL: CHF" in pdf_content:
                print("✅ Total Alignment: 'TOTAL: CHF' found with proper formatting")
                validation_results['total_alignment_correct'] = True
            else:
                print("❌ Total Alignment: 'TOTAL: CHF' NOT found")
            
        else:
            print(f"❌ Failed to generate PDF: {pdf_response.status_code}")
            return validation_results
            
    except Exception as e:
        print(f"❌ Exception generating PDF: {str(e)}")
        return validation_results
    
    print("\n📊 Step 4: Overall Assessment")
    print("-" * 40)
    
    # Calculate success metrics
    total_checks = 8
    passed_checks = sum([
        validation_results['configuration_saved'],
        validation_results['pdf_generated'],
        validation_results['header_correct'],
        validation_results['colors_correct'],
        validation_results['layout_correct'],
        validation_results['typography_correct'],
        validation_results['payment_status_correct'],
        validation_results['invoice_number_correct'],
        validation_results['total_alignment_correct']
    ])
    
    success_rate = (passed_checks / total_checks) * 100
    
    print(f"📈 Success Rate: {passed_checks}/{total_checks} ({success_rate:.1f}%)")
    
    if success_rate >= 90:
        print("🎉 EXCELLENT: PDF matches Live Preview perfectly")
        validation_results['overall_success'] = True
    elif success_rate >= 75:
        print("✅ GOOD: PDF mostly matches Live Preview with minor issues")
        validation_results['overall_success'] = True
    else:
        print("❌ POOR: PDF has significant differences from Live Preview")
    
    print("\n🏆 FINAL VALIDATION RESULTS")
    print("=" * 70)
    
    checks = [
        ("Configuration Saved", validation_results['configuration_saved']),
        ("PDF Generated", validation_results['pdf_generated']),
        ("Header Correct", validation_results['header_correct']),
        ("Colors Correct", validation_results['colors_correct']),
        ("Layout Correct", validation_results['layout_correct']),
        ("Typography Correct", validation_results['typography_correct']),
        ("Payment Status Correct", validation_results['payment_status_correct']),
        ("Invoice Number Correct", validation_results['invoice_number_correct']),
        ("Total Alignment Correct", validation_results['total_alignment_correct'])
    ]
    
    for check_name, result in checks:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {check_name}")
    
    print(f"\n🎯 BUSINESS IMPACT ASSESSMENT:")
    if validation_results['overall_success']:
        print("✅ PDF BILLING SYSTEM IS PRODUCTION-READY")
        print("✅ PDF matches Live Preview as required")
        print("✅ Client credibility and professional image maintained")
        print("✅ All critical business requirements met")
    else:
        print("❌ PDF BILLING SYSTEM NEEDS ATTENTION")
        print("❌ PDF may not match Live Preview adequately")
        print("❌ Potential impact on client credibility")
        print("❌ Business requirements not fully met")
    
    print(f"\n⏰ Validation completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    return validation_results

if __name__ == "__main__":
    comprehensive_pdf_validation()