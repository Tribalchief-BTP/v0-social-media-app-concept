import { unstable_serialize } from 'swr/infinite';

type CommunityFeedPageKeyData = { hasMore: boolean };

export function createCommunityFeedPageKey(endpoint: string) {
  return (pageIndex: number, previousPage: CommunityFeedPageKeyData | null) => {
    if (previousPage && !previousPage.hasMore) return null;
    return `${endpoint}?limit=12&offset=${pageIndex * 12}`;
  };
}

export function getCommunityFeedCacheKey(endpoint: string) {
  return unstable_serialize(createCommunityFeedPageKey(endpoint));
}
