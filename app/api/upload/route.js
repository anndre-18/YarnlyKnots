import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { getAdminFromToken } from '@/lib/auth';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'yarnlyknots' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

export async function POST(req) {
  try {
    const adminUser = getAdminFromToken(req);
    if (!adminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll('files');

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    const uploadUrls = [];

    const isDummy = !process.env.CLOUDINARY_CLOUD_NAME || 
                    process.env.CLOUDINARY_CLOUD_NAME === 'dummy_cloud_name' || 
                    process.env.CLOUDINARY_API_KEY === 'dummy_api_key' ||
                    process.env.CLOUDINARY_API_SECRET === 'dummy_api_secret';

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (isDummy) {
        // Fallback: Convert to Base64 data URL for easy local testing
        const base64String = buffer.toString('base64');
        const mimeType = file.type || 'image/jpeg';
        uploadUrls.push(`data:${mimeType};base64,${base64String}`);
      } else {
        // Normal Cloudinary upload
        const secureUrl = await uploadToCloudinary(buffer);
        uploadUrls.push(secureUrl);
      }
    }

    return NextResponse.json({ success: true, urls: uploadUrls });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Image upload failed: ' + error.message },
      { status: 500 }
    );
  }
}
