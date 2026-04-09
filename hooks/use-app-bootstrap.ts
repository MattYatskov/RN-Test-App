import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';

import { useAppStore } from '@/stores/use-app-store';

export const useAppBootstrap = () => {
  const bootstrap = useAppStore((state) => state.bootstrap);
  const setOnlineStatus = useAppStore((state) => state.setOnlineStatus);

  useEffect(() => {
    let authCleanup: undefined | (() => void);

    void bootstrap().then((cleanup) => {
      authCleanup = cleanup;
    });

    const networkCleanup = NetInfo.addEventListener((state) => {
      const isOnline = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );

      void setOnlineStatus(isOnline);
    });

    return () => {
      networkCleanup();
      authCleanup?.();
    };
  }, [bootstrap, setOnlineStatus]);
};
