const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://dev2.readychatai.com';

const LOGIN_ENDPOINT = `${BASE_URL}/auth/api/login`;
const CHECK_STATUS_ENDPOINT = `${BASE_URL}/auth/api/check-status`;

test.describe('API Password Reset Tests', () => {

  test.describe.configure({ mode: 'serial' });

  let currentAccessToken; 

  test.beforeEach(async ({ request }) => {
    console.log('Running beforeEach: Attempting to obtain a fresh access token...');

    try {
      const loginResponse = await request.post(LOGIN_ENDPOINT, {
        data: {
          username: 'retroshop', 
          password: 'btywm3!D',   
        },
        headers: {
          'Content-Type': 'application/json',
        },
      });

      expect(loginResponse.ok()).toBeTruthy();
      const loginResponseBody = await loginResponse.json();

      if (loginResponseBody && loginResponseBody.tokens && loginResponseBody.tokens.access) {
        currentAccessToken = loginResponseBody.tokens.access;
      } else {
        throw new Error('Login response did not contain an access token. Check API response structure.');
      }

      expect(typeof currentAccessToken).toBe('string');
      expect(currentAccessToken).not.toBeNull();
      expect(currentAccessToken.length).toBeGreaterThan(0);

      console.log('Fresh Access token obtained successfully for this test context.');

    } catch (error) {
      console.error(`Failed to obtain fresh access token in beforeEach: ${error.message}`);
      test.fail(`Setup failed: Could not obtain fresh access token. Please check initial login endpoint and credentials. Error: ${error.message}`);
    }
  });

 
  // Test Case: Successfully check user status
  test('should successfully check user status', async ({ request }) => {
    console.log('Running test: Attempting to check user status...');

    // Ensure an access token was successfully obtained in `beforeEach`
    expect(currentAccessToken).toBeDefined();

    let response;
    try {
      response = await request.get(CHECK_STATUS_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${currentAccessToken}`
      }
    });

    } catch (error) {
      console.error(`Network or API call error during status check attempt: ${error.message}`);
      test.fail(`Failed to make status check request: ${error.message}`);
      return; 
    }

    // expect(response.ok()).toBeTruthy(); 
    expect(response.status()).toBe(200); 

    console.log(`Status check initiated. Status: ${response.status()}`);

    const responseBody = await response.json();
    console.log('Response Body:', responseBody);

    // Assert that the response body contains the expected success properties
    expect(responseBody).toHaveProperty('success', true);
    expect(responseBody).toHaveProperty('message', "User found.");
  });
});