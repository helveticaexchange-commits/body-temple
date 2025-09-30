#!/usr/bin/env python3
"""
Professional Profile Management System - Comprehensive Backend Testing
Testing all profile management endpoints with Marie Dubois credentials
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://admin-dashboard-254.preview.emergentagent.com/api"
MARIE_CREDENTIALS = {
    "proCode": "BODY-MD78AB12",
    "password": "testpassword123"  # Updated password from previous testing
}

class ProfileManagementTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.auth_token = None
        self.test_results = []
        
    def log_test(self, test_name, success, details="", error=""):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "error": error,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")
        if error:
            print(f"    Error: {error}")
        print()

    def authenticate_marie(self):
        """Authenticate Marie Dubois and get Bearer token"""
        try:
            print("🔐 AUTHENTICATING MARIE DUBOIS...")
            
            auth_url = f"{self.base_url}/pro/auth/login"
            auth_data = {
                "proCode": MARIE_CREDENTIALS["proCode"],
                "password": MARIE_CREDENTIALS["password"]
            }
            
            response = self.session.post(auth_url, json=auth_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('token'):
                    self.auth_token = data['token']
                    self.session.headers.update({
                        'Authorization': f'Bearer {self.auth_token}'
                    })
                    
                    self.log_test(
                        "Marie Dubois Authentication",
                        True,
                        f"Successfully authenticated with ProCode {MARIE_CREDENTIALS['proCode']}, token received"
                    )
                    return True
                else:
                    self.log_test(
                        "Marie Dubois Authentication",
                        False,
                        error="No token in response"
                    )
                    return False
            else:
                self.log_test(
                    "Marie Dubois Authentication",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
                return False
                
        except Exception as e:
            self.log_test(
                "Marie Dubois Authentication",
                False,
                error=f"Exception: {str(e)}"
            )
            return False

    def test_get_profile_information(self):
        """Test GET /api/pro/profile endpoint"""
        try:
            print("📋 TESTING PROFILE INFORMATION API...")
            
            url = f"{self.base_url}/pro/profile"
            response = self.session.get(url)
            
            if response.status_code == 200:
                data = response.json()
                profile = data.get('profile', {})
                
                # Check core required fields (specialties and experience are optional)
                core_required_fields = ['id', 'proCode', 'nameFirst', 'nameLast', 'email', 'phone', 'bio', 'photoUrl', 'status', 'joinDate']
                optional_fields = ['specialties', 'experience']
                missing_core_fields = []
                
                for field in core_required_fields:
                    if field not in profile:
                        missing_core_fields.append(field)
                
                if not missing_core_fields:
                    # Verify specific data for Marie
                    if profile.get('proCode') == 'BODY-MD78AB12':
                        self.log_test(
                            "Profile Information API - Data Structure",
                            True,
                            f"All core fields present: {', '.join(core_required_fields)}. Marie's data: {profile.get('nameFirst')} {profile.get('nameLast')}, Email: {profile.get('email')}"
                        )
                    else:
                        self.log_test(
                            "Profile Information API - Data Structure",
                            False,
                            error=f"ProCode mismatch: expected BODY-MD78AB12, got {profile.get('proCode')}"
                        )
                else:
                    self.log_test(
                        "Profile Information API - Data Structure",
                        False,
                        error=f"Missing core required fields: {', '.join(missing_core_fields)}"
                    )
                
                # Check that sensitive fields are excluded
                sensitive_fields = ['password', 'passwordHash', 'salt']
                exposed_sensitive = [field for field in sensitive_fields if field in profile]
                
                if not exposed_sensitive:
                    self.log_test(
                        "Profile Information API - Security",
                        True,
                        "Sensitive fields properly excluded from response"
                    )
                else:
                    self.log_test(
                        "Profile Information API - Security",
                        False,
                        error=f"Sensitive fields exposed: {', '.join(exposed_sensitive)}"
                    )
                    
            else:
                self.log_test(
                    "Profile Information API",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Profile Information API",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_get_profile_without_token(self):
        """Test GET /api/pro/profile without authentication token"""
        try:
            print("🔒 TESTING PROFILE API WITHOUT TOKEN...")
            
            # Create session without auth token
            temp_session = requests.Session()
            url = f"{self.base_url}/pro/profile"
            response = temp_session.get(url)
            
            if response.status_code == 401:
                self.log_test(
                    "Profile API Authentication Check",
                    True,
                    "Correctly returns 401 Unauthorized when no token provided"
                )
            else:
                self.log_test(
                    "Profile API Authentication Check",
                    False,
                    error=f"Expected 401, got {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Profile API Authentication Check",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_update_profile(self):
        """Test PUT /api/pro/profile endpoint"""
        try:
            print("✏️ TESTING PROFILE UPDATE API...")
            
            url = f"{self.base_url}/pro/profile"
            
            # Test updating editable fields
            update_data = {
                "email": "marie.dubois.updated@bodytemple.ch",
                "phone": "+41 22 123 4567",
                "bio": "Updated bio: Experienced massage therapist specializing in relaxation and therapeutic treatments.",
                "photoUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
            }
            
            response = self.session.put(url, json=update_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('profile'):
                    profile = data['profile']
                    
                    # Verify updates were applied
                    updates_applied = (
                        profile.get('email') == update_data['email'] and
                        profile.get('phone') == update_data['phone'] and
                        profile.get('bio') == update_data['bio'] and
                        profile.get('photoUrl') == update_data['photoUrl']
                    )
                    
                    if updates_applied:
                        self.log_test(
                            "Profile Update API - Editable Fields",
                            True,
                            f"Successfully updated email, phone, bio, and photo. New email: {profile.get('email')}"
                        )
                    else:
                        self.log_test(
                            "Profile Update API - Editable Fields",
                            False,
                            error="Updates not properly applied to profile"
                        )
                        
                    # Verify read-only fields cannot be changed
                    readonly_test_data = {
                        "proCode": "HACKED-CODE",
                        "nameFirst": "Hacked",
                        "nameLast": "Name"
                    }
                    
                    readonly_response = self.session.put(url, json=readonly_test_data)
                    if readonly_response.status_code == 200:
                        readonly_data = readonly_response.json()
                        readonly_profile = readonly_data.get('profile', {})
                        
                        # Check that read-only fields weren't changed
                        readonly_protected = (
                            readonly_profile.get('proCode') == 'BODY-MD78AB12' and
                            readonly_profile.get('nameFirst') != 'Hacked' and
                            readonly_profile.get('nameLast') != 'Name'
                        )
                        
                        if readonly_protected:
                            self.log_test(
                                "Profile Update API - Read-only Protection",
                                True,
                                "Read-only fields (proCode, nameFirst, nameLast) properly protected from updates"
                            )
                        else:
                            self.log_test(
                                "Profile Update API - Read-only Protection",
                                False,
                                error="Read-only fields were modified when they shouldn't be"
                            )
                    
                else:
                    self.log_test(
                        "Profile Update API",
                        False,
                        error="No success flag or profile in response"
                    )
            else:
                self.log_test(
                    "Profile Update API",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Profile Update API",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_change_password(self):
        """Test POST /api/pro/profile/change-password endpoint"""
        try:
            print("🔑 TESTING CHANGE PASSWORD API...")
            
            url = f"{self.base_url}/pro/profile/change-password"
            
            # Test with correct current password
            change_data = {
                "currentPassword": "testpassword123",  # Use current password
                "newPassword": "newpassword123",
                "confirmPassword": "newpassword123"
            }
            
            response = self.session.post(url, json=change_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(
                        "Change Password API - Valid Change",
                        True,
                        "Password changed successfully with correct current password"
                    )
                    
                    # Change it back for other tests
                    revert_data = {
                        "currentPassword": "newpassword123",
                        "newPassword": "testpassword123",  # Revert to current password
                        "confirmPassword": "testpassword123"
                    }
                    
                    revert_response = self.session.post(url, json=revert_data)
                    if revert_response.status_code == 200:
                        self.log_test(
                            "Change Password API - Revert",
                            True,
                            "Password reverted back to original for other tests"
                        )
                else:
                    self.log_test(
                        "Change Password API - Valid Change",
                        False,
                        error="No success flag in response"
                    )
            else:
                self.log_test(
                    "Change Password API - Valid Change",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
            
            # Test with incorrect current password
            wrong_current_data = {
                "currentPassword": "wrongpassword",
                "newPassword": "newpassword123",
                "confirmPassword": "newpassword123"
            }
            
            wrong_response = self.session.post(url, json=wrong_current_data)
            if wrong_response.status_code == 400:
                self.log_test(
                    "Change Password API - Wrong Current Password",
                    True,
                    "Correctly rejects change when current password is incorrect"
                )
            else:
                self.log_test(
                    "Change Password API - Wrong Current Password",
                    False,
                    error=f"Expected 400, got {wrong_response.status_code}"
                )
            
            # Test password requirements
            short_password_data = {
                "currentPassword": "testpassword123",  # Use current password
                "newPassword": "123",
                "confirmPassword": "123"
            }
            
            short_response = self.session.post(url, json=short_password_data)
            if short_response.status_code == 400:
                self.log_test(
                    "Change Password API - Password Requirements",
                    True,
                    "Correctly enforces minimum 6 character password requirement"
                )
            else:
                self.log_test(
                    "Change Password API - Password Requirements",
                    False,
                    error=f"Expected 400 for short password, got {short_response.status_code}"
                )
            
            # Test password confirmation mismatch
            mismatch_data = {
                "currentPassword": "testpassword123",  # Use current password
                "newPassword": "newpassword123",
                "confirmPassword": "differentpassword"
            }
            
            mismatch_response = self.session.post(url, json=mismatch_data)
            if mismatch_response.status_code == 400:
                self.log_test(
                    "Change Password API - Confirmation Mismatch",
                    True,
                    "Correctly rejects when new password and confirmation don't match"
                )
            else:
                self.log_test(
                    "Change Password API - Confirmation Mismatch",
                    False,
                    error=f"Expected 400 for password mismatch, got {mismatch_response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Change Password API",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_password_reset_request(self):
        """Test POST /api/pro/profile/reset-password endpoint"""
        try:
            print("📧 TESTING PASSWORD RESET REQUEST API...")
            
            url = f"{self.base_url}/pro/profile/reset-password"
            
            # Test with valid ProCode
            reset_data = {
                "proCode": "BODY-MD78AB12"
            }
            
            response = self.session.post(url, json=reset_data)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('resetToken'):
                    # Store reset token for next test
                    self.reset_token = data['resetToken']
                    
                    # Check masked email
                    masked_email = data.get('email', '')
                    if '***' in masked_email:
                        self.log_test(
                            "Password Reset Request API - Valid ProCode",
                            True,
                            f"Reset token generated successfully, email masked: {masked_email}"
                        )
                    else:
                        self.log_test(
                            "Password Reset Request API - Valid ProCode",
                            False,
                            error="Email not properly masked for security"
                        )
                else:
                    self.log_test(
                        "Password Reset Request API - Valid ProCode",
                        False,
                        error="No success flag or reset token in response"
                    )
            else:
                self.log_test(
                    "Password Reset Request API - Valid ProCode",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
            
            # Test with invalid ProCode
            invalid_data = {
                "proCode": "INVALID-CODE"
            }
            
            invalid_response = self.session.post(url, json=invalid_data)
            if invalid_response.status_code == 404:
                self.log_test(
                    "Password Reset Request API - Invalid ProCode",
                    True,
                    "Correctly returns 404 for non-existent ProCode"
                )
            else:
                self.log_test(
                    "Password Reset Request API - Invalid ProCode",
                    False,
                    error=f"Expected 404, got {invalid_response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Password Reset Request API",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_password_reset_confirm(self):
        """Test POST /api/pro/profile/reset-password/confirm endpoint"""
        try:
            print("✅ TESTING PASSWORD RESET CONFIRM API...")
            
            url = f"{self.base_url}/pro/profile/reset-password/confirm"
            
            # First, get a reset token if we don't have one
            if not hasattr(self, 'reset_token'):
                reset_url = f"{self.base_url}/pro/profile/reset-password"
                reset_response = self.session.post(reset_url, json={"proCode": "BODY-MD78AB12"})
                if reset_response.status_code == 200:
                    self.reset_token = reset_response.json().get('resetToken')
            
            if hasattr(self, 'reset_token') and self.reset_token:
                # Test valid reset
                confirm_data = {
                    "resetToken": self.reset_token,
                    "newPassword": "resetpassword123",
                    "confirmPassword": "resetpassword123"
                }
                
                response = self.session.post(url, json=confirm_data)
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success'):
                        self.log_test(
                            "Password Reset Confirm API - Valid Reset",
                            True,
                            "Password reset completed successfully with valid token"
                        )
                        
                        # Reset password back to original
                        # First authenticate with new password
                        auth_url = f"{self.base_url}/pro/auth/login"
                        auth_data = {
                            "proCode": "BODY-MD78AB12",
                            "password": "resetpassword123"
                        }
                        
                        auth_response = self.session.post(auth_url, json=auth_data)
                        if auth_response.status_code == 200:
                            new_token = auth_response.json().get('token')
                            if new_token:
                                # Update session with new token
                                self.session.headers.update({
                                    'Authorization': f'Bearer {new_token}'
                                })
                                
                                # Change password back
                                change_url = f"{self.base_url}/pro/profile/change-password"
                                revert_data = {
                                    "currentPassword": "resetpassword123",
                                    "newPassword": "testpassword123",  # Revert to current password
                                    "confirmPassword": "testpassword123"
                                }
                                
                                revert_response = self.session.post(change_url, json=revert_data)
                                if revert_response.status_code == 200:
                                    self.log_test(
                                        "Password Reset Confirm API - Revert",
                                        True,
                                        "Password reverted back to original after reset test"
                                    )
                    else:
                        self.log_test(
                            "Password Reset Confirm API - Valid Reset",
                            False,
                            error="No success flag in response"
                        )
                else:
                    self.log_test(
                        "Password Reset Confirm API - Valid Reset",
                        False,
                        error=f"HTTP {response.status_code}: {response.text}"
                    )
                
                # Test with invalid token
                invalid_confirm_data = {
                    "resetToken": "invalid-token-123",
                    "newPassword": "newpassword123",
                    "confirmPassword": "newpassword123"
                }
                
                invalid_response = self.session.post(url, json=invalid_confirm_data)
                if invalid_response.status_code == 400:
                    self.log_test(
                        "Password Reset Confirm API - Invalid Token",
                        True,
                        "Correctly rejects invalid reset token"
                    )
                else:
                    self.log_test(
                        "Password Reset Confirm API - Invalid Token",
                        False,
                        error=f"Expected 400, got {invalid_response.status_code}"
                    )
                    
                # Test password requirements in reset
                short_confirm_data = {
                    "resetToken": self.reset_token,
                    "newPassword": "123",
                    "confirmPassword": "123"
                }
                
                short_response = self.session.post(url, json=short_confirm_data)
                if short_response.status_code == 400:
                    self.log_test(
                        "Password Reset Confirm API - Password Requirements",
                        True,
                        "Correctly enforces password requirements during reset"
                    )
                else:
                    self.log_test(
                        "Password Reset Confirm API - Password Requirements",
                        False,
                        error=f"Expected 400 for short password, got {short_response.status_code}"
                    )
            else:
                self.log_test(
                    "Password Reset Confirm API",
                    False,
                    error="No reset token available for testing"
                )
                
        except Exception as e:
            self.log_test(
                "Password Reset Confirm API",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_field_validation_and_sanitization(self):
        """Test field validation and sanitization in profile updates"""
        try:
            print("🧹 TESTING FIELD VALIDATION AND SANITIZATION...")
            
            url = f"{self.base_url}/pro/profile"
            
            # Test with various input types
            test_data = {
                "email": "  marie.test@example.com  ",  # Should be trimmed
                "phone": "  +41 22 123 4567  ",        # Should be trimmed
                "bio": "  This is a test bio with spaces  ",  # Should be trimmed
                "photoUrl": "data:image/jpeg;base64,validbase64data"
            }
            
            response = self.session.put(url, json=test_data)
            
            if response.status_code == 200:
                data = response.json()
                profile = data.get('profile', {})
                
                # Check that fields were properly trimmed
                trimmed_correctly = (
                    profile.get('email') == 'marie.test@example.com' and
                    profile.get('phone') == '+41 22 123 4567' and
                    profile.get('bio') == 'This is a test bio with spaces'
                )
                
                if trimmed_correctly:
                    self.log_test(
                        "Field Validation and Sanitization",
                        True,
                        "Fields properly trimmed and sanitized during update"
                    )
                else:
                    self.log_test(
                        "Field Validation and Sanitization",
                        False,
                        error="Fields not properly trimmed during update"
                    )
            else:
                self.log_test(
                    "Field Validation and Sanitization",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Field Validation and Sanitization",
                False,
                error=f"Exception: {str(e)}"
            )

    def test_photo_upload_handling(self):
        """Test photo upload handling with data URLs"""
        try:
            print("📸 TESTING PHOTO UPLOAD HANDLING...")
            
            url = f"{self.base_url}/pro/profile"
            
            # Test with valid data URL
            valid_data_url = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
            
            photo_data = {
                "photoUrl": valid_data_url
            }
            
            response = self.session.put(url, json=photo_data)
            
            if response.status_code == 200:
                data = response.json()
                profile = data.get('profile', {})
                
                if profile.get('photoUrl') == valid_data_url:
                    self.log_test(
                        "Photo Upload Handling - Data URL",
                        True,
                        "Successfully handles data URL photo uploads"
                    )
                else:
                    self.log_test(
                        "Photo Upload Handling - Data URL",
                        False,
                        error="Data URL not properly stored"
                    )
            else:
                self.log_test(
                    "Photo Upload Handling - Data URL",
                    False,
                    error=f"HTTP {response.status_code}: {response.text}"
                )
            
            # Test with regular URL
            regular_url = "https://example.com/photo.jpg"
            regular_data = {
                "photoUrl": regular_url
            }
            
            regular_response = self.session.put(url, json=regular_data)
            
            if regular_response.status_code == 200:
                regular_result = regular_response.json()
                regular_profile = regular_result.get('profile', {})
                
                if regular_profile.get('photoUrl') == regular_url:
                    self.log_test(
                        "Photo Upload Handling - Regular URL",
                        True,
                        "Successfully handles regular photo URLs"
                    )
                else:
                    self.log_test(
                        "Photo Upload Handling - Regular URL",
                        False,
                        error="Regular URL not properly stored"
                    )
            else:
                self.log_test(
                    "Photo Upload Handling - Regular URL",
                    False,
                    error=f"HTTP {regular_response.status_code}: {regular_response.text}"
                )
                
        except Exception as e:
            self.log_test(
                "Photo Upload Handling",
                False,
                error=f"Exception: {str(e)}"
            )

    def run_comprehensive_tests(self):
        """Run all profile management tests"""
        print("🏥 PROFESSIONAL PROFILE MANAGEMENT SYSTEM - COMPREHENSIVE TESTING")
        print("=" * 80)
        print(f"Testing with Marie Dubois credentials: {MARIE_CREDENTIALS['proCode']}")
        print(f"Base URL: {self.base_url}")
        print("=" * 80)
        print()
        
        # Step 1: Authenticate
        if not self.authenticate_marie():
            print("❌ AUTHENTICATION FAILED - Cannot proceed with profile tests")
            return False
        
        # Step 2: Test all profile management endpoints
        self.test_get_profile_information()
        self.test_get_profile_without_token()
        self.test_update_profile()
        self.test_change_password()
        self.test_password_reset_request()
        self.test_password_reset_confirm()
        self.test_field_validation_and_sanitization()
        self.test_photo_upload_handling()
        
        # Generate summary
        self.generate_summary()
        
        return True

    def generate_summary(self):
        """Generate test summary"""
        print("\n" + "=" * 80)
        print("📊 PROFESSIONAL PROFILE MANAGEMENT TESTING SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if "✅ PASS" in r['status']])
        failed_tests = total_tests - passed_tests
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {failed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        print()
        
        if failed_tests > 0:
            print("❌ FAILED TESTS:")
            for result in self.test_results:
                if "❌ FAIL" in result['status']:
                    print(f"  - {result['test']}: {result['error']}")
            print()
        
        print("✅ PASSED TESTS:")
        for result in self.test_results:
            if "✅ PASS" in result['status']:
                print(f"  - {result['test']}")
        
        print("\n" + "=" * 80)
        
        if success_rate >= 90:
            print("🎉 PROFESSIONAL PROFILE MANAGEMENT SYSTEM IS FULLY OPERATIONAL!")
        elif success_rate >= 75:
            print("⚠️ PROFESSIONAL PROFILE MANAGEMENT SYSTEM IS MOSTLY WORKING WITH MINOR ISSUES")
        else:
            print("🚨 PROFESSIONAL PROFILE MANAGEMENT SYSTEM HAS CRITICAL ISSUES")
        
        print("=" * 80)

if __name__ == "__main__":
    tester = ProfileManagementTester()
    success = tester.run_comprehensive_tests()
    
    if not success:
        sys.exit(1)