import { randomUUID } from 'node:crypto';
import { MongoClient, type Collection, type Db } from 'mongodb';

export type MongoPost = {
  id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  contentType: string;
  createdAt: string;
  creatorMemberId?: string;
  creatorAccountId?: string;
  mediaMimeType?: string;
  publicSocial?: boolean;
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
  storageProvider?: 's3' | 'mongo';
  mediaKeyPrefix?: string;
  creatorMemberId?: string;
  publicSocial?: boolean;
};

export type MongoMediaInfo = {
  storageUrl: string;
  size: number;
  videoData: Buffer | null;
  contentType: string;
  mediaMimeType?: string;
  publicSocial?: boolean;
  session?: MongoUploadSession;
  s3Prefix?: string;
  chunkSize?: number;
};

export type PostReaction = 'like' | 'dislike';

export type PostInteractionSummary = {
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  myReaction: PostReaction | null;
};

export type MongoPostComment = {
  id: string;
  postId: string;
  authorName: string;
  text: string;
  createdAt: string;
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
  mediaKeyPrefix?: string;
  mediaChunkSize?: number;
  videoSize?: number;
  creatorMemberId?: string;
  creatorAccountId?: string;
  mediaMimeType?: string;
  publicSocial?: boolean;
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
  storageProvider?: 's3' | 'mongo';
  mediaKeyPrefix?: string;
  creatorMemberId?: string;
  publicSocial?: boolean;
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

type ProfileDocument = {
  _id: string;
  profilePhotoId?: string;
  galleryPhotoIds?: string[];
};

type ProfileMediaDocument = {
  _id: string;
  ownerId: string;
  kind: 'avatar' | 'gallery';
  data: Buffer;
  contentType: string;
  createdAt: Date;
};

type PostReactionDocument = {
  _id: string;
  postId: string;
  visitorId: string;
  reaction: PostReaction;
};

type PostCommentDocument = {
  _id: string;
  postId: string;
  visitorId: string;
  authorName: string;
  text: string;
  createdAt: Date;
};

type MongoGlobals = typeof globalThis & {
  mongoClient?: MongoClient;
  mongoClientPromise?: Promise<MongoClient>;
  mongoDatabasePromise?: Promise<Db>;
};

const mongoGlobals = globalThis as MongoGlobals;
export const MONGO_DATABASE_NAME = 'bandwagon';

export function getMongoClient() {
  if (!mongoGlobals.mongoClient) {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri || !/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
      throw new Error('MongoDB Atlas is not configured. Set a valid MONGODB_URI.');
    }
    mongoGlobals.mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  }
  return mongoGlobals.mongoClient;
}

function getMongoClientPromise() {
  if (!mongoGlobals.mongoClientPromise) {
    mongoGlobals.mongoClientPromise = getMongoClient().connect().catch((error) => {
      mongoGlobals.mongoClient = undefined;
      mongoGlobals.mongoClientPromise = undefined;
      mongoGlobals.mongoDatabasePromise = undefined;
      throw error;
    });
  }
  return mongoGlobals.mongoClientPromise;
}

export async function getConnectedMongoClient() {
  const client = await getMongoClientPromise();
  try {
    return await client.connect();
  } catch (error) {
    if (mongoGlobals.mongoClient === client) {
      mongoGlobals.mongoClient = undefined;
      mongoGlobals.mongoClientPromise = undefined;
      mongoGlobals.mongoDatabasePromise = undefined;
    }
    throw error;
  }
}

export async function getMongoDatabase() {
  if (!mongoGlobals.mongoDatabasePromise) {
    mongoGlobals.mongoDatabasePromise = getMongoClientPromise()
      .then(async (client) => {
        const database = client.db(MONGO_DATABASE_NAME);
        await Promise.all([
          database.collection<PostDocument>('posts').createIndex({ createdAt: -1, _id: -1 }),
          database.collection<PostDocument>('posts').createIndex({ creatorAccountId: 1, createdAt: -1 }),
          database.collection<ProfileMediaDocument>('profile_media').createIndex({ ownerId: 1, kind: 1, createdAt: -1 }),
          database.collection<UploadSessionDocument>('upload_sessions').createIndex({ completedPostId: 1 }),
          database.collection<UploadSessionDocument>('upload_sessions').createIndex({ expiresAt: 1, completedPostId: 1 }),
          database.collection<UploadChunkDocument>('upload_chunks').createIndex({ uploadId: 1, chunkIndex: 1 }, { unique: true }),
          database.collection<PostReactionDocument>('post_reactions').createIndex({ postId: 1, reaction: 1 }),
          database.collection<PostCommentDocument>('post_comments').createIndex({ postId: 1, createdAt: -1 }),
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

const MONTHLY_UPLOAD_LIMIT_BYTES = 8_000_000_000;

export async function hasMonthlyUploadCapacity(bytes: number) {
  if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > MONTHLY_UPLOAD_LIMIT_BYTES) return false;
  const database = await getMongoDatabase();
  const counters = database.collection<{ _id: string; bytes: number }>('monthly_upload_usage');
  const counter = await counters.findOne({ _id: new Date().toISOString().slice(0, 7) });
  return (counter?.bytes ?? 0) + bytes <= MONTHLY_UPLOAD_LIMIT_BYTES;
}

export async function reserveMonthlyUploadBytes(bytes: number) {
  if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > MONTHLY_UPLOAD_LIMIT_BYTES) return false;
  const database = await getMongoDatabase();
  const counters = database.collection<{ _id: string; bytes: number }>('monthly_upload_usage');
  const month = new Date().toISOString().slice(0, 7);
  try {
    await counters.updateOne({ _id: month }, { $setOnInsert: { bytes: 0 } }, { upsert: true });
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 11000)) throw error;
  }
  const result = await counters.updateOne(
    { _id: month, bytes: { $lte: MONTHLY_UPLOAD_LIMIT_BYTES - bytes } },
    { $inc: { bytes } },
  );
  return result.modifiedCount === 1;
}

async function getCollections() {
  const database = await getMongoDatabase();
  return {
    database,
    posts: database.collection<PostDocument>('posts'),
    profiles: database.collection<ProfileDocument>('profiles'),
    profileMedia: database.collection<ProfileMediaDocument>('profile_media'),
    sessions: database.collection<UploadSessionDocument>('upload_sessions'),
    chunks: database.collection<UploadChunkDocument>('upload_chunks'),
    attempts: database.collection<OwnerAttemptDocument>('owner_pin_attempts'),
    reactions: database.collection<PostReactionDocument>('post_reactions'),
    comments: database.collection<PostCommentDocument>('post_comments'),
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
    creatorMemberId: document.creatorMemberId,
    creatorAccountId: document.creatorAccountId,
    mediaMimeType: document.mediaMimeType,
    publicSocial: document.publicSocial,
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
    storageProvider: document.storageProvider,
    mediaKeyPrefix: document.mediaKeyPrefix,
    creatorMemberId: document.creatorMemberId,
    publicSocial: document.publicSocial,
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

export async function listExpiredMongoUploadSessions(limit = 20) {
  const { sessions } = await getCollections();
  const expired = await sessions.find({ expiresAt: { $lte: new Date() }, completedPostId: null })
    .project({ _id: 1, mediaKeyPrefix: 1 })
    .limit(limit)
    .toArray();
  return expired.map((session) => ({ id: session._id, mediaKeyPrefix: session.mediaKeyPrefix }));
}

export async function deleteExpiredMongoUploadSession(id: string) {
  const { sessions, chunks } = await getCollections();
  const result = await sessions.deleteOne({ _id: id, expiresAt: { $lte: new Date() }, completedPostId: null });
  if (result.deletedCount) await chunks.deleteMany({ uploadId: id });
  return result.deletedCount > 0;
}

export async function listMongoPosts(limit: number, offset: number) {
  const { posts } = await getCollections();
  const documents = await posts.find({}).sort({ createdAt: -1, _id: -1 }).skip(offset).limit(limit).toArray();
  return documents.map(mapPost);
}

export async function listMongoPublicSocialPosts(limit: number, offset: number) {
  const { posts } = await getCollections();
  const documents = await posts.find({ publicSocial: true, contentType: { $in: ['text', 'image', 'video'] } })
    .sort({ createdAt: -1, _id: -1 }).skip(offset).limit(limit).toArray();
  return documents.map(mapPost);
}

export async function listMongoPublicSocialPostsByCreator(creatorAccountId: string, limit = 20) {
  const { posts } = await getCollections();
  const documents = await posts
    .find({ creatorAccountId, publicSocial: true, contentType: { $in: ['image', 'text'] } })
    .sort({ createdAt: -1, _id: -1 })
    .limit(Math.min(Math.max(limit, 1), 50))
    .toArray();
  return documents.map(mapPost);
}

export async function getMongoProfile(ownerId: string) {
  const { profiles } = await getCollections();
  const profile = await profiles.findOne({ _id: ownerId });
  return {
    profilePhotoId: profile?.profilePhotoId ?? null,
    galleryPhotoIds: profile?.galleryPhotoIds ?? [],
  };
}

export async function addMongoProfilePhoto(input: {
  ownerId: string;
  kind: 'avatar' | 'gallery';
  data: Buffer;
  contentType: string;
}) {
  const { profiles, profileMedia } = await getCollections();
  const mediaId = randomUUID();
  const profile: ProfileDocument = { _id: input.ownerId, galleryPhotoIds: [] };
  await profiles.updateOne({ _id: input.ownerId }, { $setOnInsert: profile }, { upsert: true });

  if (input.kind === 'gallery') {
    const reservation = await profiles.updateOne(
      { _id: input.ownerId, $expr: { $lt: [{ $size: { $ifNull: ['$galleryPhotoIds', []] } }, 20] } },
      { $push: { galleryPhotoIds: mediaId } },
    );
    if (!reservation.modifiedCount) return { full: true as const };
  }

  try {
    await profileMedia.insertOne({
      _id: mediaId,
      ownerId: input.ownerId,
      kind: input.kind,
      data: Buffer.from(input.data),
      contentType: input.contentType,
      createdAt: new Date(),
    });
    if (input.kind === 'avatar') {
      const previous = await profiles.findOneAndUpdate(
        { _id: input.ownerId },
        { $set: { profilePhotoId: mediaId } },
        { returnDocument: 'before', projection: { profilePhotoId: 1 } },
      );
      if (previous?.profilePhotoId) await profileMedia.deleteOne({ _id: previous.profilePhotoId, ownerId: input.ownerId });
    }
    return { id: mediaId, full: false as const };
  } catch (error) {
    if (input.kind === 'gallery') await profiles.updateOne({ _id: input.ownerId }, { $pull: { galleryPhotoIds: mediaId } });
    throw error;
  }
}

export async function getMongoProfileMedia(ownerId: string, mediaId: string) {
  const { profileMedia } = await getCollections();
  const media = await profileMedia.findOne({ _id: mediaId, ownerId });
  if (!media) return null;
  return { data: asBuffer(media.data), contentType: media.contentType };
}

export async function deleteMongoProfileGalleryPhoto(ownerId: string, mediaId: string) {
  const { profiles, profileMedia } = await getCollections();
  const result = await profiles.updateOne({ _id: ownerId }, { $pull: { galleryPhotoIds: mediaId } });
  if (!result.modifiedCount) return false;
  await profileMedia.deleteOne({ _id: mediaId, ownerId, kind: 'gallery' });
  return true;
}

export async function getMongoPost(id: string) {
  const { posts } = await getCollections();
  const document = await posts.findOne({ _id: id });
  if (!document) return null;
  return {
    ...mapPost(document),
    videoData: document.videoData ? asBuffer(document.videoData) : null,
    mediaKeyPrefix: document.mediaKeyPrefix,
    mediaChunkSize: document.mediaChunkSize,
    videoSize: document.videoSize,
  };
}

export async function createMongoPost(input: {
  id?: string;
  displayName: string;
  caption: string;
  videoData?: Buffer | Uint8Array | null;
  mediaKeyPrefix?: string;
  mediaChunkSize?: number;
  videoSize?: number;
  contentType?: 'image' | 'video' | 'text';
  mediaMimeType?: string;
  creatorMemberId?: string;
  creatorAccountId?: string;
  publicSocial?: boolean;
}) {
  const { posts } = await getCollections();
  const id = input.id ?? randomUUID();
  const createdAt = new Date();
  const document: PostDocument = {
    _id: id,
    displayName: input.displayName || "Visitor's post",
    caption: input.caption,
    storageUrl: `/api/posts/${id}/media`,
    videoData: input.videoData ? Buffer.from(input.videoData) : null,
    contentType: input.contentType ?? 'video',
    createdAt,
    mediaKeyPrefix: input.mediaKeyPrefix,
    mediaChunkSize: input.mediaChunkSize,
    videoSize: input.videoSize,
    creatorMemberId: input.creatorMemberId,
    creatorAccountId: input.creatorAccountId,
    mediaMimeType: input.mediaMimeType,
    publicSocial: input.publicSocial,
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
  storageProvider: 's3' | 'mongo';
  mediaKeyPrefix?: string;
  creatorMemberId?: string;
  publicSocial?: boolean;
}) {
  const { sessions } = await getCollections();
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
    storageProvider: input.storageProvider,
    mediaKeyPrefix: input.mediaKeyPrefix,
    creatorMemberId: input.creatorMemberId,
    publicSocial: input.publicSocial,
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

export async function completeMongoUpload(id: string, uploadToken: string, s3UploadVerified = false) {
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

      if (uploadSession.storageProvider === 's3') {
        if (!s3UploadVerified || !uploadSession.mediaKeyPrefix) {
          throw new MongoUploadError('Some video parts are missing. Retry the upload.', 409);
        }
      } else {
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
      }

      const postId = randomUUID();
      const createdAt = new Date();
      const storageUrl = `/api/posts/${postId}/media`;
      const postDocument: PostDocument = {
        _id: postId,
        displayName: uploadSession.displayName || "Visitor's post",
        caption: uploadSession.caption,
        storageUrl,
        videoData: null,
        contentType: 'video',
        createdAt,
        mediaKeyPrefix: uploadSession.storageProvider === 's3' ? uploadSession.mediaKeyPrefix : undefined,
        mediaChunkSize: uploadSession.storageProvider === 's3' ? uploadSession.chunkSize : undefined,
        videoSize: uploadSession.storageProvider === 's3' ? uploadSession.totalSize : undefined,
        creatorMemberId: uploadSession.creatorMemberId,
        publicSocial: uploadSession.publicSocial,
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

export async function hasMongoPost(id: string) {
  const { posts } = await getCollections();
  return Boolean(await posts.findOne({ _id: id }, { projection: { _id: 1 } }));
}

export async function getMongoPostInteractionSummaries(postIds: string[], visitorId: string) {
  const summaries: Record<string, PostInteractionSummary> = Object.fromEntries(
    postIds.map((id) => [id, { likeCount: 0, dislikeCount: 0, commentCount: 0, myReaction: null }]),
  );
  if (postIds.length === 0) return summaries;

  const { reactions, comments } = await getCollections();
  const [reactionDocuments, commentCounts] = await Promise.all([
    reactions.find({ postId: { $in: postIds } }).toArray(),
    comments.aggregate<{ _id: string; count: number }>([
      { $match: { postId: { $in: postIds } } },
      { $group: { _id: '$postId', count: { $sum: 1 } } },
    ]).toArray(),
  ]);

  for (const reaction of reactionDocuments) {
    const summary = summaries[reaction.postId];
    if (!summary) continue;
    if (reaction.reaction === 'like') summary.likeCount += 1;
    if (reaction.reaction === 'dislike') summary.dislikeCount += 1;
    if (reaction.visitorId === visitorId) summary.myReaction = reaction.reaction;
  }
  for (const item of commentCounts) {
    if (summaries[item._id]) summaries[item._id].commentCount = item.count;
  }
  return summaries;
}

export async function setMongoPostReaction(postId: string, visitorId: string, reaction: PostReaction | null) {
  const { reactions } = await getCollections();
  const id = `${postId}:${visitorId}`;
  if (reaction === null) {
    await reactions.deleteOne({ _id: id, postId, visitorId });
  } else {
    await reactions.updateOne(
      { _id: id },
      { $set: { postId, visitorId, reaction } },
      { upsert: true },
    );
  }
}

export async function listMongoPostComments(postId: string, limit = 50) {
  const { comments } = await getCollections();
  const documents = await comments.find({ postId }).sort({ createdAt: -1, _id: -1 }).limit(limit).toArray();
  return documents.reverse().map((comment) => ({
    id: comment._id,
    postId: comment.postId,
    authorName: comment.authorName,
    text: comment.text,
    createdAt: comment.createdAt.toISOString(),
  } satisfies MongoPostComment));
}

export async function createMongoPostComment(input: { postId: string; visitorId: string; authorName?: string; text: string }) {
  const { comments } = await getCollections();
  const document: PostCommentDocument = {
    _id: randomUUID(),
    postId: input.postId,
    visitorId: input.visitorId,
    authorName: input.authorName?.trim().slice(0, 60) || 'Visitor',
    text: input.text,
    createdAt: new Date(),
  };
  await comments.insertOne(document);
  return {
    id: document._id,
    postId: document.postId,
    authorName: document.authorName,
    text: document.text,
    createdAt: document.createdAt.toISOString(),
  } satisfies MongoPostComment;
}

export async function getMongoPostMediaKeyPrefix(id: string) {
  const { posts } = await getCollections();
  const post = await posts.findOne({ _id: id }, { projection: { mediaKeyPrefix: 1 } });
  return post?.mediaKeyPrefix ?? null;
}

export async function getMongoPostCreatorMemberId(id: string) {
  const { posts } = await getCollections();
  const post = await posts.findOne({ _id: id }, { projection: { creatorMemberId: 1 } });
  return post?.creatorMemberId ?? null;
}

export async function deleteMongoPost(id: string) {
  const { posts, sessions, chunks, reactions, comments } = await getCollections();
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
      await reactions.deleteMany({ postId: id }, { session: transaction });
      await comments.deleteMany({ postId: id }, { session: transaction });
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
    if (post.mediaKeyPrefix && post.mediaChunkSize && post.videoSize) {
      return {
        storageUrl: post.storageUrl,
        size: post.videoSize,
        videoData: null,
        contentType: post.contentType,
        mediaMimeType: post.mediaMimeType,
        publicSocial: post.publicSocial,
        s3Prefix: post.mediaKeyPrefix,
        chunkSize: post.mediaChunkSize,
      };
    }
    if (post.videoData?.byteLength) {
      return {
        storageUrl: post.storageUrl,
        size: post.videoData.byteLength,
        videoData: post.videoData,
        contentType: post.contentType,
        mediaMimeType: post.mediaMimeType,
        publicSocial: post.publicSocial,
      };
    }
  const session = await getMongoUploadSessionByPostId(id);
  return session ? {
    storageUrl: post.storageUrl,
    size: session.totalSize,
    videoData: null,
    contentType: post.contentType,
    mediaMimeType: post.mediaMimeType,
    publicSocial: post.publicSocial,
    session,
  } : null;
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
