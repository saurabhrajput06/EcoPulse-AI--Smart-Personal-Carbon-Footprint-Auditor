import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using the MONGO_URI environment variable.
 */
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MongoDB Connection Failed: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected")
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;
