
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "sabariya@123",
    database: "shopkart"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
    } else {
        console.log("Shopkart Database Connected!");
    }
});

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// PRODUCTS API

app.get("/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});

app.get("/products/search/:name", (req, res) => {
    const name = req.params.name;

    db.query(
        "SELECT * FROM products WHERE name LIKE ?",
        [`%${name}%`],
        (err, result) => {
            if (err) {
                return res.status(500).send(err.message);
            }
            res.json(result);
        }
    );
});

app.post("/products", (req, res) => {
    const { name, price, quantity } = req.body;

    const sql = "INSERT INTO products (name, price, quantity) VALUES (?, ?, ?)";

    db.query(sql, [name, price, quantity], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json({
            message: "Product added successfully",
            productId: result.insertId
        });
    });
});

app.put("/products/:id", (req, res) => {
    const id = req.params.id;
    const { name, price, quantity } = req.body;

    const sql = "UPDATE products SET name = ?, price = ?, quantity = ? WHERE id = ?";

    db.query(sql, [name, price, quantity, id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Product not found");
        }

        res.json({ message: "Product updated successfully" });
    });
});

app.delete("/products/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM products WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Product not found");
        }

        res.json({ message: "Product deleted successfully" });
    });
});

// CUSTOMERS API

app.get("/customers", (req, res) => {
    db.query("SELECT * FROM customers", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});

app.get("/customers/search/:name", (req, res) => {
    const name = req.params.name;

    db.query(
        "SELECT * FROM customers WHERE name LIKE ?",
        [`%${name}%`],
        (err, result) => {
            if (err) {
                return res.status(500).send(err.message);
            }
            res.json(result);
        }
    );
});

app.get("/customers/:id", (req, res) => {
    const id = req.params.id;

    db.query(
        "SELECT * FROM customers WHERE id = ?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).send(err.message);
            }

            if (result.length === 0) {
                return res.status(404).send("Customer not found");
            }

            res.json(result);
        }
    );
});

app.post("/customers", (req, res) => {
    const { name, email, phone } = req.body;

    const sql = "INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)";

    db.query(sql, [name, email, phone], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json({
            message: "Customer added successfully",
            customerId: result.insertId
        });
    });
});

app.put("/customers/:id", (req, res) => {
    const id = req.params.id;
    const { name, email, phone } = req.body;

    const sql = "UPDATE customers SET name = ?, email = ?, phone = ? WHERE id = ?";

    db.query(sql, [name, email, phone, id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Customer not found");
        }

        res.json({ message: "Customer updated successfully" });
    });
});

app.delete("/customers/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM customers WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Customer not found");
        }

        res.json({ message: "Customer deleted successfully" });
    });
});

// ORDERS API

app.get("/orders", (req, res) => {
    db.query("SELECT * FROM orders", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});

app.get("/orders/:id", (req, res) => {
    const id = req.params.id;

    db.query("SELECT * FROM orders WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.length === 0) {
            return res.status(404).send("Order not found");
        }

        res.json(result);
    });
});

app.get("/orders/status/:status", (req, res) => {
    const status = req.params.status;

    db.query("SELECT * FROM orders WHERE status = ?", [status], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});

app.post("/orders", (req, res) => {
    const { customer_id, product_id, quantity, total_price, status } = req.body;

    const sql = `
        INSERT INTO orders
        (customer_id, product_id, order_date, quantity, total_price, status)
        VALUES (?, ?, CURDATE(), ?, ?, ?)
    `;

    db.query(sql, [customer_id, product_id, quantity, total_price, status], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json({
            message: "Order created successfully",
            orderId: result.insertId
        });
    });
});

app.put("/orders/:id", (req, res) => {
    const id = req.params.id;
    const { quantity, total_price, status } = req.body;

    const sql = "UPDATE orders SET quantity = ?, total_price = ?, status = ? WHERE id = ?";

    db.query(sql, [quantity, total_price, status, id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Order not found");
        }

        res.json({ message: "Order updated successfully" });
    });
});

app.delete("/orders/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM orders WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Order not found");
        }

        res.json({ message: "Order deleted successfully" });
    });
});

// SHOPMARKET API

app.get("/shopmarket", (req, res) => {
    db.query("SELECT * FROM shopmarket", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});

app.post("/shopmarket", (req, res) => {
    const { pro_id, name, cusname, amount, prod_item } = req.body;

    const sql = `
        INSERT INTO shopmarket
        (pro_id, name, cusname, amount, prod_item)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [pro_id, name, cusname, amount, prod_item], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json({
            message: "Shopmarket record created successfully",
            insertId: result.insertId
        });
    });
});

app.put("/shopmarket/:pro_id", (req, res) => {
    const pro_id = req.params.pro_id;
    const { name, cusname, amount, prod_item } = req.body;

    const sql = `
        UPDATE shopmarket
        SET name = ?, cusname = ?, amount = ?, prod_item = ?
        WHERE pro_id = ?
    `;

    db.query(sql, [name, cusname, amount, prod_item, pro_id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Record not found");
        }

        res.json({ message: "Shopmarket record updated successfully" });
    });
});

app.delete("/shopmarket/:pro_id", (req, res) => {
    const pro_id = req.params.pro_id;

    db.query("DELETE FROM shopmarket WHERE pro_id = ?", [pro_id], (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        if (result.affectedRows === 0) {
            return res.status(404).send("Record not found");
        }

        res.json({ message: "Shopmarket record deleted successfully" });
    });
});

// ADMIN DASHBOARD API

app.get("/api/dashboard", async (req, res) => {
    try {
        const [customerResult] = await db.promise().query(
            "SELECT COUNT(*) AS totalCustomers FROM customers"
        );

        const [productResult] = await db.promise().query(
            "SELECT COUNT(*) AS totalProducts FROM products"
        );

        const [orderResult] = await db.promise().query(
            "SELECT COUNT(*) AS totalOrders FROM orders"
        );

        const [salesResult] = await db.promise().query(
            "SELECT IFNULL(SUM(total_price), 0) AS totalSales FROM orders"
        );

        const [statusResult] = await db.promise().query(`
            SELECT status,
                   COUNT(*) AS orderCount,
                   SUM(total_price) AS revenue
            FROM orders
            GROUP BY status
        `);

        const [topCustomers] = await db.promise().query(`
            SELECT c.name,
                   COUNT(o.id) AS totalOrders,
                   SUM(o.total_price) AS totalSpent
            FROM customers c
            JOIN orders o ON c.id = o.customer_id
            GROUP BY c.id, c.name
            ORDER BY totalSpent DESC
            LIMIT 3
        `);

        const [lowStock] = await db.promise().query(
            "SELECT * FROM products WHERE quantity < 5"
        );

        const [monthlySales] = await db.promise().query(`
            SELECT
                DATE_FORMAT(order_date, '%b') AS month,
                SUM(total_price) AS sales
            FROM orders
            WHERE status != 'CANCELLED'
            GROUP BY MONTH(order_date), DATE_FORMAT(order_date, '%b')
            ORDER BY MONTH(order_date)
        `);

        res.json({
            totalCustomers: customerResult[0].totalCustomers,
            totalProducts: productResult[0].totalProducts,
            totalOrders: orderResult[0].totalOrders,
            totalSales: salesResult[0].totalSales,
            orderStatus: statusResult,
            topCustomers: topCustomers,
            lowStock: lowStock,
            monthlySales: monthlySales
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Dashboard loading failed",
            error: error.message
        });
    }
});

// START SERVER

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
