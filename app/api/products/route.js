import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import { getAdminFromToken } from '@/lib/auth';

export async function GET() {
  try {
    await dbConnect();
    const products = await Product.find({}).populate('category').sort({ createdAt: -1 });
    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, slug, description, price, category, images, stock } = body;

    if (!title || price === undefined || !category) {
      return NextResponse.json(
        { error: 'Title, price, and category are required' },
        { status: 400 }
      );
    }

    // Generate slug
    let baseSlug = slug
      ? slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // If slug is empty (e.g. non-latin characters only), fallback to random string
    if (!baseSlug) {
      baseSlug = 'product-' + Math.random().toString(36).substring(2, 7);
    }

    // Make sure slug is unique
    let finalSlug = baseSlug;
    let count = 1;
    while (await Product.findOne({ slug: finalSlug })) {
      finalSlug = `${baseSlug}-${count}`;
      count++;
    }

    const product = await Product.create({
      title,
      slug: finalSlug,
      description,
      price,
      category,
      images: images || [],
      stock: stock || 0,
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
