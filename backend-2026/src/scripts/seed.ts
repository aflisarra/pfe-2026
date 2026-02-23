import mongoose from 'mongoose';
import connectDB from '../config/database';
import { User } from '../models/User';

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    // Clear existing users
    await User.deleteMany({});
    console.log('✅ Cleared existing users');

    // Create sample users
    const sampleUsers = [
      {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
      },
      {
        username: 'user1',
        email: 'user1@example.com',
        password: 'user123',
      },
      {
        username: 'user2',
        email: 'user2@example.com',
        password: 'user123',
      },
    ];

    // Create users using Model.create so pre-save hooks (password hashing) run
    const createdUsers = await User.create(sampleUsers);
    console.log(`✅ Created ${createdUsers.length} sample users (passwords hashed):`);

    createdUsers.forEach((user) => {
      console.log(`  - ${user.username} (${user.email})`);
    });

    // Close connection
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
