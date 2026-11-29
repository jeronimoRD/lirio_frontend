import { useLocalSearchParams } from 'expo-router';
import PublicProfile from '../../src/components/tabs/PublicProfile';

export default function PublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <PublicProfile userId={id ?? ''} />;
}