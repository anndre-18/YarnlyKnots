import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import Category from '@/models/Category';

export async function POST(req) {
  try {
    await dbConnect();

    // 1. Auto-seed Admin if none exists
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const initEmail = process.env.ADMIN_INIT_EMAIL || 'admin@yarnlyknots.com';
      const initPassword = process.env.ADMIN_INIT_PASSWORD || 'admin123';
      const hashedPassword = await bcrypt.hash(initPassword, 10);
      
      await Admin.create({
        email: initEmail.toLowerCase(),
        password: hashedPassword,
      });
      console.log(`Seeded default admin account: ${initEmail}`);
    }

    // 2. Auto-seed Categories if none exists
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      const defaultCategories = [
        { name: 'Bags', slug: 'bags' },
        { name: 'Bouquets', slug: 'bouquets' },
        { name: 'Toys', slug: 'toys' },
        { name: 'Keychains', slug: 'keychains' },
        { name: 'Home Decor', slug: 'home-decor' },
      ];
      await Category.insertMany(defaultCategories);
      console.log('Seeded default categories');
    }

    // Parse request body
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find admin user
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Sign JWT Token
    const JWT_SECRET = process.env.JWT_SECRET || 'yarnlyknots_super_secure_jwt_token_secret_key_2026';
    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set cookie
    const response = NextResponse.json({ success: true, message: 'Logged in successfully' });
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
