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
  return { status: res.status, ok: res.ok, headers: res.headers, data };
}

async function runComprehensiveAudit() {
  console.log('======================================================');
  console.log('   FOODIEGO TECHNICAL AUDIT FULL IMPLEMENTATION TEST  ');
  console.log('======================================================');

  let failedCount = 0;
  function assert(condition, message) {
    if (!condition) {
      console.error(`  [FAIL] ${message}`);
      failedCount++;
    } else {
      console.log(`  [PASS] ${message}`);
    }
  }

  // --------------------------------------------------------------------------
  // TEST 1: Customer Registration, Login & Rate Limiting Headers
  // --------------------------------------------------------------------------
  console.log('\n--- 1. Testing Registration, Login & Rate Limiting ---');
  const uniqueEmail = `audit_cust_${Date.now()}@foodiego.com`;
  const regRes = await req(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Audit Customer',
      email: uniqueEmail,
      password: 'password123',
      phone: '9876543210'
    })
  });
  assert(regRes.status === 201 && regRes.data?.token, 'Customer registration returned 201 with token');
  assert(regRes.headers.get('x-ratelimit-limit') !== null, 'Rate limit headers present on register response');

  const loginRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({
      email: uniqueEmail,
      password: 'password123'
    })
  });
  assert(loginRes.status === 200 && loginRes.data?.token, 'Customer login succeeded with 200 OK');
  const customerToken = loginRes.data.token;
  const customerHeaders = { Authorization: `Bearer ${customerToken}` };

  // Demo accounts login
  const adminRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@foodiego.com', password: 'admin123' })
  });
  assert(adminRes.status === 200 && adminRes.data.user.role === 'admin', 'Admin login succeeded with role=admin');
  const adminToken = adminRes.data.token;
  const adminHeaders = { Authorization: `Bearer ${adminToken}` };

  const delivRes = await req(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: 'delivery@foodiego.com', password: 'password123' })
  });
  assert(delivRes.status === 200 && delivRes.data.user.role === 'delivery', 'Delivery rider login succeeded with role=delivery');
  const deliveryToken = delivRes.data.token;
  const deliveryPartnerId = delivRes.data.user._id || delivRes.data.user.id;
  const deliveryHeaders = { Authorization: `Bearer ${deliveryToken}` };

  // --------------------------------------------------------------------------
  // TEST 2: RBAC Protection - Customer/Delivery accessing Admin routes
  // --------------------------------------------------------------------------
  console.log('\n--- 2. Testing RBAC Access Control ---');
  const custAdminAttempt = await req(`${BASE_URL}/admin/restaurants`, { headers: customerHeaders });
  assert(custAdminAttempt.status === 403, 'Customer blocked from /api/admin/restaurants with 403 Forbidden');

  const delivAdminAttempt = await req(`${BASE_URL}/admin/orders`, { headers: deliveryHeaders });
  assert(delivAdminAttempt.status === 403, 'Delivery rider blocked from /api/admin/orders with 403 Forbidden');

  // --------------------------------------------------------------------------
  // TEST 3: Cart Operations, Quantity Update, Removal, and clearCart (HTTP 200)
  // --------------------------------------------------------------------------
  console.log('\n--- 3. Testing Cart Addition, Quantity Update, Removal & clearCart ---');
  // First clear cart
  const clearRes = await req(`${BASE_URL}/cart`, { method: 'DELETE', headers: customerHeaders });
  assert(clearRes.status === 200 && clearRes.data?.data?.items?.length === 0, 'clearCart returned 200 OK with valid empty cart structure');

  // Fetch food items
  const foodsRes = await req(`${BASE_URL}/food?limit=5`);
  const food1 = foodsRes.data.data[0];
  const food2 = foodsRes.data.data[1];

  // Add food 1
  const addRes1 = await req(`${BASE_URL}/cart`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ foodItemId: food1._id, quantity: 2 })
  });
  assert(addRes1.status === 200 && addRes1.data.data.items.length === 1, `Added ${food1.name} x 2 to cart`);
  assert(addRes1.data.data.deliveryCharge > 0, `Cart deliveryCharge populated from restaurant: ₹${addRes1.data.data.deliveryCharge}`);

  // Add food 2
  const addRes2 = await req(`${BASE_URL}/cart`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ foodItemId: food2._id, quantity: 1 })
  });
  assert(addRes2.status === 200 && addRes2.data.data.items.length === 2, `Added ${food2.name} x 1 to cart`);

  const item1Id = addRes2.data.data.items[0]._id;
  const item2Id = addRes2.data.data.items[1]._id;

  // Test update quantity using alias route /cart/:itemId
  const updateRes = await req(`${BASE_URL}/cart/${item1Id}`, {
    method: 'PUT',
    headers: customerHeaders,
    body: JSON.stringify({ quantity: 4 })
  });
  assert(updateRes.status === 200 && updateRes.data.data.items[0].quantity === 4, 'Cart quantity updated to 4 using alias /api/cart/:itemId');

  // Test remove item using alias route /cart/:itemId
  const removeRes = await req(`${BASE_URL}/cart/${item2Id}`, {
    method: 'DELETE',
    headers: customerHeaders
  });
  assert(removeRes.status === 200 && removeRes.data.data.items.length === 1, 'Removed item using alias DELETE /api/cart/:itemId');

  // --------------------------------------------------------------------------
  // TEST 4: Coupon Compatibility (code vs couponCode) & Coupon Tests
  // --------------------------------------------------------------------------
  console.log('\n--- 4. Testing Coupon Compatibility & Calculations ---');
  // Test coupon 1: WELCOME50 with { code: 'WELCOME50' }
  const couponWelcome = await req(`${BASE_URL}/cart/coupon`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ code: 'WELCOME50' })
  });
  assert(couponWelcome.status === 200 && couponWelcome.data.data.discount > 0, `Coupon WELCOME50 applied successfully using { code }: discount=₹${couponWelcome.data.data.discount}`);

  // Test coupon 2: FOODIE20 with { couponCode: 'FOODIE20' }
  const couponFoodie = await req(`${BASE_URL}/cart/coupon`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ couponCode: 'FOODIE20' })
  });
  assert(couponFoodie.status === 200 && couponFoodie.data.data.discount > 0, `Coupon FOODIE20 applied successfully using { couponCode }: discount=₹${couponFoodie.data.data.discount}`);

  // Test coupon 3: FESTIVE100
  const couponFestive = await req(`${BASE_URL}/cart/coupon`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({ code: 'FESTIVE100' })
  });
  assert(couponFestive.status === 200 && couponFestive.data.data.discount === 100, `Coupon FESTIVE100 applied successfully: discount=₹${couponFestive.data.data.discount}`);

  // --------------------------------------------------------------------------
  // TEST 5: GST Calculation, Delivery Fee, and Order Placement
  // --------------------------------------------------------------------------
  console.log('\n--- 5. Testing Pricing Math, GST & Order Placement ---');
  const cartData = couponFestive.data.data;
  const expectedTax = Math.round(cartData.subtotal * 0.05 * 100) / 100;
  const expectedTotal = Math.max(0, cartData.subtotal + cartData.deliveryCharge + expectedTax - cartData.discount);
  assert(Math.abs(cartData.tax - expectedTax) < 0.01, `5% GST verified: cart.tax = ₹${cartData.tax} (expected ₹${expectedTax})`);
  assert(Math.abs(cartData.total - expectedTotal) < 0.01, `Total verified: cart.total = ₹${cartData.total} (expected ₹${expectedTotal})`);

  const orderRes = await req(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: customerHeaders,
    body: JSON.stringify({
      deliveryAddress: {
        fullAddress: 'Flat 402, Green Glen Layout, Bellandur',
        city: 'Bengaluru',
        pincode: '560103'
      },
      paymentMethod: 'online',
      specialInstructions: 'Contactless delivery please'
    })
  });
  assert(orderRes.status === 201 && orderRes.data?.data?._id, `Order placed: #${orderRes.data.data.orderNumber} (ID: ${orderRes.data.data._id})`);
  const order = orderRes.data.data;

  // Verify item snapshot fields
  const snapshotItem = order.items[0];
  assert(snapshotItem.name && snapshotItem.price && snapshotItem.quantity && snapshotItem.itemTotal && typeof snapshotItem.isVeg === 'boolean' && snapshotItem.image,
    `Order item snapshot preserved: name="${snapshotItem.name}", isVeg=${snapshotItem.isVeg}, price=₹${snapshotItem.price}, image="${snapshotItem.image?.substring(0, 30)}..."`);

  // Verify payment status consistency
  assert(order.paymentStatus === 'paid', `Online order payment status correctly initialized to 'paid'`);

  // --------------------------------------------------------------------------
  // TEST 6: IDOR Protection on Order Details
  // --------------------------------------------------------------------------
  console.log('\n--- 6. Testing IDOR Protection on Order Details ---');
  // Register another delivery partner who is NOT assigned
  const otherRiderRes = await req(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Unassigned Rider',
      email: `other_rider_${Date.now()}@foodiego.com`,
      password: 'password123',
      phone: '9876543288',
      role: 'delivery'
    })
  });
  const otherRiderHeaders = { Authorization: `Bearer ${otherRiderRes.data.token}` };

  const idorAttempt = await req(`${BASE_URL}/orders/${order._id}`, { headers: otherRiderHeaders });
  assert(idorAttempt.status === 403, 'Unassigned delivery partner blocked from order with 403 Forbidden');

  // Another customer attempt
  const otherCustRes = await req(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Unrelated Customer',
      email: `other_cust_${Date.now()}@foodiego.com`,
      password: 'password123',
      phone: '9876543277'
    })
  });
  const otherCustHeaders = { Authorization: `Bearer ${otherCustRes.data.token}` };
  const custIdorAttempt = await req(`${BASE_URL}/orders/${order._id}`, { headers: otherCustHeaders });
  assert(custIdorAttempt.status === 403, 'Unrelated customer blocked from order with 403 Forbidden');

  // Customer owner can access
  const ownerAccess = await req(`${BASE_URL}/orders/${order._id}`, { headers: customerHeaders });
  assert(ownerAccess.status === 200, 'Order owner customer accesses order with 200 OK');

  // Admin can access
  const adminAccess = await req(`${BASE_URL}/orders/${order._id}`, { headers: adminHeaders });
  assert(adminAccess.status === 200, 'Admin accesses order with 200 OK');

  // --------------------------------------------------------------------------
  // TEST 7: Order Progression Lifecycle (Admin -> Delivery Rider -> Delivered)
  // --------------------------------------------------------------------------
  console.log('\n--- 7. Testing Order Progression Lifecycle & Rider Transitions ---');
  // Admin confirms
  const confirmRes = await req(`${BASE_URL}/orders/${order._id}/status`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'confirmed' })
  });
  assert(confirmRes.status === 200 && confirmRes.data.data.status === 'confirmed', 'Admin confirmed order');

  // Admin marks preparing -> ready
  await req(`${BASE_URL}/orders/${order._id}/status`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'preparing' })
  });
  const readyRes = await req(`${BASE_URL}/orders/${order._id}/status`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ status: 'ready' })
  });
  assert(readyRes.status === 200 && readyRes.data.data.status === 'ready', 'Order transitioned to ready for pickup');

  // Admin assigns delivery partner
  const assignRes = await req(`${BASE_URL}/orders/${order._id}/assign`, {
    method: 'PUT',
    headers: adminHeaders,
    body: JSON.stringify({ deliveryPartnerId })
  });
  assert(assignRes.status === 200 && assignRes.data.data.deliveryPartner, 'Admin assigned order to delivery partner');

  // Assigned delivery partner can now view order details
  const assignedRiderView = await req(`${BASE_URL}/orders/${order._id}`, { headers: deliveryHeaders });
  assert(assignedRiderView.status === 200, 'Assigned delivery partner can view assigned order details with 200 OK');

  // Delivery partner accepts
  const acceptRes = await req(`${BASE_URL}/delivery/${order._id}/accept`, {
    method: 'PUT',
    headers: deliveryHeaders
  });
  assert(acceptRes.status === 200 && acceptRes.data.data.status === 'assigned', 'Delivery partner accepted order');

  // Delivery partner marks picked up
  const pickupRes = await req(`${BASE_URL}/delivery/${order._id}/status`, {
    method: 'PUT',
    headers: deliveryHeaders,
    body: JSON.stringify({ status: 'pickedup' })
  });
  assert(pickupRes.status === 200 && pickupRes.data.data.status === 'pickedup', 'Delivery partner marked status: pickedup');

  // Delivery partner marks out for delivery
  const transitRes = await req(`${BASE_URL}/delivery/${order._id}/status`, {
    method: 'PUT',
    headers: deliveryHeaders,
    body: JSON.stringify({ status: 'out_for_delivery' })
  });
  assert(transitRes.status === 200 && transitRes.data.data.status === 'out_for_delivery', 'Delivery partner marked status: out_for_delivery');

  // Delivery partner marks delivered
  const deliverRes = await req(`${BASE_URL}/delivery/${order._id}/status`, {
    method: 'PUT',
    headers: deliveryHeaders,
    body: JSON.stringify({ status: 'delivered' })
  });
  assert(deliverRes.status === 200 && deliverRes.data.data.status === 'delivered', 'Delivery partner marked status: delivered');

  // Customer checks delivered status
  const finalCustView = await req(`${BASE_URL}/orders/${order._id}`, { headers: customerHeaders });
  assert(finalCustView.data.data.status === 'delivered' && finalCustView.data.data.paymentStatus === 'paid',
    'Customer view verified: status=delivered, paymentStatus=paid');

  // --------------------------------------------------------------------------
  // TEST 8: Admin Analytics Endpoints
  // --------------------------------------------------------------------------
  console.log('\n--- 8. Testing Admin Analytics Endpoints ---');
  const topRest = await req(`${BASE_URL}/admin/top-restaurants`, { headers: adminHeaders });
  assert(topRest.status === 200 && Array.isArray(topRest.data.data), 'GET /api/admin/top-restaurants returned 200 with restaurant array');

  const popItems = await req(`${BASE_URL}/admin/popular-items`, { headers: adminHeaders });
  assert(popItems.status === 200 && Array.isArray(popItems.data.data), 'GET /api/admin/popular-items returned 200 with food items array');

  const orderStats = await req(`${BASE_URL}/admin/order-status`, { headers: adminHeaders });
  assert(orderStats.status === 200 && typeof orderStats.data.data === 'object', 'GET /api/admin/order-status returned 200 with status distribution');

  const payStats = await req(`${BASE_URL}/admin/payment-stats`, { headers: adminHeaders });
  assert(payStats.status === 200 && payStats.data.data.totalVolume !== undefined, 'GET /api/admin/payment-stats returned 200 with totalVolume & payout metrics');

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n======================================================');
  if (failedCount === 0) {
    console.log('   AUDIT VERIFICATION PASSED: ALL TESTS SUCCEEDED!   ');
  } else {
    console.log(`   AUDIT VERIFICATION FAILED: ${failedCount} FAILURES   `);
  }
  console.log('======================================================\n');
  process.exit(failedCount === 0 ? 0 : 1);
}

runComprehensiveAudit().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
