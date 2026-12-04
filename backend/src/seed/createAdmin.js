import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * ADMIN BOOTSTRAP SCRIPT
 * ----------------------
 * Creates or promotes an admin user using explicit environment variables.
 * Never hardcode admin credentials in source code.
 *
 * Example PowerShell usage:
 *   $env:ADMIN_NAME="Store Owner"
 *   $env:ADMIN_EMAIL="owner@pocketprint.example"
 *   $env:ADMIN_PASSWORD="StrongPassword123!"
 *   npm run create-admin
 */
async function createAdminAccount() {
  const name = (process.env.ADMIN_NAME || 'PocketPrint Admin').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || password.length < 8) {
    console.error(
      'Missing required environment variables: ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars).'
    );
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase();

    let user = await User.findOne({ email }).select('+password');
    if (user) {
      user.name = name;
      user.role = 'admin';
      user.isActive = true;
      user.password = password;
      await user.save();
      console.log(`Updated existing user (${email}) with admin role.`);
    } else {
      user = await User.create({
        name,
        email,
        password,
        role: 'admin',
        isActive: true,
      });
      console.log(`Created admin user (${email}).`);
    }
  } catch (error) {
    console.error('Failed to bootstrap admin user:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

createAdminAccount();

