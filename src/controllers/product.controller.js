const Product = require('../models/product.model');
const { decodeCursor, encodeCursor } = require('../utils/cursor');

exports.getProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;
    const { category, cursor } = req.query;

    const query = {};
    if (category) {
      query.category = category;
    }

    if (cursor) {
      const decoded = decodeCursor(cursor);
      if (decoded) {
        const { timestamp, id } = decoded;
        
        query.$or = [
          { created_at: { $lt: timestamp } },
          { 
            created_at: timestamp, 
            _id: { $lt: id } 
          }
        ];
      }
    }

    const products = await Product.find(query)
      .sort({ created_at: -1, _id: -1 })
      .limit(limit);

    let nextCursor = null;
    if (products.length === limit) {
      const lastItem = products[products.length - 1];
      nextCursor = encodeCursor(lastItem.created_at, lastItem._id);
    }

    return res.status(200).json({
      success: true,
      count: products.length,
      next_cursor: nextCursor,
      data: products
    });

  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};