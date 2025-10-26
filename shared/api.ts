/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

// Product types
export interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  stock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Order types
export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: "New" | "Processing" | "Shipped" | "Cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface OrdersResponse {
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Cart types
export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  stock: number;
  imageUrl: string;
}

// Auth types
export interface AuthResponse {
  success: boolean;
  token?: string;
  email?: string;
  error?: string;
}

// Dashboard stats
export interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  lowStockProducts: number;
}
