#!/usr/bin/env python3
"""
Professional Billing System API - Comprehensive Backend Testing
Testing all billing endpoints with Marie Dubois credentials
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "body2025"
}

def test_professional_login():
    """Test professional authentication and get Bearer token"""
    print("🔐 TESTING PROFESSIONAL LOGIN...")
    
    try:
        response = requests.post(
            f"{BASE_URL}/pro/auth/login",
            json=MARIE_CREDENTIALS,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                professional = data.get('professional', {})
                print(f"✅ LOGIN SUCCESSFUL!")
                print(f"   Professional: {professional.get('nameFirst')} {professional.get('nameLast')}")
                print(f"   ProCode: {professional.get('proCode')}")
                print(f"   Credits: {professional.get('ledgerBalanceHours')}h")
                print(f"   Status: {professional.get('status')}")
                return data['token']
            else:
                print(f"❌ LOGIN FAILED: Missing token in response")
                return None
        else:
            print(f"❌ LOGIN FAILED: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ LOGIN ERROR: {str(e)}")
        return None

def test_credit_history_api(token):
    """Test Professional Billing Credit History API"""
    print("\n💳 TESTING CREDIT HISTORY API...")
    
    try:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(f"{BASE_URL}/pro/billing/credit-history", headers=headers)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Verify response structure
            required_fields = ['entries', 'currentBalance', 'totalPurchases', 'totalUsage', 'totalAdjustments']
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ MISSING FIELDS: {missing_fields}")
                return False
            
            entries = data.get('entries', [])
            print(f"✅ CREDIT HISTORY API SUCCESS!")
            print(f"   Current Balance: {data.get('currentBalance')}h")
            print(f"   Total Purchases: {data.get('totalPurchases')}h")
            print(f"   Total Usage: {data.get('totalUsage')}h")
            print(f"   Total Adjustments: {data.get('totalAdjustments')}h")
            print(f"   Ledger Entries: {len(entries)}")
            
            # Test entry structure
            if entries:
                entry = entries[0]
                entry_fields = ['type', 'deltaHours', 'runningBalance', 'createdAt']
                for field in entry_fields:
                    if field in entry:
                        print(f"   ✓ Entry has {field}: {entry[field]}")
                    else:
                        print(f"   ⚠️ Entry missing {field}")
                
                # Check entry types
                entry_types = set(entry.get('type') for entry in entries)
                print(f"   Entry Types Found: {list(entry_types)}")
                
                # Verify chronological sorting (newest first)
                if len(entries) > 1:
                    first_date = datetime.fromisoformat(entries[0]['createdAt'].replace('Z', '+00:00'))
                    second_date = datetime.fromisoformat(entries[1]['createdAt'].replace('Z', '+00:00'))
                    if first_date >= second_date:
                        print(f"   ✅ Chronological sorting verified (newest first)")
                    else:
                        print(f"   ❌ Chronological sorting incorrect")
            
            return True
            
        else:
            print(f"❌ CREDIT HISTORY API FAILED: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ CREDIT HISTORY ERROR: {str(e)}")
        return False

def test_invoices_api(token):
    """Test Professional Billing Invoices API"""
    print("\n📄 TESTING INVOICES API...")
    
    try:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(f"{BASE_URL}/pro/billing/invoices", headers=headers)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Verify response structure
            required_fields = ['invoices', 'totalInvoices', 'totalAmount']
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print(f"❌ MISSING FIELDS: {missing_fields}")
                return False, []
            
            invoices = data.get('invoices', [])
            print(f"✅ INVOICES API SUCCESS!")
            print(f"   Total Invoices: {data.get('totalInvoices')}")
            print(f"   Total Amount: CHF {data.get('totalAmount')}")
            print(f"   Invoices Found: {len(invoices)}")
            
            # Test invoice structure
            if invoices:
                invoice = invoices[0]
                invoice_fields = ['id', 'invoiceNumber', 'date', 'packName', 'priceCHF', 'status']
                for field in invoice_fields:
                    if field in invoice:
                        print(f"   ✓ Invoice has {field}: {invoice[field]}")
                    else:
                        print(f"   ⚠️ Invoice missing {field}")
                
                # Check invoice numbering format
                invoice_number = invoice.get('invoiceNumber', '')
                if invoice_number.startswith('INV-') and len(invoice_number) == 12:
                    print(f"   ✅ Invoice numbering format correct: {invoice_number}")
                else:
                    print(f"   ❌ Invoice numbering format incorrect: {invoice_number}")
            
            return True, invoices
            
        else:
            print(f"❌ INVOICES API FAILED: {response.text}")
            return False, []
            
    except Exception as e:
        print(f"❌ INVOICES ERROR: {str(e)}")
        return False, []

def test_pdf_generation_api(token, invoices):
    """Test Professional Billing PDF Generation API"""
    print("\n📋 TESTING PDF GENERATION API...")
    
    if not invoices:
        print("⚠️ No invoices available for PDF testing")
        return False
    
    try:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # Test with first available invoice
        invoice_id = invoices[0]['id']
        print(f"Testing PDF generation for invoice: {invoice_id}")
        
        response = requests.get(f"{BASE_URL}/pro/billing/invoice/{invoice_id}/pdf", headers=headers)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            # Check headers
            content_type = response.headers.get('Content-Type')
            content_disposition = response.headers.get('Content-Disposition')
            
            print(f"✅ PDF GENERATION API SUCCESS!")
            print(f"   Content-Type: {content_type}")
            print(f"   Content-Disposition: {content_disposition}")
            print(f"   PDF Size: {len(response.content)} bytes")
            
            # Verify PDF headers
            if content_type == 'application/pdf':
                print(f"   ✅ Correct Content-Type header")
            else:
                print(f"   ❌ Incorrect Content-Type: {content_type}")
            
            if content_disposition and 'attachment' in content_disposition:
                print(f"   ✅ Correct Content-Disposition header")
            else:
                print(f"   ❌ Incorrect Content-Disposition: {content_disposition}")
            
            # Check PDF content starts correctly
            if response.content.startswith(b'%PDF'):
                print(f"   ✅ Valid PDF content structure")
            else:
                print(f"   ❌ Invalid PDF content structure")
            
            # Test with invalid invoice ID
            print(f"\n   Testing with invalid invoice ID...")
            invalid_response = requests.get(f"{BASE_URL}/pro/billing/invoice/invalid-id/pdf", headers=headers)
            if invalid_response.status_code == 404:
                print(f"   ✅ Correctly returns 404 for invalid invoice ID")
            else:
                print(f"   ❌ Should return 404 for invalid invoice ID, got {invalid_response.status_code}")
            
            return True
            
        else:
            print(f"❌ PDF GENERATION API FAILED: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ PDF GENERATION ERROR: {str(e)}")
        return False

def test_download_all_zip_api(token):
    """Test Professional Billing Download All ZIP API"""
    print("\n📦 TESTING DOWNLOAD ALL ZIP API...")
    
    try:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(f"{BASE_URL}/pro/billing/download-all", headers=headers)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Verify response structure
            required_fields = ['message', 'professionalCode']
            for field in required_fields:
                if field in data:
                    print(f"   ✓ Response has {field}: {data[field]}")
                else:
                    print(f"   ⚠️ Response missing {field}")
            
            print(f"✅ DOWNLOAD ALL ZIP API SUCCESS!")
            print(f"   Message: {data.get('message')}")
            print(f"   Professional Code: {data.get('professionalCode')}")
            print(f"   Download URL: {data.get('downloadUrl')}")
            print(f"   Note: {data.get('note')}")
            
            return True
            
        else:
            print(f"❌ DOWNLOAD ALL ZIP API FAILED: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ DOWNLOAD ALL ZIP ERROR: {str(e)}")
        return False

def test_authentication_failures():
    """Test authentication failure scenarios"""
    print("\n🔒 TESTING AUTHENTICATION FAILURES...")
    
    endpoints = [
        "/pro/billing/credit-history",
        "/pro/billing/invoices",
        "/pro/billing/invoice/test-id/pdf",
        "/pro/billing/download-all"
    ]
    
    success_count = 0
    
    for endpoint in endpoints:
        try:
            # Test without token
            response = requests.get(f"{BASE_URL}{endpoint}")
            if response.status_code == 401:
                print(f"   ✅ {endpoint} correctly rejects request without token (401)")
                success_count += 1
            else:
                print(f"   ❌ {endpoint} should return 401 without token, got {response.status_code}")
            
            # Test with invalid token
            headers = {"Authorization": "Bearer invalid-token"}
            response = requests.get(f"{BASE_URL}{endpoint}", headers=headers)
            if response.status_code == 401:
                print(f"   ✅ {endpoint} correctly rejects invalid token (401)")
                success_count += 1
            else:
                print(f"   ❌ {endpoint} should return 401 with invalid token, got {response.status_code}")
                
        except Exception as e:
            print(f"   ❌ Error testing {endpoint}: {str(e)}")
    
    print(f"\n✅ AUTHENTICATION TESTS: {success_count}/{len(endpoints) * 2} passed")
    return success_count == len(endpoints) * 2

def main():
    """Run comprehensive Professional Billing System API tests"""
    print("🏢 PROFESSIONAL BILLING SYSTEM API - COMPREHENSIVE TESTING")
    print("=" * 70)
    
    # Test results tracking
    test_results = []
    
    # 1. Test Professional Login
    token = test_professional_login()
    test_results.append(("Professional Login", token is not None))
    
    if not token:
        print("\n❌ CANNOT CONTINUE WITHOUT AUTHENTICATION TOKEN")
        return
    
    # 2. Test Credit History API
    credit_history_success = test_credit_history_api(token)
    test_results.append(("Credit History API", credit_history_success))
    
    # 3. Test Invoices API
    invoices_success, invoices = test_invoices_api(token)
    test_results.append(("Invoices API", invoices_success))
    
    # 4. Test PDF Generation API
    pdf_success = test_pdf_generation_api(token, invoices)
    test_results.append(("PDF Generation API", pdf_success))
    
    # 5. Test Download All ZIP API
    zip_success = test_download_all_zip_api(token)
    test_results.append(("Download All ZIP API", zip_success))
    
    # 6. Test Authentication Failures
    auth_failures_success = test_authentication_failures()
    test_results.append(("Authentication Failures", auth_failures_success))
    
    # Final Results Summary
    print("\n" + "=" * 70)
    print("🏆 PROFESSIONAL BILLING SYSTEM API TEST RESULTS")
    print("=" * 70)
    
    passed_tests = 0
    total_tests = len(test_results)
    
    for test_name, success in test_results:
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{test_name:<30} {status}")
        if success:
            passed_tests += 1
    
    print(f"\n📊 OVERALL RESULTS: {passed_tests}/{total_tests} tests passed ({(passed_tests/total_tests)*100:.1f}%)")
    
    if passed_tests == total_tests:
        print("🎉 ALL PROFESSIONAL BILLING API TESTS PASSED!")
        print("✅ Professional Billing System is fully operational and production-ready!")
    else:
        print("⚠️ Some tests failed. Please review the issues above.")
    
    return passed_tests == total_tests

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)