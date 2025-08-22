import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, products, categories, orders, orderItems, reviews } from "../shared/schema";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client);

const sampleCategories = [
  {
    name: "Electronics",
    description: "Latest electronic gadgets and accessories",
    image: "/images/electronics.jpg"
  },
  {
    name: "Clothing",
    description: "Fashion and apparel for all occasions",
    image: "/images/clothing.jpg"
  },
  {
    name: "Home & Garden",
    description: "Everything for your home and garden",
    image: "/images/home-garden.jpg"
  },
  {
    name: "Books",
    description: "Books and educational materials",
    image: "/images/books.jpg"
  }
];

const sampleProducts = [
  {
    name: "Gaming Mechanical Keyboard",
    description: "RGB backlit mechanical keyboard with Cherry MX switches for ultimate gaming experience",
    price: "2999.99",
    originalPrice: "3999.99",
    category: "Electronics",
    images: ["/images/keyboard.jpg", "/images/keyboard-2.jpg"],
    stock: 25,
    rating: "4.5",
    reviewCount: 128,
    featured: true,
    tags: ["gaming", "mechanical", "rgb", "keyboard"]
  },
  {
    name: "Wireless Bluetooth Headphones",
    description: "Premium noise-cancelling wireless headphones with 30-hour battery life",
    price: "1999.99",
    originalPrice: "2999.99",
    category: "Electronics",
    images: ["/images/headphones.jpg"],
    stock: 15,
    rating: "4.3",
    reviewCount: 89,
    featured: true,
    tags: ["wireless", "bluetooth", "headphones", "noise-cancelling"]
  },
  {
    name: "Ergonomic Office Chair",
    description: "Comfortable ergonomic office chair with lumbar support and adjustable height",
    price: "12999.99",
    originalPrice: "15999.99",
    category: "Home & Garden",
    images: ["/images/chair.jpg"],
    stock: 8,
    rating: "4.7",
    reviewCount: 45,
    featured: true,
    tags: ["office", "chair", "ergonomic", "furniture"]
  },
  {
    name: "Classic Cotton T-Shirt",
    description: "100% cotton comfortable t-shirt available in multiple colors",
    price: "599.99",
    originalPrice: "899.99",
    category: "Clothing",
    images: ["/images/tshirt.jpg"],
    stock: 50,
    rating: "4.2",
    reviewCount: 234,
    featured: false,
    tags: ["cotton", "tshirt", "casual", "clothing"]
  },
  {
    name: "JavaScript Programming Guide",
    description: "Comprehensive guide to modern JavaScript programming for beginners and experts",
    price: "799.99",
    originalPrice: "1199.99",
    category: "Books",
    images: ["/images/js-book.jpg"],
    stock: 30,
    rating: "4.8",
    reviewCount: 167,
    featured: false,
    tags: ["javascript", "programming", "book", "education"]
  },
  {
    name: "Smart LED Desk Lamp",
    description: "Adjustable LED desk lamp with wireless charging base and touch controls",
    price: "1499.99",
    originalPrice: "1999.99",
    category: "Home & Garden",
    images: ["/images/desk-lamp.jpg"],
    stock: 20,
    rating: "4.4",
    reviewCount: 76,
    featured: false,
    tags: ["led", "lamp", "smart", "wireless-charging"]
  }
];

async function seedDatabase() {
  console.log("🌱 Starting Supabase database seeding...");

  try {
    // Clear existing data (optional - comment out to preserve data)
    console.log("🗑️ Clearing existing data...");
    await db.delete(reviews);
    await db.delete(orderItems);
    await db.delete(orders);
    await db.delete(products);
    await db.delete(categories);
    await db.delete(users);

    // Insert categories
    console.log("📂 Inserting categories...");
    const insertedCategories = await db.insert(categories).values(sampleCategories).returning();
    console.log(`✅ Inserted ${insertedCategories.length} categories`);

    // Insert products
    console.log("📦 Inserting products...");
    const insertedProducts = await db.insert(products).values(sampleProducts).returning();
    console.log(`✅ Inserted ${insertedProducts.length} products`);

    // Insert a sample user
    console.log("👤 Inserting sample user...");
    const hashedPassword = "$2b$10$example_hashed_password_here"; // In real app, use proper bcrypt
    const sampleUser = {
      email: "demo@example.com",
      password: hashedPassword,
      fullName: "Demo User",
      phone: "1234567890",
      address: {
        street: "123 Demo Street",
        city: "Demo City",
        state: "Demo State",
        zipCode: "12345"
      },
      emailVerified: true
    };
    
    const insertedUsers = await db.insert(users).values([sampleUser]).returning();
    console.log(`✅ Inserted ${insertedUsers.length} users`);

    // Insert sample reviews
    console.log("⭐ Inserting sample reviews...");
    const sampleReviews = [
      {
        productId: insertedProducts[0].id,
        userId: insertedUsers[0].id,
        rating: 5,
        comment: "Excellent keyboard! The RGB lighting is amazing and the keys feel great."
      },
      {
        productId: insertedProducts[1].id,
        userId: insertedUsers[0].id,
        rating: 4,
        comment: "Great sound quality and battery life. Highly recommended!"
      },
      {
        productId: insertedProducts[2].id,
        userId: insertedUsers[0].id,
        rating: 5,
        comment: "Perfect for long work hours. Very comfortable and well-built."
      }
    ];

    const insertedReviews = await db.insert(reviews).values(sampleReviews).returning();
    console.log(`✅ Inserted ${insertedReviews.length} reviews`);

    console.log("🎉 Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`  - ${insertedCategories.length} categories`);
    console.log(`  - ${insertedProducts.length} products`);
    console.log(`  - ${insertedUsers.length} users`);
    console.log(`  - ${insertedReviews.length} reviews`);

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the seeding
seedDatabase();