const express = require("express");
const router = express.Router();
const { getAllItems } = require("../controller/getItemController");

router.get("/all_items", getAllItems);

module.exports = router;
