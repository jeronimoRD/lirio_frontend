import { memo } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Platform,
    Pressable,
    Text,
    View,
    } from 'react-native';
    import { useSafeAreaInsets } from 'react-native-safe-area-context';
    import { Users, X } from 'lucide-react-native';
    import { useRouter } from 'expo-router';

    import Avatar from '../Avatar';
    import type { Follower } from '../../api/follows';
    import { useFollowers } from '../../hooks/follow/useFollowers';

    interface Props {
    visible: boolean;
    userId: string | undefined;
    total: number;
    onClose: () => void;
    }

    const sheetShadow = {
    shadowColor: 'rgba(92, 75, 54, 0.12)',
    shadowOffset: { width: 0, height: -6 },
    shadowRadius: 20,
    shadowOpacity: 1,
    elevation: 8,
    };

    const FollowerRow = memo(function FollowerRow({
    follower,
    onClose,
}: {
    follower: Follower;
    onClose: () => void;
}) {
    const router = useRouter();

    return (
        <Pressable
        onPress={() => {
            onClose();
            router.push({ pathname: '/user/[id]', params: { id: follower.id } });
        }}
        accessibilityLabel={`Ver perfil de ${follower.userName}`}
        className="flex-row items-center gap-3 py-3 active:opacity-70">
        <Avatar name={follower.userName} uri={follower.avatarUrl} size={44} />

        <Text numberOfLines={1} className="flex-1 text-[15px] font-semibold text-ink">
            {follower.userName}
        </Text>
        </Pressable>
    );
    });

    export default function FollowersModal({ visible, userId, total, onClose }: Props) {
    const { items, showSpinner, loadingMore, error, loadMore } = useFollowers(userId, visible);
    const insets = useSafeAreaInsets();

    return (
        <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent={Platform.OS === 'android'}
        onRequestClose={onClose}>
        <Pressable className="flex-1 justify-end bg-ink/45" onPress={onClose}>
            <Pressable
            className="h-[70%] w-full rounded-t-[28px] bg-white px-5 pt-3"
            style={[sheetShadow, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <View className="mb-3 items-center">
                <View className="h-1 w-10 rounded-full bg-line" />
            </View>

            <View className="mb-2 flex-row items-center justify-between">
                <View className="flex-row items-center gap-2.5">
                <Text className="font-['Lora-Italic'] text-[22px] text-ink">Seguidores</Text>

                <View className="rounded-full bg-icon-well px-2.5 py-1">
                    <Text className="text-[11px] font-semibold text-brand">{total}</Text>
                </View>
                </View>

                <Pressable
                onPress={onClose}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                className="h-9 w-9 items-center justify-center rounded-full border border-line bg-white">
                <X size={17} color="#292724" />
                </Pressable>
            </View>

            {error && items.length === 0 ? (
                <View className="mt-3 rounded-2xl bg-red-50 p-4">
                <Text className="text-center text-sm font-medium text-red-700">{error}</Text>
                </View>
            ) : showSpinner ? (
                <View className="items-center py-10">
                <ActivityIndicator color="#A81245" />
                </View>
            ) : (
                <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <FollowerRow follower={item} onClose={onClose} />}
                onEndReached={loadMore}
                onEndReachedThreshold={0.4}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={7}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View className="h-px bg-line" />}
                ListEmptyComponent={
                    <View className="items-center px-6 py-12">
                    <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-icon-well">
                        <Users size={23} color="#A81245" strokeWidth={1.5} />
                    </View>
                    <Text className="text-center text-sm text-ink-secondary">
                        Aún no tienes seguidores.
                    </Text>
                    </View>
                }
                />
            )}
            </Pressable>
        </Pressable>
        </Modal>
    );
}