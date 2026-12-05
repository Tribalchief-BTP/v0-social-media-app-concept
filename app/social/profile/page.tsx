import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SocialProfile } from '@/components/social-profile';
import { getAuth } from '@/lib/auth';
import { getMongoProfile, listMongoPublicSocialPostsByCreator } from '@/lib/mongo-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My profile — Championbandwagon',
  description: 'View your verified Championbandwagon profile and recent social posts.',
};

export default async function SocialProfilePage() {
  const session = await (await getAuth()).api.getSession({ headers: await headers() });
  if (!session?.user) redirect('/social/account');

  const [posts, profile] = await Promise.all([
    listMongoPublicSocialPostsByCreator(session.user.id),
    getMongoProfile(session.user.id),
  ]);
  return (
    <SocialProfile
      name={session.user.name}
      email={session.user.email}
      emailVerified={session.user.emailVerified}
      profilePhotoUrl={profile.profilePhotoId ? `/api/social/profile/media/${profile.profilePhotoId}` : null}
      gallery={profile.galleryPhotoIds.map((id) => ({ id, url: `/api/social/profile/media/${id}` }))}
      posts={posts.map(({ id, caption, contentType, createdAt, storageUrl }) => ({ id, caption, contentType: contentType as 'image' | 'text', createdAt, storageUrl }))}
    />
  );
}
