#!/usr/bin/env python3
"""
URGENT THEME PERSISTENCE FIX VERIFICATION
Testing theme saving functionality in notification preferences API
"""

import requests
import json
import sys
import os
import time
from datetime import datetime, timedelta
import pytz

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://admin-dashboard-254.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"
HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'fr'
}

# Marie Dubois credentials for testing
MARIE_CREDENTIALS = {
    "proCode": "BODY-EG67NV02",
    "password": "body2025"
}

class ThemePersistenceTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS
        self.test_results = []
        self.total_tests = 0
        self.passed_tests = 0
        self.token = None
        
    def log_test(self, test_name, success, details=""):
        """Log test result"""
        self.total_tests += 1
        if success:
            self.passed_tests += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = f"{status} - {test_name}"
        if details:
            result += f" | {details}"
        
        print(result)
        self.test_results.append({
            'test': test_name,
            'success': success,
            'details': details
        })
        
    def authenticate_marie(self):
        """Authenticate Marie Dubois and get JWT token"""
        print("\n🔐 AUTHENTICATION TEST - Marie Dubois")
        print("=" * 50)
        
        try:
            response = requests.post(f"{API_BASE}/pro/auth/login", 
                                   json=MARIE_CREDENTIALS, 
                                   headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                self.token = data.get('token')
                professional = data.get('professional', {})
                
                self.log_test("Marie Dubois Authentication", True, 
                            f"ProCode: {professional.get('proCode', 'N/A')}")
                print(f"   Professional: {professional.get('nameFirst', 'Marie')} {professional.get('nameLast', 'Dubois')}")
                print(f"   Token: {self.token[:20]}..." if self.token else "   No token received")
                
                return True
            else:
                self.log_test("Marie Dubois Authentication", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Marie Dubois Authentication", False, f"Exception: {str(e)}")
            return False
    
    def test_get_notification_preferences(self):
        """Test GET /api/pro/notifications/preferences to check current theme"""
        print("\n📋 GET NOTIFICATION PREFERENCES TEST")
        print("=" * 50)
        
        if not self.token:
            self.log_test("GET Notification Preferences", False, "No authentication token")
            return None
            
        headers = {**self.headers, "Authorization": f"Bearer {self.token}"}
        
        try:
            response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', {})
                
                self.log_test("GET Notification Preferences", True, 
                            f"Retrieved {len(preferences)} preference fields")
                
                print("   Current preferences structure:")
                for key, value in preferences.items():
                    print(f"     {key}: {value}")
                
                # Check if theme field exists
                theme = preferences.get('theme')
                if theme is not None:
                    self.log_test("Theme Field Present", True, f"Current theme: {theme}")
                else:
                    self.log_test("Theme Field Present", False, 
                                "❌ CRITICAL: Theme field is MISSING from notification preferences")
                
                return preferences
            else:
                self.log_test("GET Notification Preferences", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("GET Notification Preferences", False, f"Exception: {str(e)}")
            return None
    
    def test_save_dark_theme(self):
        """Test saving dark theme via PUT /api/pro/notifications/preferences"""
        print("\n🌙 DARK THEME SAVE TEST")
        print("=" * 50)
        
        if not self.token:
            self.log_test("Dark Theme Save", False, "No authentication token")
            return False
            
        headers = {**self.headers, "Authorization": f"Bearer {self.token}"}
        
        # Test data with theme field
        test_data = {
            "theme": "dark",
            "language": "fr",
            "emailEnabled": True,
            "bookingConfirmation": True,
            "bookingCancellation": True,
            "reminder24h": True,
            "reminderEmail": True,
            "timezone": "Europe/Zurich"
        }
        
        try:
            response = requests.put(f"{API_BASE}/pro/notifications/preferences", 
                                  headers=headers, 
                                  json=test_data)
            
            if response.status_code == 200:
                data = response.json()
                saved_preferences = data.get('preferences', {})
                saved_theme = saved_preferences.get('theme')
                
                if saved_theme == "dark":
                    self.log_test("Dark Theme Save", True, f"Theme saved as: {saved_theme}")
                    print(f"   ✅ Theme correctly saved as: {saved_theme}")
                    return True
                else:
                    self.log_test("Dark Theme Save", False, 
                                f"❌ CRITICAL: Expected 'dark', got: {saved_theme}")
                    print(f"   ❌ Theme not saved correctly. Expected 'dark', got: {saved_theme}")
                    return False
            else:
                self.log_test("Dark Theme Save", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Dark Theme Save", False, f"Exception: {str(e)}")
            return False
    
    def test_save_light_theme(self):
        """Test saving light theme via PUT /api/pro/notifications/preferences"""
        print("\n☀️ LIGHT THEME SAVE TEST")
        print("=" * 50)
        
        if not self.token:
            self.log_test("Light Theme Save", False, "No authentication token")
            return False
            
        headers = {**self.headers, "Authorization": f"Bearer {self.token}"}
        
        # Test data with light theme
        test_data = {
            "theme": "light",
            "language": "en",
            "emailEnabled": True,
            "bookingConfirmation": True,
            "timezone": "Europe/Zurich"
        }
        
        try:
            response = requests.put(f"{API_BASE}/pro/notifications/preferences", 
                                  headers=headers, 
                                  json=test_data)
            
            if response.status_code == 200:
                data = response.json()
                saved_preferences = data.get('preferences', {})
                saved_theme = saved_preferences.get('theme')
                
                if saved_theme == "light":
                    self.log_test("Light Theme Save", True, f"Theme saved as: {saved_theme}")
                    print(f"   ✅ Theme correctly saved as: {saved_theme}")
                    return True
                else:
                    self.log_test("Light Theme Save", False, 
                                f"❌ CRITICAL: Expected 'light', got: {saved_theme}")
                    print(f"   ❌ Theme not saved correctly. Expected 'light', got: {saved_theme}")
                    return False
            else:
                self.log_test("Light Theme Save", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Light Theme Save", False, f"Exception: {str(e)}")
            return False
    
    def test_theme_persistence(self):
        """Test that theme preferences persist across sessions"""
        print("\n💾 THEME PERSISTENCE TEST")
        print("=" * 50)
        
        if not self.token:
            self.log_test("Theme Persistence", False, "No authentication token")
            return False
            
        headers = {**self.headers, "Authorization": f"Bearer {self.token}"}
        
        try:
            response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                preferences = data.get('preferences', {})
                theme = preferences.get('theme')
                
                if theme in ['light', 'dark']:
                    self.log_test("Theme Persistence", True, f"Theme persisted: {theme}")
                    print(f"   ✅ Theme persistence verified: {theme}")
                    return True
                else:
                    self.log_test("Theme Persistence", False, 
                                f"❌ CRITICAL: Theme not persisted. Got: {theme}")
                    print(f"   ❌ Theme not persisted correctly. Got: {theme}")
                    return False
            else:
                self.log_test("Theme Persistence", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Theme Persistence", False, f"Exception: {str(e)}")
            return False
    
    def test_combined_preferences_save(self):
        """Test saving theme along with other preferences"""
        print("\n🔧 COMBINED PREFERENCES TEST")
        print("=" * 50)
        
        if not self.token:
            self.log_test("Combined Preferences Save", False, "No authentication token")
            return False
            
        headers = {**self.headers, "Authorization": f"Bearer {self.token}"}
        
        # Test comprehensive preferences
        test_data = {
            "theme": "dark",
            "language": "fr",
            "emailEnabled": True,
            "smsEnabled": False,
            "bookingConfirmation": True,
            "bookingCancellation": True,
            "reminder24h": True,
            "reminderEmail": True,
            "reminderSMS": False,
            "timezone": "Europe/Zurich"
        }
        
        try:
            # Save combined preferences
            response = requests.put(f"{API_BASE}/pro/notifications/preferences", 
                                  headers=headers, 
                                  json=test_data)
            
            if response.status_code == 200:
                # Verify all preferences were saved
                get_response = requests.get(f"{API_BASE}/pro/notifications/preferences", headers=headers)
                
                if get_response.status_code == 200:
                    saved_data = get_response.json()
                    saved_preferences = saved_data.get('preferences', {})
                    
                    # Check key fields
                    theme_match = saved_preferences.get('theme') == test_data['theme']
                    language_match = saved_preferences.get('language') == test_data['language']
                    email_match = saved_preferences.get('emailEnabled') == test_data['emailEnabled']
                    
                    if theme_match and language_match and email_match:
                        self.log_test("Combined Preferences Save", True, 
                                    "All preferences saved correctly")
                        print(f"   ✅ Theme: {saved_preferences.get('theme')}")
                        print(f"   ✅ Language: {saved_preferences.get('language')}")
                        print(f"   ✅ Email Enabled: {saved_preferences.get('emailEnabled')}")
                        return True
                    else:
                        self.log_test("Combined Preferences Save", False, 
                                    "Some preferences not saved correctly")
                        print(f"   Theme match: {theme_match} (expected: {test_data['theme']}, got: {saved_preferences.get('theme')})")
                        print(f"   Language match: {language_match} (expected: {test_data['language']}, got: {saved_preferences.get('language')})")
                        print(f"   Email match: {email_match} (expected: {test_data['emailEnabled']}, got: {saved_preferences.get('emailEnabled')})")
                        return False
                else:
                    self.log_test("Combined Preferences Save", False, 
                                f"Failed to verify save: {get_response.status_code}")
                    return False
            else:
                self.log_test("Combined Preferences Save", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Combined Preferences Save", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all theme persistence tests"""
        print("🚨 URGENT THEME PERSISTENCE FIX VERIFICATION")
        print("=" * 60)
        print("Testing theme saving functionality in notification preferences API")
        print(f"Base URL: {self.base_url}")
        print(f"Test User: Marie Dubois ({MARIE_CREDENTIALS['proCode']})")
        print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Run all tests
        auth_success = self.authenticate_marie()
        if not auth_success:
            print("\n❌ CRITICAL FAILURE: Cannot proceed without authentication")
            return False
        
        current_preferences = self.test_get_notification_preferences()
        dark_theme_success = self.test_save_dark_theme()
        light_theme_success = self.test_save_light_theme()
        persistence_success = self.test_theme_persistence()
        combined_success = self.test_combined_preferences_save()
        
        # Final Results
        print("\n" + "="*60)
        print("🏆 FINAL TEST RESULTS")
        print("="*60)
        
        print(f"📊 OVERALL RESULT: {self.passed_tests}/{self.total_tests} tests passed ({self.passed_tests/self.total_tests*100:.1f}%)")
        
        if self.passed_tests == self.total_tests:
            print("🎉 ALL TESTS PASSED - Theme persistence is working correctly!")
            return True
        else:
            print("🚨 CRITICAL ISSUES FOUND - Theme persistence needs fixes!")
            
            # Identify specific issues
            if current_preferences and 'theme' not in current_preferences:
                print("\n❌ CRITICAL ISSUE IDENTIFIED:")
                print("   Theme field is MISSING from notification preferences API")
                print("   The PUT /api/pro/notifications/preferences endpoint does not support theme field")
                print("   The GET /api/pro/notifications/preferences endpoint does not return theme field")
                print("   This explains why themes don't save correctly as reported by user")
            
            return False

def main():
    """Main execution function"""
    tester = ThemePersistenceTester()
    success = tester.run_all_tests()
    return success

if __name__ == "__main__":
    main()