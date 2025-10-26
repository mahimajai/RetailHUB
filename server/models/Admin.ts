import { ObjectId } from "mongodb";

export interface Admin {
  _id?: ObjectId;
  email: string;
  password: string;
  createdAt: Date;
}

export interface AdminLoginInput {
  email: string;
  password: string;
}
