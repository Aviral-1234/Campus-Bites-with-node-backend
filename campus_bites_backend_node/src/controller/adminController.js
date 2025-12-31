const pool = require("../db/index");

const getAllLiveOrders = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM live_orders ORDER BY orderdate DESC"
        );
        
        // Transform data to match frontend expectations
        const transformedOrders = result.rows.map(order => ({
            id: order.id,  // Assuming you have an auto-increment id column
            orderDate: order.orderdate,
            totalAmount: parseFloat(order.totalamount), // Convert string to number
            customerName: order.customername,
            customerPhone: order.customerphone,
            customerEmail: order.customeremail,
            razorpayOrderId: order.razorpayorderid,
            razorpayPaymentId: order.razorpaypaymentid,
            liveOrderId: order.live_order_id,
            // itemsJson needs to be created from your cart items
            // For now, return empty array if you don't have items stored
            itemsJson: JSON.stringify([])  // You'll need to fix this
        }));
        
        console.log("✅ Transformed orders:", transformedOrders);
        res.status(200).json(transformedOrders);
    } catch (error) {
        console.error("❌ Error fetching orders:", error);
        res.status(500).json({ 
            error: "Internal Server Error", 
            details: error.message 
        });
    }
};

const add_item = async (req, res) => {
    try {
        const { name, price, rating, image, category } = req.body;
        
        if (!name || !price || !category) {
            return res.status(400).json({
                success: false,
                error: "Missing required fields: name, price, category"
            });
        }

        const result = await pool.query(
            "INSERT INTO items_entity (name, price, rating, image, category) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [name, price, rating || 0, image || null, category]
        );
        
        console.log("✅ Item added:", result.rows[0]);
        res.status(201).json({
            success: true,
            message: "Item added successfully",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("❌ Error adding item:", error);
        res.status(500).json({ 
            success: false,
            error: "Internal Server Error", 
            details: error.message 
        });
    }
};

module.exports = { add_item, getAllLiveOrders };