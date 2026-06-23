const http = require('http');

const API_URL = 'http://localhost:5001/api';

// Helper function to make HTTP requests using node's built-in modules
const makeRequest = (method, urlPath, data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = `${API_URL}${urlPath}`;
    const payload = data ? JSON.stringify(data) : '';
    
    const requestHeaders = {
      'Content-Type': 'application/json',
      ...headers,
    };
    
    if (data) {
      requestHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    
    const options = {
      method,
      headers: requestHeaders,
    };
    
    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, rawBody: body });
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    if (data) {
      req.write(payload);
    }
    req.end();
  });
};

async function runTests() {
  console.log('🚀 Starting Express API Backend integration tests...\n');
  
  try {
    // 1. Health check
    console.log('Step 1: Running API Health Check...');
    const healthRes = await new Promise((resolve) => {
      http.get('http://localhost:5001/health', (res) => {
        let data = '';
        res.on('data', d => data += d);
        res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(data) }));
      }).on('error', resolve);
    });
    console.log(`Health Check Response: ${healthRes.status} - ${JSON.stringify(healthRes.data)}\n`);
    
    if (healthRes.status !== 200) {
      throw new Error('API server is not running or healthy.');
    }

    const testEmail = `test_${Date.now()}@example.com`;
    const testPassword = 'password123';
    let userToken = '';
    
    // 2. User Registration
    console.log(`Step 2: Registering user: ${testEmail}...`);
    const regRes = await makeRequest('POST', '/auth/register', {
      name: 'Test Fisherman User',
      email: testEmail,
      phone: '9048667052',
      password: testPassword,
      deviceBrand: 'Apple',
      deviceModel: 'iPhone 15 Pro',
      deviceOs: 'iOS 17.4'
    });
    
    console.log(`Register response status: ${regRes.status}`);
    console.log(`Register response data: ${JSON.stringify(regRes.data)}\n`);
    if (regRes.status !== 201) throw new Error('Registration failed.');

    // 3. Prevent Duplicate Registration
    console.log('Step 3: Verifying duplicate email prevention...');
    const dupRes = await makeRequest('POST', '/auth/register', {
      name: 'Duplicate Stephin',
      email: testEmail,
      phone: '9999999999',
      password: testPassword
    });
    console.log(`Duplicate register status: ${dupRes.status} (Expected: 400)`);
    console.log(`Duplicate register data: ${JSON.stringify(dupRes.data)}\n`);
    if (dupRes.status !== 400) throw new Error('Duplicate registration was not blocked.');

    // 4. User Login & Device logging
    console.log('Step 4: Logging in user to verify token and session logs...');
    const loginRes = await makeRequest('POST', '/auth/login', {
      email: testEmail,
      password: testPassword,
      deviceBrand: 'Google',
      deviceModel: 'Pixel 8',
      deviceOs: 'Android 14'
    }, {
      'User-Agent': 'Antigravity Test Agent',
      'X-Device-Brand': 'Google-Header',
      'X-Device-Model': 'Pixel-Header'
    });
    
    console.log(`Login response status: ${loginRes.status}`);
    console.log(`Login response user details: ${JSON.stringify(loginRes.data.user)}`);
    console.log(`Token received: ${loginRes.data.token ? 'YES' : 'NO'}\n`);
    if (loginRes.status !== 200 || !loginRes.data.token) throw new Error('Login failed.');
    
    userToken = loginRes.data.token;
    const authHeaders = { 'Authorization': `Bearer ${userToken}` };

    // 5. Get Session / Device logs
    console.log('Step 5: Fetching logged sessions (device history)...');
    const sessionsRes = await makeRequest('GET', '/auth/sessions', null, authHeaders);
    console.log(`Sessions status: ${sessionsRes.status}`);
    console.log(`Sessions details: ${JSON.stringify(sessionsRes.data)}\n`);
    if (sessionsRes.status !== 200) throw new Error('Failed to fetch session history.');

    // 6. Cart: Get empty cart
    console.log('Step 6: Fetching empty cart...');
    const emptyCartRes = await makeRequest('GET', '/cart', null, authHeaders);
    console.log(`Cart status: ${emptyCartRes.status}`);
    console.log(`Cart items count: ${emptyCartRes.data.length}\n`);
    if (emptyCartRes.status !== 200) throw new Error('Failed to fetch empty cart.');

    // 7. Cart: Add item to cart
    console.log('Step 7: Adding Karimeen (Pearl Spot) to cart (quantity = 1.5)...');
    const addRes1 = await makeRequest('POST', '/cart/add', {
      productId: 'karimeen',
      quantity: 1.5,
      cleaningOption: 'Cleaned & Sliced'
    }, authHeaders);
    console.log(`Add to cart status: ${addRes1.status}`);
    console.log(`Add to cart response: ${JSON.stringify(addRes1.data)}\n`);
    if (addRes1.status !== 200) throw new Error('Failed to add item to cart.');

    // 8. Cart: Increment item quantity
    console.log('Step 8: Adding same item to cart to test quantity increment (quantity = 0.5)...');
    const addRes2 = await makeRequest('POST', '/cart/add', {
      productId: 'karimeen',
      quantity: 0.5,
      cleaningOption: 'Cleaned & Sliced'
    }, authHeaders);
    console.log(`Increment cart status: ${addRes2.status}`);
    console.log(`Updated quantity (expected 2.0): ${addRes2.data.cart[0].quantity}\n`);
    if (addRes2.data.cart[0].quantity !== 2) throw new Error('Cart quantity increment failed.');

    // 9. Cart: Add another item in different prep
    console.log('Step 9: Adding Karimeen in different preparation style (Whole)...');
    const addRes3 = await makeRequest('POST', '/cart/add', {
      productId: 'karimeen',
      quantity: 1.0,
      cleaningOption: 'Whole'
    }, authHeaders);
    console.log(`Cart status after adding item 2: ${addRes3.status}`);
    console.log(`Cart items count (expected 2): ${addRes3.data.cart.length}\n`);
    if (addRes3.data.cart.length !== 2) throw new Error('Failed to add multiple items.');

    // 10. Cart: Decrement item
    console.log('Step 10: Decrementing quantity of Cleaned & Sliced Karimeen by 1.0...');
    const decRes = await makeRequest('POST', '/cart/remove', {
      productId: 'karimeen',
      cleaningOption: 'Cleaned & Sliced',
      amount: 1.0
    }, authHeaders);
    console.log(`Decrement cart status: ${decRes.status}`);
    // Find the item
    const decItem = decRes.data.cart.find(i => i.cleaningOption === 'Cleaned & Sliced');
    console.log(`Updated quantity (expected 1.0): ${decItem.quantity}\n`);
    if (decItem.quantity !== 1.0) throw new Error('Decrement quantity failed.');

    // 11. Cart: Remove item completely
    console.log('Step 11: Removing Cleaned & Sliced item completely...');
    const remRes = await makeRequest('POST', '/cart/remove', {
      productId: 'karimeen',
      cleaningOption: 'Cleaned & Sliced'
    }, authHeaders);
    console.log(`Remove item status: ${remRes.status}`);
    console.log(`Cart items count (expected 1): ${remRes.data.cart.length}\n`);
    if (remRes.data.cart.length !== 1) throw new Error('Failed to completely remove item.');

    // 12. Cart: Clear entire cart
    console.log('Step 12: Clearing the entire cart...');
    const clearRes = await makeRequest('DELETE', '/cart/clear', null, authHeaders);
    console.log(`Clear cart status: ${clearRes.status}`);
    console.log(`Cart items count after clear: ${clearRes.data.cart.length}\n`);
    if (clearRes.data.cart.length !== 0) throw new Error('Failed to clear cart.');

    console.log('🎉 Integration tests completed successfully! All APIs are working as designed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  }
}

runTests();
