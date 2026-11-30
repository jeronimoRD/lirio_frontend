import { memo } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { UserCheck, UserPlus } from 'lucide-react-native';

import { useFollow } from '../../hooks/follow/useFollow';

interface Props {
    userId: string;
    }

    function FollowButton({ userId }: Props) {
    const { following, busy, ready, toggle } = useFollow(userId);

    return (
        <Pressable
        onPress={toggle}
        disabled={busy || !ready}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ selected: following, busy }}
        accessibilityLabel={following ? 'Dejar de seguir' : 'Seguir'}
        className={`h-9 min-w-[110px] flex-row items-center justify-center gap-1.5 rounded-full border px-4 active:opacity-80 disabled:opacity-60 ${
            following ? 'border-brand/30 bg-brand/10' : 'border-brand bg-brand'
        }`}>
        {busy ? (
            <ActivityIndicator size="small" color={following ? '#A81245' : '#FFFFFF'} />
        ) : following ? (
            <UserCheck size={14} color="#A81245" />
        ) : (
            <UserPlus size={14} color="#FFFFFF" />
        )}

        <Text className={`text-[12px] font-semibold ${following ? 'text-brand' : 'text-white'}`}>
            {following ? 'Siguiendo' : 'Seguir'}
        </Text>
        </Pressable>
    );
    }

export default memo(FollowButton);