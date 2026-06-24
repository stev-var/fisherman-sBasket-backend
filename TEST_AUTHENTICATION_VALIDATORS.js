/**
 * ============================================================
 * TEST AUTHENTICATION VALIDATORS
 * ============================================================
 * 
 * This file demonstrates how to test the express-validator
 * authentication validators
 * 
 * Run with: node TEST_AUTHENTICATION_VALIDATORS.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5001/api';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Test result tracker
let testsPassed = 0;
let testsFailed = 0;

/**
 * Helper function to make HTTP requests
 */
async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, status: response.status, data: response.data };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status,
      data: error.response?.data,
    };
  }
}

/**
 * Test helper function
 */
async function test(name, testFn) {
  try {
    console.log(`\n${colors.cyan}Testing: ${name}${colors.reset}`);
    await testFn();
    console.log(`${colors.green}✓ PASSED${colors.reset}`);
    testsPassed++;
  } catch (error) {
    console.log(`${colors.red}✗ FAILED: ${error.message}${colors.reset}`);
    testsFailed++;
  }
}

/**
 * Assertion helpers
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
}

/**
 * ============================================================
 * USER AUTHENTICATION TESTS
 * ============================================================
 */

async function runUserTests() {
  console.log(`\n${colors.blue}========================================`);
  console.log(`USER AUTHENTICATION TESTS`);
  console.log(`========================================${colors.reset}`);

  // Test 1: User registration - invalid email
  await test('User Registration - Invalid Email', async () => {
    const response = await makeRequest('POST', '/users/auth/register', {
      email: 'invalid-email',
      password: 'ValidPass@123',
      confirmPassword: 'ValidPass@123',
      firstName: 'John',
      lastName: 'Doe',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
    assert(
      response.data.errors.some((e) => e.field === 'email'),
      'Should have email validation error'
    );
  });

  // Test 2: User registration - weak password
  await test('User Registration - Weak Password', async () => {
    const response = await makeRequest('POST', '/users/auth/register', {
      email: 'user@example.com',
      password: 'weak',
      confirmPassword: 'weak',
      firstName: 'John',
      lastName: 'Doe',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
    assert(
      response.data.errors.some((e) => e.field === 'password'),
      'Should have password validation error'
    );
  });

  // Test 3: User registration - password mismatch
  await test('User Registration - Password Mismatch', async () => {
    const response = await makeRequest('POST', '/users/auth/register', {
      email: 'user@example.com',
      password: 'ValidPass@123',
      confirmPassword: 'DifferentPass@123',
      firstName: 'John',
      lastName: 'Doe',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
  });

  // Test 4: User registration - short first name
  await test('User Registration - First Name Too Short', async () => {
    const response = await makeRequest('POST', '/users/auth/register', {
      email: 'user@example.com',
      password: 'ValidPass@123',
      confirmPassword: 'ValidPass@123',
      firstName: 'J',
      lastName: 'Doe',
    });

    assert(!response.success, 'Should fail validation');
    assert(
      response.data.errors.some((e) => e.field === 'firstName'),
      'Should have firstName validation error'
    );
  });

  // Test 5: User login - missing password
  await test('User Login - Missing Password', async () => {
    const response = await makeRequest('POST', '/users/auth/login', {
      email: 'user@example.com',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
    assert(
      response.data.errors.some((e) => e.field === 'password'),
      'Should require password'
    );
  });

  // Test 6: User login - invalid email
  await test('User Login - Invalid Email', async () => {
    const response = await makeRequest('POST', '/users/auth/login', {
      email: 'not-an-email',
      password: 'anypassword',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
  });
}

/**
 * ============================================================
 * ADMIN AUTHENTICATION TESTS
 * ============================================================
 */

async function runAdminTests() {
  console.log(`\n${colors.blue}========================================`);
  console.log(`ADMIN AUTHENTICATION TESTS`);
  console.log(`========================================${colors.reset}`);

  // Test 1: Admin registration - weak password
  await test('Admin Registration - Weak Password (Too Short)', async () => {
    const response = await makeRequest('POST', '/admin/auth/register', {
      email: 'admin@example.com',
      password: 'Short@1',
      confirmPassword: 'Short@1',
      firstName: 'Jane',
      lastName: 'Smith',
      adminCode: 'ADMIN_SECRET_2024',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
    assert(
      response.data.errors.some((e) => e.field === 'password'),
      'Should have password validation error'
    );
  });

  // Test 2: Admin registration - missing special character in password
  await test('Admin Registration - Password Missing Special Character', async () => {
    const response = await makeRequest('POST', '/admin/auth/register', {
      email: 'admin@example.com',
      password: 'NoSpecialChar123',
      confirmPassword: 'NoSpecialChar123',
      firstName: 'Jane',
      lastName: 'Smith',
      adminCode: 'ADMIN_SECRET_2024',
    });

    assert(!response.success, 'Should fail validation');
    assert(
      response.data.errors.some((e) => e.field === 'password'),
      'Should require special character'
    );
  });

  // Test 3: Admin registration - invalid admin code
  await test('Admin Registration - Invalid Admin Code', async () => {
    const response = await makeRequest('POST', '/admin/auth/register', {
      email: 'admin@example.com',
      password: 'ValidAdmin@Pass123',
      confirmPassword: 'ValidAdmin@Pass123',
      firstName: 'Jane',
      lastName: 'Smith',
      adminCode: 'WRONG_CODE',
    });

    assert(!response.success, 'Should fail validation');
    assert(response.status === 400, 'Should return 400');
  });

  // Test 4: Admin login - valid format
  await test('Admin Login - Valid Email and Password Format', async () => {
    const response = await makeRequest('POST', '/admin/auth/login', {
      email: 'admin@example.com',
      password: 'AdminPass@123',
    });

    // May fail due to user not existing, but validation should pass
    // Status could be 200 (success), 401 (auth failure), but not 400 (validation)
    if (response.status === 400) {
      throw new Error(
        'Valid format should not return validation error (400). Got: ' +
          JSON.stringify(response.data)
      );
    }
  });
}

/**
 * ============================================================
 * VALIDATION ERROR FORMAT TESTS
 * ============================================================
 */

async function runErrorFormatTests() {
  console.log(`\n${colors.blue}========================================`);
  console.log(`ERROR RESPONSE FORMAT TESTS`);
  console.log(`========================================${colors.reset}`);

  // Test 1: Error response has correct structure
  await test('Error Response Has Correct Structure', async () => {
    const response = await makeRequest('POST', '/users/auth/login', {
      email: 'invalid',
    });

    assert(!response.success, 'Should fail');
    assert(response.data.success === false, 'Should have success: false');
    assert(response.data.message === 'Validation failed', 'Should have message');
    assert(Array.isArray(response.data.errors), 'Should have errors array');
    assert(
      response.data.errors[0].field !== undefined,
      'Error should have field'
    );
    assert(
      response.data.errors[0].message !== undefined,
      'Error should have message'
    );
  });

  // Test 2: Multiple validation errors
  await test('Multiple Validation Errors', async () => {
    const response = await makeRequest('POST', '/users/auth/register', {
      email: 'invalid',
      password: 'weak',
      firstName: 'J',
    });

    assert(!response.success, 'Should fail');
    assert(response.data.errors.length > 1, 'Should have multiple errors');
  });
}

/**
 * ============================================================
 * MAIN TEST RUNNER
 * ============================================================
 */

async function runAllTests() {
  console.log(`\n${colors.yellow}${'='.repeat(50)}${colors.reset}`);
  console.log(`${colors.yellow}EXPRESS-VALIDATOR AUTHENTICATION TESTS${colors.reset}`);
  console.log(`${colors.yellow}${'='.repeat(50)}${colors.reset}`);

  try {
    // Check if server is running
    try {
      await makeRequest('GET', '/users');
    } catch {
      console.log(
        `${colors.red}ERROR: Server not running on ${BASE_URL}${colors.reset}`
      );
      console.log(
        `${colors.yellow}Please start the server with: npm run dev${colors.reset}`
      );
      return;
    }

    await runUserTests();
    await runAdminTests();
    await runErrorFormatTests();

    // Print summary
    console.log(`\n${colors.blue}${'='.repeat(50)}${colors.reset}`);
    console.log(`${colors.blue}TEST SUMMARY${colors.reset}`);
    console.log(`${colors.blue}${'='.repeat(50)}${colors.reset}`);
    console.log(`${colors.green}Passed: ${testsPassed}${colors.reset}`);
    console.log(`${colors.red}Failed: ${testsFailed}${colors.reset}`);
    console.log(
      `Total: ${testsPassed + testsFailed}\n`
    );

    if (testsFailed === 0) {
      console.log(`${colors.green}All tests passed! ✓${colors.reset}\n`);
    }
  } catch (error) {
    console.error(`${colors.red}Test suite error: ${error.message}${colors.reset}`);
  }
}

// Run tests
runAllTests();

module.exports = { runAllTests };
