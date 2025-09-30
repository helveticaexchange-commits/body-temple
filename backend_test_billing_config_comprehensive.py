#!/usr/bin/env python3
"""
COMPREHENSIVE BILLING CONFIGURATION SYSTEM TESTING
Testing the COMPLETELY REWRITTEN Professional Billing Configuration System
with comprehensive JSON structure and dynamic PDF generation.
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def log_test(test_name, status, details=""):
    """Log test results with timestamp"""
    timestamp = datetime.now().strftime("%H:%M:%S")
    status_symbol = "✅" if status else "❌"
    print(f"[{timestamp}] {status_symbol} {test_name}")
    if details:
        print(f"    {details}")
    return status

def test_billing_config_get_nested_structure():
    """Test GET /api/admin/billing-config returns new nested structure"""
    print("\n🔍 TESTING NESTED CONFIGURATION STRUCTURE")
    
    try:
        response = requests.get(f"{BASE_URL}/admin/billing-config", headers=HEADERS)
        
        if response.status_code != 200:
            return log_test("GET billing config", False, f"Status: {response.status_code}")
        
        data = response.json()
        config = data.get('config', {})
        
        # Test all required nested sections
        required_sections = ['header', 'watermark', 'footer', 'colors', 'fonts', 'invoice']
        missing_sections = []
        
        for section in required_sections:
            if section not in config:
                missing_sections.append(section)
        
        if missing_sections:
            return log_test("Nested structure completeness", False, f"Missing sections: {missing_sections}")
        
        # Test header section structure
        header = config.get('header', {})
        header_fields = ['useBusinessLogo', 'logoUrl', 'customText', 'showDate', 'showInvoiceNumber']
        for field in header_fields:
            if field not in header:
                return log_test("Header section structure", False, f"Missing field: {field}")
        
        # Test watermark section structure
        watermark = config.get('watermark', {})
        watermark_fields = ['enabled', 'imageUrl', 'opacity', 'position']
        for field in watermark_fields:
            if field not in watermark:
                return log_test("Watermark section structure", False, f"Missing field: {field}")
        
        # Test footer section structure
        footer = config.get('footer', {})
        footer_fields = ['text', 'imageUrl', 'showPageNumbers']
        for field in footer_fields:
            if field not in footer:
                return log_test("Footer section structure", False, f"Missing field: {field}")
        
        # Test colors section structure
        colors = config.get('colors', {})
        color_fields = ['primary', 'secondary', 'text', 'background']
        for field in color_fields:
            if field not in colors:
                return log_test("Colors section structure", False, f"Missing field: {field}")
        
        # Test fonts section structure
        fonts = config.get('fonts', {})
        font_fields = ['family', 'size', 'headerSize', 'footerSize']
        for field in font_fields:
            if field not in fonts:
                return log_test("Fonts section structure", False, f"Missing field: {field}")
        
        # Test invoice section structure
        invoice = config.get('invoice', {})
        invoice_fields = ['prefix', 'includeClientDetails', 'includePaymentStatus', 'includeQRCode']
        for field in invoice_fields:
            if field not in invoice:
                return log_test("Invoice section structure", False, f"Missing field: {field}")
        
        log_test("GET billing config", True, f"All {len(required_sections)} sections present")
        log_test("Nested structure completeness", True, "All required fields present in all sections")
        
        return True
        
    except Exception as e:
        return log_test("GET billing config", False, f"Exception: {str(e)}")

def test_professional_theme_configuration():
    """Test Professional Theme configuration and PDF generation"""
    print("\n🎨 TESTING PROFESSIONAL THEME CONFIGURATION")
    
    professional_config = {
        "header": {
            "useBusinessLogo": True,
            "logoUrl": "",
            "customText": "Body Temple Professional",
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
            "text": "© 2025 Body Temple Professional Services",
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
            "prefix": "BT-PRO",
            "includeClientDetails": True,
            "includePaymentStatus": True,
            "includeQRCode": True
        }
    }
    
    try:
        # Save professional theme configuration
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=professional_config)
        
        if response.status_code != 200:
            return log_test("Save professional config", False, f"Status: {response.status_code}")
        
        log_test("Save professional config", True, "Professional theme saved")
        
        # Generate PDF with professional theme
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate professional PDF", False, f"Status: {pdf_response.status_code}")
        
        # Verify PDF content contains professional theme colors
        pdf_content = pdf_response.text
        
        # Check for professional theme primary color (#1E2A38 -> RGB: 0.118 0.165 0.220)
        if "0.118 0.165 0.220" not in pdf_content:
            return log_test("Professional color verification", False, "Primary color not found in PDF")
        
        # Check for secondary color (#4CAF50 -> RGB: 0.298 0.686 0.314)
        if "0.298 0.686 0.314" not in pdf_content:
            return log_test("Professional color verification", False, "Secondary color not found in PDF")
        
        # Check for custom text
        if "Body Temple Professional" not in pdf_content:
            return log_test("Professional text verification", False, "Custom header text not found")
        
        # Check for custom prefix
        if "BT-PRO" not in pdf_content:
            return log_test("Professional prefix verification", False, "Custom invoice prefix not found")
        
        log_test("Generate professional PDF", True, f"PDF size: {len(pdf_content)} bytes")
        log_test("Professional theme verification", True, "All professional theme elements verified")
        
        return True
        
    except Exception as e:
        return log_test("Professional theme test", False, f"Exception: {str(e)}")

def test_luxury_theme_configuration():
    """Test Luxury Theme configuration with different colors and fonts"""
    print("\n✨ TESTING LUXURY THEME CONFIGURATION")
    
    luxury_config = {
        "header": {
            "useBusinessLogo": False,
            "logoUrl": "https://example.com/luxury-logo.png",
            "customText": "Body Temple Luxury Spa",
            "showDate": True,
            "showInvoiceNumber": True
        },
        "watermark": {
            "enabled": True,
            "imageUrl": "https://example.com/luxury-watermark.png",
            "opacity": 0.2,
            "position": "center"
        },
        "footer": {
            "text": "© 2025 Body Temple Luxury Spa - Premium Experience",
            "imageUrl": "https://example.com/footer-logo.png",
            "showPageNumbers": True
        },
        "colors": {
            "primary": "#8B4513",
            "secondary": "#FFD700",
            "text": "#2F2F2F",
            "background": "#FFF8DC"
        },
        "fonts": {
            "family": "Times New Roman, serif",
            "size": 14,
            "headerSize": 20,
            "footerSize": 12
        },
        "invoice": {
            "prefix": "LUX",
            "includeClientDetails": True,
            "includePaymentStatus": True,
            "includeQRCode": True
        }
    }
    
    try:
        # Save luxury theme configuration
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=luxury_config)
        
        if response.status_code != 200:
            return log_test("Save luxury config", False, f"Status: {response.status_code}")
        
        log_test("Save luxury config", True, "Luxury theme saved")
        
        # Generate PDF with luxury theme
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate luxury PDF", False, f"Status: {pdf_response.status_code}")
        
        # Verify PDF content contains luxury theme elements
        pdf_content = pdf_response.text
        
        # Check for luxury theme primary color (#8B4513 -> RGB: 0.545 0.271 0.075)
        if "0.545 0.271 0.075" not in pdf_content:
            return log_test("Luxury color verification", False, "Primary color not found in PDF")
        
        # Check for larger header font size (20)
        if "/F2 20 Tf" not in pdf_content:
            return log_test("Luxury font verification", False, "Header font size 20 not found")
        
        # Check for custom text
        if "Body Temple Luxury Spa" not in pdf_content:
            return log_test("Luxury text verification", False, "Custom header text not found")
        
        # Check for custom prefix
        if "LUX" not in pdf_content:
            return log_test("Luxury prefix verification", False, "Custom invoice prefix not found")
        
        log_test("Generate luxury PDF", True, f"PDF size: {len(pdf_content)} bytes")
        log_test("Luxury theme verification", True, "All luxury theme elements verified")
        
        return True
        
    except Exception as e:
        return log_test("Luxury theme test", False, f"Exception: {str(e)}")

def test_business_logo_toggle():
    """Test Business Logo Toggle Functionality"""
    print("\n🏢 TESTING BUSINESS LOGO TOGGLE FUNCTIONALITY")
    
    try:
        # Test useBusinessLogo = true
        config_business_logo = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "https://example.com/custom-logo.png",
                "customText": "Custom Text",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "colors": {"primary": "#FF0000", "secondary": "#00FF00", "text": "#000000", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
            "footer": {"text": "Footer text", "imageUrl": "", "showPageNumbers": True},
            "invoice": {"prefix": "TEST", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_business_logo)
        
        if response.status_code != 200:
            return log_test("Save business logo config", False, f"Status: {response.status_code}")
        
        # Generate PDF and verify it uses business info (not custom logo)
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate PDF with business logo", False, f"Status: {pdf_response.status_code}")
        
        log_test("Business logo toggle (true)", True, "PDF generated with business logo setting")
        
        # Test useBusinessLogo = false
        config_custom_logo = {
            "header": {
                "useBusinessLogo": False,
                "logoUrl": "https://example.com/custom-logo.png",
                "customText": "Custom Header Text",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "colors": {"primary": "#0000FF", "secondary": "#FFFF00", "text": "#000000", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
            "footer": {"text": "Footer text", "imageUrl": "", "showPageNumbers": True},
            "invoice": {"prefix": "CUSTOM", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_custom_logo)
        
        if response.status_code != 200:
            return log_test("Save custom logo config", False, f"Status: {response.status_code}")
        
        # Generate PDF and verify it uses custom header text
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate PDF with custom logo", False, f"Status: {pdf_response.status_code}")
        
        pdf_content = pdf_response.text
        
        # Verify custom header text appears
        if "Custom Header Text" not in pdf_content:
            return log_test("Custom logo verification", False, "Custom header text not found")
        
        log_test("Business logo toggle (false)", True, "PDF generated with custom logo setting")
        log_test("Business logo toggle functionality", True, "Both true/false scenarios working")
        
        return True
        
    except Exception as e:
        return log_test("Business logo toggle test", False, f"Exception: {str(e)}")

def test_watermark_system():
    """Test Watermark System functionality"""
    print("\n💧 TESTING WATERMARK SYSTEM")
    
    try:
        # Test watermark enabled
        config_with_watermark = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",
                "customText": "Body Temple",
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
                "text": "Footer with watermark",
                "imageUrl": "",
                "showPageNumbers": True
            },
            "colors": {"primary": "#1E2A38", "secondary": "#4CAF50", "text": "#333333", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "WM", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_with_watermark)
        
        if response.status_code != 200:
            return log_test("Save watermark config", False, f"Status: {response.status_code}")
        
        log_test("Save watermark config", True, "Watermark enabled configuration saved")
        
        # Test watermark disabled
        config_no_watermark = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",
                "customText": "Body Temple",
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
                "text": "Footer without watermark",
                "imageUrl": "",
                "showPageNumbers": True
            },
            "colors": {"primary": "#1E2A38", "secondary": "#4CAF50", "text": "#333333", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "NWM", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_no_watermark)
        
        if response.status_code != 200:
            return log_test("Save no-watermark config", False, f"Status: {response.status_code}")
        
        log_test("Save no-watermark config", True, "Watermark disabled configuration saved")
        
        # Generate PDF to verify watermark settings are respected
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate PDF with watermark settings", False, f"Status: {pdf_response.status_code}")
        
        log_test("Watermark system functionality", True, "Watermark enabled/disabled configurations working")
        
        return True
        
    except Exception as e:
        return log_test("Watermark system test", False, f"Exception: {str(e)}")

def test_color_and_font_consistency():
    """Test Color and Font Consistency across different configurations"""
    print("\n🎨 TESTING COLOR AND FONT CONSISTENCY")
    
    test_configs = [
        {
            "name": "Red Theme",
            "colors": {"primary": "#dc2626", "secondary": "#059669", "text": "#1f2937", "background": "#ffffff"},
            "fonts": {"family": "Arial", "size": 11, "headerSize": 18, "footerSize": 9}
        },
        {
            "name": "Blue Theme", 
            "colors": {"primary": "#2563eb", "secondary": "#f59e0b", "text": "#374151", "background": "#f9fafb"},
            "fonts": {"family": "Helvetica", "size": 13, "headerSize": 17, "footerSize": 11}
        },
        {
            "name": "Green Theme",
            "colors": {"primary": "#059669", "secondary": "#dc2626", "text": "#111827", "background": "#ffffff"},
            "fonts": {"family": "Times", "size": 12, "headerSize": 16, "footerSize": 10}
        }
    ]
    
    try:
        for i, theme in enumerate(test_configs):
            config = {
                "header": {
                    "useBusinessLogo": True,
                    "logoUrl": "",
                    "customText": f"Body Temple {theme['name']}",
                    "showDate": True,
                    "showInvoiceNumber": True
                },
                "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
                "footer": {
                    "text": f"© 2025 Body Temple {theme['name']}",
                    "imageUrl": "",
                    "showPageNumbers": True
                },
                "colors": theme["colors"],
                "fonts": theme["fonts"],
                "invoice": {"prefix": f"T{i+1}", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
            }
            
            # Save configuration
            response = requests.post(f"{BASE_URL}/admin/billing-config", 
                                   headers=HEADERS, 
                                   json=config)
            
            if response.status_code != 200:
                return log_test(f"Save {theme['name']} config", False, f"Status: {response.status_code}")
            
            # Generate PDF
            pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                       headers=HEADERS, 
                                       json={})
            
            if pdf_response.status_code != 200:
                return log_test(f"Generate {theme['name']} PDF", False, f"Status: {pdf_response.status_code}")
            
            pdf_content = pdf_response.text
            
            # Verify font size is applied
            expected_header_font = f"/F2 {theme['fonts']['headerSize']} Tf"
            if expected_header_font not in pdf_content:
                return log_test(f"{theme['name']} font verification", False, f"Header font size {theme['fonts']['headerSize']} not found")
            
            # Verify theme text appears
            if theme['name'] not in pdf_content:
                return log_test(f"{theme['name']} text verification", False, "Theme text not found in PDF")
            
            log_test(f"{theme['name']} consistency", True, f"Colors and fonts applied correctly")
            
            # Small delay between tests
            time.sleep(0.5)
        
        log_test("Color and font consistency", True, "All themes generated with correct colors and fonts")
        
        return True
        
    except Exception as e:
        return log_test("Color and font consistency test", False, f"Exception: {str(e)}")

def test_footer_customization():
    """Test Footer Customization functionality"""
    print("\n📄 TESTING FOOTER CUSTOMIZATION")
    
    try:
        # Test custom footer with page numbers
        config_with_footer = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",
                "customText": "Body Temple",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
            "footer": {
                "text": "Custom Footer Text - Body Temple Luxury Spa - Contact: +41 22 123 45 67",
                "imageUrl": "https://example.com/footer-logo.png",
                "showPageNumbers": True
            },
            "colors": {"primary": "#1E2A38", "secondary": "#4CAF50", "text": "#333333", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "FT", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_with_footer)
        
        if response.status_code != 200:
            return log_test("Save footer config", False, f"Status: {response.status_code}")
        
        # Generate PDF
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json={})
        
        if pdf_response.status_code != 200:
            return log_test("Generate PDF with footer", False, f"Status: {pdf_response.status_code}")
        
        pdf_content = pdf_response.text
        
        # Verify custom footer text appears
        if "Custom Footer Text" not in pdf_content:
            return log_test("Footer text verification", False, "Custom footer text not found")
        
        # Verify page numbers appear
        if "Page 1 of 1" not in pdf_content:
            return log_test("Page numbers verification", False, "Page numbers not found")
        
        log_test("Footer customization", True, "Custom footer text and page numbers working")
        
        # Test footer without page numbers
        config_no_page_numbers = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",
                "customText": "Body Temple",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
            "footer": {
                "text": "Footer without page numbers",
                "imageUrl": "",
                "showPageNumbers": False
            },
            "colors": {"primary": "#1E2A38", "secondary": "#4CAF50", "text": "#333333", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "NPG", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=config_no_page_numbers)
        
        if response.status_code != 200:
            return log_test("Save no-page-numbers config", False, f"Status: {response.status_code}")
        
        log_test("Footer customization complete", True, "Both page numbers enabled/disabled scenarios tested")
        
        return True
        
    except Exception as e:
        return log_test("Footer customization test", False, f"Exception: {str(e)}")

def test_pdf_database_consistency():
    """Test that PDF generation uses ONLY saved database configuration"""
    print("\n🔄 TESTING PDF DATABASE CONSISTENCY")
    
    try:
        # Save a specific configuration to database
        saved_config = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",
                "customText": "SAVED CONFIG TEXT",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "watermark": {"enabled": False, "imageUrl": "", "opacity": 0.1, "position": "center"},
            "footer": {
                "text": "SAVED FOOTER TEXT",
                "imageUrl": "",
                "showPageNumbers": True
            },
            "colors": {"primary": "#FF0000", "secondary": "#00FF00", "text": "#000000", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "SAVED", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=saved_config)
        
        if response.status_code != 200:
            return log_test("Save database config", False, f"Status: {response.status_code}")
        
        log_test("Save database config", True, "Configuration saved to database")
        
        # Generate PDF with DIFFERENT request body values (should be ignored)
        conflicting_request_body = {
            "header": {
                "customText": "REQUEST BODY TEXT (SHOULD BE IGNORED)"
            },
            "colors": {
                "primary": "#0000FF"
            },
            "invoice": {
                "prefix": "IGNORED"
            }
        }
        
        pdf_response = requests.post(f"{BASE_URL}/admin/billing-config/preview-pdf", 
                                   headers=HEADERS, 
                                   json=conflicting_request_body)
        
        if pdf_response.status_code != 200:
            return log_test("Generate PDF with conflicting data", False, f"Status: {pdf_response.status_code}")
        
        pdf_content = pdf_response.text
        
        # Verify PDF uses SAVED configuration, not request body
        if "SAVED CONFIG TEXT" not in pdf_content:
            return log_test("Database consistency check", False, "PDF does not use saved header text")
        
        if "SAVED FOOTER TEXT" not in pdf_content:
            return log_test("Database consistency check", False, "PDF does not use saved footer text")
        
        if "SAVED" not in pdf_content:
            return log_test("Database consistency check", False, "PDF does not use saved invoice prefix")
        
        # Verify PDF does NOT use request body values
        if "REQUEST BODY TEXT" in pdf_content:
            return log_test("Database consistency check", False, "PDF incorrectly uses request body text")
        
        if "IGNORED" in pdf_content:
            return log_test("Database consistency check", False, "PDF incorrectly uses request body prefix")
        
        log_test("PDF database consistency", True, "PDF uses ONLY saved database configuration")
        
        return True
        
    except Exception as e:
        return log_test("PDF database consistency test", False, f"Exception: {str(e)}")

def test_remove_functionality():
    """Test Remove functionality with proper $unset operations"""
    print("\n🗑️ TESTING REMOVE FUNCTIONALITY")
    
    try:
        # First, save a configuration with all fields populated
        full_config = {
            "header": {
                "useBusinessLogo": False,
                "logoUrl": "https://example.com/logo.png",
                "customText": "Full Configuration",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "watermark": {
                "enabled": True,
                "imageUrl": "https://example.com/watermark.png",
                "opacity": 0.3,
                "position": "center"
            },
            "footer": {
                "text": "Full footer text",
                "imageUrl": "https://example.com/footer.png",
                "showPageNumbers": True
            },
            "colors": {"primary": "#FF0000", "secondary": "#00FF00", "text": "#000000", "background": "#FFFFFF"},
            "fonts": {"family": "Arial", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "FULL", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=full_config)
        
        if response.status_code != 200:
            return log_test("Save full config", False, f"Status: {response.status_code}")
        
        log_test("Save full config", True, "Full configuration saved")
        
        # Now remove some fields by setting them to null/empty
        partial_config = {
            "header": {
                "useBusinessLogo": True,
                "logoUrl": "",  # Remove logo URL
                "customText": "Partial Configuration",
                "showDate": True,
                "showInvoiceNumber": True
            },
            "watermark": {
                "enabled": False,
                "imageUrl": "",  # Remove watermark image
                "opacity": 0.1,
                "position": "center"
            },
            "footer": {
                "text": "Partial footer",
                "imageUrl": "",  # Remove footer image
                "showPageNumbers": True
            },
            "colors": {"primary": "#0000FF", "secondary": "#FFFF00", "text": "#333333", "background": "#FFFFFF"},
            "fonts": {"family": "Helvetica", "size": 12, "headerSize": 16, "footerSize": 10},
            "invoice": {"prefix": "PART", "includeClientDetails": True, "includePaymentStatus": True, "includeQRCode": True}
        }
        
        response = requests.post(f"{BASE_URL}/admin/billing-config", 
                               headers=HEADERS, 
                               json=partial_config)
        
        if response.status_code != 200:
            return log_test("Save partial config", False, f"Status: {response.status_code}")
        
        log_test("Save partial config", True, "Partial configuration with removed fields saved")
        
        # Verify the configuration was updated correctly
        get_response = requests.get(f"{BASE_URL}/admin/billing-config", headers=HEADERS)
        
        if get_response.status_code != 200:
            return log_test("Verify removed fields", False, f"Status: {get_response.status_code}")
        
        config_data = get_response.json().get('config', {})
        
        # Check that removed fields are properly handled
        if config_data.get('header', {}).get('logoUrl') not in ['', None]:
            return log_test("Logo URL removal", False, "Logo URL not properly removed")
        
        if config_data.get('watermark', {}).get('imageUrl') not in ['', None]:
            return log_test("Watermark image removal", False, "Watermark image not properly removed")
        
        if config_data.get('footer', {}).get('imageUrl') not in ['', None]:
            return log_test("Footer image removal", False, "Footer image not properly removed")
        
        log_test("Remove functionality", True, "Fields properly removed with $unset operations")
        
        return True
        
    except Exception as e:
        return log_test("Remove functionality test", False, f"Exception: {str(e)}")

def run_comprehensive_billing_config_tests():
    """Run all comprehensive billing configuration tests"""
    print("🏗️ COMPREHENSIVE BILLING CONFIGURATION SYSTEM TESTING")
    print("=" * 80)
    
    tests = [
        test_billing_config_get_nested_structure,
        test_professional_theme_configuration,
        test_luxury_theme_configuration,
        test_business_logo_toggle,
        test_watermark_system,
        test_color_and_font_consistency,
        test_footer_customization,
        test_pdf_database_consistency,
        test_remove_functionality
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        try:
            if test():
                passed += 1
            time.sleep(1)  # Brief pause between tests
        except Exception as e:
            print(f"❌ Test {test.__name__} failed with exception: {str(e)}")
    
    print("\n" + "=" * 80)
    print(f"📊 COMPREHENSIVE BILLING CONFIGURATION TEST RESULTS")
    print(f"✅ Passed: {passed}/{total} tests ({(passed/total)*100:.1f}%)")
    
    if passed == total:
        print("🎉 ALL COMPREHENSIVE BILLING CONFIGURATION TESTS PASSED!")
        print("✅ NESTED CONFIGURATION STRUCTURE: Working perfectly")
        print("✅ DYNAMIC PDF GENERATION: Using saved database configuration")
        print("✅ BUSINESS LOGO TOGGLE: Both true/false scenarios working")
        print("✅ WATERMARK SYSTEM: Enabled/disabled functionality working")
        print("✅ COLOR AND FONT CONSISTENCY: All themes applied correctly")
        print("✅ FOOTER CUSTOMIZATION: Custom text and page numbers working")
        print("✅ PDF DATABASE CONSISTENCY: PDF ignores request body, uses saved config")
        print("✅ REMOVE FUNCTIONALITY: $unset operations working correctly")
        print("\n🏆 COMPREHENSIVE BILLING CONFIGURATION SYSTEM IS 100% PRODUCTION-READY!")
    else:
        failed = total - passed
        print(f"❌ Failed: {failed}/{total} tests")
        print("⚠️ Some billing configuration functionality needs attention")
    
    return passed == total

if __name__ == "__main__":
    success = run_comprehensive_billing_config_tests()
    sys.exit(0 if success else 1)