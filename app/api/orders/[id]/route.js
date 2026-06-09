import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import '@/models/Product';
import { getAdminFromToken } from '@/lib/auth';

export async function PUT(req, { params }) {
  try {
    await dbConnect();
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, trackingNumber } = body;

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const updatedData = {};
    if (status) updatedData.status = status;
    if (trackingNumber !== undefined) updatedData.trackingNumber = trackingNumber;

    const order = await Order.findByIdAndUpdate(
      id,
      updatedData,
      { new: true, runValidators: true }
    ).populate('items.product');

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
