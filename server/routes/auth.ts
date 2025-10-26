import { RequestHandler } from "express";
import { getDB } from "../db";
import { Admin, AdminLoginInput } from "../models/Admin";

// Login - Accept any email and password
export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body as AdminLoginInput;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    // Accept any email and password combination
    res.json({
      success: true,
      token: Buffer.from(`${email}:${password}`).toString("base64"),
      email,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

// Verify token
export const verifyToken: RequestHandler = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    try {
      const decoded = Buffer.from(token, "base64").toString("utf-8");
      const [email, password] = decoded.split(":");

      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        res.json({ success: true, email });
        return;
      }
    } catch (e) {
      // Token decode error
    }

    res.status(401).json({ error: "Invalid token" });
  } catch (error) {
    console.error("Token verification error:", error);
    res.status(500).json({ error: "Token verification failed" });
  }
};

// Logout
export const logout: RequestHandler = (_req, res) => {
  res.json({ success: true });
};
