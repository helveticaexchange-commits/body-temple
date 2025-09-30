#!/usr/bin/env python3
"""
DETAILED PDF CONTENT ANALYSIS
=============================
Deep dive into PDF content to identify specific issues with colors and payment status.
"""

import requests
import json
import re
from datetime import datetime

BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"

def analyze_pdf_content():
    """Analyze PDF content in detail"""
    print("🔍 DETAILED PDF CONTENT ANALYSIS")
    print("=" * 60)
    
    # First, save the test configuration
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
    
    # Save configuration
    print("💾 Saving test configuration...")
    save_response = requests.post(
        f"{BASE_URL}/admin/billing-config",
        json=test_config,
        headers={'Content-Type': 'application/json'}
    )
    print(f"Save status: {save_response.status_code}")
    
    # Generate PDF
    print("\n📄 Generating PDF...")
    pdf_response = requests.post(
        f"{BASE_URL}/admin/billing-config/preview-pdf",
        json={},
        headers={'Content-Type': 'application/json'}
    )
    
    if pdf_response.status_code == 200:
        pdf_content = pdf_response.content.decode('latin-1', errors='ignore')
        print(f"✅ PDF generated - Size: {len(pdf_response.content)} bytes")
        
        print("\n🔍 ANALYZING PDF CONTENT:")
        print("-" * 40)
        
        # Extract all text content
        print("📝 TEXT CONTENT FOUND:")
        text_matches = re.findall(r'\((.*?)\) Tj', pdf_content)
        for i, text in enumerate(text_matches, 1):
            print(f"  {i:2d}. '{text}'")
        
        print("\n🎨 COLOR ANALYSIS:")
        # Look for RGB color values
        rgb_matches = re.findall(r'(\d+\.?\d*)\s+(\d+\.?\d*)\s+(\d+\.?\d*)\s+rg', pdf_content)
        for i, (r, g, b) in enumerate(rgb_matches, 1):
            # Convert back to hex for verification
            r_hex = int(float(r) * 255)
            g_hex = int(float(g) * 255)
            b_hex = int(float(b) * 255)
            hex_color = f"#{r_hex:02x}{g_hex:02x}{b_hex:02x}"
            print(f"  Color {i}: RGB({r}, {g}, {b}) = {hex_color}")
        
        print("\n🔤 FONT ANALYSIS:")
        font_matches = re.findall(r'/F\d+\s+(\d+)\s+Tf', pdf_content)
        for i, size in enumerate(font_matches, 1):
            print(f"  Font size {i}: {size}pt")
        
        print("\n📋 SPECIFIC CHECKS:")
        
        # Check for expected colors
        # #4f7a28 = RGB(79,122,40) = PDF(0.31,0.48,0.16)
        expected_primary_r = 79/255  # ≈ 0.31
        expected_primary_g = 122/255  # ≈ 0.48
        expected_primary_b = 40/255   # ≈ 0.16
        
        # #4CAF50 = RGB(76,175,80) = PDF(0.30,0.69,0.31)
        expected_secondary_r = 76/255   # ≈ 0.30
        expected_secondary_g = 175/255  # ≈ 0.69
        expected_secondary_b = 80/255   # ≈ 0.31
        
        primary_found = False
        secondary_found = False
        
        for r, g, b in rgb_matches:
            r_val, g_val, b_val = float(r), float(g), float(b)
            
            # Check primary color (with tolerance)
            if (abs(r_val - expected_primary_r) < 0.02 and 
                abs(g_val - expected_primary_g) < 0.02 and 
                abs(b_val - expected_primary_b) < 0.02):
                primary_found = True
                print(f"  ✅ Primary color found: RGB({r}, {g}, {b})")
            
            # Check secondary color (with tolerance)
            if (abs(r_val - expected_secondary_r) < 0.02 and 
                abs(g_val - expected_secondary_g) < 0.02 and 
                abs(b_val - expected_secondary_b) < 0.02):
                secondary_found = True
                print(f"  ✅ Secondary color found: RGB({r}, {g}, {b})")
        
        if not primary_found:
            print(f"  ❌ Primary color NOT found (expected: {expected_primary_r:.2f}, {expected_primary_g:.2f}, {expected_primary_b:.2f})")
        
        if not secondary_found:
            print(f"  ❌ Secondary color NOT found (expected: {expected_secondary_r:.2f}, {expected_secondary_g:.2f}, {expected_secondary_b:.2f})")
        
        # Check for payment status
        payment_status_found = any("STATUT" in text or "PAYÉ" in text for text in text_matches)
        if payment_status_found:
            print("  ✅ Payment status found")
        else:
            print("  ❌ Payment status NOT found")
        
        # Check for specific layout elements
        layout_elements = {
            "Header": any("Body Temple Production Test" in text for text in text_matches),
            "Invoice Number": any("BT-12345678" in text for text in text_matches),
            "FACTURE": any("FACTURE" in text for text in text_matches),
            "Professionnel": any("Professionnel" in text for text in text_matches),
            "TOTAL": any("TOTAL" in text for text in text_matches),
            "CHF": any("CHF" in text for text in text_matches)
        }
        
        print("\n📐 LAYOUT ELEMENTS:")
        for element, found in layout_elements.items():
            status = "✅" if found else "❌"
            print(f"  {status} {element}: {'Found' if found else 'NOT found'}")
        
        print("\n📄 RAW PDF CONTENT (first 500 chars):")
        print("-" * 40)
        print(pdf_content[:500])
        print("...")
        
        # Summary
        print("\n📊 ANALYSIS SUMMARY:")
        print("-" * 40)
        issues = []
        
        if not primary_found:
            issues.append("Primary color (#4f7a28) not applied correctly")
        if not secondary_found:
            issues.append("Secondary color (#4CAF50) not applied correctly")
        if not payment_status_found:
            issues.append("Payment status (STATUT: PAYÉ) missing")
        
        if issues:
            print("❌ ISSUES FOUND:")
            for issue in issues:
                print(f"  • {issue}")
        else:
            print("✅ All elements found correctly")
        
        return {
            'primary_color_found': primary_found,
            'secondary_color_found': secondary_found,
            'payment_status_found': payment_status_found,
            'layout_elements': layout_elements,
            'issues': issues
        }
    
    else:
        print(f"❌ Failed to generate PDF: {pdf_response.status_code}")
        print(f"Response: {pdf_response.text}")
        return None

if __name__ == "__main__":
    analyze_pdf_content()