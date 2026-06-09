import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { getAdminFromToken } from '@/lib/auth';

export async function GET(req) {
  try {
    await dbConnect();
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = await Admin.findById(adminUser.id).select('-password');
    if (!admin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, admin });
  } catch (error) {
    console.error('Fetch profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = await Admin.findById(adminUser.id);
    if (!admin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    const body = await req.json();
    const { email, currentPassword, newPassword } = body;

    // Email update
    if (email) {
      admin.email = email.toLowerCase().trim();
    }

    // Password update
    if (currentPassword && newPassword) {
      const isPasswordValid = await bcrypt.compare(currentPassword, admin.password);
      if (!isPasswordValid) {
        return NextResponse.json({ error: 'Invalid current password' }, { status: 400 });
      }

      admin.password = await bcrypt.hash(newPassword, 10);
    } else if (currentPassword || newPassword) {
      return NextResponse.json({ error: 'Both current password and new password are required to change password' }, { status: 400 });
    }

    await admin.save();

    return NextResponse.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
