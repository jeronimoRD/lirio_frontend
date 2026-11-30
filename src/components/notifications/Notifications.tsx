import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, CheckCheck, Heart, MessageCircle, UserPlus, X } from 'lucide-react-native';

import Avatar from '../Avatar';
import ScreenHeader from '../ScreenHeader';
import { useNotifications } from '../../hooks/general/useNotifications';
import type { Notification, NotificationType } from '../../types';
import { cardShadowLg } from '../../constants/theme';
import { formatTimeAgo } from '../../utils/format';

const BURGUNDY = '#A81245';
const MUTED = '#A09B95';

const BADGE_COLOR: Partial<Record<NotificationType, string>> = {
  LIKE: BURGUNDY,
  COMMENT: '#3D6B52',
};
const DEFAULT_BADGE = '#8A6B4C';

function TypeIcon({ type }: { type: NotificationType }) {
  if (type === 'LIKE') {
    return <Heart size={10} color="#FFFFFF" fill="#FFFFFF" strokeWidth={2} />;
  }

  if (type === 'COMMENT') {
    return <MessageCircle size={10} color="#FFFFFF" strokeWidth={2} />;
  }

  return <UserPlus size={10} color="#FFFFFF" strokeWidth={2} />;
}

function NotificationRow({
  item,
  onOpen,
  onRemove,
}: {
  item: Notification;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const unread = !item.isRead;

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${item.sender.name} ${item.message}`}
      className={`flex-row items-center gap-3.5 rounded-[22px] border px-4 py-3.5 active:opacity-90 ${
        unread ? 'border-brand-line bg-white' : 'border-transparent'
      }`}
      style={unread ? cardShadowLg : undefined}>
      <View>
        <Avatar name={item.sender.name} uri={item.sender.avatarUrl} size={46} />

        <View
          className={`absolute -bottom-1 -right-1 h-[21px] w-[21px] items-center justify-center rounded-full border-2 ${
            unread ? 'border-white' : 'border-screen'
          }`}
          style={{ backgroundColor: BADGE_COLOR[item.type] ?? DEFAULT_BADGE }}>
          <TypeIcon type={item.type} />
        </View>
      </View>

      <View className="min-w-0 flex-1">
        <Text numberOfLines={2} className="text-[13px] leading-5 text-ink-secondary">
          <Text className="font-semibold text-ink">{item.sender.name}</Text> {item.message}
        </Text>

        <View className="mt-1 flex-row items-center gap-1.5">
          {unread && <View className="h-1.5 w-1.5 rounded-full bg-brand" />}
          <Text className="text-[11px] text-ink-muted">{formatTimeAgo(item.createdAt)}</Text>
        </View>
      </View>

      <Pressable
        onPress={(event) => {
          event.stopPropagation();
          onRemove();
        }}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Eliminar notificación"
        className="h-8 w-8 items-center justify-center rounded-full active:bg-line">
        <X size={16} color={MUTED} />
      </Pressable>
    </Pressable>
  );
}

function EmptyState() {
  return (
    <View className="items-center px-6 py-16">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full border border-line bg-white">
        <Bell size={26} color={BURGUNDY} strokeWidth={1.4} />
      </View>

      <Text className="text-center font-['Lora-Italic'] text-[22px] text-ink">
        Sin notificaciones
      </Text>

      <Text className="mt-1.5 text-center text-[13px] leading-5 text-ink-secondary">
        Aquí aparecerán tus novedades.
      </Text>
    </View>
  );
}

export default function Notifications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { notifications, loading, refreshing, error, refresh, markRead, markAllRead, remove } =
    useNotifications();

  const unread = notifications.filter((item) => !item.isRead).length;

  const open = (item: Notification) => {
    markRead(item.id);

    if ((item.type === 'LIKE' || item.type === 'COMMENT') && item.postId) {
      router.push(`/${item.postId}`);
    } else if (item.type === 'FOLLOW' && item.sender?.id) {
      router.push({ pathname: '/user/[id]', params: { id: item.sender.id } });
    }
  };

  return (
    <View className="flex-1 bg-screen">
      <FlatList
        className="flex-1"
        data={notifications}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={BURGUNDY}
            colors={[BURGUNDY]}
          />
        }
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 20) + 24,
          gap: 6,
        }}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Notificaciones"
              onBack={() => router.back()}
              right={
                unread > 0 ? (
                  <Pressable
                    onPress={() => markAllRead()}
                    accessibilityRole="button"
                    accessibilityLabel="Marcar todas como leídas"
                    className="h-10 w-10 items-center justify-center rounded-full border border-line bg-white active:opacity-70">
                    <CheckCheck size={18} color={BURGUNDY} />
                  </Pressable>
                ) : undefined
              }
            />

            {unread > 0 && (
              <View className="mb-3 ml-[18px] mt-1 self-start rounded-full bg-brand/10 px-3 py-1.5">
                <Text className="text-[11px] font-semibold text-brand">
                  {unread === 1 ? '1 nueva' : `${unread} nuevas`}
                </Text>
              </View>
            )}

            {!!error && (
              <View className="mx-[18px] mb-3 rounded-card border border-brand-line bg-brand-tint p-4">
                <Text className="text-[13px] leading-5 text-brand">{error}</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-[14px]">
            <NotificationRow
              item={item}
              onOpen={() => open(item)}
              onRemove={() => remove(item.id)}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <View className="items-center py-14">
              <ActivityIndicator color={BURGUNDY} />
            </View>
          ) : error ? undefined : (
            <EmptyState />
          )
        }
      />
    </View>
  );
}