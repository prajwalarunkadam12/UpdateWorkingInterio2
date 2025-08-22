import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and, desc, asc, ilike, or } from "drizzle-orm";
import {
  users,
  products,
  categories,
  orders,
  orderItems,
  reviews,
  cartItems,
  wishlistItems,
  razorpayPayments,
  paymentWebhooks,
  type User,
  type Product,
  type Category,
  type Order,
  type OrderItem,
  type Review,
  type CartItem,
  type WishlistItem,
  type RazorpayPayment,
  type PaymentWebhook,
  type InsertUser,
  type InsertProduct,
  type InsertCategory,
  type InsertOrder,
  type InsertOrderItem,
  type InsertReview,
  type InsertCartItem,
  type InsertWishlistItem,
  type InsertRazorpayPayment,
  type InsertPaymentWebhook,
} from "@shared/schema";

// Database connection
const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
export const db = drizzle(client);

// Storage interface
export interface IStorage {
  // User operations
  createUser(data: InsertUser): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;

  // Product operations
  createProduct(data: InsertProduct): Promise<Product>;
  getProductById(id: string): Promise<Product | null>;
  getProducts(filters?: { category?: string; featured?: boolean; search?: string; limit?: number }): Promise<Product[]>;
  updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  searchProducts(query: string): Promise<Product[]>;

  // Category operations
  createCategory(data: InsertCategory): Promise<Category>;
  getCategoryById(id: string): Promise<Category | null>;
  getCategories(): Promise<Category[]>;
  updateCategory(id: string, data: Partial<InsertCategory>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Order operations
  createOrder(data: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | null>;
  getOrdersByUserId(userId: string): Promise<Order[]>;
  updateOrder(id: string, data: Partial<InsertOrder>): Promise<Order>;
  deleteOrder(id: string): Promise<void>;

  // Order item operations
  createOrderItem(data: InsertOrderItem): Promise<OrderItem>;
  getOrderItemsByOrderId(orderId: string): Promise<OrderItem[]>;
  updateOrderItem(id: string, data: Partial<InsertOrderItem>): Promise<OrderItem>;
  deleteOrderItem(id: string): Promise<void>;

  // Review operations
  createReview(data: InsertReview): Promise<Review>;
  getReviewById(id: string): Promise<Review | null>;
  getReviewsByProductId(productId: string): Promise<Review[]>;
  getReviewsByUserId(userId: string): Promise<Review[]>;
  updateReview(id: string, data: Partial<InsertReview>): Promise<Review>;
  deleteReview(id: string): Promise<void>;

  // Cart operations
  addToCart(data: InsertCartItem): Promise<CartItem>;
  getCartItemsByUserId(userId: string): Promise<CartItem[]>;
  updateCartItem(id: string, data: Partial<InsertCartItem>): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Wishlist operations
  addToWishlist(data: InsertWishlistItem): Promise<WishlistItem>;
  getWishlistItemsByUserId(userId: string): Promise<WishlistItem[]>;
  removeFromWishlist(id: string): Promise<void>;
  clearWishlist(userId: string): Promise<void>;

  // Razorpay payment operations
  createRazorpayPayment(data: InsertRazorpayPayment): Promise<RazorpayPayment>;
  getRazorpayPaymentById(id: string): Promise<RazorpayPayment | null>;
  getRazorpayPaymentByOrderId(orderId: string): Promise<RazorpayPayment | null>;
  getRazorpayPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<RazorpayPayment | null>;
  getRazorpayPaymentsByOrderId(orderId: string): Promise<RazorpayPayment[]>;
  updateRazorpayPayment(id: string, data: Partial<InsertRazorpayPayment>): Promise<RazorpayPayment>;

  // Payment webhook operations
  createPaymentWebhook(data: InsertPaymentWebhook): Promise<PaymentWebhook>;
  getPaymentWebhookByEventId(eventId: string): Promise<PaymentWebhook | null>;
  getPaymentWebhooksByOrderId(orderId: string): Promise<PaymentWebhook[]>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // User operations
  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || null;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Product operations
  async createProduct(data: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(data).returning();
    return product;
  }

  async getProductById(id: string): Promise<Product | null> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || null;
  }

  async getProducts(filters?: { category?: string; featured?: boolean; search?: string; limit?: number }): Promise<Product[]> {
    let query = db.select().from(products);
    const conditions = [];
    
    if (filters?.category) {
      conditions.push(eq(products.category, filters.category));
    }
    
    if (filters?.featured !== undefined) {
      conditions.push(eq(products.featured, filters.featured));
    }
    
    if (filters?.search) {
      const searchTerm = `%${filters.search.toLowerCase()}%`;
      conditions.push(
        or(
          ilike(products.name, searchTerm),
          ilike(products.description, searchTerm),
          ilike(products.category, searchTerm)
        )
      );
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    
    return await query.orderBy(desc(products.createdAt));
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db.update(products).set(data).where(eq(products.id, id)).returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async searchProducts(query: string): Promise<Product[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    return await db.select().from(products)
      .where(
        or(
          ilike(products.name, searchTerm),
          ilike(products.description, searchTerm),
          ilike(products.category, searchTerm)
        )
      )
      .orderBy(desc(products.createdAt));
  }

  // Category operations
  async createCategory(data: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(data).returning();
    return category;
  }

  async getCategoryById(id: string): Promise<Category | null> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || null;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async updateCategory(id: string, data: Partial<InsertCategory>): Promise<Category> {
    const [category] = await db.update(categories).set(data).where(eq(categories.id, id)).returning();
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Order operations
  async createOrder(data: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(data).returning();
    return order;
  }

  async getOrderById(id: string): Promise<Order | null> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || null;
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async updateOrder(id: string, data: Partial<InsertOrder>): Promise<Order> {
    const [order] = await db.update(orders).set(data).where(eq(orders.id, id)).returning();
    return order;
  }

  async deleteOrder(id: string): Promise<void> {
    await db.delete(orders).where(eq(orders.id, id));
  }

  // Order item operations
  async createOrderItem(data: InsertOrderItem): Promise<OrderItem> {
    const [orderItem] = await db.insert(orderItems).values(data).returning();
    return orderItem;
  }

  async getOrderItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async updateOrderItem(id: string, data: Partial<InsertOrderItem>): Promise<OrderItem> {
    const [orderItem] = await db.update(orderItems).set(data).where(eq(orderItems.id, id)).returning();
    return orderItem;
  }

  async deleteOrderItem(id: string): Promise<void> {
    await db.delete(orderItems).where(eq(orderItems.id, id));
  }

  // Review operations
  async createReview(data: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(data).returning();
    return review;
  }

  async getReviewById(id: string): Promise<Review | null> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || null;
  }

  async getReviewsByProductId(productId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
  }

  async getReviewsByUserId(userId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.userId, userId)).orderBy(desc(reviews.createdAt));
  }

  async updateReview(id: string, data: Partial<InsertReview>): Promise<Review> {
    const [review] = await db.update(reviews).set(data).where(eq(reviews.id, id)).returning();
    return review;
  }

  async deleteReview(id: string): Promise<void> {
    await db.delete(reviews).where(eq(reviews.id, id));
  }

  // Cart operations
  async addToCart(data: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db.insert(cartItems).values(data).returning();
    return cartItem;
  }

  async getCartItemsByUserId(userId: string): Promise<CartItem[]> {
    return await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  }

  async updateCartItem(id: string, data: Partial<InsertCartItem>): Promise<CartItem> {
    const [cartItem] = await db.update(cartItems).set(data).where(eq(cartItems.id, id)).returning();
    return cartItem;
  }

  async removeFromCart(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Wishlist operations
  async addToWishlist(data: InsertWishlistItem): Promise<WishlistItem> {
    const [wishlistItem] = await db.insert(wishlistItems).values(data).returning();
    return wishlistItem;
  }

  async getWishlistItemsByUserId(userId: string): Promise<WishlistItem[]> {
    return await db.select().from(wishlistItems).where(eq(wishlistItems.userId, userId));
  }

  async removeFromWishlist(id: string): Promise<void> {
    await db.delete(wishlistItems).where(eq(wishlistItems.id, id));
  }

  async clearWishlist(userId: string): Promise<void> {
    await db.delete(wishlistItems).where(eq(wishlistItems.userId, userId));
  }



  // Razorpay payment operations
  async createRazorpayPayment(data: InsertRazorpayPayment): Promise<RazorpayPayment> {
    const [payment] = await db.insert(razorpayPayments).values(data).returning();
    return payment;
  }

  async getRazorpayPaymentById(id: string): Promise<RazorpayPayment | null> {
    const [payment] = await db.select().from(razorpayPayments).where(eq(razorpayPayments.id, id));
    return payment || null;
  }

  async getRazorpayPaymentByOrderId(orderId: string): Promise<RazorpayPayment | null> {
    const [payment] = await db.select().from(razorpayPayments).where(eq(razorpayPayments.orderId, orderId));
    return payment || null;
  }

  async getRazorpayPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<RazorpayPayment | null> {
    const [payment] = await db.select().from(razorpayPayments).where(eq(razorpayPayments.razorpayOrderId, razorpayOrderId));
    return payment || null;
  }

  async getRazorpayPaymentsByOrderId(orderId: string): Promise<RazorpayPayment[]> {
    return await db.select().from(razorpayPayments).where(eq(razorpayPayments.orderId, orderId));
  }

  async updateRazorpayPayment(id: string, data: Partial<InsertRazorpayPayment>): Promise<RazorpayPayment> {
    const [payment] = await db
      .update(razorpayPayments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(razorpayPayments.id, id))
      .returning();
    return payment;
  }

  // Payment webhook operations
  async createPaymentWebhook(data: InsertPaymentWebhook): Promise<PaymentWebhook> {
    const [webhook] = await db.insert(paymentWebhooks).values(data).returning();
    return webhook;
  }

  async getPaymentWebhookByEventId(eventId: string): Promise<PaymentWebhook | null> {
    const [webhook] = await db.select().from(paymentWebhooks).where(eq(paymentWebhooks.eventId, eventId));
    return webhook || null;
  }

  async getPaymentWebhooksByOrderId(orderId: string): Promise<PaymentWebhook[]> {
    return await db.select().from(paymentWebhooks).where(eq(paymentWebhooks.razorpayOrderId, orderId));
  }
}

// Export storage instance
export const storage = new DatabaseStorage();