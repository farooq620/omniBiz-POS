const express = require("express");
const auth = require("../middleware/auth");
const { updateBusiness, getMyBusiness } = require("../controllers/businessController");

const router = express.Router();
router.use(auth);

router.get("/", getMyBusiness);
router.put("/", updateBusiness);

module.exports = router;