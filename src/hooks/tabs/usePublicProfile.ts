import { useEffect, useState, useCallback } from 'react';

import {
  getPublicProfile,
  type PublicProfile,
} from '../../api/users';

import { getPostsByUser } from '../../api/posts';
import { getPublicOutfitsByUser } from '../../api/outfits';

import type { Post, Outfit } from '../../types';

export function usePublicProfile(userId: string) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const [profileData, postsData, outfitsData] =
        await Promise.all([
          getPublicProfile(userId),
          getPostsByUser(userId),
          getPublicOutfitsByUser(userId),
        ]);

      setProfile(profileData);
      setPosts(postsData);
      setOutfits(outfitsData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al cargar el perfil',
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    profile,
    posts,
    outfits,
    loading,
    error,
    reload: load,
  };
}