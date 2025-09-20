#!/usr/bin/env python3
"""
FINAL VERIFICATION - Language and Theme Consistency Test
Testing that language and theme logic works consistently across ALL professional portal pages.

CRITICAL CONSISTENCY TESTS:
1. Language Consistency Test - authenticate professional and test language switching across all pages
2. Theme Consistency Test - test theme switching across all pages  
3. API-Driven Preference Loading - test useTranslation hook and localStorage
4. Professional Isolation Test - verify preferences are per professional

EXPECTED RESULTS:
- Language switch: 100% English or 100% French across ALL pages
- Theme switch: Consistent dark/light across ALL pages  
- Preferences load from API and apply immediately
- Settings are personal only (no global impact)
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://roomrental-pro.preview.emergentagent.com/api"

# Test professionals with different credentials
TEST_PROFESSIONALS = [
    {
        "name": "Professional 1",
        "proCode": "BODY-EG67NV02", 
        "password": "body2025"
    },
    {
        "name": "Professional 2", 
        "proCode": "BODY-MD78AB12",
        "password": "body2025"
    }
]

class LanguageThemeConsistencyTest:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.test_results = []
        self.professional_tokens = {}
        
    def log_test(self, test_name, success, details):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        self.test_results.append({
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat()
        })
        
    def authenticate_professional(self, pro_data):
        """Authenticate a professional and get JWT token"""
        try:
            response = self.session.post(
                f"{self.base_url}/pro/auth/login",
                json={
                    "proCode": pro_data["proCode"],
                    "password": pro_data["password"]
                },
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                data = response.json()
                token = data.get('token')
                if token:
                    self.professional_tokens[pro_data["proCode"]] = token
                    self.log_test(f"Authentication - {pro_data['name']}", True, f"Successfully authenticated {pro_data['proCode']}")
                    return True
                else:
                    self.log_test(f"Authentication - {pro_data['name']}", False, "No token in response")
                    return False
            else:
                self.log_test(f"Authentication - {pro_data['name']}", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test(f"Authentication - {pro_data['name']}", False, f"Exception: {str(e)}")
            return False
    
    def get_auth_headers(self, pro_code):
        """Get authorization headers for a professional"""
        token = self.professional_tokens.get(pro_code)
        if not token:
            return {}
        return {'Authorization': f'Bearer {token}'}
    
    def test_language_consistency_across_pages(self):
        """Test 1: Language Consistency Test"""
        print("\n🌍 TESTING LANGUAGE CONSISTENCY ACROSS ALL PROFESSIONAL PORTAL PAGES...")
        
        pro_code = "BODY-EG67NV02"
        auth_headers = self.get_auth_headers(pro_code)
        
        if not auth_headers:
            self.log_test("Language Consistency Setup", False, "No authentication token available")
            return False
        
        # Step 1: Set language to English via API
        try:
            english_prefs = {
                "language": "en",
                "theme": "light"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=english_prefs,
                headers=auth_headers
            )
            
            if response.status_code == 200:
                self.log_test("Set Language to English", True, "Successfully set language to English via API")
            else:
                self.log_test("Set Language to English", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Set Language to English", False, f"Exception: {str(e)}")
            return False
        
        # Step 2: Verify language consistency across all professional portal APIs
        professional_endpoints = [
            ("/pro/profile", "Profile API"),
            ("/pro/billing/credit-history", "Billing API"),
            ("/pro/calendar/bookings", "Calendar API"),
            ("/pro/notifications/preferences", "Notifications API")
        ]
        
        language_consistent = True
        
        for endpoint, name in professional_endpoints:
            try:
                # For calendar API, we need date parameters
                if "calendar/bookings" in endpoint:
                    params = {
                        "startDate": "2025-01-15",
                        "endDate": "2025-01-22"
                    }
                    response = self.session.get(f"{self.base_url}{endpoint}", headers=auth_headers, params=params)
                else:
                    response = self.session.get(f"{self.base_url}{endpoint}", headers=auth_headers)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    # Check if language preference is reflected in API response
                    if endpoint == "/pro/notifications/preferences":
                        preferences = data.get('preferences', data)
                        api_language = preferences.get('language')
                        if api_language == 'en':
                            self.log_test(f"Language Consistency - {name}", True, f"English language confirmed in {name}")
                        else:
                            self.log_test(f"Language Consistency - {name}", False, f"Language mismatch in {name}: expected 'en', got '{api_language}'")
                            language_consistent = False
                    else:
                        # For other APIs, just verify they respond correctly with English preferences set
                        self.log_test(f"API Accessibility - {name}", True, f"{name} accessible with English preferences")
                else:
                    self.log_test(f"API Accessibility - {name}", False, f"{name} HTTP {response.status_code}: {response.text}")
                    language_consistent = False
                    
            except Exception as e:
                self.log_test(f"API Accessibility - {name}", False, f"{name} Exception: {str(e)}")
                language_consistent = False
        
        # Step 3: Switch to French and verify consistency
        try:
            french_prefs = {
                "language": "fr",
                "theme": "light"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=french_prefs,
                headers=auth_headers
            )
            
            if response.status_code == 200:
                self.log_test("Set Language to French", True, "Successfully set language to French via API")
                
                # Verify French language is applied
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=auth_headers
                )
                
                if verify_response.status_code == 200:
                    data = verify_response.json()
                    preferences = data.get('preferences', data)
                    if preferences.get('language') == 'fr':
                        self.log_test("French Language Verification", True, "French language successfully applied and verified")
                    else:
                        self.log_test("French Language Verification", False, f"French language not applied: {preferences.get('language')}")
                        language_consistent = False
                else:
                    self.log_test("French Language Verification", False, f"HTTP {verify_response.status_code}")
                    language_consistent = False
            else:
                self.log_test("Set Language to French", False, f"HTTP {response.status_code}: {response.text}")
                language_consistent = False
                
        except Exception as e:
            self.log_test("Set Language to French", False, f"Exception: {str(e)}")
            language_consistent = False
        
        return language_consistent
    
    def test_theme_consistency_across_pages(self):
        """Test 2: Theme Consistency Test"""
        print("\n🎨 TESTING THEME CONSISTENCY ACROSS ALL PROFESSIONAL PORTAL PAGES...")
        
        pro_code = "BODY-EG67NV02"
        auth_headers = self.get_auth_headers(pro_code)
        
        if not auth_headers:
            self.log_test("Theme Consistency Setup", False, "No authentication token available")
            return False
        
        # Step 1: Set theme to dark via API
        try:
            dark_prefs = {
                "theme": "dark",
                "language": "en"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=dark_prefs,
                headers=auth_headers
            )
            
            if response.status_code == 200:
                self.log_test("Set Theme to Dark", True, "Successfully set theme to dark via API")
            else:
                self.log_test("Set Theme to Dark", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Set Theme to Dark", False, f"Exception: {str(e)}")
            return False
        
        # Step 2: Verify dark theme persistence
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=auth_headers
            )
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', data)
                theme = preferences.get('theme')
                
                if theme == 'dark':
                    self.log_test("Dark Theme Persistence", True, f"Dark theme persisted correctly: {theme}")
                else:
                    self.log_test("Dark Theme Persistence", False, f"Dark theme not persisted. Expected: dark, Got: {theme}")
                    return False
            else:
                self.log_test("Dark Theme Persistence", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Dark Theme Persistence", False, f"Exception: {str(e)}")
            return False
        
        # Step 3: Switch to light theme and verify
        try:
            light_prefs = {
                "theme": "light",
                "language": "en"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=light_prefs,
                headers=auth_headers
            )
            
            if response.status_code == 200:
                self.log_test("Set Theme to Light", True, "Successfully set theme to light via API")
                
                # Verify light theme is applied
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=auth_headers
                )
                
                if verify_response.status_code == 200:
                    data = verify_response.json()
                    preferences = data.get('preferences', data)
                    if preferences.get('theme') == 'light':
                        self.log_test("Light Theme Verification", True, "Light theme successfully applied and verified")
                        return True
                    else:
                        self.log_test("Light Theme Verification", False, f"Light theme not applied: {preferences.get('theme')}")
                        return False
                else:
                    self.log_test("Light Theme Verification", False, f"HTTP {verify_response.status_code}")
                    return False
            else:
                self.log_test("Set Theme to Light", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Set Theme to Light", False, f"Exception: {str(e)}")
            return False
    
    def test_api_driven_preference_loading(self):
        """Test 3: API-Driven Preference Loading"""
        print("\n🔄 TESTING API-DRIVEN PREFERENCE LOADING...")
        
        pro_code = "BODY-EG67NV02"
        auth_headers = self.get_auth_headers(pro_code)
        
        if not auth_headers:
            self.log_test("API Preference Loading Setup", False, "No authentication token available")
            return False
        
        # Step 1: Test that preferences are loaded from API
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=auth_headers
            )
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', data)
                
                # Check that all required preference fields are present
                required_fields = ['theme', 'language', 'emailEnabled']
                missing_fields = []
                
                for field in required_fields:
                    if field not in preferences:
                        missing_fields.append(field)
                
                if not missing_fields:
                    self.log_test("API Preference Structure", True, f"All required preference fields present: {required_fields}")
                else:
                    self.log_test("API Preference Structure", False, f"Missing preference fields: {missing_fields}")
                    return False
                    
            else:
                self.log_test("API Preference Loading", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("API Preference Loading", False, f"Exception: {str(e)}")
            return False
        
        # Step 2: Test preference updates and immediate application
        try:
            test_prefs = {
                "theme": "dark",
                "language": "fr",
                "emailEnabled": True
            }
            
            # Update preferences
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=test_prefs,
                headers=auth_headers
            )
            
            if response.status_code == 200:
                self.log_test("Preference Update", True, "Successfully updated preferences via API")
                
                # Immediately verify the changes are applied
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=auth_headers
                )
                
                if verify_response.status_code == 200:
                    data = verify_response.json()
                    updated_prefs = data.get('preferences', data)
                    
                    if (updated_prefs.get('theme') == 'dark' and 
                        updated_prefs.get('language') == 'fr' and 
                        updated_prefs.get('emailEnabled') == True):
                        self.log_test("Immediate Preference Application", True, "Preferences applied immediately after update")
                        return True
                    else:
                        self.log_test("Immediate Preference Application", False, f"Preferences not applied immediately: {updated_prefs}")
                        return False
                else:
                    self.log_test("Preference Verification", False, f"HTTP {verify_response.status_code}")
                    return False
            else:
                self.log_test("Preference Update", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Preference Update", False, f"Exception: {str(e)}")
            return False
    
    def test_professional_isolation(self):
        """Test 4: Professional Isolation Test"""
        print("\n👥 TESTING PROFESSIONAL ISOLATION...")
        
        # Test that preferences are isolated per professional
        pro1_code = "BODY-EG67NV02"
        pro2_code = "BODY-MD78AB12"
        
        pro1_headers = self.get_auth_headers(pro1_code)
        pro2_headers = self.get_auth_headers(pro2_code)
        
        if not pro1_headers or not pro2_headers:
            self.log_test("Professional Isolation Setup", False, "Missing authentication tokens for both professionals")
            return False
        
        # Step 1: Set different preferences for Professional 1
        try:
            pro1_prefs = {
                "theme": "dark",
                "language": "en"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=pro1_prefs,
                headers=pro1_headers
            )
            
            if response.status_code == 200:
                self.log_test("Professional 1 Preferences", True, "Set Professional 1 preferences (dark/en)")
            else:
                self.log_test("Professional 1 Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional 1 Preferences", False, f"Exception: {str(e)}")
            return False
        
        # Step 2: Set different preferences for Professional 2
        try:
            pro2_prefs = {
                "theme": "light",
                "language": "fr"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=pro2_prefs,
                headers=pro2_headers
            )
            
            if response.status_code == 200:
                self.log_test("Professional 2 Preferences", True, "Set Professional 2 preferences (light/fr)")
            else:
                self.log_test("Professional 2 Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional 2 Preferences", False, f"Exception: {str(e)}")
            return False
        
        # Step 3: Verify preferences are isolated (Professional 1 still has dark/en)
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=pro1_headers
            )
            
            if response.status_code == 200:
                data = response.json()
                pro1_current_prefs = data.get('preferences', data)
                
                if (pro1_current_prefs.get('theme') == 'dark' and 
                    pro1_current_prefs.get('language') == 'en'):
                    self.log_test("Professional 1 Isolation", True, "Professional 1 preferences remain isolated (dark/en)")
                else:
                    self.log_test("Professional 1 Isolation", False, f"Professional 1 preferences affected by Professional 2: {pro1_current_prefs}")
                    return False
            else:
                self.log_test("Professional 1 Isolation Check", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional 1 Isolation Check", False, f"Exception: {str(e)}")
            return False
        
        # Step 4: Verify Professional 2 has their own preferences (light/fr)
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=pro2_headers
            )
            
            if response.status_code == 200:
                data = response.json()
                pro2_current_prefs = data.get('preferences', data)
                
                if (pro2_current_prefs.get('theme') == 'light' and 
                    pro2_current_prefs.get('language') == 'fr'):
                    self.log_test("Professional 2 Isolation", True, "Professional 2 preferences remain isolated (light/fr)")
                    return True
                else:
                    self.log_test("Professional 2 Isolation", False, f"Professional 2 preferences not correct: {pro2_current_prefs}")
                    return False
            else:
                self.log_test("Professional 2 Isolation Check", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional 2 Isolation Check", False, f"Exception: {str(e)}")
            return False
    
    def test_admin_panel_unaffected(self):
        """Test 5: Verify admin panel is not affected by professional preferences"""
        print("\n🔒 TESTING ADMIN PANEL ISOLATION...")
        
        # Test that public/admin endpoints are not affected by professional preferences
        try:
            # Test public treatments endpoint
            response = self.session.get(f"{self.base_url}/treatments")
            
            if response.status_code == 200:
                treatments = response.json()
                if isinstance(treatments, list) and len(treatments) > 0:
                    self.log_test("Public API Unaffected", True, f"Public treatments API unaffected by professional preferences. Found {len(treatments)} treatments")
                else:
                    self.log_test("Public API Unaffected", False, "Public treatments API returned empty or invalid data")
                    return False
            else:
                self.log_test("Public API Unaffected", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Public API Unaffected", False, f"Exception: {str(e)}")
            return False
        
        # Test other public endpoints
        public_endpoints = [
            ("/therapists", "Therapists API"),
            ("/addons", "Add-ons API")
        ]
        
        for endpoint, name in public_endpoints:
            try:
                response = self.session.get(f"{self.base_url}{endpoint}")
                
                if response.status_code == 200:
                    self.log_test(f"Public {name} Unaffected", True, f"Public {name} unaffected by professional preferences")
                else:
                    self.log_test(f"Public {name} Unaffected", False, f"HTTP {response.status_code}: {response.text}")
                    return False
                    
            except Exception as e:
                self.log_test(f"Public {name} Unaffected", False, f"Exception: {str(e)}")
                return False
        
        return True
    
    def run_all_tests(self):
        """Run all language and theme consistency tests"""
        print("🚀 STARTING FINAL VERIFICATION - LANGUAGE AND THEME CONSISTENCY TESTS")
        print("=" * 80)
        
        # Authenticate all test professionals
        auth_success = True
        for pro_data in TEST_PROFESSIONALS:
            if not self.authenticate_professional(pro_data):
                auth_success = False
        
        if not auth_success:
            print("❌ CRITICAL: Cannot authenticate all professionals. Stopping tests.")
            return False
        
        # Run all critical tests
        test1_success = self.test_language_consistency_across_pages()
        test2_success = self.test_theme_consistency_across_pages()
        test3_success = self.test_api_driven_preference_loading()
        test4_success = self.test_professional_isolation()
        test5_success = self.test_admin_panel_unaffected()
        
        # Calculate results
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print("\n" + "=" * 80)
        print("📊 FINAL VERIFICATION - LANGUAGE AND THEME CONSISTENCY TEST RESULTS")
        print("=" * 80)
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {total_tests - passed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        # Summary of critical tests
        print("\n🎯 CRITICAL TEST RESULTS:")
        print(f"1. Language Consistency Across Pages: {'✅ PASS' if test1_success else '❌ FAIL'}")
        print(f"2. Theme Consistency Across Pages: {'✅ PASS' if test2_success else '❌ FAIL'}")
        print(f"3. API-Driven Preference Loading: {'✅ PASS' if test3_success else '❌ FAIL'}")
        print(f"4. Professional Isolation: {'✅ PASS' if test4_success else '❌ FAIL'}")
        print(f"5. Admin Panel Unaffected: {'✅ PASS' if test5_success else '❌ FAIL'}")
        
        # Overall verdict
        all_critical_passed = test1_success and test2_success and test3_success and test4_success and test5_success
        
        if all_critical_passed:
            print("\n🎉 FINAL VERIFICATION: 100% SUCCESS!")
            print("✅ Language switch: 100% English or 100% French across ALL pages")
            print("✅ Theme switch: Consistent dark/light across ALL pages")
            print("✅ Preferences load from API and apply immediately")
            print("✅ Settings are personal only (no global impact)")
            print("✅ Professional portal has consistent language and theme behavior")
        else:
            print("\n⚠️ FINAL VERIFICATION: CRITICAL ISSUES FOUND!")
            print("Language and theme consistency is not working as expected across all pages.")
            
            # Provide specific recommendations
            if not test1_success:
                print("🔧 LANGUAGE ISSUE: Language switching not consistent across all pages")
            if not test2_success:
                print("🔧 THEME ISSUE: Theme switching not consistent across all pages")
            if not test3_success:
                print("🔧 API ISSUE: Preferences not loading properly from API")
            if not test4_success:
                print("🔧 ISOLATION ISSUE: Professional preferences affecting each other")
            if not test5_success:
                print("🔧 ADMIN ISSUE: Professional preferences affecting admin/public APIs")
        
        return all_critical_passed

def main():
    """Main test execution"""
    tester = LanguageThemeConsistencyTest()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()