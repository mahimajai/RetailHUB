import { getDB, connectDB } from "./db";
import { Product } from "./models/Product";
import { Admin } from "./models/Admin";

const sampleProducts: Product[] = [
  {
    name: "Premium Wireless Headphones",
    price: 149.99,
    description: "High-quality wireless headphones with active noise cancellation, 30-hour battery life, and premium sound quality.",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
    stock: 25,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Ultra HD 4K Webcam",
    price: 89.99,
    description: "Professional 4K webcam perfect for streaming, video calls, and content creation with built-in microphone.",
    imageUrl: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop",
    stock: 42,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Mechanical Gaming Keyboard",
    price: 129.99,
    description: "RGB mechanical keyboard with customizable switches, perfect for gaming and professional typing.",
    imageUrl: "https://images.unsplash.com/photo-1587829191301-dc798b83add3?w=500&h=500&fit=crop",
    stock: 18,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Ergonomic Wireless Mouse",
    price: 59.99,
    description: "Comfortable ergonomic mouse with precision tracking, silent clicking, and long battery life.",
    imageUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop",
    stock: 65,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "USB-C Portable SSD 1TB",
    price: 119.99,
    description: "Fast portable SSD with 1TB capacity, transfer speeds up to 1050MB/s, compact and durable design.",
    imageUrl: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&h=500&fit=crop",
    stock: 32,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "USB-C Hub 7-in-1",
    price: 49.99,
    description: "Multi-port USB-C hub with HDMI, USB 3.0, SD card reader, and charging port for maximum connectivity.",
    imageUrl: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=500&h=500&fit=crop",
    stock: 78,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Monitor Light Bar",
    price: 99.99,
    description: "Auto-dimming monitor light bar that reduces eye strain during long work sessions with warm light technology.",
    imageUrl: "https://images.unsplash.com/photo-1591290621749-acb5800387d7?w=500&h=500&fit=crop",
    stock: 15,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Wireless Charging Pad",
    price: 39.99,
    description: "Fast wireless charging pad compatible with all Qi-enabled devices, sleek design with non-slip surface.",
    imageUrl: "https://images.unsplash.com/photo-1591290621749-acb5800387d7?w=500&h=500&fit=crop",
    stock: 91,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const sampleAdmin: Admin = {
  email: "admin@retailhub.com",
  password: "admin123",
  createdAt: new Date(),
};

export async function seedDatabase() {
  try {
    const db = getDB();

    // Check if products already exist
    const existingProducts = await db
      .collection("products")
      .countDocuments();

    if (existingProducts > 0) {
      console.log("Database already seeded. Skipping seed.");
      return;
    }

    // Insert sample products
    const productsResult = await db
      .collection<Product>("products")
      .insertMany(sampleProducts);

    console.log(`✅ Inserted ${productsResult.insertedCount} sample products`);

    // Check if admin already exists
    const existingAdmin = await db.collection("admins").findOne({
      email: sampleAdmin.email,
    });

    if (!existingAdmin) {
      await db.collection<Admin>("admins").insertOne(sampleAdmin);
      console.log("✅ Created sample admin user");
    }

    console.log("✅ Database seeding completed successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
