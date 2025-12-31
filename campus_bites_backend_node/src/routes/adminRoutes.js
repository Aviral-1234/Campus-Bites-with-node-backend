const express = require("express");
const router = express.Router();
const { add_item, getAllLiveOrders } = require("../controller/adminController");

router.post("/add_item",add_item)
router.get('/live-orders', getAllLiveOrders);
module.exports = router;    