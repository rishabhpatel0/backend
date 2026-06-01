import { User } from '../models/User.js';

export const ensureBootstrapAdmin = async () => {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const name = process.env.BOOTSTRAP_ADMIN_NAME || 'Admin User';

  if (!email || !password) return;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`Promoted existing user to admin: ${email}`);
    }
    return;
  }

  await User.create({ name, email, password, role: 'admin' });
  console.log(`Bootstrap admin created: ${email}`);
};
