const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const cleanupData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected. Clearing database...');
    
    // Drop the entire database
    await mongoose.connection.db.dropDatabase();
    
    console.log('Database cleared successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`Error during cleanup: ${error.message}`);
    process.exit(1);
  }
};

cleanupData();
