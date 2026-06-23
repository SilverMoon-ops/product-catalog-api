require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/product.model'); 
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const now = new Date();
  const batch = Array.from({ length: 50 }, (_, i) => ({
    name: `Live Insert #${i}`,
    category: 'Electronics',
    price: 99.99,
    created_at: now,
    updated_at: now,
  }));
  await Product.insertMany(batch);
  console.log('Inserted 50 new products');
  process.exit(0);
})();