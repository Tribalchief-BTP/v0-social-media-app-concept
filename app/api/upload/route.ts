import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';

const allowedContentTypes = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/heic',
  'video/mp4', 'video/webm', 'video/quicktime',
];

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Public media storage is not connected.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as HandleUploadBody;
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes,
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({ purpose: 'public-community-post' }),
      }),
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Blob upload token failed:', error);
    return NextResponse.json({ error: 'Could not start the upload.' }, { status: 400 });
  }
}
