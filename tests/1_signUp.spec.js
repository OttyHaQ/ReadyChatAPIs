import { test, expect } from '@playwright/test';
const { randomUsername } = require('../utils/test-data'); 


const BASE_URL = 'https://dev2.readychatai.com'



test.describe('API Sign Tests', () => {

  // Test case 1: Successful signup with valid credentials
  test('should allow a user to sign in successfully with valid credentials', async ({ request }) => {
    console.log('Attempting successful signup...');

    const newUserName = randomUsername();
    const newPassword = "P@ssword01";
    const newEmail = `${newUserName}@mailinator.com`

    const response = await request.post(`${BASE_URL}/auth/api/signup`, {
      data: {
                "username": newUserName,
                "password": newPassword,
                "email": newEmail
            },
      headers: {
        'Content-Type': 'application/json'
      }
    });
    

    // Assert that the API response status code is 200 (OK)
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
     console.log(`Login successful. Status: ${response.status()}`);

    // Parse the JSON response body.
    const responseBody = await response.json();
    console.log('Response Body:', responseBody);

    // Assert that the response body contains a success message or a token.
    expect(responseBody).toHaveProperty('message', 'Registration successful.');
    expect(responseBody).toHaveProperty('user'); // Assert that a 'token' property exists
    expect(typeof responseBody.user).toBe('object'); // Assert that the token is an object
    expect(Object.keys(responseBody.user)).toHaveLength(19); // Assert that the token has four keys
    expect(typeof responseBody.user.id).toBe('number');;
  });

});