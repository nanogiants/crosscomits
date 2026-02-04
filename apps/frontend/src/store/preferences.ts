import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PreferencesStore {
  hintsEnabled: boolean;
  setHintsEnabled: (enabled: boolean) => void;
  showOnboardingCarousel: boolean;
  setShowOnboardingCarousel: (show: boolean) => void;
  resetOnboardingCarousel: () => void;
}

const ONBOARDING_CAROUSEL_KEY = 'crosscom-onboarding-carousel-shown';

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set, get) => ({
      hintsEnabled: true, // First-time users have hints enabled by default
      setHintsEnabled: (enabled: boolean) => set({ hintsEnabled: enabled }),
      showOnboardingCarousel: false,
      setShowOnboardingCarousel: (show: boolean) => set({ showOnboardingCarousel: show }),
      resetOnboardingCarousel: () => {
        localStorage.removeItem(ONBOARDING_CAROUSEL_KEY);
        const { hintsEnabled } = get();
        if (hintsEnabled) {
          set({ showOnboardingCarousel: true });
        }
      },
    }),
    {
      name: 'preferences-store',
    },
  ),
);
