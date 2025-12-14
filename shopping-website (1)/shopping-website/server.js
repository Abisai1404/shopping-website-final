const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

// Parse JSON request bodies (for saving orders)
app.use(express.json());

// Serve static files from public
app.use(express.static("public"));

// Simple "database" paths
const PRODUCTS_PATH = path.join(__dirname, "data", "products.json");
const ORDERS_PATH = path.join(__dirname, "data", "orders.json");
const CUSTOMERS_PATH = path.join(__dirname, "data", "customers.json");

// API: get all products
app.get("/api/products", (req, res) => {
  fs.readFile(PRODUCTS_PATH, "utf8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Cannot read products" });
    }
    const products = JSON.parse(data);
    res.json(products);
  });
});

// API: create or find customer
app.post("/api/customers", (req, res) => {
  const { name, email, address, phone } = req.body;

  fs.readFile(CUSTOMERS_PATH, "utf8", (err, data) => {
    let customers = [];
    if (!err && data) {
      customers = JSON.parse(data);
    }

    // check if customer already exists by email
    let customer = customers.find(c => c.email === email);

    if (!customer) {
      customer = {
        id: Date.now(),
        name,
        email,
        address,
        phone
      };
      customers.push(customer);

      fs.writeFile(CUSTOMERS_PATH, JSON.stringify(customers, null, 2), err2 => {
        if (err2) {
          return res.status(500).json({ error: "Cannot save customer" });
        }
        return res.status(201).json({ customerId: customer.id });
      });
    } else {
      // existing customer, just return id
      return res.status(200).json({ customerId: customer.id });
    }
  });
});

// API: save an order (cart)
app.post("/api/orders", (req, res) => {
  const order = {
    id: Date.now(),
    customerId: req.body.customerId || null,
    items: req.body.items || [],
    total: req.body.total || 0,
    createdAt: new Date().toISOString()
  };

  fs.readFile(ORDERS_PATH, "utf8", (err, data) => {
    let orders = [];
    if (!err && data) {
      orders = JSON.parse(data);
    }

    orders.push(order);

    fs.writeFile(ORDERS_PATH, JSON.stringify(orders, null, 2), err2 => {
      if (err2) {
        return res.status(500).json({ error: "Cannot save order" });
      }
      res.status(201).json({ message: "Order saved", orderId: order.id });
    });
  });
});

// Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000; // Use environment variable or default to 3000

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
