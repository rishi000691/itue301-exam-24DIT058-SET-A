require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const AGENT = { name: 'Demo Agent', email: 'agent@swiftparcel.com', password: 'agent123', role: 'agent' };

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Hub.deleteMany({});
  const hubs = await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Mumbai West Hub', city: 'Mumbai', pincode: '400053', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
  ]);
  console.log(`[SEED] ${hubs.length} hubs inserted`);

  await Customer.deleteOne({ email: AGENT.email });
  await Customer.create({ ...AGENT, password: await bcrypt.hash(AGENT.password, 10) });
  console.log(`[SEED] agent user: ${AGENT.email} / ${AGENT.password}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[SEED] failed:', err.message);
  process.exit(1);
});
