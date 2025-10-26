import { ObjectId } from "mongodb";

export interface Product {
  _id?: ObjectId;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  stock: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  stock: number;
}

export interface UpdateProductInput {
  name?: string;
  price?: number;
  description?: string;
  imageUrl?: string;
  stock?: number;
  active?: boolean;
}
