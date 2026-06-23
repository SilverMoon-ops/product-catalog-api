require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/product.model');

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const categories = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty'];
const TOTAL_RECORDS = 200000;
const BATCH_SIZE = 20000;

const seedDatabase = async () => {
  try {
  
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB for seeding...');

    console.log('Clearing old products...');
    await Product.deleteMany({});

    console.log(`Generating ${TOTAL_RECORDS} products in batches...`);
    
    let currentId = 1;
    const now = Date.now();

    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
      const batch = [];
      
      for (let j = 0; j < BATCH_SIZE; j++) {
        const staggeredTime = new Date(now - (currentId * 1000)); 
        
        batch.push({
          name: `Product Premium Edition #${currentId}`,
          category: categories[currentId % categories.length],
          price: parseFloat((Math.random() * 500 + 5).toFixed(2)),
          created_at: staggeredTime,
          updated_at: staggeredTime
        });
        currentId++;
      }

      await Product.insertMany(batch, { ordered: false });
      console.log(`Inserted batch: ${i + BATCH_SIZE}/${TOTAL_RECORDS}`);
    }

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();