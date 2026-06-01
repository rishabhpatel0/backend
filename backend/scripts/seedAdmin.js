import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User } from '../src/models/User.js';

dotenv.config();

const [email, password, name] = process.argv.slice(2);

if (!email || !password) {
  console.error('Usage: npm run seed:admin -- <email> <password> [name]');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI must be set (set USE_MEMORY_DB=false when using npm run seed:admin)');
  process.exit(1);
}

const run = async () => {
  await mongoose.connect(uri);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    existing.role = 'admin';
    existing.password = password;
    if (name) existing.name = name;
    await existing.save();
    console.log(`Updated existing user to admin: ${email}`);
  } else {
    await User.create({
      name: name || 'Admin User',
      email,
      password,
      role: 'admin',
    });
    console.log(`Created admin user: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
