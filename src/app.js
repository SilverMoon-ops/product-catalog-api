const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./db/db');
const { getProducts } = require('./controllers/product.controller');

const app = express();

connectDB();

app.use(express.json());
app.use(cors());

app.get('/api/products', getProducts);

app.use(express.static(path.join(__dirname, '..', 'public')));

module.exports = app;