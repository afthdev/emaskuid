import { registerSW } from 'virtual:pwa-register';
import { useSnackbarStore } from './stores/snackbarStore';

export function registerPwaServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  registerSW({
    immediate: true,
    onOfflineReady() {
      useSnackbarStore
        .getState()
        .show('Siap Offline', 'EmasKu siap digunakan meski tanpa internet.');
    },
  });
}
