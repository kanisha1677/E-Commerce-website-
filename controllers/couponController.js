const { query } = require('../config/db');

exports.validateCoupon = async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Please provide a coupon code.' });
    }

    const coupon = await query.get(
      'SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1',
      [code.toUpperCase().trim()]
    );

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired promo code.' });
    }

    const currentSpend = Number(subtotal);
    if (currentSpend < coupon.min_spend) {
      return res.status(400).json({
        success: false,
        message: `This coupon requires a minimum subtotal of $${coupon.min_spend.toFixed(2)}.`
      });
    }

    const rawDiscount = (currentSpend * coupon.discount_percent) / 100;
    const finalDiscount = Number(Math.min(rawDiscount, coupon.max_discount).toFixed(2));

    res.json({
      success: true,
      message: `Coupon applied: ${coupon.discount_percent}% off!`,
      coupon: {
        code: coupon.code,
        discountPercent: coupon.discount_percent,
        discountAmount: finalDiscount,
        description: coupon.description
      }
    });
  } catch (err) {
    console.error('Validate coupon error:', err);
    res.status(500).json({ success: false, message: 'Failed to validate coupon code.' });
  }
};
