import type { Metadata } from 'next';
import { SocialPage } from '@/components/social-page';

export const metadata: Metadata = {
  title: 'Social Media page — Championbandwagon',
  description: 'Share thoughts and photos, react to posts, and join the Championbandwagon community conversation for free.',
};

export default function SocialRoute() {
  return <SocialPage />;
}
