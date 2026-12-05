const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {
    type: String, required: [true, "Product name is required"],
    trim: true, minlength: 2, maxlength: 150
  },
  description: {
    type: String, required: [true, "Description is required"],
    trim: true, maxlength: 3000
  },
  price: {
    type: Number, required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  category: {
    type: String, required: [true, "Category is required"],
    trim: true, maxlength: 80
  },
  brand: { type: String, trim: true, maxlength: 80, default: "Generic" },
  stock: {
    type: Number, required: true, min: [0, "Stock cannot be negative"],
    default: 0
  },
  image: {
    type: String, trim: true, default: "",
    validate: {
      validator(value) {
        if (!value) return true;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch (_) { return false; }
      },
      message: "Image must be a valid HTTP or HTTPS URL"
    }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ name: "text", description: "text", brand: "text" });
productSchema.index({ category: 1, createdAt: -1 });

module.exports = mongoose.model("Product", productSchema);
