import { Redirect, useRouter } from 'expo-router';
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
import { Bookmark, LogOut, Pencil, Shirt } from 'lucide-react-native';

import ConfirmModal from '../ConfirmModal';
import FeedCard from '../FeedCard';
import FollowersModal from '../follow/FollowersModal';
import GlassBadge from '../LiquidGlass/GlassBadge';
import Avatar from '../Avatar';
import ProfileCover from '@/components/LiquidGlass/ProfileCover';
import { useTabBarClearance } from '../LiquidGlass/TabBarClearance';
import { useGarmentTypes } from '../../garment-types/context';
import type { Post } from '../../types';
import { cardShadowLg } from '../../constants/theme';
import { cloudinaryImageUrl } from '../../utils/cloudinaryImage';
import { useProfile } from '../../hooks/tabs/useProfile';
import { useSaved } from '../../hooks/tabs/useSaved';

const BURGUNDY = '#A81245';

export default function Profile({ active = true }: { active?: boolean }) {
  const clearance = useTabBarClearance();
  const router = useRouter();

  const {
    user,
    signOut,
    posts,
    outfitCount,
    error,
    showSpinner,
    activeTab,
    setActiveTab,
    goToSettings,
    goToEditProfile,
    editPost,
    followersCount,
    followersVisible,
    openFollowers,
    closeFollowers,
    deleteTarget,
    deleting,
    askDelete,
    cancelDelete,
    onDeleteConfirmed,
  } = useProfile(active);

  const { savedPosts, loading: savedLoading, error: savedError } = useSaved();
  const { types, labelOf } = useGarmentTypes();
  const [garmentTypeId, setGarmentTypeId] = useState<string | null>(null);

  if (!user) {
    return active ? <Redirect href="/(login)/login" /> : null;
  }

  const isOutfits = activeTab === 'outfits';

  const currentPosts = isOutfits ? posts : savedPosts;
  const availableTypes = types.filter((type) =>
    currentPosts.some((post) => post.garmentTypeId === type.id),
  );
  const activeTypeId =
    garmentTypeId && availableTypes.some((type) => type.id === garmentTypeId)
      ? garmentTypeId
      : null;
  const filterPosts = (items: Post[]) =>
    activeTypeId ? items.filter((post) => post.garmentTypeId === activeTypeId) : items;

  const showTypeFilter =
    !error && !showSpinner && !savedLoading && !savedError && availableTypes.length > 0;

  const goToPost = (id: string) => {
    router.push({
      pathname: '/(upload)/[id]',
      params: { id },
    });
  };

  const listData = error
    ? []
    : isOutfits
      ? showSpinner
        ? []
        : filterPosts(posts)
      : savedLoading || savedError
        ? []
        : filterPosts(savedPosts);

  const listEmpty = error ? null : isOutfits ? (
    showSpinner ? null : (
      <EmptyGallery
        icon="outfits"
        title="Aún no has publicado"
        message="Tus publicaciones aparecerán aquí."
      />
    )
  ) : savedLoading ? (
    <View className="items-center py-12">
      <ActivityIndicator color={BURGUNDY} />
    </View>
  ) : savedError ? (
    <View className="rounded-2xl border border-red-100 bg-red-50 p-5">
      <Text className="text-center text-sm leading-5 text-red-700">{savedError}</Text>
    </View>
  ) : (
    <EmptyGallery
      icon="saved"
      title="Nada guardado todavía"
      message="Toca el marcador en un outfit para guardarlo."
    />
  );

  return (
    <>
      <FlatList
        className="flex-1 bg-screen"
        data={listData}
        numColumns={2}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        keyExtractor={(post) => post.id}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: clearance }}
        renderItem={({ item }) =>
          isOutfits ? (
            <View className="flex-1 pb-3">
              <FeedCard
                post={item}
                showMenu
                onEdit={() => editPost(item)}
                onDelete={() => askDelete(item)}
              />
            </View>
          ) : (
            <View className="flex-1 pb-3">
              <SavedCard
                post={item}
                garmentTypeLabel={labelOf(item.garmentTypeId)}
                onPress={() => goToPost(item.id)}
              />
            </View>
          )
        }
        ListHeaderComponent={
          <View>
            <ProfileCover
              bannerUri={user.bannerUrl}
              bannerColor={user.bannerColor}
              fallbackUri={posts[0]?.image}
              onSettings={goToSettings}
            />

            {/* Identidad */}
            <View className="items-center px-5">
              <View
                className="-mt-[56px] h-[112px] w-[112px] items-center justify-center rounded-full border-[4px] border-white bg-beige"
                style={cardShadowLg}>
                <Avatar name={user.name} uri={user.avatarUrl} size={104} />
              </View>

              <Text className="mt-3 text-center font-['Lora-Regular'] text-[27px] leading-[35px] text-ink">
                {user.name}
              </Text>

              <Text className="mt-1 text-center text-[11px] text-ink-muted">{user.email}</Text>

              {!!user.bio && (
                <Text className="mt-3 max-w-[310px] text-center text-[13px] leading-[21px] text-ink-secondary">
                  {user.bio}
                </Text>
              )}

              <Pressable
                onPress={goToEditProfile}
                accessibilityRole="button"
                className="mt-4 h-[46px] flex-row items-center justify-center gap-2 rounded-full bg-brand px-7"
                style={cardShadowLg}>
                <Pencil size={15} color="#FFFFFF" />
                <Text className="text-[13px] font-semibold text-white">Editar perfil</Text>
              </Pressable>

              {/* Cifras */}
              <View
                className="mt-5 w-full max-w-[390px] flex-row rounded-card border border-line bg-white py-4"
                style={cardShadowLg}>
                <Stat value={posts.length} label="Publicaciones" />
                <Stat value={outfitCount} label="Outfits" divided />
                <Stat
                  value={followersCount}
                  label="Seguidores"
                  divided
                  onPress={openFollowers}
                />
              </View>
            </View>

            {/* Galerías */}
            <View className="mt-7 px-5">
              <View className="flex-row rounded-full border border-line bg-white p-1.5">
                <GalleryTab
                  label="Publicaciones"
                  icon="outfits"
                  active={activeTab === 'outfits'}
                  onPress={() => setActiveTab('outfits')}
                />

                <GalleryTab
                  label="Guardados"
                  icon="saved"
                  active={activeTab === 'saved'}
                  onPress={() => setActiveTab('saved')}
                />
              </View>
            </View>

            {showTypeFilter && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 16 }}
                accessibilityRole="radiogroup">
                {availableTypes.map((type) => {
                  const selected = activeTypeId === type.id;

                  return (
                    <Pressable
                      key={type.id}
                      onPress={() => setGarmentTypeId(selected ? null : type.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={type.name}
                      className={`h-10 justify-center rounded-full border px-4 ${
                        selected ? 'border-brand bg-brand/10' : 'border-line bg-white'
                      }`}>
                      <Text
                        className={`text-[12px] font-semibold ${
                          selected ? 'text-brand' : 'text-ink-secondary'
                        }`}>
                        {type.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            <View className="px-5">
              {error && (
                <View className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4">
                  <Text className="text-center text-sm leading-5 text-red-700">{error}</Text>
                </View>
              )}

              {showSpinner && (
                <View className="items-center py-12">
                  <ActivityIndicator color={BURGUNDY} />
                </View>
              )}
            </View>

            <View className="h-4" />
          </View>
        }
        ListEmptyComponent={listEmpty ? <View className="px-5">{listEmpty}</View> : undefined}
        ListFooterComponent={
          <View className="mx-5 mt-8">
            <Pressable
              onPress={signOut}
              accessibilityRole="button"
              className="h-12 flex-row items-center justify-center gap-2 rounded-full border border-line bg-white">
              <LogOut size={16} color={BURGUNDY} />
              <Text className="text-[13px] font-semibold text-brand">Cerrar sesión</Text>
            </Pressable>
          </View>
        }
      />

      <ConfirmModal
        visible={deleteTarget !== null}
        title="¿Eliminar publicación?"
        message={deleteTarget ? `Se eliminará la publicación "${deleteTarget.title}".` : undefined}
        confirmLabel="Eliminar"
        danger
        loading={deleting}
        onConfirm={onDeleteConfirmed}
        onCancel={cancelDelete}
      />

      <FollowersModal
        visible={followersVisible}
        userId={user.id}
        total={followersCount}
        onClose={closeFollowers}
      />
    </>
  );
}

function Stat({
  value,
  label,
  divided,
  onPress,
}: {
  value: number;
  label: string;
  divided?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      className={`flex-1 items-center ${divided ? 'border-l border-line' : ''} ${
        onPress ? 'active:opacity-70' : ''
      }`}>
      <Text className="text-[22px] font-semibold text-brand">{value}</Text>
      <Text
        numberOfLines={1}
        className="mt-0.5 text-[9px] font-bold uppercase tracking-[1.2px] text-ink-secondary">
        {label}
      </Text>
    </Pressable>
  );
}

function GalleryTab({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: 'outfits' | 'saved';
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={`min-h-[44px] flex-1 flex-row items-center justify-center gap-2 rounded-full ${
        active ? 'bg-brand' : 'bg-transparent'
      }`}>
      {icon === 'outfits' ? (
        <Shirt size={15} color={active ? '#FFFFFF' : '#6E6B68'} />
      ) : (
        <Bookmark
          size={15}
          color={active ? '#FFFFFF' : '#6E6B68'}
          fill={active ? '#FFFFFF' : 'none'}
        />
      )}

      <Text
        className={`text-[12px] font-semibold ${active ? 'text-white' : 'text-ink-secondary'}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function SavedCard({
  post,
  garmentTypeLabel,
  onPress,
}: {
  post: Post;
  garmentTypeLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Abrir outfit guardado: ${post.title}`}
      className="overflow-hidden rounded-row border border-line bg-white"
      style={cardShadowLg}>
      <Image
        source={{ uri: cloudinaryImageUrl(post.image, 600) }}
        className="aspect-[3/4] w-full"
        resizeMode="cover"
      />

      {!!garmentTypeLabel && (
        <View className="absolute left-2 top-2">
          <GlassBadge label={garmentTypeLabel} variant="garment" />
        </View>
      )}

      <View className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-black/25">
        <Bookmark size={14} color="#FFFFFF" fill="#FFFFFF" />
      </View>

      <View className="px-3 py-2.5">
        <Text numberOfLines={1} className="text-[11px] font-medium text-ink">
          {post.title}
        </Text>
      </View>
    </Pressable>
  );
}

function EmptyGallery({
  icon,
  title,
  message,
}: {
  icon: 'outfits' | 'saved';
  title: string;
  message: string;
}) {
  return (
    <View className="items-center rounded-card border border-line bg-white px-6 py-9">
      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-icon-well">
        {icon === 'saved' ? (
          <Bookmark size={23} color={BURGUNDY} />
        ) : (
          <Shirt size={23} color={BURGUNDY} />
        )}
      </View>

      <Text className="text-center font-['Lora-Italic'] text-xl text-ink">{title}</Text>

      <Text className="mt-1.5 max-w-[260px] text-center text-[12px] leading-5 text-ink-secondary">
        {message}
      </Text>
    </View>
  );
}