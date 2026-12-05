import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { awsCredentialsProvider } from '@vercel/functions/oidc';

export const s3UploadChunkSize = 3 * 1024 * 1024;

const globalS3 = globalThis as typeof globalThis & { communityS3Client?: S3Client };

function getBucketName() {
  const bucket = process.env.S3_BUCKET_NAME?.trim();
  if (!bucket) throw new Error('Amazon S3 is not configured. Set S3_BUCKET_NAME.');
  return bucket;
}

function getS3Client() {
  if (globalS3.communityS3Client) return globalS3.communityS3Client;

  const region = process.env.AWS_REGION?.trim();
  const roleArn = process.env.AWS_ROLE_ARN?.trim();
  if (!region || !roleArn) throw new Error('Amazon S3 OIDC access is not configured.');

  globalS3.communityS3Client = new S3Client({
    region,
    credentials: awsCredentialsProvider({ roleArn, clientConfig: { region } }),
  });
  return globalS3.communityS3Client;
}

function getChunkKey(prefix: string, index: number) {
  return `${prefix}chunk-${String(index).padStart(6, '0')}.part`;
}

export function getS3MediaPrefix(id: string, publicSocial = false) {
  return `${publicSocial ? 'community-social-media' : 'community-media'}/${id}/`;
}

export async function putS3VideoChunk(prefix: string, index: number, data: Buffer) {
  await getS3Client().send(new PutObjectCommand({
    Bucket: getBucketName(),
    Key: getChunkKey(prefix, index),
    Body: data,
    ContentLength: data.byteLength,
    ContentType: 'application/octet-stream',
  }));
}

async function readS3VideoChunkRange(prefix: string, index: number, start: number, end: number) {
  const response = await getS3Client().send(new GetObjectCommand({
    Bucket: getBucketName(),
    Key: getChunkKey(prefix, index),
    Range: `bytes=${start}-${end}`,
  }));
  const bytes = await response.Body?.transformToByteArray();
  return bytes ? Buffer.from(bytes) : null;
}

export async function readS3VideoRange(prefix: string, chunkSize: number, start: number, end: number) {
  const firstChunkIndex = Math.floor(start / chunkSize);
  const lastChunkIndex = Math.floor(end / chunkSize);
  const parts = await Promise.all(Array.from({ length: lastChunkIndex - firstChunkIndex + 1 }, async (_, offset) => {
    const chunkIndex = firstChunkIndex + offset;
    const chunkStart = chunkIndex * chunkSize;
    const localStart = Math.max(0, start - chunkStart);
    const localEnd = Math.min(chunkSize - 1, end - chunkStart);
    return readS3VideoChunkRange(prefix, chunkIndex, localStart, localEnd);
  }));
  if (parts.some((part) => !part)) return null;
  return Buffer.concat(parts as Buffer[]);
}

export async function verifyS3VideoUpload(input: {
  prefix: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
}) {
  const client = getS3Client();
  const bucket = getBucketName();
  const uploadedChunks = new Map<number, number>();
  let continuationToken: string | undefined;

  do {
    const page = await client.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: input.prefix,
      ContinuationToken: continuationToken,
    }));

    for (const object of page.Contents ?? []) {
      if (!object.Key) continue;
      const match = /^chunk-(\d{6})\.part$/.exec(object.Key.slice(input.prefix.length));
      if (!match) throw new Error('Unexpected S3 upload object.');
      const index = Number(match[1]);
      const expectedSize = Math.min(input.chunkSize, input.totalSize - index * input.chunkSize);
      if (index >= input.chunkCount || expectedSize <= 0 || object.Size !== expectedSize || uploadedChunks.has(index)) {
        throw new Error('The S3 upload is incomplete or invalid.');
      }
      uploadedChunks.set(index, object.Size);
    }

    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);

  if (uploadedChunks.size !== input.chunkCount) throw new Error('Some video parts are missing.');
  for (let index = 0; index < input.chunkCount; index += 1) {
    if (!uploadedChunks.has(index)) throw new Error('Some video parts are missing.');
  }

  const header = await readS3VideoChunkRange(input.prefix, 0, 0, Math.min(11, input.totalSize - 1));
  if (!header || header.toString('ascii', 4, 8) !== 'ftyp') {
    throw new Error('The selected file is not a valid MP4 video.');
  }
}

export async function deleteS3MediaPrefix(prefix: string) {
  const client = getS3Client();
  const bucket = getBucketName();
  let continuationToken: string | undefined;

  do {
    const page = await client.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    }));
    const objects = (page.Contents ?? []).flatMap((object) => object.Key ? [{ Key: object.Key }] : []);

    if (objects.length) {
      const result = await client.send(new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: objects, Quiet: true },
      }));
      if (result.Errors?.length) throw new Error('Some S3 video objects could not be deleted.');
    }

    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);
}

export async function uploadS3VideoBuffer(prefix: string, data: Buffer) {
  try {
    for (let offset = 0, index = 0; offset < data.byteLength; offset += s3UploadChunkSize, index += 1) {
      const chunk = data.subarray(offset, Math.min(offset + s3UploadChunkSize, data.byteLength));
      await putS3VideoChunk(prefix, index, chunk);
    }
  } catch (error) {
    await deleteS3MediaPrefix(prefix).catch(() => undefined);
    throw error;
  }
}
