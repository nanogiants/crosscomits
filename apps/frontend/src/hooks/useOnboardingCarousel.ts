import { useEffect } from 'react';

import { usePreferencesStore } from '../store/preferences';

const ONBOARDING_CAROUSEL_KEY = 'crosscom-onboarding-carousel-shown';

export const useOnboardingCarousel = () => {
  const { hintsEnabled, showOnboardingCarousel, setShowOnboardingCarousel, resetOnboardingCarousel } = usePreferencesStore();

  useEffect(() => {
    if (!hintsEnabled) {
      setShowOnboardingCarousel(false);
      return;
    }

    const hasCarouselBeenShown = localStorage.getItem(ONBOARDING_CAROUSEL_KEY);

    if (!hasCarouselBeenShown) {
      setShowOnboardingCarousel(true);
    }
  }, [hintsEnabled, setShowOnboardingCarousel]);

  const closeOnboardingCarousel = () => {
    localStorage.setItem(ONBOARDING_CAROUSEL_KEY, 'true');
    setShowOnboardingCarousel(false);
  };

  return {
    showOnboardingCarousel: showOnboardingCarousel && hintsEnabled,
    closeOnboardingCarousel,
    resetOnboardingCarousel,
  };
};
