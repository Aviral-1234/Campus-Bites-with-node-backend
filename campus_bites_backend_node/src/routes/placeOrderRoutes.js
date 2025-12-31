const router = require("express").Router();
const placeOrderController = require("../controllers/placeOrderController");
// const authMiddleware = require("../middleware/authMiddleware");

router.post("/create-order",placeOrderController.createOrder);
router.post("/verify-payment",placeOrderController.verifyPayment);

module.exports = router;