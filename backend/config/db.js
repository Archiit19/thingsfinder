const mongoose = require("mongoose");

let mongoServer;

const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGODB_URI;

    // Use in-memory MongoDB if USE_MEMORY_DB is set
    if (process.env.USE_MEMORY_DB === "true") {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      mongoServer = await MongoMemoryServer.create();
      mongoURI = mongoServer.getUri();
      console.log("📦 Using In-Memory MongoDB Database");
    }

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // If using memory DB, seed some initial data
    if (process.env.USE_MEMORY_DB === "true") {
      await seedInitialData();
    }

    return conn;
  } catch (error) {
    console.error(`\n❌ MongoDB Connection Error: ${error.message}`);
    console.error(`\n📋 Quick Fix - Use In-Memory Database:`);
    console.error(`   Run: npm run dev:memory\n`);
    console.error(`📋 Or set up a real database:\n`);
    console.error(`   Option 1: Start MongoDB locally`);
    console.error(`   - Install: brew install mongodb-community`);
    console.error(`   - Start: brew services start mongodb-community\n`);
    console.error(`   Option 2: Use MongoDB Atlas (Free Cloud)`);
    console.error(`   - Visit: https://www.mongodb.com/cloud/atlas`);
    console.error(`   - Create free cluster, get connection string`);
    console.error(`   - Update MONGODB_URI in backend/.env\n`);
    process.exit(1);
  }
};

// Seed initial data for in-memory database
const seedInitialData = async () => {
  const User = require("../models/User");
  const Item = require("../models/Item");

  // Check if data already exists
  const existingUser = await User.findOne({ email: "admin@thingsfinder.com" });
  if (existingUser) return;

  console.log("🌱 Seeding initial data...");

  // Create admin user
  const admin = await User.create({
    name: "Admin User",
    email: "admin@thingsfinder.com",
    password: "admin123",
    role: "admin",
  });

  // Create regular user
  const user = await User.create({
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
    role: "user",
  });

  // Create sample items
  await Item.create([
    {
      name: 'MacBook Pro 14"',
      description: "Silver MacBook Pro with stickers on the cover.",
      location: "University Library, 2nd Floor",
      status: "Missing",
      category: "Electronics",
      reportedBy: user._id,
    },
    {
      name: "Car Keys with BMW Keychain",
      description: "Set of car keys with a BMW logo keychain.",
      location: "Central Park, near fountain",
      status: "Found",
      category: "Keys",
      reportedBy: admin._id,
    },
    {
      name: "Brown Leather Wallet",
      description: "Gucci brown leather wallet containing ID cards.",
      location: "Coffee Shop on Main Street",
      status: "Missing",
      category: "Accessories",
      reportedBy: user._id,
    },
    {
      name: "Blue Backpack",
      description: "North Face blue backpack with laptop compartment.",
      location: "Subway Station - Downtown",
      status: "Found",
      category: "Bags",
      reportedBy: admin._id,
    },
  ]);

  console.log("✅ Sample data created!");
  console.log("   Admin: admin@thingsfinder.com / admin123");
  console.log("   User: john@example.com / password123\n");
};

module.exports = connectDB;
