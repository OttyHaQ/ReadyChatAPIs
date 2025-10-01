const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://dev2.readychatai.com';

const LOGIN_ENDPOINT = `${BASE_URL}/auth/api/login`;
const RESET_PASSWORD_ENDPOINT = `${BASE_URL}/auth/api/reset-password`;

test.describe.skip('API Password Reset Tests', () => {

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

 
  // Test Case: Successfully Initiate Password Reset via Username
  test('should successfully initiate password reset using username', async ({ request }) => {
    console.log('Running test: Attempting to initiate password reset via username...');

    // Ensure an access token was successfully obtained in `beforeEach`
    expect(currentAccessToken).toBeDefined();

    let response;
    try {
      response = await request.post(RESET_PASSWORD_ENDPOINT, {
        data: {
          username: 'retroshop',
        },
        headers: {
          Authorization: `Bearer ${currentAccessToken}`,
          'Content-Type': 'application/json',
        },
      });

    } catch (error) {
      console.error(`Network or API call error during password reset attempt: ${error.message}`);
      test.fail(`Failed to make password reset request: ${error.message}`);
      return; 
    }

    // expect(response.ok()).toBeTruthy(); 
    expect(response.status()).toBe(200); 

    console.log(`Password reset initiated. Status: ${response.status()}`);

    // Parse the JSON response body
    const responseBody = await response.json();
    console.log('Response Body:', responseBody);

    // Assert that the response body contains the expected success properties
    expect(responseBody).toHaveProperty('success', true);
    expect(responseBody).toHaveProperty('message', "Password reset initiated successfully. Please check your email for further instructions.");
  });

//   // ---
//   // Optional Test Case: Successfully Initiate Password Reset via Email
//   // (Assuming your API supports both username and email for reset)
//   // ---
//   test('should successfully initiate password reset using email', async ({ request }) => {
//     console.log('Running test: Attempting to initiate password reset via email...');

//     expect(currentAccessToken).toBeDefined(); // Ensure token is present

//     const emailToReset = 'retroshop@example.com'; // **Replace with a valid email that exists in your system**

//     let response;
//     try {
//       response = await request.post(RESET_PASSWORD_ENDPOINT, {
//         data: {
//           email: emailToReset, // Specify the email for password reset
//         },
//         headers: {
//           Authorization: `Bearer ${currentAccessToken}`,
//           'Content-Type': 'application/json',
//         },
//       });

//     } catch (error) {
//       console.error(`Network or API call error during email password reset attempt: ${error.message}`);
//       test.fail(`Failed to make email password reset request: ${error.message}`);
//       return;
//     }

//     expect(response.ok()).toBeTruthy();
//     expect(response.status()).toBe(200);
//     console.log(`Password reset initiated via email. Status: ${response.status()}`);

//     const responseBody = await response.json();
//     console.log('Response Body:', responseBody);

//     expect(responseBody).toHaveProperty('success', true);
//     expect(responseBody).toHaveProperty('message', "Password reset initiated successfully. Please check your email for further instructions.");
//   });

//   // ---
//   // Optional Test Case: Invalid Access Token for Reset Password
//   // ---
//   test('should return 401 for invalid access token during password reset', async ({ request }) => {
//     console.log('Running test: Attempting password reset with an invalid access token...');

//     const invalidAccessToken = 'invalid.token.123'; // An intentionally invalid token
//     const usernameForReset = 'retroshop';

//     const response = await request.post(RESET_PASSWORD_ENDPOINT, {
//       data: {
//         username: usernameForReset,
//       },
//       headers: {
//         Authorization: `Bearer ${invalidAccessToken}`, // Use the invalid token
//         'Content-Type': 'application/json',
//       },
//     });

//     // Assert that the response status is 401 (Unauthorized)
//     expect(response.status()).toBe(401);
//     const responseBody = await response.json();
//     console.log('Error Response Body:', responseBody);
//     // You might also assert on specific error messages if your API provides them
//     expect(responseBody).toHaveProperty('message');
//     expect(responseBody.message).toContain('Unauthorized'); // Adjust based on actual API error message
//   });
});