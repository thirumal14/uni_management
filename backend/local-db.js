const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data');
if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

async function start() {
  console.log('Starting Local MongoDB...');
  const mongod = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      dbPath: dbPath,
    }
  });
  console.log(`\n✅ Local MongoDB running at: ${mongod.getUri()}`);
  console.log('To stop it, press Ctrl+C.\n');
}

start();
