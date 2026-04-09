import { useRouter } from 'expo-router';

import { IconCircleButton } from '@/components/common/icon-circle-button';

export const HomeIconButton = () => {
  const router = useRouter();

  return <IconCircleButton icon="home-outline" onPress={() => router.replace('/')} />;
};
