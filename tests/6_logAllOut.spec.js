const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://dev2.readychatai.com';

const LOGIN_ENDPOINT = `${BASE_URL}/auth/api/login`; 
const LOGALLOUT_ENDPOINT = `${BASE_URL}/auth/api/logoutall`;

test.describe('API Logout All Tests', () => {

  test.describe.configure({ mode: 'serial' });
 
  let currentRefreshToken;
//   let currentAccessToken

  test.beforeEach(async ({ request }) => {
    console.log('Running beforeEach: Obtaining a fresh refresh token for this test context...');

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

      // Assert that the initial login was successful.
      expect(loginResponse.ok()).toBeTruthy();
      const loginResponseBody = await loginResponse.json();


      if (loginResponseBody && loginResponseBody.tokens.refresh && loginResponseBody.tokens.access) {
        currentRefreshToken = loginResponseBody.tokens.refresh;
        // currentAccessToken = loginResponseBody.tokens.access;
      } else {
        throw new Error('Login response did not contain a refresh token.');
      }

      // Basic assertions for the extracted refresh token.
      expect(typeof currentRefreshToken).toBe('string');
      expect(currentRefreshToken).not.toBeNull();
      expect(currentRefreshToken.length).toBeGreaterThan(0);

      console.log('Fresh Access token obtained for this test context.');

   } catch (error) {
      console.error(`Failed to obtain fresh refresh token in beforeEach: ${error.message}`);
      test.fail(`Setup failed: Could not obtain fresh refresh token. Please check initial login endpoint and credentials. Error: ${error.message}`);
    }
  });

  // Test case: Successfully logout all
  test('should successfully logout', async ({ request }) => {
    console.log('Running test: Attempting to logout...');
    // Ensure the refresh token was successfully obtained in beforeEach.
    expect(currentRefreshToken).toBeDefined();

    let logoutAllResponse;
    try {
      // 3. Use the unique refresh token obtained in `beforeEach` to refresh.
      logoutAllResponse = await request.post(LOGALLOUT_ENDPOINT, {
        data: {
          refresh: currentRefreshToken,
        },
        // headers: {
        //   Authorization: `Bearer ${currentAccessToken}`,
        // },
      });
    } catch (error) {
      console.error(`Network or API call error during refresh attempt: ${error.message}`);
      test.fail(`Failed to make refresh token request: ${error.message}`);
      return;
    }
    
    // Assert that the API response status code is 200 (OK)
    expect(logoutAllResponse.ok()).toBeTruthy();
    expect(logoutAllResponse.status()).toBe(200);
     console.log(`Logout successful. Status: ${logoutAllResponse.status()}`);

    // Parse the JSON response body.
    const responseBody = await logoutAllResponse.json();
    console.log('Response Body:', responseBody);

    // Assert that the response body contains a success message
    expect(responseBody).toHaveProperty('success', true);
    expect(responseBody).toHaveProperty('message', "Logged out all successfully."); 
  });
})