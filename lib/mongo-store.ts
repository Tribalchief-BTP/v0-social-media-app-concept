import { randomUUID } from 'node:crypto';
import { MongoClient, type Collection, type Db } from 'mongodb';

export type MongoPost = {
  id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  contentType: string;
  createdAt: string;
};

export type MongoUploadSession = {
  id: string;
  uploadToken: string;
  displayName: string;
  caption: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
  expiresAt: Date;
  completedPostId: string | null;
};

export type MongoMediaInfo = {
  storageUrl: string;
  size: number;
  videoData: Buffer | null;
  session?: MongoUploadSession;
};

export class MongoUploadError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

type PostDocument = {
  _id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  videoData: Buffer | null;
  contentType: string;
  createdAt: Date;
};

type UploadSessionDocument = {
  _id: string;
  uploadToken: string;
  displayName: string;
  caption: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
  expiresAt: Date;
  completedPostId: string | null;
};

type UploadChunkDocument = {
  uploadId: string;
  chunkIndex: number;
  data: Buffer;
};

type OwnerAttemptDocument = {
  _id: string;
  attempts: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
};

type MongoGlobals = typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
  mongoDatabasePromise?: Promise<Db>;
};

const mongoGlobals = globalThis as MongoGlobals;
const databaseName = 'bandwagon';

function getMongoClientPromise() {
  if (!mongoGlobals.mongoClientPromise) {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri || !/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
      throw new Error('MongoDB Atlas is not configured. Set a valid MONGODB_URI.');
    }

    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    mongoGlobals.mongoClientPromise = client.connect().catch((error) => {
      mongoGlobals.mongoClientPromise = undefined;
      mongoGlobals.mongoDatabasePromise = undefined;
      throw error;
    });
  }
  return mongoGlobals.mongoClientPromise;
}

export async function getMongoDatabase() {
  if (!mongoGlobals.mongoDatabasePromise) {
    mongoGlobals.mongoDatabasePromise = getMongoClientPromise()
      .then(async (client) => {
        const database = client.db(databaseName);
        await Promise.all([
          database.collection<PostDocument>('posts').createIndex({ createdAt: -1, _id: -1 }),
          database.collection<UploadSessionDocument>('upload_sessions').createIndex({ completedPostId: 1 }),
          database.collection<UploadSessionDocument>('upload_sessions').createIndex({ expiresAt: 1, completedPostId: 1 }),
          database.collection<UploadChunkDocument>('upload_chunks').createIndex({ uploadId: 1, chunkIndex: 1 }, { unique: true }),
        ]);
        return database;
      })
      .catch((error) => {
        mongoGlobals.mongoDatabasePromise = undefined;
        throw error;
      });
  }
  return mongoGlobals.mongoDatabasePromise;
}

async function getCollections() {
  const database = await getMongoDatabase();
  return {
    database,
    posts: database.collection<PostDocument>('posts'),
    sessions: database.collection<UploadSessionDocument>('upload_sessions'),
    chunks: database.collection<UploadChunkDocument>('upload_chunks'),
    attempts: database.collection<OwnerAttemptDocument>('owner_pin_attempts'),
  };
}

function mapPost(document: PostDocument): MongoPost {
  return {
    id: document._id,
    displayName: document.displayName,
    caption: document.caption,
    storageUrl: document.storageUrl,
    contentType: document.contentType,
    createdAt: document.createdAt.toISOString(),
  };
}

function mapSession(document: UploadSessionDocument): MongoUploadSession {
  return {
    id: document._id,
    uploadToken: document.uploadToken,
    displayName: document.displayName,
    caption: document.caption,
    totalSize: document.totalSize,
    chunkSize: document.chunkSize,
    chunkCount: document.chunkCount,
    expiresAt: document.expiresAt,
    completedPostId: document.completedPostId,
  };
}

function asBuffer(value: unknown) {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value && typeof value === 'object' && 'value' in value && typeof value.value === 'function') {
    return Buffer.from(value.value(true));
  }
  return Buffer.alloc(0);
}

async function removeExpiredSessions(sessions: Collection<UploadSessionDocument>, chunks: Collection<UploadChunkDocument>, limit = 20) {
  const expired = await sessions.find({ expiresAt: { $lte: new Date() }, completedPostId: null }).project({ _id: 1 }).limit(limit).toArray();
  for (const session of expired) {
    await chunks.deleteMany({ uploadId: session._id });
    await sessions.deleteOne({ _id: session._id, completedPostId: null });
  }
}

export async function listMongoPosts(limit: number, offset: number) {
  const { posts } = await getCollections();
  const documents = await posts.find({}).sort({ createdAt: -1, _id: -1 }).skip(offset).limit(limit).toArray();
  return documents.map(mapPost);
}

export async function getMongoPost(id: string) {
  const { posts } = await getCollections();
  const document = await posts.findOne({ _id: id });
  if (!document) return null;
  return { ...mapPost(document), videoData: document.videoData ? asBuffer(document.videoData) : null };
}

export async function createMongoPost(input: {
  id?: string;
  displayName: string;
  caption: string;
  videoData: Buffer | Uint8Array | null;
}) {
  const { posts } = await getCollections();
  const id = input.id ?? randomUUID();
  const createdAt = new Date();
  const document: PostDocument = {
    _id: id,
    displayName: input.displayName || 'Bandwagon member',
    caption: input.caption,
    storageUrl: `/api/posts/${id}/media`,
    videoData: input.videoData ? Buffer.from(input.videoData) : null,
    contentType: 'video',
    createdAt,
  };
  await posts.insertOne(document);
  return mapPost(document);
}

export async function createMongoUploadSession(input: {
  id: string;
  uploadToken: string;
  displayName: string;
  caption: string;
  totalSize: number;
  chunkSize: number;
  chunkCount: number;
  expiresAt: Date;
}) {
  const { sessions, chunks } = await getCollections();
  await removeExpiredSessions(sessions, chunks);
  await sessions.insertOne({
    _id: input.id,
    uploadToken: input.uploadToken,
    displayName: input.displayName,
    caption: input.caption,
    totalSize: input.totalSize,
    chunkSize: input.chunkSize,
    chunkCount: input.chunkCount,
    expiresAt: input.expiresAt,
    completedPostId: null,
  });
}

export async function getMongoUploadSession(id: string, uploadToken?: string) {
  const { sessions } = await getCollections();
  const document = await sessions.findOne({ _id: id, ...(uploadToken ? { uploadToken } : {}) });
  return document ? mapSession(document) : null;
}

export async function saveMongoUploadChunk(uploadId: string, chunkIndex: number, chunkData: Buffer) {
  const { chunks } = await getCollections();
  await chunks.updateOne(
    { uploadId, chunkIndex },
    { $set: { data: Buffer.from(chunkData) } },
    { upsert: true },
  );
}

export async function completeMongoUpload(id: string, uploadToken: string) {
  const { posts, sessions, chunks } = await getCollections();
  const client = await getMongoClientPromise();
  const transaction = client.startSession();
  try {
    let result: { post: MongoPost; alreadyPublished: boolean } | undefined;
    await transaction.withTransaction(async () => {
      const sessionDocument = await sessions.findOne({ _id: id, uploadToken }, { session: transaction });
      const uploadSession = sessionDocument ? mapSession(sessionDocument) : null;
      if (!uploadSession || uploadSession.expiresAt <= new Date()) {
        throw new MongoUploadError('This upload session has expired. Start the upload again.', 404);
      }

      if (uploadSession.completedPostId) {
        const existingPost = await posts.findOne({ _id: uploadSession.completedPostId }, { session: transaction });
        if (!existingPost) throw new MongoUploadError('The published video could not be found.', 404);
        result = { post: mapPost(existingPost), alreadyPublished: true };
        return;
      }

      const [summary] = await chunks.aggregate<{
        count: number;
        firstIndex: number | null;
        lastIndex: number | null;
        totalBytes: number;
      }>([
        { $match: { uploadId: id } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            firstIndex: { $min: '$chunkIndex' },
            lastIndex: { $max: '$chunkIndex' },
            totalBytes: { $sum: { $binarySize: '$data' } },
          },
        },
      ], { session: transaction }).toArray();

      if (
        !summary
        || summary.count !== uploadSession.chunkCount
        || summary.firstIndex !== 0
        || summary.lastIndex !== uploadSession.chunkCount - 1
        || summary.totalBytes !== uploadSession.totalSize
      ) {
        throw new MongoUploadError('Some video parts are missing. Retry the upload.', 409);
      }

      const firstChunk = await chunks.findOne({ uploadId: id, chunkIndex: 0 }, { session: transaction });
      if (!firstChunk || asBuffer(firstChunk.data).toString('ascii', 4, 8) !== 'ftyp') {
        throw new MongoUploadError('The selected file is not a valid MP4 video.', 415);
      }

      const postId = randomUUID();
      const createdAt = new Date();
      const storageUrl = `/api/posts/${postId}/media`;
      const postDocument: PostDocument = {
        _id: postId,
        displayName: uploadSession.displayName || 'Bandwagon member',
        caption: uploadSession.caption,
        storageUrl,
        videoData: null,
        contentType: 'video',
        createdAt,
      };
      await posts.insertOne(postDocument, { session: transaction });
      await sessions.updateOne({ _id: id, uploadToken }, { $set: { completedPostId: postId } }, { session: transaction });
      result = { post: mapPost(postDocument), alreadyPublished: false };
    });
    if (!result) throw new Error('The video upload did not complete.');
    return result;
  } finally {
    await transaction.endSession();
  }
}

export async function deleteMongoPost(id: string) {
  const { posts, sessions, chunks } = await getCollections();
  const client = await getMongoClientPromise();
  const transaction = client.startSession();
  try {
    let deleted = false;
    await transaction.withTransaction(async () => {
      const post = await posts.findOne({ _id: id }, { session: transaction, projection: { _id: 1 } });
      if (!post) return;
      const uploadSessions = await sessions.find({ completedPostId: id }, { session: transaction }).project({ _id: 1 }).toArray();
      if (uploadSessions.length) {
        await chunks.deleteMany({ uploadId: { $in: uploadSessions.map((session) => session._id) } }, { session: transaction });
        await sessions.deleteMany({ _id: { $in: uploadSessions.map((session) => session._id) } }, { session: transaction });
      }
      await posts.deleteOne({ _id: id }, { session: transaction });
      deleted = true;
    });
    return deleted;
  } finally {
    await transaction.endSession();
  }
}

async function getMongoUploadSessionByPostId(postId: string) {
  const { sessions } = await getCollections();
  const document = await sessions.findOne({ completedPostId: postId });
  return document ? mapSession(document) : null;
}

export async function getMongoMediaInfo(id: string): Promise<MongoMediaInfo | null> {
  const post = await getMongoPost(id);
  if (!post) return null;
  if (post.videoData?.byteLength) {
    return { storageUrl: post.storageUrl, size: post.videoData.byteLength, videoData: post.videoData };
  }
  const session = await getMongoUploadSessionByPostId(id);
  return session ? { storageUrl: post.storageUrl, size: session.totalSize, videoData: null, session } : null;
}

export async function readMongoVideoRange(id: string, start: number, end: number, videoData?: Buffer | null, session?: MongoUploadSession) {
  if (videoData) return videoData.subarray(start, end + 1);
  const uploadSession = session ?? await getMongoUploadSessionByPostId(id);
  if (!uploadSession) return null;

  const firstChunkIndex = Math.floor(start / uploadSession.chunkSize);
  const lastChunkIndex = Math.floor(end / uploadSession.chunkSize);
  const { chunks } = await getCollections();
  const documents = await chunks.find({
    uploadId: uploadSession.id,
    chunkIndex: { $gte: firstChunkIndex, $lte: lastChunkIndex },
  }).sort({ chunkIndex: 1 }).toArray();
  const parts = documents.map((document) => {
    const chunkStart = document.chunkIndex * uploadSession.chunkSize;
    const data = asBuffer(document.data);
    const localStart = Math.max(0, start - chunkStart);
    const localEnd = Math.min(data.byteLength, end - chunkStart + 1);
    return data.subarray(localStart, localEnd);
  }).filter((part) => part.byteLength > 0);
  return Buffer.concat(parts);
}

export async function isMongoAddressBlocked(ipHash: string, now: Date) {
  const { attempts } = await getCollections();
  return Boolean(await attempts.findOne({ _id: ipHash, blockedUntil: { $gt: now } }, { projection: { _id: 1 } }));
}

export async function recordMongoFailedAttempt(ipHash: string, now: Date, windowMs: number, maximumAttempts: number) {
  const { attempts } = await getCollections();
  const resetBefore = new Date(now.getTime() - windowMs);
  const blockedUntil = new Date(now.getTime() + windowMs);
  const priorAttempts = { $ifNull: ['$attempts', 0] };
  const resetWindow = { $lt: [{ $ifNull: ['$windowStartedAt', new Date(0)] }, resetBefore] };

  await attempts.updateOne({ _id: ipHash }, [{
    $set: {
      attempts: { $cond: [resetWindow, 1, { $add: [priorAttempts, 1] }] },
      windowStartedAt: { $cond: [resetWindow, { $literal: now }, '$windowStartedAt'] },
      blockedUntil: {
        $cond: [
          resetWindow,
          null,
          { $cond: [{ $gte: [{ $add: [priorAttempts, 1] }, maximumAttempts] }, { $literal: blockedUntil }, '$blockedUntil'] },
        ],
      },
    },
  }], { upsert: true });
  return isMongoAddressBlocked(ipHash, now);
}

export async function clearMongoFailedAttempts(ipHash: string) {
  const { attempts } = await getCollections();
  await attempts.deleteOne({ _id: ipHash });
}
