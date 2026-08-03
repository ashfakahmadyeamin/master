// Input validation using Zod schemas. Each schema validates the body
// for a specific API endpoint. Reuse these in the route handlers.

import { z } from "zod";

// ---- Auth ----
export const signUpSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email"),
});

export const newPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const enable2FASchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export const verify2FASchema = z.object({
  code: z.string().length(6, "Code must be 6 digits"),
});

// ---- Menu Items ----
export const createMenuItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  nameUk: z.string().max(200).optional(),
  description: z.string().max(500).optional(),
  price: z.string().min(1, "Price is required").max(50),
  category: z.string().min(1, "Category is required"),
  image: z.string().url().optional(),
  available: z.boolean().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

// ---- Orders ----
export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      menuItemId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
      notes: z.string().max(200).optional(),
    })
  ).min(1, "At least one item is required"),
  guestName: z.string().min(1).max(100).optional(),
  guestEmail: z.string().email().optional(),
  guestPhone: z.string().max(30).optional(),
  notes: z.string().max(500).optional(),
  orderType: z.enum(["pickup", "dinein"]).optional(),
  tableNumber: z.string().max(20).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "preparing", "ready", "completed", "cancelled"]),
});

// ---- Reviews ----
export const createReviewSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  comment: z.string().min(1, "Comment is required").max(1000),
});

export const updateReviewSchema = z.object({
  approved: z.boolean(),
});

// ---- Blog Posts ----
export const createBlogPostSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: z.string().min(1, "Slug is required").max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, "Content is required"),
  image: z.string().url().optional(),
  published: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

// ---- Locations ----
export const createLocationSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(1, "Zip code is required"),
  phone: z.string().max(30).optional(),
  email: z.string().email().optional(),
  hours: z.record(z.string()).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isPrimary: z.boolean().optional(),
});

export const updateLocationSchema = createLocationSchema.partial();

// ---- Notifications ----
export const createNotificationSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  type: z.string().min(1, "Type is required"),
  title: z.string().min(1, "Title is required").max(200),
  message: z.string().min(1, "Message is required").max(500),
  link: z.string().optional(),
});
