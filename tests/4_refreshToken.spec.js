const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://dev2.readychatai.com';

const INITIAL_LOGIN_ENDPOINT = `${BASE_URL}/auth/api/login`; 
const REFRESH_TOKEN_ENDPOINT = `${BASE_URL}/auth/api/refresh`;

test.describe('API Refresh Token Tests', () => {

  test.describe.configure({ mode: 'serial' });
 
  let currentRefreshToken;
  let currentAccessToken;

  test.beforeEach(async ({ request }) => {
    console.log('Running beforeEach: Obtaining a fresh refresh token for this test context...');

    try {
      const loginResponse = await request.post(INITIAL_LOGIN_ENDPOINT, {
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

      if (loginResponseBody && loginResponseBody.tokens.refresh) {
        currentRefreshToken = loginResponseBody.tokens.refresh;
        currentAccessToken = loginResponseBody.tokens.access;
      } else {
        throw new Error('Login response did not contain a refresh token.');
      }

      // Basic assertions for the extracted refresh token.
      expect(typeof currentRefreshToken).toBe('string');
      expect(currentRefreshToken).not.toBeNull();
      expect(currentRefreshToken.length).toBeGreaterThan(0);

      console.log('Fresh refresh token obtained for this test context.');

   } catch (error) {
      console.error(`Failed to obtain fresh refresh token in beforeEach: ${error.message}`);
      test.fail(`Setup failed: Could not obtain fresh refresh token. Please check initial login endpoint and credentials. Error: ${error.message}`);
    }
  });

  // Test case: Successfully refresh token
  test('should successfully refresh the access token using a valid refresh token', async ({ request }) => {
    console.log('Running test: Attempting to refresh token...');
    // Ensure the refresh token was successfully obtained in beforeEach.
    expect(currentRefreshToken).toBeDefined();

    let refreshResponse;
    try {
      // 3. Use the unique refresh token obtained in `beforeEach` to refresh.
      refreshResponse = await request.post(REFRESH_TOKEN_ENDPOINT, {
        data: {
          refresh: currentRefreshToken,
        },
        headers: {
          Authorization: currentAccessToken,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error(`Network or API call error during refresh attempt: ${error.message}`);
      test.fail(`Failed to make refresh token request: ${error.message}`);
      return;
    }

    // Assert the response status for successful refresh.
    expect(refreshResponse.status()).toBe(200); // Expect a 200 OK status
    console.log(`Token refresh successful. Status: ${refreshResponse.status()}`);

    const refreshResponseBody = await refreshResponse.json();
    console.log('Refresh Token Response Body:', refreshResponseBody);

    expect(refreshResponseBody).toHaveProperty('access'); // Expect a new access token
    expect(typeof refreshResponseBody.access).toBe('string');
    expect(refreshResponseBody.access.length).toBeGreaterThan(0);


    console.log('Refresh token test completed successfully.');
  });

  //Test case for attempting refresh with an invalid/expired token.
  test('should fail to refresh with an invalid or expired refresh token', async ({ request }) => {
    console.log('Running test: Attempting refresh with a known invalid token...');
    const invalidToken = 'jnhduidkmclsamlmay7678ujhdbgsttye8eieojnss';

    let refreshResponse;
    try {
      refreshResponse = await request.post(REFRESH_TOKEN_ENDPOINT, {
        data: {
          refresh: invalidToken,
        },
        headers: {
          Authorization: currentAccessToken,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error(`Network or API call error during invalid refresh attempt: ${error.message}`);
      test.fail(`Failed to make API request: ${error.message}`);
      return;
    }

    
    expect(refreshResponse.status()).toBe(401); 
    console.log(`Invalid refresh token test completed as expected. Status: ${refreshResponse.status()}`);

    const errorResponseBody = await refreshResponse.json();
    console.log('Error Response Body (Invalid Token):', errorResponseBody);

    expect(errorResponseBody).toHaveProperty('message', 'Refresh token invalid or blacklisted.');
    expect(errorResponseBody.error).toHaveProperty('code', '401'); 
  });

});

