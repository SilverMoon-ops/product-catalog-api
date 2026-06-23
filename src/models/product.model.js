const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } 
});

ProductSchema.index({ category: 1, created_at: -1, _id: -1 });
ProductSchema.index({ created_at: -1, _id: -1 });

module.exports = mongoose.model('Product', ProductSchema);