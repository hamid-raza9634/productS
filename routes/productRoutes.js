const express = require("express");
const {
  getProducts, getAdminProducts, getProductById,
  createProduct, updateProduct, deleteProduct
} = require("../controllers/productController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Public read endpoints
router.get("/", getProducts);
router.get("/:id", getProductById);

// Protected admin endpoints
router.get("/admin/all", protect, getAdminProducts);
router.post("/", protect, createProduct);
router.put("/:id", protect, updateProduct);
router.patch("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

module.exports = router;
