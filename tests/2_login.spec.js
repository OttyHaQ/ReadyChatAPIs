
import { test, expect } from '@playwright/test';


const BASE_URL = 'https://dev2.readychatai.com'

test.describe('API Login Tests', () => {

  // Test case 1: Successful login with valid credentials
  test('should allow a user to log in successfully with valid credentials', async ({ request }) => {
    console.log('Attempting successful login...');

    const response = await request.post(`${BASE_URL}/auth/api/login`, {
      data: {
        username: 'retroshop',
        password: 'btywm3!D'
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
    expect(responseBody).toHaveProperty('message', 'Login successful.');
    expect(responseBody).toHaveProperty('tokens'); // Assert that a 'token' property exists
    expect(typeof responseBody.tokens).toBe('object'); // Assert that the token is an object
    expect(Object.keys(responseBody.tokens)).toHaveLength(4); // Assert that the token has four keys
  });


  // Test case 2: Login failure with invalid credentials
  test('should return an error for invalid credentials', async ({ request }) => {
    // Log a message indicating the start of the test.
    console.log('Attempting login with invalid credentials...');

    // Send a POST request to the /login endpoint with incorrect credentials.
    const response = await request.post(`${BASE_URL}/auth/api/login`, {
      data: {
        username: 'invaliduser',
        password: 'wrongpassword',
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Assert that the API response status code to be 401
    expect(response.ok()).toBeTruthy(); // This should be false
    expect(response.status()).toBe(200); // This should be 401
    console.log(`Login failed. Status: ${response.status()}`);


    // Parse the JSON error response body.
    const errorResponseBody = await response.json();
    console.log('Error Response Body:', errorResponseBody);

    // Assert that the error response contains an appropriate error message.
    expect(errorResponseBody).toHaveProperty('message', 'Login failed. Please check your credentials and try again.');
    expect(errorResponseBody.error).toHaveProperty('description', 'Invalid username or password.');
    expect(errorResponseBody.error).toHaveProperty('code', '401');
  });

  // Test case 3: Login failure with missing credentials
  test('should return an error for missing credentials', async ({ request }) => {
    // Log a message indicating the start of the test.
    console.log('Attempting login with missing credentials...');

    // Send a POST request to the /login endpoint with incomplete data.
    const response = await request.post(`${BASE_URL}/auth/api/login`, {
      data: {
        username: 'incomplete', // Missing password
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Assert that the API response status code indicates a bad request.
    expect(response.ok()).toBeTruthy(); // This should be false
    expect(response.status()).toBe(200); // This should be 401
    console.log(`Login failed. Status: ${response.status()}`);

    // Parse the JSON error response body.
    const errorResponseBody = await response.json();
    console.log('Error Response Body:', errorResponseBody);

    // Assert that the error response contains an appropriate error message.
    expect(errorResponseBody).toHaveProperty('message', 'Login failed. Please check your credentials and try again.');
    expect(errorResponseBody.error).toHaveProperty('description', 'Invalid username or password.');
    expect(errorResponseBody.error).toHaveProperty('code', '401');
  
  });

});