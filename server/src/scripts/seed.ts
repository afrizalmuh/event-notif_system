import 'dotenv/config';
import mongoose from 'mongoose';
import { config } from '../config';
import { User } from '../models/User';

const seed = async (): Promise<void> => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    const existingUser = await User.findOne({ email: 'admin@example.com' });
    if (existingUser) {
      console.log('User admin@example.com already exists, skipping creation.');
    } else {
      const user = new User({
        email: 'admin@example.com',
        password: 'password123',
      });
      await user.save();
      console.log('Dummy user created:');
      console.log('Email   : admin@example.com');
      console.log('Password: password123');
    }
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
};

seed();
