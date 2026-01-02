import requests
import sys
import json
from datetime import datetime
import uuid

class GameTopUpAPITester:
    def __init__(self, base_url="https://gamecharge-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    self.log_test(name, True)
                    return True, response_data
                except:
                    self.log_test(name, True, "No JSON response")
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f" - {error_detail}"
                except:
                    pass
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_auth_register(self):
        """Test user registration"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        test_data = {
            "email": test_email,
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True, test_email, "TestPass123!"
        return False, None, None

    def test_auth_login(self, email, password):
        """Test user login"""
        login_data = {
            "email": email,
            "password": password
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_auth_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_games(self):
        """Test get games list"""
        success, response = self.run_test(
            "Get Games List",
            "GET",
            "games",
            200
        )
        
        if success and isinstance(response, list) and len(response) > 0:
            # Check if games have required fields
            game = response[0]
            required_fields = ['id', 'name', 'slug', 'image_url', 'popular', 'active']
            if all(field in game for field in required_fields):
                return True, response
            else:
                self.log_test("Games List Structure", False, "Missing required fields")
                return False, []
        return False, []

    def test_get_game_detail(self, game_slug):
        """Test get game detail"""
        success, response = self.run_test(
            f"Get Game Detail ({game_slug})",
            "GET",
            f"games/{game_slug}",
            200
        )
        
        if success and 'packages' in response:
            return True, response
        return False, {}

    def test_create_transaction(self, game_data):
        """Test create transaction"""
        if not game_data or not game_data.get('packages'):
            self.log_test("Create Transaction", False, "No game data available")
            return False, None
        
        package = game_data['packages'][0]
        transaction_data = {
            "game_id": game_data['id'],
            "package_id": package['id'],
            "user_game_id": "123456789",
            "server_id": "TestServer",
            "payment_method": "dana"
        }
        
        success, response = self.run_test(
            "Create Transaction",
            "POST",
            "transactions",
            200,
            data=transaction_data
        )
        
        if success and 'id' in response:
            return True, response['id']
        return False, None

    def test_get_transactions(self):
        """Test get user transactions"""
        success, response = self.run_test(
            "Get User Transactions",
            "GET",
            "transactions",
            200
        )
        return success, response if success else []

    def test_get_transaction_detail(self, transaction_id):
        """Test get transaction detail"""
        success, response = self.run_test(
            "Get Transaction Detail",
            "GET",
            f"transactions/{transaction_id}",
            200
        )
        return success, response if success else {}

    def test_simulate_payment(self, transaction_id):
        """Test simulate payment status update"""
        success, response = self.run_test(
            "Simulate Payment (First Update)",
            "PUT",
            f"transactions/{transaction_id}/simulate-payment",
            200,
            data={}
        )
        
        if success:
            # Test second update
            success2, response2 = self.run_test(
                "Simulate Payment (Second Update)",
                "PUT",
                f"transactions/{transaction_id}/simulate-payment",
                200,
                data={}
            )
            return success2, response2 if success2 else {}
        return False, {}

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting Game Top-Up API Tests...")
        print(f"📍 Testing API: {self.api_url}")
        print("=" * 60)

        # Test 1: User Registration
        reg_success, test_email, test_password = self.test_auth_register()
        if not reg_success:
            print("❌ Registration failed, stopping tests")
            return self.get_summary()

        # Test 2: User Login (with registered credentials)
        if not self.test_auth_login(test_email, test_password):
            print("❌ Login failed, stopping tests")
            return self.get_summary()

        # Test 3: Get Current User
        if not self.test_auth_me():
            print("❌ Get current user failed")

        # Test 4: Get Games List
        games_success, games_data = self.test_get_games()
        if not games_success:
            print("❌ Get games failed, stopping transaction tests")
            return self.get_summary()

        # Test 5: Get Game Detail
        game_slug = games_data[0]['slug'] if games_data else 'mobile-legends'
        game_detail_success, game_detail = self.test_get_game_detail(game_slug)
        
        # Test 6: Create Transaction
        transaction_success, transaction_id = self.test_create_transaction(game_detail if game_detail_success else None)
        
        # Test 7: Get User Transactions
        self.test_get_transactions()
        
        # Test 8: Get Transaction Detail
        if transaction_id:
            self.test_get_transaction_detail(transaction_id)
            
            # Test 9: Simulate Payment Updates
            self.test_simulate_payment(transaction_id)

        return self.get_summary()

    def get_summary(self):
        """Get test summary"""
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check details above.")
            failed_tests = [r for r in self.test_results if not r['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            return False

def main():
    """Main test execution"""
    tester = GameTopUpAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': f"{(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%",
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())