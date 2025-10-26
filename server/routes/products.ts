import { RequestHandler } from "express";
import { getDB } from "../db";
import { Product, CreateProductInput, UpdateProductInput } from "../models/Product";
import { ObjectId } from "mongodb";

// Get all active products (for storefront)
export const getActiveProducts: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;
    const search = (req.query.search as string) || "";

    const query: any = { active: true };

    // Search by product name or description using regex
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const products = await db
      .collection<Product>("products")
      .find(query)
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("products").countDocuments(query);

    res.json({
      products,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    const message =
      error instanceof Error && error.message.includes("Database not connected")
        ? "Database not connected. Please configure MongoDB."
        : "Failed to fetch products";
    res.status(500).json({ error: message });
  }
};

// Get all products (for admin)
export const getAllProducts: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const products = await db
      .collection<Product>("products")
      .find({})
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("products").countDocuments({});

    res.json({
      products,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

// Get single product
export const getProduct: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const product = await db
      .collection<Product>("products")
      .findOne({ _id: new ObjectId(id) });

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

// Create product (admin)
export const createProduct: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { name, price, description, imageUrl, stock } = req.body as CreateProductInput;

    if (!name || !price || !description || !imageUrl || stock === undefined) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const now = new Date();
    const newProduct: Product = {
      name,
      price: parseFloat(price.toString()),
      description,
      imageUrl,
      stock: parseInt(stock.toString()),
      active: true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection<Product>("products").insertOne(newProduct);
    res.status(201).json({ ...newProduct, _id: result.insertedId });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Failed to create product" });
  }
};

// Update product (admin)
export const updateProduct: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const updates = req.body as UpdateProductInput;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const updateDoc: any = { ...updates, updatedAt: new Date() };
    if (updateDoc.price) {
      updateDoc.price = parseFloat(updateDoc.price.toString());
    }
    if (updateDoc.stock !== undefined) {
      updateDoc.stock = parseInt(updateDoc.stock.toString());
    }

    const result = await db
      .collection<Product>("products")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateDoc },
        { returnDocument: "after" }
      );

    if (!result) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
};

// Toggle product active status (admin)
export const toggleProductStatus: RequestHandler = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ error: "Invalid product ID" });
      return;
    }

    const product = await db
      .collection<Product>("products")
      .findOne({ _id: new ObjectId(id) });

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    const result = await db
      .collection<Product>("products")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { active: !product.active, updatedAt: new Date() } },
        { returnDocument: "after" }
      );

    res.json(result);
  } catch (error) {
    console.error("Error toggling product status:", error);
    res.status(500).json({ error: "Failed to toggle product status" });
  }
};
