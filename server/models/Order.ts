import { ObjectId } from "mongodb";

export interface OrderItem {
  productId: ObjectId;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id?: ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: "New" | "Processing" | "Shipped" | "Cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: Array<{
    productId: string;
    productName: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
}
