const PWA_GUIDE_KEY = 'crosscom-pwa-guide-shown';

export const usePWAGuideModal = () => {
  // DISABLED: PWAGuideModal content has been moved to OnboardingCarousel
  const closePWAGuideModal = () => {
    localStorage.setItem(PWA_GUIDE_KEY, 'true');
  };

  return {
    showPWAGuideModal: false, // Always disabled
    closePWAGuideModal,
  };
};
