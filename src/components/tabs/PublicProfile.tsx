import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  ArrowLeft,
  Images,
  Shirt,
} from 'lucide-react-native';

import Avatar from '../Avatar';
import FeedCard from '../FeedCard';

import { UserPlus, UserCheck } from 'lucide-react-native';
import { useGarmentTypes } from '../../garment-types/context';
import { usePublicProfile } from '../../hooks/tabs/usePublicProfile';
import { cardShadowLg } from '../../constants/theme';

import type { Post, Outfit } from '../../types';

const BURGUNDY = '#A81245';

type ProfileTab = 'posts' | 'outfits';

type GalleryItem =
  | { type: 'post'; data: Post }
  | { type: 'outfit'; data: Outfit };

export default function PublicProfile({
  userId,
}: {
  userId: string;
}) {
  const router = useRouter();

const {
  profile,
  posts,
  outfits,
  loading,
  error,
  reload,
  following,
  followersCount,
  followLoading,
  followError,
  toggleFollow,
} = usePublicProfile(userId);

  const { types } = useGarmentTypes();

  const [activeTab, setActiveTab] =
    useState<ProfileTab>('posts');

  const [garmentTypeId, setGarmentTypeId] =
    useState<string | null>(null);

  const availableTypes = types.filter((type) =>
    posts.some((post) => post.garmentTypeId === type.id),
  );

  const filteredPosts = garmentTypeId
    ? posts.filter(
        (post) => post.garmentTypeId === garmentTypeId,
      )
    : posts;

  const listData: GalleryItem[] =
    activeTab === 'posts'
      ? filteredPosts.map((post) => ({
          type: 'post',
          data: post,
        }))
      : outfits.map((outfit) => ({
          type: 'outfit',
          data: outfit,
        }));

  if (!userId) {
    return (
      <View className="flex-1 items-center justify-center bg-screen">
        <Text className="text-ink">
          Usuario no encontrado
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-screen">
        <ActivityIndicator
          size="large"
          color={BURGUNDY}
        />
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View className="flex-1 items-center justify-center bg-screen px-5">
        <Text className="text-center text-ink">
          {error ?? 'Usuario no encontrado'}
        </Text>

        <Pressable
          onPress={() => void reload()}
          className="mt-4 rounded-full bg-brand px-6 py-3"
        >
          <Text className="font-semibold text-white">
            Reintentar
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          className="mt-4"
        >
          <Text className="text-brand">Regresar</Text>
        </Pressable>
      </View>
    );
  }

  const bannerUri =
    profile.banner_url || posts[0]?.image;

  return (
    <FlatList
      className="flex-1 bg-screen"
      data={listData}
      numColumns={2}
      keyExtractor={(item) =>
        `${item.type}-${item.data.id}`
      }
      columnWrapperStyle={{
        gap: 12,
        paddingHorizontal: 20,
      }}
      contentContainerStyle={{
        paddingBottom: 40,
      }}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View className="w-[48%] pb-3">
          {item.type === 'post' ? (
            <FeedCard post={item.data} />
          ) : (
            <PublicOutfitCard outfit={item.data} />
          )}
        </View>
      )}
      ListHeaderComponent={
        <View>
          {/* Banner */}
          <View className="relative h-[230px] bg-beige">
            {!!bannerUri && (
              <Image
                source={{ uri: bannerUri }}
                className="h-full w-full"
                resizeMode="cover"
              />
            )}

            {/* Regresar */}
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Regresar"
              className="absolute left-5 top-14 h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-black/30"
            >
              <ArrowLeft size={21} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Identidad */}
          <View className="items-center px-5">
            <View
              className="-mt-[56px] h-[112px] w-[112px] items-center justify-center rounded-full border-[4px] border-white bg-beige"
              style={cardShadowLg}
            >
              <Avatar
                name={profile.user_name}
                uri={profile.avatar_url}
                size={104}
              />
            </View>

            <Text className="mt-3 text-center font-['Lora-Regular'] text-[27px] leading-[35px] text-ink">
              {profile.user_name}
            </Text>

            {!!profile.bio && (
              <Text className="mt-3 max-w-[310px] text-center text-[13px] leading-[21px] text-ink-secondary">
                {profile.bio}
              </Text>
            )}
            <Pressable
                onPress={toggleFollow}
                disabled={followLoading}
                className={`mt-4 min-h-[44px] w-[180px] flex-row items-center justify-center gap-2 rounded-full border ${
                    following
                    ? 'border-brand bg-white'
                    : 'border-brand bg-brand'
                } ${followLoading ? 'opacity-60' : 'active:opacity-70'}`}
                >
                {followLoading ? (
                    <ActivityIndicator
                    size="small"
                    color={following ? '#A81245' : '#FFFFFF'}
                    />
                ) : (
                    <>
                    {following ? (
                        <UserCheck size={17} color="#A81245" />
                    ) : (
                        <UserPlus size={17} color="#FFFFFF" />
                    )}

                    <Text
                        className={`text-[13px] font-semibold ${
                        following ? 'text-brand' : 'text-white'
                        }`}
                    >
                        {following ? 'Dejar de seguir' : 'Seguir'}
                    </Text>
                    </>
                )}
                </Pressable>

                {!!followError && (
                <Text className="mt-2 text-center text-xs text-red-600">
                    {followError}
                </Text>
                )}
            {/* Cifras */}
            <View
              className="mt-5 w-full max-w-[390px] flex-row rounded-card border border-line bg-white py-4"
              style={cardShadowLg}
            >
              <Stat
                value={posts.length}
                label="Publicaciones"
              />

              <Stat
                value={outfits.length}
                label="Outfits"
                divided
              />

              <Stat
                label="Seguidores"
                value={followersCount}
                divided
              />
            </View>
          </View>

          {/* Pestañas */}
          <View className="mt-7 px-5">
            <View className="flex-row rounded-full border border-line bg-white p-1.5">
              <GalleryTab
                label="Publicaciones"
                type="posts"
                active={activeTab === 'posts'}
                onPress={() => setActiveTab('posts')}
              />

              <GalleryTab
                label="Outfits"
                type="outfits"
                active={activeTab === 'outfits'}
                onPress={() => setActiveTab('outfits')}
              />
            </View>
          </View>

          {/* Filtro por prendas */}
          {activeTab === 'posts' &&
            availableTypes.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 8,
                  paddingHorizontal: 20,
                  paddingTop: 16,
                }}
              >
                {availableTypes.map((type) => {
                  const selected =
                    garmentTypeId === type.id;

                  return (
                    <Pressable
                      key={type.id}
                      onPress={() =>
                        setGarmentTypeId(
                          selected ? null : type.id,
                        )
                      }
                      className={`h-10 justify-center rounded-full border px-4 ${
                        selected
                          ? 'border-brand bg-brand/10'
                          : 'border-line bg-white'
                      }`}
                    >
                      <Text
                        className={`text-[12px] font-semibold ${
                          selected
                            ? 'text-brand'
                            : 'text-ink-secondary'
                        }`}
                      >
                        {type.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

          <View className="h-4" />
        </View>
      }
      ListEmptyComponent={
        <View className="mx-5 items-center rounded-card border border-line bg-white px-6 py-9">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-icon-well">
            {activeTab === 'posts' ? (
              <Images size={23} color={BURGUNDY} />
            ) : (
              <Shirt size={23} color={BURGUNDY} />
            )}
          </View>

          <Text className="text-center font-['Lora-Italic'] text-xl text-ink">
            {activeTab === 'posts'
              ? 'No hay publicaciones'
              : 'No hay outfits públicos'}
          </Text>

          <Text className="mt-2 text-center text-[12px] text-ink-secondary">
            {activeTab === 'posts'
              ? 'No hay publicaciones para mostrar.'
              : 'Este usuario aún no tiene outfits públicos disponibles.'}
          </Text>
        </View>
      }
    />
  );
}

function Stat({
  value,
  label,
  divided,
}: {
  value: number;
  label: string;
  divided?: boolean;
}) {
  return (
    <View
      className={`flex-1 items-center ${
        divided ? 'border-l border-line' : ''
      }`}
    >
      <Text className="text-[22px] font-semibold text-brand">
        {value}
      </Text>

      <Text className="mt-0.5 text-[9px] font-bold uppercase tracking-[1.2px] text-ink-secondary">
        {label}
      </Text>
    </View>
  );
}

function GalleryTab({
  label,
  type,
  active,
  onPress,
}: {
  label: string;
  type: ProfileTab;
  active: boolean;
  onPress: () => void;
}) {
  const color = active ? '#FFFFFF' : '#6E6B68';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={`min-h-[44px] flex-1 flex-row items-center justify-center gap-2 rounded-full ${
        active ? 'bg-brand' : 'bg-transparent'
      }`}
    >
      {type === 'posts' ? (
        <Images size={15} color={color} />
      ) : (
        <Shirt size={15} color={color} />
      )}

      <Text
        className={`text-[12px] font-semibold ${
          active ? 'text-white' : 'text-ink-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function PublicOutfitCard({
  outfit,
}: {
  outfit: Outfit;
}) {
  const items = outfit.items
    .filter((item) => item.isAvailable && item.image)
    .slice(0, 4);

  return (
    <View
      className="overflow-hidden rounded-row border border-line bg-white"
      style={cardShadowLg}
    >
      <View className="aspect-[3/4] flex-row flex-wrap bg-beige">
        {items.map((item, index) => (
          <Image
            key={`${item.postId}-${index}`}
            source={{ uri: item.image! }}
            resizeMode="cover"
            style={{
              width: items.length === 1 ? '100%' : '50%',
              height: items.length <= 2 ? '100%' : '50%',
            }}
          />
        ))}
      </View>

      <View className="px-3 py-3">
        <Text
          numberOfLines={1}
          className="text-[13px] font-semibold text-ink"
        >
          {outfit.name}
        </Text>

        <Text className="mt-1 text-[11px] text-ink-muted">
          {outfit.items.length} prendas
        </Text>
      </View>
    </View>
  );
}