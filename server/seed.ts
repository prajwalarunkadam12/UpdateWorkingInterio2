import { db } from './db.js';
import { products, categories } from '../shared/schema.js';

async function seedData() {
  console.log('Seeding database with sample data...');
  
  try {
    // Insert categories
    const categoryData = [
      { 
        name: 'Electronics', 
        description: 'Electronic devices and accessories', 
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' 
      },
      { 
        name: 'Clothing', 
        description: 'Fashion and apparel', 
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400' 
      },
      { 
        name: 'Books', 
        description: 'Books and literature', 
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400' 
      },
      { 
        name: 'Home & Garden', 
        description: 'Home improvement and garden supplies', 
        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400' 
      },
    ];

    for (const cat of categoryData) {
      try {
        await db.insert(categories).values(cat);
        console.log(`Inserted category: ${cat.name}`);
      } catch (err: any) {
        if (!err.message.includes('duplicate')) {
          console.error(`Error inserting category ${cat.name}:`, err.message);
        }
      }
    }

    // Insert products
    const productData = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: '99.99',
        originalPrice: '149.99',
        category: 'Electronics',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
        stock: 50,
        rating: '4.5',
        reviewCount: 128,
        featured: true,
        tags: ['wireless', 'bluetooth', 'headphones']
      },
      {
        name: 'Smart Watch Pro',
        description: 'Advanced fitness tracking and smart notifications',
        price: '299.99',
        originalPrice: '399.99',
        category: 'Electronics',
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'],
        stock: 25,
        rating: '4.7',
        reviewCount: 89,
        featured: true,
        tags: ['smartwatch', 'fitness', 'technology']
      },
      {
        name: 'Premium Cotton T-Shirt',
        description: 'Soft, comfortable 100% organic cotton t-shirt',
        price: '29.99',
        originalPrice: '39.99',
        category: 'Clothing',
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'],
        stock: 100,
        rating: '4.3',
        reviewCount: 45,
        featured: false,
        tags: ['cotton', 'organic', 'casual']
      },
      {
        name: 'JavaScript: The Complete Guide',
        description: 'Comprehensive guide to modern JavaScript programming',
        price: '49.99',
        category: 'Books',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'],
        stock: 200,
        rating: '4.8',
        reviewCount: 234,
        featured: true,
        tags: ['programming', 'javascript', 'education']
      },
      {
        name: 'Indoor Plant Set',
        description: 'Beautiful collection of low-maintenance indoor plants',
        price: '79.99',
        category: 'Home & Garden',
        images: ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400'],
        stock: 30,
        rating: '4.6',
        reviewCount: 67,
        featured: false,
        tags: ['plants', 'indoor', 'decoration']
      },
      {
        name: 'Gaming Mechanical Keyboard',
        description: 'RGB backlit mechanical keyboard with Cherry MX switches',
        price: '129.99',
        originalPrice: '179.99',
        category: 'Electronics',
        images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400'],
        stock: 40,
        rating: '4.4',
        reviewCount: 76,
        featured: false,
        tags: ['gaming', 'mechanical', 'rgb']
      }
    ];

    for (const prod of productData) {
      try {
        await db.insert(products).values(prod);
        console.log(`Inserted product: ${prod.name}`);
      } catch (err: any) {
        if (!err.message.includes('duplicate')) {
          console.error(`Error inserting product ${prod.name}:`, err.message);
        }
      }
    }

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

export { seedData };