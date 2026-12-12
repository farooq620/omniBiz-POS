const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createProduct, getProducts, getProductById, getProductByBarcode,
  getProductBarcodeImage, updateProduct, deleteProduct, printBulkBarcodeLabels
} = require("../controllers/productController");

const router = express.Router();
router.use(auth);

router.post("/", roleCheck("owner", "admin"), createProduct);
router.get("/", getProducts);
router.get("/scan/:barcode", getProductByBarcode);          // billing screen scanner ke liye
router.get("/:id/barcode-image", getProductBarcodeImage);   // print-ready barcode image
router.get("/:id", getProductById);
router.get("/labels/bulk-print", printBulkBarcodeLabels);
router.put("/:id", roleCheck("owner", "admin"), updateProduct);
router.delete("/:id", roleCheck("owner", "admin"), deleteProduct);


const permissionCheck = require("../middleware/permissionCheck");

// roleCheck("owner", "admin") ki jagah, ya sath mein:
router.post("/", permissionCheck("manage_products"), createProduct);

module.exports = router;