import { useEffect, useState, useCallback } from 'react';

import {
  getPublicProfile,
  type PublicProfile,
} from '../../api/users';

import { getPostsByUser } from '../../api/posts';
import { getPublicOutfitsByUser } from '../../api/outfits';

import {
  getFollowStatus,
  followUser,
  unfollowUser,
} from '../../api/follows';

import type { Post, Outfit } from '../../types';

export function usePublicProfile(userId: string) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de seguidores
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);
    setFollowError(null);

    try {
      const [profileData, postsData, outfitsData, followData] =
        await Promise.all([
          getPublicProfile(userId),
          getPostsByUser(userId),
          getPublicOutfitsByUser(userId),
          getFollowStatus(userId),
        ]);

      setProfile(profileData);
      setPosts(postsData);
      setOutfits(outfitsData);

      setFollowing(followData.following);
      setFollowersCount(followData.followersCount);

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

  // Seguir o dejar de seguir
  const toggleFollow = async () => {
    if (!userId || followLoading) return;

    setFollowLoading(true);
    setFollowError(null);

    try {
      const data = following
        ? await unfollowUser(userId)
        : await followUser(userId);

      setFollowing(data.following);
      setFollowersCount(data.followersCount);

    } catch (err) {
      setFollowError(
        err instanceof Error
          ? err.message
          : 'Error al actualizar el seguimiento',
      );
    } finally {
      setFollowLoading(false);
    }
  };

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

    // Seguidores
    following,
    followersCount,
    followLoading,
    followError,
    toggleFollow,
  };
}