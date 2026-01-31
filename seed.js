import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/user.model.js';
import connectDB from './config/db.js';

dotenv.config();

const users = [
  { _id: new mongoose.Types.ObjectId('60d0fe4f5311236168a109ca'), name: process.env.USER_1, role: 'admin' },
  { _id: new mongoose.Types.ObjectId('60d0fe4f5311236168a109cb'), name: process.env.USER_2, role: 'user' }
];

const seedDB = async () => {
  await connectDB();

  try {
    await User.deleteMany({});
    console.log('Users cleared');

    await User.insertMany(users);
    console.log('Users seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    mongoose.connection.close();
  }
};

seedDB();