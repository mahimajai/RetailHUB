import { RequestHandler } from "express";
import { getDB } from "../db";
import { Order, CreateOrderInput } from "../models/Order";
import { Product } from "../models/Product";
import { ObjectId } from "mongodb";

// Get all orders (admin)
export const getAllOrders: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const query: any = {};
    if (status) {
      query.status = status;
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    const orders = await db
      .collection<Order>("orders")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("orders").countDocuments(query);

    res.json({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};

// Get single order
export const getOrder: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid order ID" });
      return;
    }

    const order = await db
      .collection<Order>("orders")
      .findOne({ _id: new ObjectId(id) });

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json(order);
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ error: "Failed to fetch order" });
  }
};

// Create order (checkout)
export const createOrder: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      tax,
      total,
    } = req.body as CreateOrderInput;

    // Validate inputs
    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items || items.length === 0) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    // Verify stock and reduce inventory
    const productsCollection = db.collection<Product>("products");
    const orderedItems = [];

    for (const item of items) {
      const product = await productsCollection.findOne({
        _id: new ObjectId(item.productId),
      });

      if (!product) {
        res.status(400).json({ error: `Product ${item.productId} not found` });
        return;
      }

      if (product.stock < item.quantity) {
        res.status(400).json({
          error: `Insufficient stock for ${product.name}`,
        });
        return;
      }

      // Reduce stock
      await productsCollection.updateOne(
        { _id: new ObjectId(item.productId) },
        { $inc: { stock: -item.quantity }, $set: { updatedAt: new Date() } }
      );

      orderedItems.push({
        productId: new ObjectId(item.productId),
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      });
    }

    const now = new Date();
    const newOrder: Order = {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items: orderedItems,
      subtotal: parseFloat(subtotal.toString()),
      tax: parseFloat(tax.toString()),
      total: parseFloat(total.toString()),
      status: "New",
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection<Order>("orders").insertOne(newOrder);
    res.status(201).json({ ...newOrder, _id: result.insertedId });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ error: "Failed to create order" });
  }
};

// Update order status (admin)
export const updateOrderStatus: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { status } = req.body;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid order ID" });
      return;
    }

    if (!["New", "Processing", "Shipped", "Cancelled"].includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const result = await db
      .collection<Order>("orders")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { status, updatedAt: new Date() } },
        { returnDocument: "after" }
      );

    if (!result) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
};

// Get dashboard stats (admin)
export const getDashboardStats: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's orders
    const todayOrders = await db
      .collection<Order>("orders")
      .countDocuments({
        createdAt: { $gte: today, $lt: tomorrow },
      });

    // Today's revenue
    const revenueResult = await db
      .collection<Order>("orders")
      .aggregate([
        {
          $match: { createdAt: { $gte: today, $lt: tomorrow } },
        },
        {
          $group: { _id: null, total: { $sum: "$total" } },
        },
      ])
      .toArray();

    const todayRevenue = revenueResult[0]?.total || 0;

    // Low stock products
    const lowStockProducts = await db
      .collection<Product>("products")
      .countDocuments({ stock: { $lt: 5 }, active: true });

    res.json({
      todayOrders,
      todayRevenue,
      lowStockProducts,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
};
