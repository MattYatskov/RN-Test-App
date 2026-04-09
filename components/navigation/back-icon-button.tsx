import { useRouter } from 'expo-router';

import { IconCircleButton } from '@/components/common/icon-circle-button';

export const BackIconButton = () => {
  const router = useRouter();

  return (
    <IconCircleButton
      icon="chevron-back"
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }

        router.replace('/');
      }}
    />
  );
};
