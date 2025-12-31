const Razorpay = require("razorpay");
const crypto = require("crypto");
const pool = require("../db/index");

const razorpay = new Razorpay({
    key_id: 'rzp_test_RXg0a5Bf1QLwtk', 
    key_secret: 'URRekRv3ZJ0WslIFZjEgqqlR', 
});


const createOrder = async (req, res) => {
  try {
    const { amount, receipt } = req.body;

    const options = {
        amount: Math.round(amount * 100),
        currency: "INR",
        receipt: receipt || `receipt_${Date.now()}`,
    };
    
    const order = await razorpay.orders.create(options);
    
    // FIXED: Return the order data properly
    res.status(201).json({
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
    });
  }
  catch (error) {
    console.log("razorpay order error", error);
    res.status(500).json({ error: "Failed to create order" });
  }
};
const verifyPayment = async (req, res) => {
    try {
        const { 
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature,
            customerInfo,
            cartItems,
            totalPrice 
        } = req.body;

        console.log("=== PAYMENT VERIFICATION STARTED ===");
        console.log("Received:", { razorpay_order_id, razorpay_payment_id, razorpay_signature });

        // Check if all fields exist
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ 
                message: 'Missing payment details' 
            });
        }

        // Verify signature
        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", 'URRekRv3ZJ0WslIFZjEgqqlR')
            .update(sign.toString())
            .digest("hex");

        console.log("Signature Match:", razorpay_signature === expectedSign);

        if (razorpay_signature === expectedSign) {
            // ✅ Payment verified successfully
            console.log("Payment verified successfully!");

            // Generate unique order ID
            const liveOrderId = Date.now();

            // Insert into PostgreSQL database
            const query = `
                INSERT INTO live_orders 
                (live_order_id, razorpayorderid, razorpaypaymentid, customername, customeremail, customerphone, totalamount, orderdate) 
                VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
                RETURNING *
            `;

            const values = [
                liveOrderId,                    // live_order_id
                razorpay_order_id,              // razorpayorderid
                razorpay_payment_id,            // razorpaypaymentid
                customerInfo.name,              // customername
                customerInfo.email,             // customeremail
                customerInfo.phone,             // customerphone
                totalPrice                      // totalamount
            ];

            const result = await pool.query(query, values);

            console.log("✅ Order saved successfully!");
            console.log("Inserted row:", result.rows[0]);

            return res.status(200).json({ 
                status: 'success',
                message: 'Payment verified and order saved',
                orderId: liveOrderId,
                paymentId: razorpay_payment_id,
                data: result.rows[0]
            });

        } else {
            console.error("❌ Signature verification failed!");
            return res.status(400).json({ 
                status: 'failure',
                message: 'Invalid signature' 
            });
        }
    } catch (error) {
        console.error("❌ Verification Error:", error);
        return res.status(500).json({ 
            status: 'error',
            message: "Verification failed",
            error: error.message 
        });
    }
};

module.exports = {
  createOrder,
  verifyPayment,
};