const mongoose = require("mongoose");
const Product = require("../models/Product");

const allowedFields = ["name", "description", "price", "category", "brand", "stock", "image", "isActive"];

function pickProductFields(body) {
  const data = {};
  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) data[field] = body[field];
  });
  return data;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Public: GET /api/products
function getProducts(req, res, next) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = { isActive: true };

  if (req.query.category) filter.category = String(req.query.category).trim();
  if (req.query.search) {
    const safeSearch = escapeRegex(String(req.query.search).trim().slice(0, 80));
    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { brand: { $regex: safeSearch, $options: "i" } }
    ];
  }

  const min = req.query.minPrice === undefined ? undefined : Number(req.query.minPrice);
  const max = req.query.maxPrice === undefined ? undefined : Number(req.query.maxPrice);
  if ((min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)) {
    return res.status(400).json({ success: false, message: "Invalid price range." });
  }
  if (min !== undefined || max !== undefined) {
    filter.price = {};
    if (min !== undefined) filter.price.$gte = min;
    if (max !== undefined) filter.price.$lte = max;
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name: { name: 1 }
  };
  const sort = sortOptions[req.query.sort] || sortOptions.newest;

  Product.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean()
    .then((products) => Product.countDocuments(filter).then((total) => {
      res.json({
        success: true, total, page, limit,
        pages: Math.ceil(total / limit),
        products
      });
    }))
    .catch(next);
}

// Admin: includes inactive products
function getAdminProducts(req, res, next) {
  Product.find({})
    .sort({ createdAt: -1 })
    .lean()
    .then((products) => res.json({ success: true, total: products.length, products }))
    .catch(next);
}

// Public: GET /api/products/:id
function getProductById(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID." });
  }
  Product.findOne({ _id: req.params.id, isActive: true })
    .then((product) => {
      if (!product) return res.status(404).json({ success: false, message: "Product not found." });
      res.json({ success: true, product });
    })
    .catch(next);
}

// Admin: POST /api/products
function createProduct(req, res, next) {
  const data = pickProductFields(req.body);
  Product.create(data)
    .then((product) => res.status(201).json({
      success: true, message: "Product created successfully.", product
    }))
    .catch(next);
}

// Admin: PATCH/PUT /api/products/:id
function updateProduct(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID." });
  }
  const data = pickProductFields(req.body);
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ success: false, message: "Provide at least one allowed field to update." });
  }
  Product.findByIdAndUpdate(req.params.id, data, {
    new: true, runValidators: true, context: "query"
  })
    .then((product) => {
      if (!product) return res.status(404).json({ success: false, message: "Product not found." });
      res.json({ success: true, message: "Product updated successfully.", product });
    })
    .catch(next);
}

// Admin: DELETE /api/products/:id
function deleteProduct(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID." });
  }
  Product.findByIdAndDelete(req.params.id)
    .then((product) => {
      if (!product) return res.status(404).json({ success: false, message: "Product not found." });
      res.json({ success: true, message: "Product deleted successfully." });
    })
    .catch(next);
}

module.exports = {
  getProducts, getAdminProducts, getProductById,
  createProduct, updateProduct, deleteProduct
};
