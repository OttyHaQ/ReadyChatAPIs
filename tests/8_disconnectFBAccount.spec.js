const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://dev2.readychatai.com';

const INITIAL_LOGIN_ENDPOINT = `${BASE_URL}/auth/api/login`; 
const FB_DELETE_ENDPOINT = `${BASE_URL}/auth/api/facebook-connect`;

test.describe('Delect Facebook Connect', () => {

  test.describe.configure({ mode: 'serial' });
 
  let currentRefreshToken;
  let currentAccessToken;

  test.beforeEach(async ({ request }) => {
    console.log('Running beforeEach: Obtaining a fresh refresh token for this test context...');

    try {
      const loginResponse = await request.post(INITIAL_LOGIN_ENDPOINT, {
        data: {
          username: 'Otty_testhub',
          password: 'Nsisong03@@',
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

  // Test case: Successfully delete facebook account connect
  test('should successfully delete facebook connect', async ({ request }) => {
    console.log('Running test: Attempting to delete facebook connect...');
    // Ensure the refresh token was successfully obtained in beforeEach.
    expect(currentRefreshToken).toBeDefined();

    let deleteFBResponse;
    try {
      // 3. Use the unique refresh token obtained in `beforeEach` to refresh.
      deleteFBResponse = await request.delete(FB_DELETE_ENDPOINT, {
        headers: {
          Authorization: currentAccessToken,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error(`Network or API call error during refresh attempt: ${error.message}`);
      test.fail(`Failed to make facebook connect delete request: ${error.message}`);
      return;
    }

    // Assert the response status for successful delete.
    expect(deleteFBResponse.status()).toBe(200); // Expect a 200 OK status
    console.log(`Delete Facebook Connect successful. Status: ${deleteFBResponse.status()}`);

    const deleteFBResponseBody = await deleteFBResponse.json();
    console.log('Delete Facebook Connect Response Body:', deleteFBResponseBody);

    expect(deleteFBResponseBody).toHaveProperty('success'); // Expect a new access token
    expect(typeof deleteFBResponseBody.access).toBe('string');
    expect(deleteFBResponseBody.access.length).toBeGreaterThan(0);
  });
});