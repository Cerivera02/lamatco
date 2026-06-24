import { useCallback, useEffect, useState } from 'react';

const DISMISS_STORAGE_KEY = 'lamatco_pwa_install_dismissed';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isMobileDevice() {
  const ua = navigator.userAgent;
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(ua);
  const narrowViewport = window.matchMedia('(max-width: 768px)').matches;
  return mobileUa || narrowViewport;
}

function isIosDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function readDismissed() {
  return localStorage.getItem(DISMISS_STORAGE_KEY) === 'true';
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isDismissed, setIsDismissed] = useState(readDismissed);

  const isStandalone = isStandaloneMode();
  const isMobile = isMobileDevice();
  const isIos = isIosDevice();
  const canInstall = deferredPrompt !== null;
  const isVisible =
    isMobile && !isStandalone && !isDismissed && (canInstall || isIos);

  useEffect(() => {
    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  useEffect(() => {
    function handleInstalled() {
      setDeferredPrompt(null);
    }

    window.addEventListener('appinstalled', handleInstalled);
    return () => window.removeEventListener('appinstalled', handleInstalled);
  }, []);

  const dismiss = useCallback(() => {
    localStorage.setItem(DISMISS_STORAGE_KEY, 'true');
    setIsDismissed(true);
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) {
      return false;
    }

    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);

      if (outcome === 'accepted') {
        setIsDismissed(true);
        return true;
      }

      return false;
    } finally {
      setIsInstalling(false);
    }
  }, [deferredPrompt]);

  return {
    isVisible,
    isIos,
    canInstall,
    isInstalling,
    install,
    dismiss,
  };
}
