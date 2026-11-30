
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { ArrowUpRight, Heart, Sparkles } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenHeader from '../ScreenHeader';
import NotificationBell from '../notifications/NotificationBell';
import type { Post } from '../../types';
import { useHome } from '../../hooks/tabs/useHome';
import { usePostCard } from '../../hooks/tabs/usePostCard';
import GlassSurface from '@/components/LiquidGlass/GlassSurface';
import GlassBadge from '@/components/LiquidGlass/GlassBadge';
import PressableCard from '@/components/PressableCard';
import { useTabBarClearance } from '@/components/LiquidGlass/TabBarClearance';
import { useGarmentTypes } from '../../garment-types/context';
import { cloudinaryImageUrl } from '../../utils/cloudinaryImage';
import { formatLikeCount } from '../../utils/format';

const BURGUNDY = '#A81245';
const INK = '#292724';

function EmptyState({
  activeFilter,
  activeCategoryId,
}: {
  activeFilter: string;
  activeCategoryId: string | number | null | undefined;
}) {
  return (
    <View className="mx-[18px] mt-8 items-center px-6 py-14">
      <Heart
        size={25}
        color={BURGUNDY}
        strokeWidth={1.2}
      />

      <Text className="mt-4 font-['Lora-Italic'] text-[21px] text-ink">
        Sin publicaciones todavía
      </Text>

      <Text className="mt-2 text-center text-[12px] leading-5 text-ink-muted">
        {activeCategoryId
          ? `Aún no hay outfits en "${activeFilter}".`
          : 'Las nuevas inspiraciones aparecerán aquí.'}
      </Text>
    </View>
  );
}

export default function Home() {
  const {
    loading,
    refreshing,
    refresh,
    error,
    filters,
    activeFilter,
    setActiveFilter,
    activeCategoryId,
    displayedPosts,
    featuredPost,
  } = useHome();

  const clearance = useTabBarClearance();
  const insets = useSafeAreaInsets();

  const progressOffset = insets.top + 80;
  const showFeed = !loading && !error;

  return (
    <View className="flex-1 bg-screen">
      <FlatList
        className="flex-1"
        data={showFeed ? displayedPosts : []}
        numColumns={2}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        keyExtractor={(post) => post.id}
        columnWrapperStyle={{
          gap: 14,
          paddingHorizontal: 18,
          alignItems: 'flex-start',
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={BURGUNDY}
            colors={[BURGUNDY]}
            progressViewOffset={progressOffset}
          />
        }
        contentContainerStyle={{
          paddingBottom: clearance,
        }}
        renderItem={({ item, index }) => (
          <View className="flex-1 pb-7">
            <FeedCard post={item} index={index} />
          </View>
        )}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Hibirio"
              right={<NotificationBell />}
            />

            {/* Introducción minimalista */}
            <View className="px-[18px] pb-6 pt-7">
              <Text className="font-['Lora-Italic'] text-[34px] leading-[42px] text-ink">
                Viste tu esencia.
              </Text>

              <Text className="mt-2 text-[12px] leading-5 text-ink-muted">
                Ideas para inspirar tu estilo.
              </Text>
            </View>

            {/* Filtros */}
            <View className="mb-7">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                nestedScrollEnabled={true}
                contentContainerClassName="gap-2 px-[18px] py-1"
              >
                {filters.map((filter) => {
                  const active = filter === activeFilter;

                  return (
                    <Pressable
                      key={filter}
                      onPress={() => setActiveFilter(filter)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      className={`items-center justify-center rounded-full px-4 py-2 ${
                        active
                          ? 'bg-brand'
                          : 'border border-line bg-transparent'
                      }`}
                    >
                      <Text
                        className={`text-[11px] ${
                          active
                            ? 'font-semibold text-white'
                            : 'font-medium text-ink-secondary'
                        }`}
                      >
                        {filter}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Título del feed */}
            <View className="mb-5 px-[18px]">
              <Text className="font-['Lora-Italic'] text-[24px] text-ink">
                Para inspirarte
              </Text>
            </View>

            {!!error && (
              <View className="mx-[18px] mb-4 rounded-2xl border border-red-200 bg-red-50 p-4">
                <Text className="text-center text-[13px] leading-5 text-red-700">
                  {error}
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="items-center py-16">
              <ActivityIndicator color={BURGUNDY} />
            </View>
          ) : error ? undefined : (
            <EmptyState
              activeFilter={activeFilter}
              activeCategoryId={activeCategoryId}
            />
          )
        }
        ListFooterComponent={
          showFeed && featuredPost ? (
            <View className="mt-2 px-[18px]">
              <EditorialSpread post={featuredPost} />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

function FeedCard({
  post,
  index,
}: {
  post: Post;
  index: number;
}) {
  const { openPost, liked, likesCount, toggleLike } = usePostCard(post);
  const { labelOf } = useGarmentTypes();

  const garmentType = labelOf(post.garmentTypeId);
  const image = cloudinaryImageUrl(post.image, 600);

  // Alternancia sutil de alturas.
  const imageHeight =
    index % 4 === 1 || index % 4 === 2 ? 250 : 215;

  return (
    <PressableCard
      onPress={openPost}
      accessibilityRole="button"
      accessibilityLabel={`Abrir outfit: ${post.title}`}
      style={{
        marginBottom: 2,
      }}
    >
      <View>
        {/* Fotografía */}
        <View
          className="overflow-hidden rounded-[13px] bg-line"
          style={{
            height: imageHeight,
            shadowColor: INK,
            shadowOffset: {
              width: 0,
              height: 4,
            },
            shadowOpacity: 0.07,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <Image
            source={{ uri: image }}
            className="h-full w-full"
            resizeMode="cover"
          />

          {/* Me gusta */}
          <View className="absolute bottom-2.5 right-2.5">
            <Pressable
              onPress={(event) => {
                event.stopPropagation();
                toggleLike();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={
                liked ? 'Quitar me gusta' : 'Dar me gusta'
              }
            >
              <GlassSurface
                intensity={30}
                tintColor="rgba(41, 39, 36, 0.4)"
                style={{
                  minWidth: 43,
                  height: 32,
                  borderRadius: 999,
                  paddingHorizontal: 9,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                <Heart
                  size={13}
                  color="#FFFFFF"
                  fill={liked ? '#FFFFFF' : 'transparent'}
                  strokeWidth={1.8}
                />

                <Text className="text-[10px] font-medium text-white">
                  {formatLikeCount(likesCount)}
                </Text>
              </GlassSurface>
            </Pressable>
          </View>

          {/* Tipo de prenda */}
          {!!garmentType && (
            <View className="absolute bottom-2.5 left-2.5">
              <GlassBadge
                label={garmentType}
                variant="garment"
              />
            </View>
          )}
        </View>

        {/* Información */}
        <View className="px-1 pt-3">
          <Text
            numberOfLines={2}
            className="font-['Lora-Italic'] text-[16px] leading-[21px] text-ink"
          >
            {post.title}
          </Text>

          <View className="mt-2 h-[1px] w-6 bg-brand" />
        </View>
      </View>
    </PressableCard>
  );
}

function EditorialSpread({ post }: { post: Post }) {
  const { openPost } = usePostCard(post);
  const { labelOf } = useGarmentTypes();

  const garmentType = labelOf(post.garmentTypeId);
  const image = cloudinaryImageUrl(post.image, 1200);

  return (
    <View className="mb-7">
      {/* Encabezado */}
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="font-['Lora-Italic'] text-[25px] text-ink">
          Selección especial
        </Text>

        <Sparkles
          size={17}
          color={BURGUNDY}
          strokeWidth={1.3}
        />
      </View>

      <PressableCard
        onPress={openPost}
        accessibilityRole="button"
        accessibilityLabel={`Ver outfit destacado: ${post.title}`}
        className="overflow-hidden rounded-[16px] border border-line bg-white"
        style={{
          shadowColor: INK,
          shadowOffset: {
            width: 0,
            height: 5,
          },
          shadowOpacity: 0.07,
          shadowRadius: 10,
          elevation: 2,
        }}
      >
        {/* Fotografía */}
        <View className="relative">
          <Image
            source={{ uri: image }}
            className="h-[330px] w-full"
            resizeMode="cover"
          />

          {!!garmentType && (
            <View className="absolute left-3 top-3">
              <GlassBadge
                label={garmentType}
                variant="garment"
              />
            </View>
          )}

          <View className="absolute right-3 top-3">
            <GlassSurface
              intensity={30}
              tintColor="rgba(41, 39, 36, 0.35)"
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={15} color="#FFFFFF" />
            </GlassSurface>
          </View>
        </View>

        {/* Información */}
        <View className="p-4">
          <View className="flex-row items-center justify-between gap-3">
            <Text
              numberOfLines={2}
              className="flex-1 font-['Lora-Italic'] text-[24px] leading-[30px] text-ink"
            >
              {post.title}
            </Text>

            <View className="h-10 w-10 items-center justify-center rounded-full bg-brand">
              <ArrowUpRight
                size={19}
                color="#FFFFFF"
                strokeWidth={1.5}
              />
            </View>
          </View>

          <View className="mt-4 h-[1px] bg-line" />
        </View>
      </PressableCard>
    </View>
  );
}
