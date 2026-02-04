import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: ReadonlyArray<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const usePWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standalone);

    // Check if iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    // Check if user has dismissed the prompt recently (within 24 hours)
    const checkDismissal = () => {
      try {
        const dismissalData = localStorage.getItem('pwa-install-dismissed');
        if (dismissalData) {
          const parsed = JSON.parse(dismissalData);
          const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
          return parsed.timestamp > twentyFourHoursAgo;
        }
      } catch (error) {
        // If parsing fails, treat as not dismissed
        localStorage.removeItem('pwa-install-dismissed');
      }
      return false;
    };

    const recentlyDismissed = checkDismissal();

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent Chrome 76 and later from showing the mini-infobar
      e.preventDefault();
      // Save the event so it can be triggered later
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Show our custom install prompt (only if not already installed and not recently dismissed)
      if (!standalone && !recentlyDismissed) {
        setShowInstallPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if app was successfully installed
    window.addEventListener('appinstalled', () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      // Clear dismissal data since app is now installed
      localStorage.removeItem('pwa-install-dismissed');
    });

    // For iOS, show prompt if not standalone and not recently dismissed
    if (iOS && !standalone && !recentlyDismissed) {
      setShowInstallPrompt(true);
    }

    // For other browsers, if not standalone and not recently dismissed, show prompt
    // This helps show the banner even when beforeinstallprompt hasn't fired yet
    if (!iOS && !standalone && !recentlyDismissed) {
      setShowInstallPrompt(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const installPWA = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the PWA install prompt');
    } else {
      console.log('User dismissed the PWA install prompt');
    }

    // Clear the saved prompt
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const dismissInstallPrompt = () => {
    setShowInstallPrompt(false);
    // Save to localStorage to remember dismissal with timestamp
    const dismissalData = {
      dismissed: true,
      timestamp: Date.now(),
    };
    localStorage.setItem('pwa-install-dismissed', JSON.stringify(dismissalData));
  };

  return {
    canInstall: !!deferredPrompt || isIOS || !isStandalone, // Show banner if not installed
    showInstallPrompt: showInstallPrompt && !isStandalone,
    isIOS,
    isStandalone,
    installPWA,
    dismissInstallPrompt,
  };
};
