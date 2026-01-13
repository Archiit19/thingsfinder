const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Item = require('./models/Item');

const connectDB = require('./config/db');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Item.deleteMany();

    console.log('Data cleared...');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@thingsfinder.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create regular user
    const user = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user'
    });

    console.log('Users created...');

    // Create sample items
    const items = [
      {
        name: 'MacBook Pro 14"',
        description: 'Silver MacBook Pro with stickers on the cover. Has a scratch on the bottom left corner.',
        location: 'University Library, 2nd Floor',
        status: 'Missing',
        category: 'Electronics',
        contactInfo: 'john@example.com',
        reportedBy: user._id
      },
      {
        name: 'Car Keys with BMW Keychain',
        description: 'Set of car keys with a BMW logo keychain and 3 other keys attached.',
        location: 'Central Park, near the fountain',
        status: 'Found',
        category: 'Keys',
        contactInfo: 'Contact through app',
        reportedBy: admin._id
      },
      {
        name: 'Brown Leather Wallet',
        description: 'Gucci brown leather wallet containing ID cards and credit cards.',
        location: 'Coffee Shop on Main Street',
        status: 'Missing',
        category: 'Accessories',
        contactInfo: 'john@example.com',
        reportedBy: user._id
      },
      {
        name: 'Blue Backpack',
        description: 'North Face blue backpack with laptop compartment. Contains some books.',
        location: 'Subway Station - Downtown',
        status: 'Found',
        category: 'Bags',
        contactInfo: 'Found at lost and found',
        reportedBy: admin._id
      },
      {
        name: 'Passport - US',
        description: 'US Passport with name starting with M. Valid until 2028.',
        location: 'Airport Terminal 3',
        status: 'Found',
        category: 'Documents',
        contactInfo: 'Contact airport security',
        reportedBy: admin._id
      },
      {
        name: 'iPhone 15 Pro',
        description: 'Space Black iPhone 15 Pro with a clear case. Lock screen has a dog photo.',
        location: 'Shopping Mall Food Court',
        status: 'Missing',
        category: 'Electronics',
        contactInfo: 'Please contact if found!',
        reportedBy: user._id
      }
    ];

    await Item.insertMany(items);

    console.log('Sample items created...');
    console.log('');
    console.log('=== Seed Data Complete ===');
    console.log('');
    console.log('Admin Login:');
    console.log('  Email: admin@thingsfinder.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('User Login:');
    console.log('  Email: john@example.com');
    console.log('  Password: password123');
    console.log('');

    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
