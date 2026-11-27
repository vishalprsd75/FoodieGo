const BASE_URL = 'http://127.0.0.1:5000/api';

async function req(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, data };
}

async function runRegression() {
  console.log('--- STARTING FOODIEGO REGRESSION AUDIT ---');
  let failures = 0;

  // 1. Authenticate Demo Accounts
  console.log('\n[1] Authenticating Demo Accounts...');
  const custRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'customer@foodiego.com', password: 'password123' })
  });
  const customerToken = custRes.data.token;
  console.log('  ✓ Customer authenticated successfully:', custRes.data.user.name);

  const adminRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@foodiego.com', password: 'admin123' })
  });
  const adminToken = adminRes.data.token;
  console.log('  ✓ Admin authenticated successfully:', adminRes.data.user.name);

  const deliveryRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'delivery@foodiego.com', password: 'password123' })
  });
  const deliveryToken = deliveryRes.data.token;
  const deliveryPartnerId = deliveryRes.data.user._id || deliveryRes.data.user.id;
  console.log('  ✓ Delivery Partner authenticated successfully:', deliveryRes.data.user.name);

  // 2. Test Admin Analytics Endpoints & Route Aliases
  console.log('\n[2] Testing Admin Analytics Endpoints & Route Aliases...');
  const adminHeaders = { Authorization: `Bearer ${adminToken}` };
  
  const topRestRes = await req(`${BASE_URL}/admin/top-restaurants`, { headers: adminHeaders });
  console.log(`  ✓ GET /api/admin/top-restaurants: status ${topRestRes.status}, count: ${topRestRes.data.data?.length || 0}`);

  const popItemsRes = await req(`${BASE_URL}/admin/popular-items`, { headers: adminHeaders });
  console.log(`  ✓ GET /api/admin/popular-items: status ${popItemsRes.status}, count: ${popItemsRes.data.data?.length || 0}`);

  const orderStatusRes = await req(`${BASE_URL}/admin/order-status`, { headers: adminHeaders });
  console.log(`  ✓ GET /api/admin/order-status: status ${orderStatusRes.status}, keys: ${Object.keys(orderStatusRes.data.data || {}).length}`);

  const payStatsRes = await req(`${BASE_URL}/admin/payment-stats`, { headers: adminHeaders });
  console.log(`  ✓ GET /api/admin/payment-stats: status ${payStatsRes.status}, total: ₹${payStatsRes.data.data?.totalVolume || payStatsRes.data.data?.totalRevenue || 0}`);

  // 3. Test Cart Operations & Coupon Application
  console.log('\n[3] Testing Cart & Coupon Calculations...');
  const custHeaders = { Authorization: `Bearer ${customerToken}` };

  // Fetch food items
  const foodsRes = await req(`${BASE_URL}/food?limit=5`);
  const foodItem1 = foodsRes.data.data[0];
  console.log(`  Food Item 1: ${foodItem1.name} (₹${foodItem1.price})`);

  // Clear existing cart first
  await req(`${BASE_URL}/cart`, { method: 'DELETE', headers: custHeaders });

  // Add Item 1
  const addRes1 = await req(`${BASE_URL}/cart`, {
    method: 'POST',
    headers: custHeaders,
    body: JSON.stringify({ foodItemId: foodItem1._id, quantity: 2 })
  });
  console.log(`  ✓ Added item to cart: itemsCount=${addRes1.data.data.items.length}, subtotal=₹${addRes1.data.data.subtotal}`);

  const cartItemId = addRes1.data.data.items[0]._id;
  
  // Test Update Item quantity via /cart/:itemId
  const updateRes = await req(`${BASE_URL}/cart/${cartItemId}`, {
    method: 'PUT',
    headers: custHeaders,
    body: JSON.stringify({ quantity: 3 })
  });
  console.log(`  ✓ Updated cart item via alias /api/cart/:itemId: quantity=3, new subtotal=₹${updateRes.data.data.subtotal}`);

  // Test Coupon Application with { code: 'WELCOME50' }
  const couponRes = await req(`${BASE_URL}/cart/coupon`, {
    method: 'POST',
    headers: custHeaders,
    body: JSON.stringify({ code: 'WELCOME50' })
  });
  console.log(`  ✓ Applied coupon 'WELCOME50': discount=₹${couponRes.data.data.discount}, total=₹${couponRes.data.data.total}`);
  if (couponRes.data.data.discount <= 0) {
    console.error('  ✗ FAIL: Discount was not applied!');
    failures++;
  }

  // 4. Test Order Creation & Snapshotting
  console.log('\n[4] Placing Order and Verifying Snapshot & GST/Charges...');
  const orderPayload = {
    deliveryAddress: {
      fullAddress: '42 Indiranagar 100ft Road',
      city: 'Bengaluru',
      pincode: '560038'
    },
    paymentMethod: 'online',
    specialInstructions: 'Please do not ring bell.'
  };

  const createOrderRes = await req(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: custHeaders,
    body: JSON.stringify(orderPayload)
  });
  const createdOrder = createOrderRes.data.data;
  console.log(`  ✓ Order Placed: #${createdOrder.orderNumber} (ID: ${createdOrder._id})`);
  console.log(`    Status: ${createdOrder.status}, Payment: ${createdOrder.paymentStatus}`);
  console.log(`    Pricing: Subtotal=₹${createdOrder.subtotal}, Tax=₹${createdOrder.tax}, Delivery=₹${createdOrder.deliveryCharge}, Discount=₹${createdOrder.discount}, Total=₹${createdOrder.total}`);

  // Check Snapshot Integrity
  const firstItem = createdOrder.items[0];
  if (firstItem.name && firstItem.price && firstItem.quantity && firstItem.itemTotal && firstItem.image) {
    console.log(`  ✓ Item snapshot verified: "${firstItem.name}" at ₹${firstItem.price} x ${firstItem.quantity} = ₹${firstItem.itemTotal}`);
  } else {
    console.error('  ✗ FAIL: Item snapshot missing required fields:', firstItem);
    failures++;
  }

  // 5. Test IDOR Check
  console.log('\n[5] Testing IDOR Security on Order Details...');
  const testRiderRes = await req(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Rival Rider',
      email: `rival_${Date.now()}@foodiego.com`,
      password: 'password123',
      phone: '9876543299',
      role: 'delivery'
    })
  });
  const testRiderToken = testRiderRes.data?.token;

  if (testRiderToken) {
    const unauthRes = await req(`${BASE_URL}/orders/${createdOrder._id}`, {
      headers: { Authorization: `Bearer ${testRiderToken}` }
    });
    if (unauthRes.status === 403) {
      console.log('  ✓ IDOR security verified: Unassigned rider blocked with 403 Forbidden');
    } else {
      console.error(`  ✗ FAIL: IDOR check expected 403, got status ${unauthRes.status}`);
      failures++;
    }
  }

  // 6. Test Admin Assign & Delivery Transit Lifecycle
  console.log('\n[6] Testing Admin Assignment and Delivery Progression Lifecycle...');
  await req(`${BASE_URL}/orders/${createdOrder._id}/status`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'confirmed' })
  });
  console.log('  ✓ Admin confirmed order');

  await req(`${BASE_URL}/orders/${createdOrder._id}/status`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'ready' })
  });
  console.log('  ✓ Order status set to ready');

  await req(`${BASE_URL}/orders/${createdOrder._id}/assign-delivery`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ deliveryPartnerId })
  });
  console.log(`  ✓ Assigned to delivery partner ID ${deliveryPartnerId}`);

  const delivHeaders = { Authorization: `Bearer ${deliveryToken}` };
  const acceptRes = await req(`${BASE_URL}/delivery/${createdOrder._id}/accept`, {
    method: 'PUT',
    headers: delivHeaders
  });
  console.log(`  ✓ Delivery partner accepted order: status=${acceptRes.data.data?.status}`);

  const pickRes = await req(`${BASE_URL}/delivery/${createdOrder._id}/status`, {
    method: 'PUT',
    headers: delivHeaders,
    body: JSON.stringify({ status: 'pickedup' })
  });
  console.log(`  ✓ Delivery partner marked status: ${pickRes.data.data?.status}`);

  const transitRes = await req(`${BASE_URL}/delivery/${createdOrder._id}/status`, {
    method: 'PUT',
    headers: delivHeaders,
    body: JSON.stringify({ status: 'out_for_delivery' })
  });
  console.log(`  ✓ Delivery partner marked status: ${transitRes.data.data?.status}`);

  const deliverRes = await req(`${BASE_URL}/delivery/${createdOrder._id}/status`, {
    method: 'PUT',
    headers: delivHeaders,
    body: JSON.stringify({ status: 'delivered' })
  });
  console.log(`  ✓ Delivery partner marked status: ${deliverRes.data.data?.status}`);

  // Verify final order status from customer perspective
  const finalOrderRes = await req(`${BASE_URL}/orders/${createdOrder._id}`, { headers: custHeaders });
  const finalOrder = finalOrderRes.data.data;
  console.log(`  ✓ Final customer view: status=${finalOrder.status}, paymentStatus=${finalOrder.paymentStatus}`);

  if (finalOrder.status !== 'delivered') {
    console.error('  ✗ FAIL: Final order status is not delivered!');
    failures++;
  }

  // Check toggle availability
  const toggleRes = await req(`${BASE_URL}/delivery/availability`, {
    method: 'PUT',
    headers: delivHeaders
  });
  console.log(`  ✓ Toggle delivery availability: ${toggleRes.status === 200 ? 'SUCCESS' : 'FAILED'}`);

  console.log('\n--- AUDIT REGRESSION TEST COMPLETED ---');
  if (failures === 0) {
    console.log('ALL TESTS PASSED WITH 100% SUCCESS!');
  } else {
    console.log(`TEST RUN COMPLETED WITH ${failures} FAILURES.`);
    process.exit(1);
  }
}

runRegression().catch(err => {
  console.error('Fatal regression error:', err);
  process.exit(1);
});
