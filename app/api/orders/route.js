import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import '@/models/Product'; // Ensure Product model is registered for populate
import { getAdminFromToken } from '@/lib/auth';

export async function GET(req) {
  try {
    await dbConnect();
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orders = await Order.find({})
      .populate('items.product')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
