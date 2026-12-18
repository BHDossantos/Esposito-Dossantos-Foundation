'use client';

import { useEffect } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { externalDonateUrl } from '@/lib/nativeDonate';

// Native back navigation, and donate links opened in the phone's browser (see
// src/lib/nativeDonate.ts). Push enrollment is intentionally unavailable until
// authenticated token storage, revocation and APNs/FCM delivery are implemented.
export default function NativeBridge() {
  useEffect(() => {
    let disposed = false;
    let backListener: PluginListenerHandle | undefined;

    async function connect() {
      const { Capacitor } = await import('@capacitor/core');
      if (disposed || !Capacitor.isNativePlatform()) return;
      const { App } = await import('@capacitor/app');
      if (disposed) return;
      const listener = await App.addListener('backButton', ({ canGoBack }) => {
        if (disposed) return;
        if (canGoBack) window.history.back();
        else void App.exitApp();
      });
      if (disposed) await listener.remove();
      else backListener = listener;
      document.addEventListener('click', onClick, true);
    }

    // Capture phase, so this runs before the router's own link handler.
    function onClick(event: MouseEvent) {
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      if (!anchor) return;
      const url = externalDonateUrl(anchor.getAttribute('href') ?? '', window.location.origin);
      if (!url) return;
      event.preventDefault();
      event.stopPropagation();
      void import('@capacitor/app-launcher')
        .then(({ AppLauncher }) => AppLauncher.openUrl({ url }))
        .catch(() => { window.open(url, '_blank'); });
    }
    void connect().catch(() => { /* Optional native bridge; web content remains usable. */ });
    return () => {
      disposed = true;
      document.removeEventListener('click', onClick, true);
      if (backListener) void backListener.remove().catch(() => {});
    };
  }, []);
  return null;
}
