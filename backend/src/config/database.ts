import mongoose from 'mongoose';
import { config } from './env';

/**
 * Database connection module
 * Handles MongoDB connection using Mongoose
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    // Validate MongoDB URI before connecting
    if (!config.mongoUri || config.mongoUri.trim() === '') {
      throw new Error('MONGO_URI is not set or is empty');
    }

    // Log connection attempt (without exposing full credentials)
    const uriPreview = config.mongoUri.includes('@') 
      ? config.mongoUri.split('@').slice(1).join('@')
      : config.mongoUri;
    console.log(`🔌 Connecting to MongoDB: ${uriPreview}`);

    await mongoose.connect(config.mongoUri);
    console.log('✅ MongoDB connected successfully');
  } catch (error: any) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('💡 Tip: Make sure MongoDB is running or check your MONGO_URI in .env file');
    if (error.message.includes('EBADNAME') || error.message.includes('querySrv')) {
      console.error('⚠️  Your MONGO_URI might have special characters (@, #, etc.) in the password.');
      console.error('   Solution: URL-encode special characters in your password:');
      console.error('   - @ becomes %40');
      console.error('   - # becomes %23');
      console.error('   - / becomes %2F');
      console.error('   - : becomes %3A');
    }
    const safeUri = config.mongoUri.substring(0, 30) + '...';
    console.error(`   Current MONGO_URI preview: ${safeUri}`);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

