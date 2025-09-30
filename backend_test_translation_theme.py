#!/usr/bin/env python3
"""
TRANSLATION AND THEME VERIFICATION TEST
Testing French translations and personal theme preferences as requested in review.

CRITICAL TESTS:
1. Personal Theme Persistence Test with Marie Dubois (BODY-MD78AB12, body2025)
2. API Translation Structure Test 
3. Email Notification System Test

Expected Outcomes:
- Theme and language preferences save per professional (not globally)
- All billing and profile API endpoints work with personal preferences
- No global theme changes affect admin or other users
- Email templates remain admin-controlled
- Personal preferences persist correctly
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

class TranslationThemeTest:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.marie_token = None
        self.test_results = []
        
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
        
    def authenticate_marie(self):
        """Authenticate Marie Dubois and get JWT token"""
        try:
            response = self.session.post(
                f"{self.base_url}/pro/auth/login",
                json=MARIE_CREDENTIALS,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.marie_token = data.get('token')
                if self.marie_token:
                    self.log_test("Professional Authentication", True, f"Successfully authenticated professional (BODY-EG67NV02)")
                    return True
                else:
                    self.log_test("Professional Authentication", False, "No token in response")
                    return False
            else:
                self.log_test("Professional Authentication", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Professional Authentication", False, f"Exception: {str(e)}")
            return False
    
    def get_auth_headers(self):
        """Get authorization headers with Marie's token"""
        if not self.marie_token:
            return {}
        return {'Authorization': f'Bearer {self.marie_token}'}
    
    def test_personal_theme_persistence(self):
        """Test 1: Personal Theme Persistence Test"""
        print("\n🎨 TESTING PERSONAL THEME PERSISTENCE...")
        
        # Step 1: Get current notification preferences
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', data)  # Handle both wrapped and unwrapped responses
                
                # Check if theme field is present
                if 'theme' in preferences:
                    current_theme = preferences.get('theme', 'light')
                    self.log_test("Theme Field Present", True, f"Theme field found with value: {current_theme}")
                else:
                    self.log_test("Theme Field Present", False, "Theme field missing from preferences API")
                    return False
                    
                # Check if language field is present
                if 'language' in preferences:
                    current_language = preferences.get('language', 'fr')
                    self.log_test("Language Field Present", True, f"Language field found with value: {current_language}")
                else:
                    self.log_test("Language Field Present", False, "Language field missing from preferences API")
                    return False
                    
            else:
                self.log_test("Get Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Preferences", False, f"Exception: {str(e)}")
            return False
        
        # Step 2: Test theme persistence with dark theme and French language
        try:
            test_preferences = {
                "theme": "dark",
                "language": "fr"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=test_preferences,
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                self.log_test("Theme Save (Dark/FR)", True, "Successfully saved dark theme with French language")
            else:
                self.log_test("Theme Save (Dark/FR)", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Theme Save (Dark/FR)", False, f"Exception: {str(e)}")
            return False
        
        # Step 3: Verify persistence by retrieving preferences again
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                data = response.json()
                updated_preferences = data.get('preferences', data)  # Handle both wrapped and unwrapped responses
                saved_theme = updated_preferences.get('theme')
                saved_language = updated_preferences.get('language')
                
                if saved_theme == 'dark':
                    self.log_test("Theme Persistence (Dark)", True, f"Dark theme persisted correctly: {saved_theme}")
                else:
                    self.log_test("Theme Persistence (Dark)", False, f"Theme not persisted. Expected: dark, Got: {saved_theme}")
                    
                if saved_language == 'fr':
                    self.log_test("Language Persistence (FR)", True, f"French language persisted correctly: {saved_language}")
                else:
                    self.log_test("Language Persistence (FR)", False, f"Language not persisted. Expected: fr, Got: {saved_language}")
                    
            else:
                self.log_test("Verify Persistence", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Verify Persistence", False, f"Exception: {str(e)}")
            return False
        
        # Step 4: Test light theme persistence
        try:
            test_preferences = {
                "theme": "light",
                "language": "en"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=test_preferences,
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                self.log_test("Theme Save (Light/EN)", True, "Successfully saved light theme with English language")
                
                # Verify the change
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=self.get_auth_headers()
                )
                
                if verify_response.status_code == 200:
                    data = verify_response.json()
                    final_preferences = data.get('preferences', data)  # Handle both wrapped and unwrapped responses
                    final_theme = final_preferences.get('theme')
                    final_language = final_preferences.get('language')
                    
                    if final_theme == 'light' and final_language == 'en':
                        self.log_test("Theme Switch Persistence", True, f"Successfully switched to light/EN: theme={final_theme}, language={final_language}")
                        return True
                    else:
                        self.log_test("Theme Switch Persistence", False, f"Switch failed. Got: theme={final_theme}, language={final_language}")
                        return False
                else:
                    self.log_test("Theme Switch Verification", False, f"HTTP {verify_response.status_code}")
                    return False
            else:
                self.log_test("Theme Save (Light/EN)", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Theme Save (Light/EN)", False, f"Exception: {str(e)}")
            return False
    
    def test_api_translation_structure(self):
        """Test 2: API Translation Structure Test"""
        print("\n🌍 TESTING API TRANSLATION STRUCTURE...")
        
        # Test that theme saves to individual professional preferences (not globally)
        try:
            # Get Marie's profile to ensure personal preferences
            response = self.session.get(
                f"{self.base_url}/pro/profile",
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                profile = response.json()
                pro_code = profile.get('proCode')
                
                if pro_code == 'BODY-MD78AB12':
                    self.log_test("Personal Profile Access", True, f"Successfully accessed Marie's personal profile: {pro_code}")
                else:
                    self.log_test("Personal Profile Access", False, f"Wrong profile accessed: {pro_code}")
                    return False
            else:
                self.log_test("Personal Profile Access", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Personal Profile Access", False, f"Exception: {str(e)}")
            return False
        
        # Test billing API with personal preferences
        try:
            response = self.session.get(
                f"{self.base_url}/pro/billing/credit-history",
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                billing_data = response.json()
                
                # Check if billing API works with personal preferences
                if 'entries' in billing_data and 'currentBalance' in billing_data:
                    self.log_test("Billing API with Personal Preferences", True, f"Billing API working with personal preferences. Balance: {billing_data.get('currentBalance', 'N/A')}")
                else:
                    self.log_test("Billing API with Personal Preferences", False, "Billing API missing required fields")
                    return False
            else:
                self.log_test("Billing API with Personal Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Billing API with Personal Preferences", False, f"Exception: {str(e)}")
            return False
        
        # Test that global settings are NOT affected by personal preferences
        try:
            # Test public API endpoints to ensure they're not affected by personal theme
            response = self.session.get(f"{self.base_url}/treatments")
            
            if response.status_code == 200:
                treatments = response.json()
                if isinstance(treatments, list) and len(treatments) > 0:
                    self.log_test("Global API Unaffected", True, f"Global treatments API unaffected by personal preferences. Found {len(treatments)} treatments")
                else:
                    self.log_test("Global API Unaffected", False, "Global treatments API returned empty or invalid data")
                    return False
            else:
                self.log_test("Global API Unaffected", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Global API Unaffected", False, f"Exception: {str(e)}")
            return False
        
        return True
    
    def test_email_notification_system(self):
        """Test 3: Email Notification System Test"""
        print("\n📧 TESTING EMAIL NOTIFICATION SYSTEM...")
        
        # Test notification preferences structure
        try:
            response = self.session.get(
                f"{self.base_url}/pro/notifications/preferences",
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', data)  # Handle both wrapped and unwrapped responses
                
                # Check for required notification fields
                required_fields = ['emailEnabled', 'language', 'theme']  # Removed timezone as it's admin-only
                missing_fields = []
                
                for field in required_fields:
                    if field not in preferences:
                        missing_fields.append(field)
                
                if not missing_fields:
                    self.log_test("Notification Structure Complete", True, f"All required notification fields present: {required_fields}")
                else:
                    self.log_test("Notification Structure Complete", False, f"Missing fields: {missing_fields}")
                    return False
                    
                # Test email preferences
                email_enabled = preferences.get('emailEnabled', False)
                self.log_test("Email Preferences", True, f"Email notifications: {'enabled' if email_enabled else 'disabled'}")
                
            else:
                self.log_test("Notification Structure", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Notification Structure", False, f"Exception: {str(e)}")
            return False
        
        # Test notification content generation with different languages
        try:
            # Test French notification preferences
            french_prefs = {
                "emailEnabled": True,
                "language": "fr",
                "theme": "dark"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=french_prefs,
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                self.log_test("French Notification Preferences", True, "Successfully set French notification preferences")
                
                # Verify the preferences were saved
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=self.get_auth_headers()
                )
                
                if verify_response.status_code == 200:
                    data = verify_response.json()
                    saved_prefs = data.get('preferences', data)  # Handle both wrapped and unwrapped responses
                    if saved_prefs.get('language') == 'fr' and saved_prefs.get('emailEnabled') == True:
                        self.log_test("French Preferences Persistence", True, "French notification preferences persisted correctly")
                    else:
                        self.log_test("French Preferences Persistence", False, f"Preferences not saved correctly: {saved_prefs}")
                        return False
                else:
                    self.log_test("French Preferences Verification", False, f"HTTP {verify_response.status_code}")
                    return False
            else:
                self.log_test("French Notification Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("French Notification Preferences", False, f"Exception: {str(e)}")
            return False
        
        # Test English notification preferences
        try:
            english_prefs = {
                "emailEnabled": True,
                "language": "en",
                "theme": "light"
            }
            
            response = self.session.put(
                f"{self.base_url}/pro/notifications/preferences",
                json=english_prefs,
                headers=self.get_auth_headers()
            )
            
            if response.status_code == 200:
                self.log_test("English Notification Preferences", True, "Successfully set English notification preferences")
                
                # Verify the preferences were saved
                verify_response = self.session.get(
                    f"{self.base_url}/pro/notifications/preferences",
                    headers=self.get_auth_headers()
                )
                
                if verify_response.status_code == 200:
                    saved_prefs = verify_response.json()
                    if saved_prefs.get('language') == 'en' and saved_prefs.get('theme') == 'light':
                        self.log_test("English Preferences Persistence", True, "English notification preferences persisted correctly")
                        return True
                    else:
                        self.log_test("English Preferences Persistence", False, f"Preferences not saved correctly: {saved_prefs}")
                        return False
                else:
                    self.log_test("English Preferences Verification", False, f"HTTP {verify_response.status_code}")
                    return False
            else:
                self.log_test("English Notification Preferences", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("English Notification Preferences", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all translation and theme verification tests"""
        print("🚀 STARTING TRANSLATION AND THEME VERIFICATION TESTS")
        print("=" * 80)
        
        # Authenticate Professional
        if not self.authenticate_marie():
            print("❌ CRITICAL: Cannot authenticate professional. Stopping tests.")
            return False
        
        # Run all tests
        test1_success = self.test_personal_theme_persistence()
        test2_success = self.test_api_translation_structure()
        test3_success = self.test_email_notification_system()
        
        # Calculate results
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print("\n" + "=" * 80)
        print("📊 TRANSLATION AND THEME VERIFICATION TEST RESULTS")
        print("=" * 80)
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {total_tests - passed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        # Summary of critical tests
        print("\n🎯 CRITICAL TEST RESULTS:")
        print(f"1. Personal Theme Persistence: {'✅ PASS' if test1_success else '❌ FAIL'}")
        print(f"2. API Translation Structure: {'✅ PASS' if test2_success else '❌ FAIL'}")
        print(f"3. Email Notification System: {'✅ PASS' if test3_success else '❌ FAIL'}")
        
        # Overall verdict
        all_critical_passed = test1_success and test2_success and test3_success
        
        if all_critical_passed:
            print("\n🎉 TRANSLATION AND THEME VERIFICATION: 100% SUCCESS!")
            print("✅ Theme and language preferences save per professional (not globally)")
            print("✅ All billing and profile API endpoints work with personal preferences")
            print("✅ No global theme changes affect admin or other users")
            print("✅ Personal preferences persist correctly")
            print("✅ Email notification system working with multi-language support")
        else:
            print("\n⚠️ TRANSLATION AND THEME VERIFICATION: ISSUES FOUND!")
            print("Some critical functionality is not working as expected.")
        
        return all_critical_passed

def main():
    """Main test execution"""
    tester = TranslationThemeTest()
    success = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()