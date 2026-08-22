const { query } = require('../config/db');

function generateOrderNumber() {
  const prefix = 'NX';
  const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
  return `${prefix}-${randomDigits}`;
}

function generateTrackingSteps(shippingMethod = 'standard') {
  const now = new Date();
  const step1Time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + now.toLocaleDateString([], { month: 'short', day: 'numeric' });
  
  const step2Date = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const step2Time = 'Est. ' + step2Date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + step2Date.toLocaleDateString([], { month: 'short', day: 'numeric' });

  const isExpress = shippingMethod.toLowerCase().includes('express') || shippingMethod.toLowerCase().includes('priority');
  const deliveryDays = isExpress ? 2 : 4;
  const deliveryDate = new Date(now.getTime() + deliveryDays * 24 * 60 * 60 * 1000);
  const deliveryStr = deliveryDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

  const steps = [
    {
      title: 'Order Placed & Confirmed',
      description: 'Your payment was verified and order details were sent to our fulfillment center.',
      time: step1Time,
      status: 'completed',
      location: 'Nexus Central Fulfillment, WA'
    },
    {
      title: 'Packaging & Quality Check',
      description: 'Items are being carefully packed with protective eco-friendly cushioning.',
      time: step2Time,
      status: 'in_progress',
      location: 'Nexus Fulfillment Hub #4'
    },
    {
      title: 'Shipped with Nexus Express',
      description: 'Carrier picked up package. In transit to destination distribution facility.',
      time: `Expected in ${deliveryDays - 1} days`,
      status: 'pending',
      location: 'Regional Sorting Facility'
    },
    {
      title: 'Out for Delivery',
      description: 'Courier is delivering package directly to your specified address.',
      time: deliveryStr,
      status: 'pending',
      location: 'Local Delivery Hub'
    },
    {
      title: 'Delivered',
      description: 'Package handed directly or safely placed at doorstep.',
      time: deliveryStr,
      status: 'pending',
      location: 'Customer Address'
    }
  ];

  return { steps, estimatedDelivery: deliveryStr };
}

// Create new order
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      shippingMethod = 'standard',
      shippingFee = 0.0,
      paymentMethod = 'Credit Card',
      couponCode = null,
      customerName,
      customerEmail,
      customerPhone
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty. Please add items to checkout.' });
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({ success: false, message: 'Valid shipping address is required.' });
    }

    // Calculate subtotal and verify items
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const prod = await query.get('SELECT id, title, price, stock, images_json FROM products WHERE id = ?', [item.productId || item.id]);
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product "${item.title}" no longer exists.` });
      }

      const qty = Math.max(1, parseInt(item.quantity || 1, 10));
      const itemPrice = Number(item.price || prod.price);
      const itemSubtotal = itemPrice * qty;
      subtotal += itemSubtotal;

      let image = item.image;
      if (!image && prod.images_json) {
        try {
          const imgs = JSON.parse(prod.images_json);
          image = imgs[0];
        } catch (e) {}
      }

      validatedItems.push({
        productId: prod.id,
        title: item.title || prod.title,
        price: itemPrice,
        quantity: qty,
        image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
        variant: item.variant || null,
        subtotal: itemSubtotal
      });

      // Deduct stock if available
      if (prod.stock >= qty) {
        await query.run('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, prod.id]);
      }
    }

    // Calculate coupon discount
    let discount = 0;
    if (couponCode) {
      const coupon = await query.get('SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1', [couponCode.toUpperCase().trim()]);
      if (coupon && subtotal >= coupon.min_spend) {
        const rawDiscount = (subtotal * coupon.discount_percent) / 100;
        discount = Math.min(rawDiscount, coupon.max_discount);
      }
    }

    const calculatedTax = Number(((subtotal - discount) * 0.08).toFixed(2)); // 8% standard estimated tax
    const shipCost = Number(shippingFee || 0);
    const finalTotal = Number((subtotal - discount + calculatedTax + shipCost).toFixed(2));

    const orderNumber = generateOrderNumber();
    const { steps, estimatedDelivery } = generateTrackingSteps(shippingMethod);

    const userId = req.user ? req.user.id : null;
    const buyerName = req.user ? req.user.name : (customerName || shippingAddress.full_name || 'Valued Customer');
    const buyerEmail = req.user ? req.user.email : (customerEmail || 'guest@nexus.com');
    const buyerPhone = req.user ? req.user.phone : (customerPhone || shippingAddress.phone || '');

    const result = await query.run(
      `INSERT INTO orders (
        order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address_json, items_json, shipping_method, shipping_fee,
        payment_method, payment_status, subtotal, tax, discount, coupon_code,
        total, order_status, estimated_delivery, tracking_steps_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, ?, ?, ?, ?, 'Processing', ?, ?)`,
      [
        orderNumber,
        userId,
        buyerName,
        buyerEmail,
        buyerPhone,
        JSON.stringify(shippingAddress),
        JSON.stringify(validatedItems),
        shippingMethod,
        shipCost,
        paymentMethod,
        subtotal,
        calculatedTax,
        discount,
        couponCode || null,
        finalTotal,
        estimatedDelivery,
        JSON.stringify(steps)
      ]
    );

    const createdOrder = await query.get('SELECT * FROM orders WHERE id = ?', [result.lastID]);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        ...createdOrder,
        shipping_address: JSON.parse(createdOrder.shipping_address_json),
        items: JSON.parse(createdOrder.items_json),
        tracking_steps: JSON.parse(createdOrder.tracking_steps_json)
      }
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ success: false, message: 'Failed to process order. Please try again.' });
  }
};

// Get order history for current user
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await query.all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    const formattedOrders = orders.map(o => ({
      ...o,
      shipping_address: JSON.parse(o.shipping_address_json),
      items: JSON.parse(o.items_json),
      tracking_steps: JSON.parse(o.tracking_steps_json)
    }));

    res.json({ success: true, orders: formattedOrders });
  } catch (err) {
    console.error('Get user orders error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

// Get single order by order number or ID (supports guest tracking)
exports.getOrderDetails = async (req, res) => {
  try {
    const { orderIdentifier } = req.params;

    const order = await query.get(
      'SELECT * FROM orders WHERE order_number = ? OR id = ?',
      [orderIdentifier, orderIdentifier]
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Check authorization if user order
    if (order.user_id && req.user && req.user.id !== order.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized access to this order.' });
    }

    res.json({
      success: true,
      order: {
        ...order,
        shipping_address: JSON.parse(order.shipping_address_json),
        items: JSON.parse(order.items_json),
        tracking_steps: JSON.parse(order.tracking_steps_json)
      }
    });
  } catch (err) {
    console.error('Get order details error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch order details.' });
  }
};

// Cancel an order
exports.cancelOrder = async (req, res) => {
  try {
    const { orderIdentifier } = req.params;
    const order = await query.get(
      'SELECT * FROM orders WHERE order_number = ? OR id = ?',
      [orderIdentifier, orderIdentifier]
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (order.order_status === 'Delivered' || order.order_status === 'Shipped') {
      return res.status(400).json({ success: false, message: 'This order has already been dispatched and cannot be cancelled automatically. Please contact support.' });
    }

    await query.run('UPDATE orders SET order_status = "Cancelled" WHERE id = ?', [order.id]);

    // Restore stock
    try {
      const items = JSON.parse(order.items_json);
      for (const item of items) {
        await query.run('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.productId]);
      }
    } catch (e) {}

    res.json({ success: true, message: 'Order cancelled successfully and refund initiated.' });
  } catch (err) {
    console.error('Cancel order error:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel order.' });
  }
};
